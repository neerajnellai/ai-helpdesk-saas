package com.pattontopdesk.service;

import com.pattontopdesk.dto.request.CreateUserRequest;
import com.pattontopdesk.dto.request.UpdateUserRequest;
import com.pattontopdesk.dto.response.UserResponse;
import com.pattontopdesk.entity.Team;
import com.pattontopdesk.entity.User;
import com.pattontopdesk.exception.BadRequestException;
import com.pattontopdesk.exception.ResourceNotFoundException;
import com.pattontopdesk.repository.TeamRepository;
import com.pattontopdesk.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserResponse> findAll() {
        return userRepository.findAll().stream().map(this::toResponse).toList();
    }

    public UserResponse findById(Long id) {
        return toResponse(getUser(id));
    }

    public UserResponse create(CreateUserRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new BadRequestException("Email already in use: " + req.getEmail());
        }
        Team team = req.getTeamId() != null ? getTeam(req.getTeamId()) : null;
        User user = User.builder()
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .name(req.getName())
                .role(req.getRole())
                .team(team)
                .build();
        return toResponse(userRepository.save(user));
    }

    public UserResponse update(Long id, UpdateUserRequest req) {
        User user = getUser(id);
        if (req.getName() != null) user.setName(req.getName());
        if (req.getRole() != null) user.setRole(req.getRole());
        if (req.getActive() != null) user.setActive(req.getActive());
        if (req.getAvatarUrl() != null) user.setAvatarUrl(req.getAvatarUrl());
        if (req.getTeamId() != null) user.setTeam(getTeam(req.getTeamId()));
        return toResponse(userRepository.save(user));
    }

    public void delete(Long id) {
        if (!userRepository.existsById(id)) throw new ResourceNotFoundException("User", id);
        userRepository.deleteById(id);
    }

    public UserResponse toResponse(User u) {
        return UserResponse.builder()
                .id(u.getId())
                .email(u.getEmail())
                .name(u.getName())
                .role(u.getRole())
                .teamId(u.getTeam() != null ? u.getTeam().getId() : null)
                .teamName(u.getTeam() != null ? u.getTeam().getName() : null)
                .avatarUrl(u.getAvatarUrl())
                .active(u.isActive())
                .createdAt(u.getCreatedAt())
                .build();
    }

    private User getUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    private Team getTeam(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
    }
}
