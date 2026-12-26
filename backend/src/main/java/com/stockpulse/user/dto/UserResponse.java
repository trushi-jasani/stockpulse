/*
 Returns user information without
 exposing the password hash. */
package com.stockpulse.user.dto;

import com.stockpulse.user.entity.Role;
import com.stockpulse.user.entity.User;

import java.time.OffsetDateTime;

public class UserResponse {

    private Long id;
    private String name;
    private String email;
    private Role role;
    private boolean active;
    private Long warehouseId;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public UserResponse(User user) {
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.role = user.getRole();
        this.active = user.isActive();
        this.warehouseId = user.getWarehouseId();
        this.createdAt = user.getCreatedAt();
        this.updatedAt = user.getUpdatedAt();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public Role getRole() {
        return role;
    }

    public boolean isActive() {
        return active;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }
}