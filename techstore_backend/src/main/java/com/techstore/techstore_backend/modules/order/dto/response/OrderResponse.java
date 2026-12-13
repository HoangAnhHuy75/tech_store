package com.techstore.techstore_backend.modules.order.dto.response;

import com.techstore.techstore_backend.modules.order.enums.OrderStatus;
import com.techstore.techstore_backend.modules.payment.enums.PaymentMethod;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
@FieldDefaults(level = AccessLevel.PRIVATE)
public class OrderResponse {
    Integer id;
    BigDecimal totalPrice;
    BigDecimal discount;
    OrderStatus status;
    PaymentMethod paymentMethod;
    BigDecimal finalPrice;
}
