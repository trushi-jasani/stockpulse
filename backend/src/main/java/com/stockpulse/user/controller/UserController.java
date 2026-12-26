package com.stockpulse.user.controller;

import com.stockpulse.user.dto.UpdateUserStatusRequest;
import com.stockpulse.user.dto.UserResponse;
import com.stockpulse.user.entity.Role;
import com.stockpulse.user.service.UserService;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Get all users
    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get user by ID
    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    // Activate or deactivate a user
    @PatchMapping("/{id}/status")
    public UserResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request) {

        return userService.updateStatus(id, request.getActive());
    }

    // Change user role
    @PatchMapping("/{id}/role")
    public UserResponse updateRole(
            @PathVariable Long id,
            @RequestBody Role role) {

        return userService.updateRole(id, role);
    }

    // Assign user to a warehouse
    @PatchMapping("/{id}/warehouse")
    public UserResponse assignWarehouse(
            @PathVariable Long id,
            @RequestBody Long warehouseId) {

        return userService.assignWarehouse(id, warehouseId);
    }
}