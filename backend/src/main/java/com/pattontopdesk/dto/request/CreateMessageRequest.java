package com.pattontopdesk.dto.request;

import com.pattontopdesk.enums.MessageType;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateMessageRequest {
    @NotBlank
    private String body;
    private MessageType messageType = MessageType.REPLY;
}
