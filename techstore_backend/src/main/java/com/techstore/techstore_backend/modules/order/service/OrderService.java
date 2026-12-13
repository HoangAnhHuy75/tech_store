package com.techstore.techstore_backend.modules.order.service;

import com.techstore.techstore_backend.modules.order.dto.request.OrderItemRequest;
import com.techstore.techstore_backend.modules.order.dto.request.OrderRequest;
import com.techstore.techstore_backend.modules.order.dto.response.OrderResponse;
import com.techstore.techstore_backend.modules.order.entity.Order;
import com.techstore.techstore_backend.modules.order.entity.OrderItem;
import com.techstore.techstore_backend.modules.order.enums.OrderStatus;
import com.techstore.techstore_backend.modules.order.repository.OrderItemRepository;
import com.techstore.techstore_backend.modules.order.repository.OrderRepository;
import com.techstore.techstore_backend.modules.payment.enums.PaymentMethod;
import com.techstore.techstore_backend.modules.product.entity.Product;
import com.techstore.techstore_backend.modules.product.repository.ProductRepository;
import com.techstore.techstore_backend.modules.rule.service.RuleEngine;
import com.techstore.techstore_backend.modules.user.entity.User;
import com.techstore.techstore_backend.modules.user.entity.UserVoucher;
import com.techstore.techstore_backend.modules.user.enums.UserVoucherStatus;
import com.techstore.techstore_backend.modules.user.repository.UserRepository;
import com.techstore.techstore_backend.modules.user.repository.UserVoucherRepository;
import com.techstore.techstore_backend.modules.user.service.UserService;
import com.techstore.techstore_backend.modules.voucher.entity.Voucher;
import com.techstore.techstore_backend.modules.voucher.enums.VoucherStatus;
import com.techstore.techstore_backend.modules.voucher.repository.VoucherRepository;
import com.techstore.techstore_backend.shared.exception.AppException;
import com.techstore.techstore_backend.shared.exception.ErrorCode;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;
    private final VoucherRepository voucherRepository;
    private final TransactionTemplate transactionTemplate;
    private final UserVoucherRepository userVoucherRepository;
    private final RuleEngine ruleEngine;

    public OrderResponse createOrder(OrderRequest request, String idempotencyKey) {
        if (idempotencyKey == null || idempotencyKey.isBlank() || idempotencyKey.length() > 100) {
            throw new AppException(ErrorCode.INVALID_ARGUMENT);
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXIST));
        String requestHash = hashOrderRequest(request);

        Order existingOrder = orderRepository.findByUserIdAndIdempotencyKey(user.getId(), idempotencyKey)
                .orElse(null);
        if (existingOrder != null) {
            return mapExistingIdempotentOrder(existingOrder, requestHash);
        }

        try {
            if (request.getVoucherId() == null) {
                return createOrderWithOutVoucher(request, request.getPaymentMethod(), user.getId(), idempotencyKey, requestHash);
            }
            return createOrderVoucher(request, request.getPaymentMethod(), user.getId(), idempotencyKey, requestHash);
        } catch (DataIntegrityViolationException ex) {
            // Concurrent retries can race before either insert is visible. The unique constraint
            // makes one insert win; return its order to the other request after it commits.
            Order racedOrder = orderRepository.findByUserIdAndIdempotencyKey(user.getId(), idempotencyKey)
                    .orElseThrow(() -> ex);
            return mapExistingIdempotentOrder(racedOrder, requestHash);
        }
    }

    private OrderResponse createOrderWithOutVoucher(OrderRequest request, PaymentMethod paymentMethod,
                                                     Integer userId, String idempotencyKey, String requestHash) {
        return transactionTemplate.execute(
                status -> {
                    User user = userRepository.findById(userId).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXIST));
                    Order order = orderRepository.saveAndFlush(Order.builder()
                                            .user(user)
                                            .totalPrice(BigDecimal.ZERO)
                                            .finalPrice(BigDecimal.ZERO)
                                            .voucher(null)
                                            .paymentMethod(paymentMethod)
                                            .idempotencyKey(idempotencyKey)
                                            .requestHash(requestHash)
                                            .status(OrderStatus.PENDING)
                                            .build());
                    BigDecimal totalPrice =
                            createOrderItemAndCalculateTotal(order, request.getItems());
                    order.setTotalPrice(totalPrice);
                    order.setFinalPrice(totalPrice);
                    return mapToOrderResponse(order);
                });
    }

    private OrderResponse createOrderVoucher(OrderRequest request, PaymentMethod paymentMethod,
                                              Integer userId, String idempotencyKey, String requestHash) {
        return transactionTemplate.execute(
                status -> {
                    User user = userRepository.findById(userId).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXIST));
                    Voucher currentVoucher = voucherRepository.findByIdForUpdate(request.getVoucherId()).orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_EXIST));
                    Order existingOrder = orderRepository.findByUserIdAndIdempotencyKey(userId, idempotencyKey)
                            .orElse(null);
                    if (existingOrder != null) {
                        return mapExistingIdempotentOrder(existingOrder, requestHash);
                    }
                    UserVoucher userVoucher =
                            userVoucherRepository
                                    .findByUserIdAndVoucherIdForUpdate(user.getId(), currentVoucher.getId())
                                    .orElseThrow(
                                            () ->
                                                    new AppException(
                                                            ErrorCode
                                                                    .USER_VOUCHER_NOT_EXIST));

                    validateVoucher(currentVoucher, userVoucher);

                    Order order =
                            orderRepository.saveAndFlush(
                                    Order.builder()
                                            .user(user)
                                            .voucher(currentVoucher)
                                            .status(OrderStatus.PENDING)
                                            .paymentMethod(paymentMethod)
                                            .idempotencyKey(idempotencyKey)
                                            .requestHash(requestHash)
                                            .totalPrice(BigDecimal.ZERO)
                                            .finalPrice(BigDecimal.ZERO)
                                            .build());
                    BigDecimal totalPrice =
                            createOrderItemAndCalculateTotal(order, request.getItems());
                    order.setTotalPrice(totalPrice);
                    BigDecimal discount =
                            ruleEngine.applyRules(order, currentVoucher.getRule(), user);
                    order.setFinalPrice(totalPrice.subtract(discount));
                    reserveVoucher(currentVoucher, userVoucher);
                    return mapToOrderResponse(order);
                });
    }

    private OrderResponse mapExistingIdempotentOrder(Order order, String requestHash) {
        if (!requestHash.equals(order.getRequestHash())) {
            throw new AppException(ErrorCode.IDEMPOTENCY_KEY_REUSED);
        }
        return mapToOrderResponse(order);
    }

    private String hashOrderRequest(OrderRequest request) {
        String items = request.getItems().stream()
                .map(item -> item.getProductId() + ":" + item.getQuantity())
                .collect(Collectors.joining(","));
        String canonicalRequest = request.getPaymentMethod() + "|"
                + request.getVoucherId() + "|" + items;
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(canonicalRequest.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }

    public void validateVoucher(Voucher voucher, UserVoucher userVoucher) {
        if (!voucher.getStatus().equals(VoucherStatus.ACTIVE)) {
            throw new AppException(ErrorCode.VOUCHER_STATUS_INVALID);
        }
        if (voucher.getQuantityRemain() <= 0) {
            throw new AppException(ErrorCode.VOUCHER_OUT_OF_STOCK);
        }
        if (userVoucher.getStatus() == UserVoucherStatus.USED) {
            throw new AppException(ErrorCode.USER_VOUCHER_ALREADY_USED);
        }
        if (userVoucher.getStatus() == UserVoucherStatus.RESERVED) {
            throw new AppException(ErrorCode.VOUCHER_BUSY);
        }
    }

    public BigDecimal createOrderItemAndCalculateTotal(
            Order order, List<OrderItemRequest> requests) {
        BigDecimal totalPrice = BigDecimal.ZERO;
        List<Integer> productIds = requests.stream().map(OrderItemRequest::getProductId).distinct().toList();
        List<Product> products = productRepository.findAllById(productIds);
        Map<Integer, Product> productMaps = products.stream().collect(Collectors.toMap(Product::getId, p -> p));
        List<OrderItem> items = new ArrayList<>();
        for (OrderItemRequest request : requests) {
            Product product = productMaps.get(request.getProductId());
            if (product == null) {
                throw new AppException(ErrorCode.PRODUCT_NOT_EXIST);
            }
            totalPrice = totalPrice.add(product.getPrice().multiply(BigDecimal.valueOf(request.getQuantity())));
            OrderItem item = OrderItem.builder()
                            .order(order)
                            .product(product)
                            .quantity(request.getQuantity())
                            .price(product.getPrice())
                            .build();
            items.add(item);
            orderItemRepository.save(item);
        }
        order.setItems(items);
        return totalPrice;
    }

    public void reserveVoucher(Voucher voucher, UserVoucher userVoucher) {
        voucher.setQuantityRemain(voucher.getQuantityRemain() - 1);
        if (voucher.getQuantityRemain() == 0) {
            voucher.setStatus(VoucherStatus.DISABLED);
        }
        // Chuyển UserVoucher sang RESERVED để user không dùng mã này cho đơn khác lúc đang chờ QR
        userVoucher.setStatus(UserVoucherStatus.RESERVED);
    }


    public void finalizeUserVoucher(Integer userId, Voucher voucher) {
        UserVoucher userVoucher = userVoucherRepository
                .findByUserIdAndVoucherIdForUpdate(userId, voucher.getId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_VOUCHER_NOT_EXIST));

        // Đếm tổng số đơn đã SUCCESS của user này với voucher này
        long usedCount = orderRepository.countByUserIdAndVoucherIdAndStatus(
                userId, voucher.getId(), OrderStatus.SUCCESS);

        if (usedCount >= voucher.getLimitClient()) {
            userVoucher.setStatus(UserVoucherStatus.USED);
        } else {
            // Nếu voucher cho phép 1 user dùng nhiều lần (limitClient > 1) thì mở lại AVAILABLE
            userVoucher.setStatus(UserVoucherStatus.UNUSED);
        }
    }

    @Transactional
    public void cancelOrder(Integer orderId) {
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_EXIST));

        // Nếu đơn đã thanh toán hoặc đã hủy rồi thì bỏ qua
        if (order.getStatus() != OrderStatus.PENDING) {
            return;
        }

        order.setStatus(OrderStatus.CANCELLED);

        // Hoàn lại lượt voucher nếu đơn có dùng voucher
        if (order.getVoucher() != null) {
            releaseVoucher(order.getUser().getId(), order.getVoucher().getId());
        }
    }

    public void releaseVoucher(Integer userId, Integer voucherId) {
        Voucher voucher = voucherRepository.findByIdForUpdate(voucherId)
                .orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_EXIST));
        UserVoucher userVoucher = userVoucherRepository
                .findByUserIdAndVoucherIdForUpdate(userId, voucherId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_VOUCHER_NOT_EXIST));
        if (userVoucher.getStatus() != UserVoucherStatus.RESERVED) {
            return;
        }
        voucher.setQuantityRemain(voucher.getQuantityRemain() + 1);
        if (voucher.getQuantityRemain() > 0 && voucher.getStatus() != VoucherStatus.ACTIVE) {
            voucher.setStatus(VoucherStatus.ACTIVE);
        }
        userVoucher.setStatus(UserVoucherStatus.UNUSED);
    }

    public List<OrderResponse> findAll() {
        List<Order> listOder = orderRepository.findAll();
        return listOder.stream().map(this::mapToOrderResponse).toList();
    }

    public OrderResponse findById(Integer id) {
        Order order = orderRepository.findById(id).orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_EXIST));
        return mapToOrderResponse(order);
    }

    public OrderResponse previewOrder(OrderRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXIST));
        Voucher voucher = voucherRepository.findById(request.getVoucherId()).orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_EXIST));
        BigDecimal totalPrice = previewTotalPrice(request.getItems());
        Order order = Order.builder()
                .user(user)
                .voucher(voucher)
                .totalPrice(totalPrice)
                .build();
        BigDecimal discount = ruleEngine.applyRules(order, voucher.getRule(), user);
        order.setFinalPrice(totalPrice.subtract(discount));
        return mapToOrderResponse(order);
    }

    public BigDecimal previewTotalPrice(List<OrderItemRequest> items) {
        BigDecimal totalPrice = BigDecimal.ZERO;
        List<Integer> productIds = items.stream().map(OrderItemRequest::getProductId).distinct().toList();
        List<Product> products = productRepository.findAllById(productIds);
        Map<Integer, Product> productMaps = products.stream().collect(Collectors.toMap(Product::getId, p -> p));
        for (OrderItemRequest item : items) {
            Product product = productMaps.get(item.getProductId());
            if (product == null) {
                throw new AppException(ErrorCode.PRODUCT_NOT_EXIST);
            }
            totalPrice = totalPrice.add(product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }
        return totalPrice;
    }

    public OrderResponse mapToOrderResponse(Order order) {
        return OrderResponse.builder()
                .id(order.getId())
                .totalPrice(order.getTotalPrice())
                .discount(order.getTotalPrice().subtract(order.getFinalPrice()))
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .finalPrice(order.getFinalPrice())
                .build();
    }
}
