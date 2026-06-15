package com.pattontopdesk.service;

import com.pattontopdesk.dto.request.LoginRequest;
import com.pattontopdesk.dto.response.AuthResponse;
import com.pattontopdesk.dto.response.UserResponse;
import com.pattontopdesk.entity.User;
import com.pattontopdesk.repository.UserRepository;
import com.pattontopdesk.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserService userService;

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow();
        String token = jwtService.generateToken(user);
        return AuthResponse.builder()
                .token(token)
                .user(userService.toResponse(user))
                .build();
    }
}
