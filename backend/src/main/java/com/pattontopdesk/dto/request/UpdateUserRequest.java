package com.pattontopdesk.dto.request;

import com.pattontopdesk.enums.UserRole;
import lombok.Data;

@Data
public class UpdateUserRequest {
    private String name;
    private UserRole role;
    private Long teamId;
    private Boolean active;
    private String avatarUrl;
}
