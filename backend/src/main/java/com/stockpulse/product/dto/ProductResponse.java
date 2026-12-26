package com.stockpulse.product.dto;

import java.time.LocalDateTime;
import com.stockpulse.product.entity.ProductUnit;

public record ProductResponse(
        Long id,
        String sku,
        String name,
        String description,
        Long categoryId,
        String categoryName,
        ProductUnit unit,
        Integer reorderThreshold,
        boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}