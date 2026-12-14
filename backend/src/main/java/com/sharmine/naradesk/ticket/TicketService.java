package com.sharmine.naradesk.ticket;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TicketService {

    private final TicketRepository tickets;

    public TicketService(TicketRepository tickets) {
        this.tickets = tickets;
    }

    @Transactional(readOnly = true)
    public List<TicketDtos.TicketSummary> list() {
        return tickets.findAllByOrderByUpdatedAtDesc().stream()
                .map(TicketDtos.TicketSummary::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketDtos.TicketDetail get(Long id) {
        return TicketDtos.TicketDetail.from(require(id));
    }

    @Transactional
    public TicketDtos.TicketDetail create(TicketDtos.CreateTicketRequest request) {
        Ticket ticket = new Ticket();
        ticket.setTitle(request.title().trim());
        ticket.setDescription(request.description().trim());
        ticket.setPriority(request.priority());
        ticket.setRequester(request.requester().trim());
        ticket.setAssignee(blankToNull(request.assignee()));
        ticket.setQueue(request.queue().trim());
        ticket.setStatus(TicketStatus.NEW);
        return TicketDtos.TicketDetail.from(tickets.save(ticket));
    }

    @Transactional
    public TicketDtos.TicketDetail update(Long id, TicketDtos.UpdateTicketRequest request) {
        Ticket ticket = require(id);
        if (request.status() != null) {
            ticket.setStatus(request.status());
        }
        if (request.priority() != null) {
            ticket.setPriority(request.priority());
        }
        if (request.assignee() != null) {
            ticket.setAssignee(blankToNull(request.assignee()));
        }
        if (request.queue() != null && !request.queue().isBlank()) {
            ticket.setQueue(request.queue().trim());
        }
        return TicketDtos.TicketDetail.from(ticket);
    }

    @Transactional
    public TicketDtos.TicketDetail addComment(Long id, TicketDtos.AddCommentRequest request) {
        Ticket ticket = require(id);
        TicketComment comment = new TicketComment();
        comment.setAuthor(request.author().trim());
        comment.setBody(request.body().trim());
        ticket.addComment(comment);
        if (ticket.getStatus() == TicketStatus.NEW) {
            ticket.setStatus(TicketStatus.TRIAGED);
        }
        return TicketDtos.TicketDetail.from(ticket);
    }

    @Transactional(readOnly = true)
    public TicketDtos.DeskStats stats() {
        long newCount = tickets.countByStatus(TicketStatus.NEW);
        long triaged = tickets.countByStatus(TicketStatus.TRIAGED);
        long inProgress = tickets.countByStatus(TicketStatus.IN_PROGRESS);
        long blocked = tickets.countByStatus(TicketStatus.BLOCKED);
        long resolved = tickets.countByStatus(TicketStatus.RESOLVED);
        return new TicketDtos.DeskStats(
                newCount + triaged,
                inProgress,
                blocked,
                resolved,
                newCount + triaged + inProgress + blocked + resolved
        );
    }

    private Ticket require(Long id) {
        return tickets.findById(id).orElseThrow(() -> new TicketNotFoundException(id));
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
