package com.stockpulse.product.dto;

public record CategoryResponse(
        Long id,
        String name,
        boolean active
) {}