package com.pattontopdesk.service;

import com.pattontopdesk.dto.request.CreateMessageRequest;
import com.pattontopdesk.dto.response.MessageResponse;
import com.pattontopdesk.entity.Message;
import com.pattontopdesk.entity.Ticket;
import com.pattontopdesk.entity.User;
import com.pattontopdesk.enums.SenderType;
import com.pattontopdesk.exception.ResourceNotFoundException;
import com.pattontopdesk.repository.MessageRepository;
import com.pattontopdesk.repository.TicketRepository;
import com.pattontopdesk.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MessageService {

    private final MessageRepository messageRepository;
    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;

    public List<MessageResponse> findByTicket(Long ticketId) {
        return messageRepository.findByTicketIdOrderByCreatedAtAsc(ticketId)
                .stream().map(this::toResponse).toList();
    }

    public MessageResponse addMessage(Long ticketId, CreateMessageRequest req, String agentEmail) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", ticketId));
        User agent = userRepository.findByEmail(agentEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + agentEmail));

        Message message = Message.builder()
                .ticket(ticket)
                .body(req.getBody())
                .messageType(req.getMessageType())
                .senderType(SenderType.AGENT)
                .senderId(agent.getId())
                .build();
        return toResponse(messageRepository.save(message));
    }

    public MessageResponse toResponse(Message m) {
        String senderName = resolveSenderName(m);
        return MessageResponse.builder()
                .id(m.getId())
                .ticketId(m.getTicket().getId())
                .body(m.getBody())
                .messageType(m.getMessageType())
                .senderType(m.getSenderType())
                .senderId(m.getSenderId())
                .senderName(senderName)
                .createdAt(m.getCreatedAt())
                .build();
    }

    private String resolveSenderName(Message m) {
        if (m.getSenderType() == SenderType.SYSTEM) return "System";
        if (m.getSenderId() == null) return "Unknown";
        return userRepository.findById(m.getSenderId())
                .map(User::getName)
                .orElse("Unknown");
    }
}
