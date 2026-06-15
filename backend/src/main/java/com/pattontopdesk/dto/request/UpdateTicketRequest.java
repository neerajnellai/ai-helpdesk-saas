package com.pattontopdesk.dto.request;

import com.pattontopdesk.enums.TicketPriority;
import com.pattontopdesk.enums.TicketStatus;
import lombok.Data;

import java.time.Instant;
import java.util.Set;

@Data
public class UpdateTicketRequest {
    private String subject;
    private String description;
    private TicketStatus status;
    private TicketPriority priority;
    private Long assigneeId;
    private Long teamId;
    private Set<Long> tagIds;
    private Instant dueAt;
}
