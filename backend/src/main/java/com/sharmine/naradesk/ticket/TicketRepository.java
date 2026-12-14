package com.sharmine.naradesk.ticket;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findAllByOrderByUpdatedAtDesc();

    long countByStatus(TicketStatus status);
}
