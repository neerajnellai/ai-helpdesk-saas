package com.pattontopdesk.dto.response;

import com.pattontopdesk.enums.TicketChannel;
import com.pattontopdesk.enums.TicketPriority;
import com.pattontopdesk.enums.TicketStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Data
@Builder
public class TicketResponse {
    private Long id;
    private String subject;
    private String description;
    private TicketStatus status;
    private TicketPriority priority;
    private TicketChannel channel;
    private CustomerResponse customer;
    private UserResponse assignee;
    private TeamResponse team;
    private Set<TagResponse> tags;
    private List<MessageResponse> messages;
    private long messageCount;
    private Instant createdAt;
    private Instant updatedAt;
    private Instant resolvedAt;
    private Instant dueAt;
}
