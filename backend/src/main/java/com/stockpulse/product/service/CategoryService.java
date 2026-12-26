package com.stockpulse.product.service;

import com.stockpulse.product.dto.*;
import java.util.List;

public interface CategoryService {

    CategoryResponse createCategory(
            CategoryRequest request
    );

    List<CategoryResponse> getAllCategories();

    CategoryResponse getCategoryById(Long id);

    CategoryResponse updateCategory(
            Long id, CategoryRequest request
    );

    CategoryResponse updateStatus(
            Long id, boolean active
    );
}