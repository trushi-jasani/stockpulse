package com.stockpulse.product.dto;

import jakarta.validation.constraints.*;
import com.stockpulse.product.entity.ProductUnit;

public record ProductRequest(

        @NotBlank
        @Size(max = 50)
        String sku,

        @NotBlank
        @Size(max = 150)
        String name,

        String description,

        @NotNull
        @Positive
        Long categoryId,

        @NotNull
        ProductUnit unit,

        @NotNull
        @Min(0)
        Integer reorderThreshold

) {}