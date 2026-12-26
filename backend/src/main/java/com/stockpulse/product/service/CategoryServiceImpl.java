package com.stockpulse.product.service;

import com.stockpulse.common.ConflictException;
import com.stockpulse.common.ResourceNotFoundException;
import com.stockpulse.product.dto.*;
import com.stockpulse.product.entity.Category;
import com.stockpulse.product.repository.CategoryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoryServiceImpl
        implements CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(
            CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public CategoryResponse createCategory(
            CategoryRequest request) {

        String name = request.name().trim();

        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException(
                    "Category already exists"
            );
        }

        Category category = new Category();
        category.setName(name);
        category.setActive(true);

        return toResponse(
                categoryRepository.save(category)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {

        return categoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {

        return toResponse(getCategory(id));
    }

    @Override
    public CategoryResponse updateCategory(
            Long id, CategoryRequest request) {

        Category category = getCategory(id);
        String name = request.name().trim();

        if (categoryRepository
                .existsByNameIgnoreCaseAndIdNot(name, id)) {

            throw new ConflictException(
                    "Category name already exists"
            );
        }

        category.setName(name);

        return toResponse(
                categoryRepository.save(category)
        );
    }

    @Override
    public CategoryResponse updateStatus(
            Long id, boolean active) {

        Category category = getCategory(id);
        category.setActive(active);

        return toResponse(
                categoryRepository.save(category)
        );
    }

    private Category getCategory(Long id) {

        return categoryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found: " + id
                        )
                );
    }

    private CategoryResponse toResponse(
            Category category) {

        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.isActive()
        );
    }
}