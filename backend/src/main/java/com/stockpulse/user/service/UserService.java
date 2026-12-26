package com.stockpulse.user.service;
import com.stockpulse.warehouse.repository.WarehouseRepository;
import com.stockpulse.common.ConflictException;
import com.stockpulse.common.ResourceNotFoundException;
import com.stockpulse.user.dto.RegisterRequest;
import com.stockpulse.user.dto.UserResponse;
import com.stockpulse.user.entity.Role;
import com.stockpulse.user.entity.User;
import com.stockpulse.user.repository.UserRepository;
import com.stockpulse.warehouse.repository.WarehouseRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Manages user-related business logic, including registration,
 * user retrieval, status and role updates, and warehouse assignment.
 */
@Service
public class UserService {

    private final UserRepository userRepository;
    private final WarehouseRepository warehouseRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       WarehouseRepository warehouseRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.warehouseRepository = warehouseRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Email is already registered");
        }

        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);

        // Never store the plain-text password
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        // Public registration cannot choose ADMIN
        user.setRole(Role.WAREHOUSE_EMPLOYEE);
        user.setActive(true);

        return new UserResponse(userRepository.save(user));
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    public UserResponse getUserById(Long id) {
        return new UserResponse(findUser(id));
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(UserResponse::new)
                .toList();
    }

    @Transactional
    public UserResponse updateStatus(Long id, boolean active) {
        User user = findUser(id);
        user.setActive(active);
        return new UserResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateRole(Long id, Role role) {
        User user = findUser(id);
        user.setRole(role);
        return new UserResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse assignWarehouse(Long id, Long warehouseId) {

        User user = findUser(id);

        // Verify that the warehouse exists before assigning it to a User
        if (!warehouseRepository.existsById(warehouseId)) {
            throw new ResourceNotFoundException("Warehouse not found");
        }

        user.setWarehouseId(warehouseId);

        return new UserResponse(userRepository.save(user));
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }
}