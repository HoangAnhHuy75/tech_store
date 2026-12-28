package com.techstore.techstore_backend.modules.product.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductSpecificationResponse {
    Integer id;
    String name;
    String value;
    String unit;
}
