package com.pattontopdesk.repository;

import com.pattontopdesk.entity.Ticket;
import com.pattontopdesk.enums.TicketPriority;
import com.pattontopdesk.enums.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    Page<Ticket> findByStatus(TicketStatus status, Pageable pageable);

    Page<Ticket> findByAssigneeId(Long assigneeId, Pageable pageable);

    Page<Ticket> findByCustomerId(Long customerId, Pageable pageable);

    Page<Ticket> findByTeamId(Long teamId, Pageable pageable);

    Page<Ticket> findByPriority(TicketPriority priority, Pageable pageable);

    long countByStatus(TicketStatus status);

    long countByAssigneeId(Long assigneeId);

    @Query("SELECT t FROM Ticket t WHERE " +
           "(:status IS NULL OR t.status = :status) AND " +
           "(:priority IS NULL OR t.priority = :priority) AND " +
           "(:assigneeId IS NULL OR t.assignee.id = :assigneeId) AND " +
           "(:customerId IS NULL OR t.customer.id = :customerId) AND " +
           "(:teamId IS NULL OR t.team.id = :teamId) AND " +
           "(:q IS NULL OR LOWER(t.subject) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Ticket> filter(
            @Param("status") TicketStatus status,
            @Param("priority") TicketPriority priority,
            @Param("assigneeId") Long assigneeId,
            @Param("customerId") Long customerId,
            @Param("teamId") Long teamId,
            @Param("q") String q,
            Pageable pageable
    );

    @Query("SELECT COUNT(t) FROM Ticket t GROUP BY t.status")
    List<Object[]> countByStatusGrouped();
}
