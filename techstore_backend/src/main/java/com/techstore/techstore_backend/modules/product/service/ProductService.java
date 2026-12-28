package com.techstore.techstore_backend.modules.product.service;


import com.techstore.techstore_backend.modules.image.dto.response.ImageResponse;
import com.techstore.techstore_backend.modules.image.service.ImageService;
import com.techstore.techstore_backend.modules.product.dto.request.ProductRequest;
import com.techstore.techstore_backend.modules.product.dto.request.ProductSpecificationRequest;
import com.techstore.techstore_backend.modules.product.dto.response.ProductResponse;
import com.techstore.techstore_backend.modules.product.dto.response.ProductSpecificationResponse;
import com.techstore.techstore_backend.modules.category.entity.Category;
import com.techstore.techstore_backend.modules.product.entity.Product;
import com.techstore.techstore_backend.modules.product.entity.ProductSpecification;
import com.techstore.techstore_backend.modules.specification.entity.Specification;
import com.techstore.techstore_backend.shared.exception.AppException;
import com.techstore.techstore_backend.shared.exception.ErrorCode;
import com.techstore.techstore_backend.modules.category.repository.CategoryRepository;
import com.techstore.techstore_backend.modules.product.repository.ProductRepository;
import com.techstore.techstore_backend.modules.product.repository.ProductSpecificationRepository;
import com.techstore.techstore_backend.modules.specification.repository.SpecificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SpecificationRepository specificationRepository;
    private final ProductSpecificationRepository productSpecificationRepository;
    private final ImageService imageService;

    @CachePut(value = "product_detail", key = "#result.id")
    public ProductResponse createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId()).orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_EXIST));
        Product product = productRepository.save(Product.builder()
                .name(request.getName())
                .price(request.getPrice())
                .quantity(request.getQuantity())
                .category(category)
                .build());
        createProductSpecification(product, request.getProductSpecificationRequests());
        return mapToProductResponse(product);
    }

    @CachePut(value = "product_detail", key = "#id")
    public ProductResponse updateProduct(Integer id, ProductRequest request) {
        Product product = productRepository.findById(id).orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_EXIST));
        Category category = categoryRepository.findById(request.getCategoryId()).orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_EXIST));
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        product.setQuantity(request.getQuantity());
        product.setCategory(category);
        if (request.getProductSpecificationRequests() != null && !request.getProductSpecificationRequests().isEmpty()) {
            productSpecificationRepository.deleteAll(productSpecificationRepository.findByProductId(id));
            createProductSpecification(product, request.getProductSpecificationRequests());
        }
        return mapToProductResponse(productRepository.save(product));
    }

    @CacheEvict(value = "product_detail", key = "#id")
    public void deleteProduct(Integer id) {
        productRepository.findById(id).orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_EXIST));
        productSpecificationRepository.deleteAll(productSpecificationRepository.findByProductId(id));
        productRepository.deleteById(id);
    }

    @Cacheable(value = "product_detail", key = "#id")
    public ProductResponse findById(Integer id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_EXIST));
        return mapToProductResponse(product);
    }

    public List<ProductResponse> findAll() {
        List<Product> listProduct = productRepository.findAll();
        return listProduct
                .stream()
                .map(this::mapToProductResponse)
                .toList();
    }

    public void createProductSpecification(Product product, List<ProductSpecificationRequest> productSpecificationRequests) {
        List<Integer> specificationIds = productSpecificationRequests.stream().map(ProductSpecificationRequest::getSpecificationId).toList();
        List<Specification> specifications = specificationRepository.findAllById(specificationIds);
        Map<Integer, Specification> specificationMaps = specifications.stream().collect(Collectors.toMap(Specification::getId, Specification -> Specification));
        for (ProductSpecificationRequest request : productSpecificationRequests) {
            Specification specification = specificationMaps.get(request.getSpecificationId());
            ProductSpecification productSpecification = ProductSpecification.builder()
                    .product(product)
                    .specification(specification)
                    .value(request.getValue())
                    .build();
            productSpecificationRepository.save(productSpecification);
        }
    }

    public ProductResponse mapToProductResponse(Product product) {
        ImageResponse image = null;
        try {
            image = imageService.getFirstImageByProductId(product.getId());
        } catch (AppException e) {
        }
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .price(product.getPrice())
                .isActive(product.getIsActive())
                .quantity(product.getQuantity())
                .urlImage(image != null ? image.getUrlImage() : null)
                .category(product.getCategory())
                .specifications(productSpecificationRepository.findByProductId(product.getId()).stream()
                        .map(item -> ProductSpecificationResponse.builder()
                                .id(item.getSpecification().getId())
                                .name(item.getSpecification().getName())
                                .value(item.getValue())
                                .unit(item.getSpecification().getUnit())
                                .build())
                        .toList())
                .build();
    }
}
