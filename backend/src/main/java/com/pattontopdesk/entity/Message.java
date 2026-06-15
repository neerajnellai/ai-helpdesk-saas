package com.pattontopdesk.entity;

import com.pattontopdesk.enums.MessageType;
import com.pattontopdesk.enums.SenderType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "messages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Message extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id", nullable = false)
    private Ticket ticket;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String body;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private MessageType messageType = MessageType.REPLY;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SenderType senderType;

    // Stores the agent/customer/system entity id depending on senderType
    private Long senderId;
}
