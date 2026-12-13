package com.techstore.techstore_backend.modules.payment.service;

import com.techstore.techstore_backend.modules.order.dto.response.OrderResponse;
import com.techstore.techstore_backend.modules.order.entity.Order;
import com.techstore.techstore_backend.modules.order.enums.OrderStatus;
import com.techstore.techstore_backend.modules.order.repository.OrderRepository;
import com.techstore.techstore_backend.modules.order.service.OrderService;
import com.techstore.techstore_backend.modules.payment.enums.PaymentMethod;
import com.techstore.techstore_backend.shared.exception.AppException;
import com.techstore.techstore_backend.shared.exception.ErrorCode;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class PaymentService {
    private final OrderRepository orderRepository;
    private final OrderService orderService;

    @Transactional
    public OrderResponse payOrder(Integer orderId) {
        // 1. Dùng Pessimistic Lock (SELECT ... FOR UPDATE) dưới DB để chống xử lý trùng 1 đơn
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_EXIST));

        // 2. Chỉ cho phép thanh toán đơn đang PENDING
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new AppException(ErrorCode.ORDER_STATUS_INVALID);
        }
        if (order.getPaymentMethod() != PaymentMethod.SEPAY) {
            throw new AppException(ErrorCode.ORDER_STATUS_INVALID);
        }

        // 3. Cập nhật trạng thái đơn thành công
        order.setStatus(OrderStatus.SUCCESS);
        // (Nếu có bảng lưu lịch sử giao dịch Payment thì lưu thêm ở đây)

        // 4. Chốt trạng thái UserVoucher (nếu đơn có áp dụng voucher)
        if (order.getVoucher() != null) {
            orderService.finalizeUserVoucher(order.getUser().getId(), order.getVoucher());
        }

        return orderService.mapToOrderResponse(order);
    }

    @Transactional
    public boolean confirmSepayPayment(Integer orderId, BigDecimal transferAmount) {
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElse(null);
        if (order == null) {
            return false;
        }
        if (order.getPaymentMethod() != PaymentMethod.SEPAY) {
            return false;
        }
        if (order.getStatus() == OrderStatus.SUCCESS) {
            return order.getFinalPrice().compareTo(transferAmount) == 0;
        }
        if (order.getStatus() != OrderStatus.PENDING
                || order.getFinalPrice().compareTo(transferAmount) != 0) {
            return false;
        }

        order.setStatus(OrderStatus.SUCCESS);
        if (order.getVoucher() != null) {
            orderService.finalizeUserVoucher(order.getUser().getId(), order.getVoucher());
        }
        return true;
    }

    @Transactional
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public OrderResponse confirmCodDelivery(Integer orderId) {
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_EXIST));
        if (order.getPaymentMethod() != PaymentMethod.COD
                || order.getStatus() != OrderStatus.PENDING) {
            throw new AppException(ErrorCode.ORDER_STATUS_INVALID);
        }

        // Admin confirms this only after successful delivery and COD collection.
        order.setStatus(OrderStatus.SUCCESS);
        if (order.getVoucher() != null) {
            orderService.finalizeUserVoucher(order.getUser().getId(), order.getVoucher());
        }
        return orderService.mapToOrderResponse(order);
    }
}
