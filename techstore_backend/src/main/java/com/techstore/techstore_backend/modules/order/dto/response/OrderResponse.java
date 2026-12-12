package com.techstore.techstore_backend.modules.order.dto.response;

import com.techstore.techstore_backend.modules.order.enums.OrderStatus;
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
    BigDecimal finalPrice;
}
