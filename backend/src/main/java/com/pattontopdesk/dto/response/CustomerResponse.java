package com.pattontopdesk.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class CustomerResponse {
    private Long id;
    private String email;
    private String name;
    private String phone;
    private String company;
    private String avatarUrl;
    private Instant createdAt;
    private long openTickets;
}
