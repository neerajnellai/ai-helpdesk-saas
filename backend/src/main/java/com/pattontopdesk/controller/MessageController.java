package com.pattontopdesk.controller;

import com.pattontopdesk.dto.request.CreateMessageRequest;
import com.pattontopdesk.dto.response.MessageResponse;
import com.pattontopdesk.service.MessageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets/{ticketId}/messages")
@RequiredArgsConstructor
@Tag(name = "Messages")
public class MessageController {

    private final MessageService messageService;

    @GetMapping
    @Operation(summary = "Get all messages for a ticket")
    public ResponseEntity<List<MessageResponse>> list(@PathVariable Long ticketId) {
        return ResponseEntity.ok(messageService.findByTicket(ticketId));
    }

    @PostMapping
    @Operation(summary = "Add a reply or internal note to a ticket")
    public ResponseEntity<MessageResponse> create(
            @PathVariable Long ticketId,
            @Valid @RequestBody CreateMessageRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(messageService.addMessage(ticketId, request, user.getUsername()));
    }
}
