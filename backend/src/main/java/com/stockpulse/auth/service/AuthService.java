//Authenticates login credentials and returns a JWT.
package com.stockpulse.auth.service;

import com.stockpulse.user.dto.LoginRequest;
import com.stockpulse.user.dto.LoginResponse;
import com.stockpulse.user.entity.User;
import com.stockpulse.user.service.UserService;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserService userService;

    public AuthService(AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       UserService userService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userService = userService;
    }

    public LoginResponse login(LoginRequest request) {

        // Verify the user's email and password using Spring Security
        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                request.getEmail().trim().toLowerCase(),
                                request.getPassword()));

        // Fetch the authenticated user from the database
        User user = userService.getUserByEmail(
                authentication.getName());

        // Generate a JWT token containing the user's identity and role
        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole().name());

        return new LoginResponse(token);
    }
}