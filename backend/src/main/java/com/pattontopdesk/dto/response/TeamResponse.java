package com.pattontopdesk.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class TeamResponse {
    private Long id;
    private String name;
    private String description;
    private int memberCount;
    private Instant createdAt;
}
