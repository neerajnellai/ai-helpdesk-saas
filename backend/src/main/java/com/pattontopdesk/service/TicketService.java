package com.pattontopdesk.service;

import com.pattontopdesk.dto.request.CreateTicketRequest;
import com.pattontopdesk.dto.request.UpdateTicketRequest;
import com.pattontopdesk.dto.response.PageResponse;
import com.pattontopdesk.dto.response.TagResponse;
import com.pattontopdesk.dto.response.TicketResponse;
import com.pattontopdesk.entity.Tag;
import com.pattontopdesk.entity.Ticket;
import com.pattontopdesk.entity.User;
import com.pattontopdesk.enums.MessageType;
import com.pattontopdesk.enums.SenderType;
import com.pattontopdesk.enums.TicketPriority;
import com.pattontopdesk.enums.TicketStatus;
import com.pattontopdesk.exception.ResourceNotFoundException;
import com.pattontopdesk.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TicketService {

    private final TicketRepository ticketRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final TagRepository tagRepository;
    private final MessageRepository messageRepository;
    private final CustomerService customerService;
    private final UserService userService;
    private final TeamService teamService;
    private final MessageService messageService;
    private final TagService tagService;

    public PageResponse<TicketResponse> filter(
            TicketStatus status, TicketPriority priority,
            Long assigneeId, Long customerId, Long teamId,
            String q, Pageable pageable) {

        Page<Ticket> page = ticketRepository.filter(status, priority, assigneeId, customerId, teamId, q, pageable);
        return PageResponse.<TicketResponse>builder()
                .content(page.getContent().stream().map(t -> toResponse(t, false)).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    public TicketResponse findById(Long id) {
        return toResponse(getTicket(id), true);
    }

    public TicketResponse create(CreateTicketRequest req, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + creatorEmail));

        Set<Tag> tags = resolveTags(req.getTagIds());

        Ticket ticket = Ticket.builder()
                .subject(req.getSubject())
                .description(req.getDescription())
                .customer(customerRepository.findById(req.getCustomerId())
                        .orElseThrow(() -> new ResourceNotFoundException("Customer", req.getCustomerId())))
                .priority(req.getPriority() != null ? req.getPriority() : TicketPriority.MEDIUM)
                .channel(req.getChannel())
                .assignee(req.getAssigneeId() != null
                        ? userRepository.findById(req.getAssigneeId()).orElse(null) : null)
                .team(req.getTeamId() != null
                        ? teamRepository.findById(req.getTeamId()).orElse(null) : null)
                .tags(tags)
                .dueAt(req.getDueAt())
                .build();

        ticket = ticketRepository.save(ticket);

        // Auto-add an activity message
        addActivity(ticket, "Ticket created by " + creator.getName());

        return toResponse(ticket, false);
    }

    public TicketResponse update(Long id, UpdateTicketRequest req, String editorEmail) {
        Ticket ticket = getTicket(id);
        User editor = userRepository.findByEmail(editorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + editorEmail));

        if (req.getSubject() != null) ticket.setSubject(req.getSubject());
        if (req.getDescription() != null) ticket.setDescription(req.getDescription());
        if (req.getPriority() != null) ticket.setPriority(req.getPriority());
        if (req.getDueAt() != null) ticket.setDueAt(req.getDueAt());

        if (req.getStatus() != null && req.getStatus() != ticket.getStatus()) {
            TicketStatus prev = ticket.getStatus();
            ticket.setStatus(req.getStatus());
            if (req.getStatus() == TicketStatus.RESOLVED) ticket.setResolvedAt(Instant.now());
            addActivity(ticket, editor.getName() + " changed status from " + prev + " to " + req.getStatus());
        }

        if (req.getAssigneeId() != null) {
            User newAssignee = userRepository.findById(req.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", req.getAssigneeId()));
            ticket.setAssignee(newAssignee);
            addActivity(ticket, editor.getName() + " assigned ticket to " + newAssignee.getName());
        }

        if (req.getTeamId() != null) {
            ticket.setTeam(teamRepository.findById(req.getTeamId())
                    .orElseThrow(() -> new ResourceNotFoundException("Team", req.getTeamId())));
        }

        if (req.getTagIds() != null) {
            ticket.setTags(resolveTags(req.getTagIds()));
        }

        return toResponse(ticketRepository.save(ticket), false);
    }

    public void delete(Long id) {
        if (!ticketRepository.existsById(id)) throw new ResourceNotFoundException("Ticket", id);
        ticketRepository.deleteById(id);
    }

    // Counts by status for the dashboard
    public java.util.Map<TicketStatus, Long> getCounts() {
        java.util.Map<TicketStatus, Long> counts = new java.util.EnumMap<>(TicketStatus.class);
        for (TicketStatus s : TicketStatus.values()) counts.put(s, ticketRepository.countByStatus(s));
        return counts;
    }

    public TicketResponse toResponse(Ticket t, boolean includeMessages) {
        Set<TagResponse> tagResponses = t.getTags().stream()
                .map(tagService::toResponse)
                .collect(Collectors.toSet());

        return TicketResponse.builder()
                .id(t.getId())
                .subject(t.getSubject())
                .description(t.getDescription())
                .status(t.getStatus())
                .priority(t.getPriority())
                .channel(t.getChannel())
                .customer(t.getCustomer() != null ? customerService.toResponse(t.getCustomer()) : null)
                .assignee(t.getAssignee() != null ? userService.toResponse(t.getAssignee()) : null)
                .team(t.getTeam() != null ? teamService.toResponse(t.getTeam()) : null)
                .tags(tagResponses)
                .messages(includeMessages
                        ? messageRepository.findByTicketIdOrderByCreatedAtAsc(t.getId())
                                .stream().map(messageService::toResponse).toList()
                        : null)
                .messageCount(messageRepository.countByTicketId(t.getId()))
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .resolvedAt(t.getResolvedAt())
                .dueAt(t.getDueAt())
                .build();
    }

    private void addActivity(Ticket ticket, String text) {
        com.pattontopdesk.entity.Message activity = com.pattontopdesk.entity.Message.builder()
                .ticket(ticket)
                .body(text)
                .messageType(MessageType.ACTIVITY)
                .senderType(SenderType.SYSTEM)
                .build();
        messageRepository.save(activity);
    }

    private Set<Tag> resolveTags(Set<Long> tagIds) {
        if (tagIds == null || tagIds.isEmpty()) return new HashSet<>();
        return new HashSet<>(tagRepository.findByIdIn(tagIds));
    }

    private Ticket getTicket(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", id));
    }
}
