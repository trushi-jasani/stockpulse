package com.stockpulse.product.service;

import com.stockpulse.product.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ProductService {

    ProductResponse createProduct(
            ProductRequest request
    );

    ProductResponse getProductById(Long id);

    ProductResponse updateProduct(
            Long id, ProductRequest request
    );

    ProductResponse updateStatus(
            Long id, boolean active
    );

    Page<ProductResponse> getProducts(
            String search,
            Long categoryId,
            Boolean active,
            Pageable pageable
    );
}