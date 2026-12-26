package com.stockpulse.product.dto;

import jakarta.validation.constraints.NotNull;

public record CategoryStatusRequest(
        @NotNull Boolean active
) {}