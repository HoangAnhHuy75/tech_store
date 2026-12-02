package com.techstore.techstore_backend.modules.image.controller;

import com.techstore.techstore_backend.shared.response.ApiResponse;
import com.techstore.techstore_backend.modules.image.dto.response.ImageResponse;
import com.techstore.techstore_backend.modules.image.service.ImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/images")
@RequiredArgsConstructor
public class ImageController {
    private final ImageService imageService;

    @PostMapping
    public ResponseEntity<ApiResponse<List<ImageResponse>>> createImages(
            @RequestParam("files") MultipartFile[] files,
            @RequestParam("productId") Integer productId) throws Exception {
        List<ImageResponse> imageResponses = imageService.createImages(files, productId);
        return ResponseEntity.ok(ApiResponse.<List<ImageResponse>>builder()
                .code(201)
                .message("Thêm ảnh cho sản phẩm thành công")
                .result(imageResponses)
                .build());
    }

    @GetMapping("/productId")
    public ResponseEntity<ApiResponse<ImageResponse>> getFirstImageByProductId(@RequestParam("productId") Integer productId){
        ImageResponse img = imageService.getFirstImageByProductId(productId);
        return ResponseEntity.ok(ApiResponse.<ImageResponse>builder()
                .code(200)
                .message("Lấy ảnh đầu tiên của sản phẩm thành công")
                .result(img)
                .build());
    }
}
