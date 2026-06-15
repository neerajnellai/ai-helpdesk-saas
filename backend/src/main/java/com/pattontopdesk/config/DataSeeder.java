package com.pattontopdesk.config;

import com.pattontopdesk.entity.*;
import com.pattontopdesk.enums.*;
import com.pattontopdesk.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataSeeder {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final TeamRepository teamRepository;
    private final TagRepository tagRepository;
    private final TicketRepository ticketRepository;
    private final MessageRepository messageRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner seed() {
        return args -> {
            if (userRepository.count() > 0) return; // already seeded

            log.info("Seeding initial data…");

            // Teams
            Team support = teamRepository.save(Team.builder().name("Support").description("Tier-1 support").build());
            Team engineering = teamRepository.save(Team.builder().name("Engineering").description("Technical escalations").build());

            // Users
            User admin = userRepository.save(User.builder()
                    .email("neeraj@pattontopdesk.com")
                    .password(passwordEncoder.encode("admin123"))
                    .name("Neeraj")
                    .role(UserRole.ADMIN)
                    .team(support)
                    .build());

            User agent = userRepository.save(User.builder()
                    .email("agent@pattontopdesk.com")
                    .password(passwordEncoder.encode("agent123"))
                    .name("Support Agent")
                    .role(UserRole.AGENT)
                    .team(support)
                    .build());

            // Customers
            Customer alice = customerRepository.save(Customer.builder()
                    .email("alice@globalcorp.com").name("Alice Nguyen").company("GlobalCorp").build());
            Customer bob = customerRepository.save(Customer.builder()
                    .email("bob@velocity.io").name("Bob Chen").company("Velocity Inc.").build());
            Customer carol = customerRepository.save(Customer.builder()
                    .email("carol@orionlabs.dev").name("Carol Martinez").company("Orion Labs").build());

            // Tags
            Tag billing = tagRepository.save(Tag.builder().name("billing").color("#f59e0b").build());
            Tag auth = tagRepository.save(Tag.builder().name("auth").color("#ef4444").build());
            Tag api = tagRepository.save(Tag.builder().name("api").color("#6366f1").build());

            // Tickets
            Ticket t1 = ticketRepository.save(Ticket.builder()
                    .subject("Login issue in North America region")
                    .description("Users in NA cannot log in after the latest deployment.")
                    .status(TicketStatus.OPEN)
                    .priority(TicketPriority.HIGH)
                    .channel(TicketChannel.EMAIL)
                    .customer(alice)
                    .assignee(agent)
                    .team(support)
                    .tags(java.util.Set.of(auth))
                    .build());

            messageRepository.save(Message.builder()
                    .ticket(t1).body("Hi, our users in NA cannot log in since 3 AM UTC.")
                    .messageType(MessageType.REPLY).senderType(SenderType.CUSTOMER).senderId(alice.getId()).build());
            messageRepository.save(Message.builder()
                    .ticket(t1).body("Ticket created by Neeraj")
                    .messageType(MessageType.ACTIVITY).senderType(SenderType.SYSTEM).build());

            Ticket t2 = ticketRepository.save(Ticket.builder()
                    .subject("Refund request for order #8842")
                    .description("Double charge on invoice #8842, requesting refund.")
                    .status(TicketStatus.RESOLVED)
                    .priority(TicketPriority.MEDIUM)
                    .channel(TicketChannel.CHAT)
                    .customer(bob)
                    .assignee(admin)
                    .team(support)
                    .tags(java.util.Set.of(billing))
                    .build());

            Ticket t3 = ticketRepository.save(Ticket.builder()
                    .subject("API rate limit clarification")
                    .description("What are the rate limits for the REST API on the Pro plan?")
                    .status(TicketStatus.OPEN)
                    .priority(TicketPriority.LOW)
                    .channel(TicketChannel.API)
                    .customer(carol)
                    .team(engineering)
                    .tags(java.util.Set.of(api))
                    .build());

            log.info("Seed complete — 2 users, 3 customers, 3 tickets created.");
        };
    }
}
