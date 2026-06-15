package com.pattontopdesk.dto.response;

import com.pattontopdesk.enums.MessageType;
import com.pattontopdesk.enums.SenderType;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class MessageResponse {
    private Long id;
    private Long ticketId;
    private String body;
    private MessageType messageType;
    private SenderType senderType;
    private Long senderId;
    private String senderName;
    private Instant createdAt;
}
