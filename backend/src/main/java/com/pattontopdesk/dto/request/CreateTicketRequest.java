package com.pattontopdesk.dto.request;

import com.pattontopdesk.enums.TicketChannel;
import com.pattontopdesk.enums.TicketPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;
import java.util.Set;

@Data
public class CreateTicketRequest {
    @NotBlank
    private String subject;
    private String description;
    @NotNull
    private Long customerId;
    private TicketPriority priority;
    private TicketChannel channel;
    private Long assigneeId;
    private Long teamId;
    private Set<Long> tagIds;
    private Instant dueAt;
}
