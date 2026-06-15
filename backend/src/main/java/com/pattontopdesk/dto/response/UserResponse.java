package com.pattontopdesk.dto.response;

import com.pattontopdesk.enums.UserRole;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String email;
    private String name;
    private UserRole role;
    private Long teamId;
    private String teamName;
    private String avatarUrl;
    private boolean active;
    private Instant createdAt;
}
