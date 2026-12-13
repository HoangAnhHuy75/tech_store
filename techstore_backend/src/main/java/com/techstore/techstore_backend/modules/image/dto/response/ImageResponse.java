package com.techstore.techstore_backend.modules.image.dto.response;

import com.techstore.techstore_backend.modules.product.dto.response.ProductResponse;
import com.techstore.techstore_backend.modules.product.entity.Product;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ImageResponse {
    Integer id;
    String urlImage;
}
