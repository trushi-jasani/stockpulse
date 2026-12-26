package com.stockpulse.auth.filter;

import com.stockpulse.auth.service.JwtService;
import com.stockpulse.security.CustomUserDetailsService;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            CustomUserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        // No token: continue, Spring Security will handle protected endpoints
        if (header == null) {
            filterChain.doFilter(request, response);
            return;
        }

        // Authorization header exists but is not a Bearer token
        if (!header.startsWith("Bearer ")) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED,
                    "Invalid Authorization header");
            return;
        }

        String token = header.substring(7);

        // Empty token
        if (token.isBlank()) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED,
                    "Token is missing");
            return;
        }

        try {
            String email = jwtService.extractEmail(token);

            UserDetails user =
                    userDetailsService.loadUserByUsername(email);

            if (!jwtService.isTokenValid(token, email) || !user.isEnabled()) {
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED,
                        "Invalid or inactive user token");
                return;
            }

            SecurityContextHolder.getContext().setAuthentication(
                    new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            user.getAuthorities()
                    )
            );

        } catch (JwtException | IllegalArgumentException
                 | UsernameNotFoundException ex) {

            SecurityContextHolder.clearContext();

            response.sendError(HttpServletResponse.SC_UNAUTHORIZED,
                    "Invalid or expired token");
            return;
        }

        filterChain.doFilter(request, response);
    }
}