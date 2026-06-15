package com.pattontopdesk.controller;

import com.pattontopdesk.dto.request.CreateTicketRequest;
import com.pattontopdesk.dto.request.UpdateTicketRequest;
import com.pattontopdesk.dto.response.PageResponse;
import com.pattontopdesk.dto.response.TicketResponse;
import com.pattontopdesk.enums.TicketPriority;
import com.pattontopdesk.enums.TicketStatus;
import com.pattontopdesk.service.TicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
@Tag(name = "Tickets")
public class TicketController {

    private final TicketService ticketService;

    @GetMapping
    @Operation(summary = "List tickets — filterable by status, priority, assignee, customer, team, and search query")
    public ResponseEntity<PageResponse<TicketResponse>> list(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) TicketPriority priority,
            @RequestParam(required = false) Long assigneeId,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) Long teamId,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ticketService.filter(status, priority, assigneeId, customerId, teamId, q,
                PageRequest.of(page, size, Sort.by("createdAt").descending())));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a ticket with its full conversation thread")
    public ResponseEntity<TicketResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.findById(id));
    }

    @PostMapping
    @Operation(summary = "Create a ticket")
    public ResponseEntity<TicketResponse> create(
            @Valid @RequestBody CreateTicketRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ticketService.create(request, user.getUsername()));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a ticket (status, assignee, priority, tags…)")
    public ResponseEntity<TicketResponse> update(
            @PathVariable Long id,
            @RequestBody UpdateTicketRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(ticketService.update(id, request, user.getUsername()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a ticket (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        ticketService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/counts")
    @Operation(summary = "Get ticket counts grouped by status — for the dashboard")
    public ResponseEntity<Map<TicketStatus, Long>> counts() {
        return ResponseEntity.ok(ticketService.getCounts());
    }
}
