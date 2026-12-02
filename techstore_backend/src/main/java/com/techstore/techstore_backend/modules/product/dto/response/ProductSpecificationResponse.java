package com.techstore.techstore_backend.modules.product.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ProductSpecificationResponse {
    Integer id;
    String name;
    String value;
    String unit;
}
