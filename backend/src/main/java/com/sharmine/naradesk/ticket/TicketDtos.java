package com.sharmine.naradesk.ticket;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class TicketDtos {

    private TicketDtos() {
    }

    public record CreateTicketRequest(
            @NotBlank @Size(max = 160) String title,
            @NotBlank @Size(max = 4000) String description,
            @NotNull TicketPriority priority,
            @NotBlank String requester,
            String assignee,
            @NotBlank String queue
    ) {
    }

    public record UpdateTicketRequest(
            TicketStatus status,
            TicketPriority priority,
            String assignee,
            String queue
    ) {
    }

    public record AddCommentRequest(
            @NotBlank String author,
            @NotBlank @Size(max = 2000) String body
    ) {
    }

    public record CommentResponse(Long id, String author, String body, Instant createdAt) {
        static CommentResponse from(TicketComment comment) {
            return new CommentResponse(
                    comment.getId(),
                    comment.getAuthor(),
                    comment.getBody(),
                    comment.getCreatedAt()
            );
        }
    }

    public record TicketSummary(
            Long id,
            String title,
            TicketStatus status,
            TicketPriority priority,
            String requester,
            String assignee,
            String queue,
            Instant updatedAt,
            int commentCount
    ) {
        static TicketSummary from(Ticket ticket) {
            return new TicketSummary(
                    ticket.getId(),
                    ticket.getTitle(),
                    ticket.getStatus(),
                    ticket.getPriority(),
                    ticket.getRequester(),
                    ticket.getAssignee(),
                    ticket.getQueue(),
                    ticket.getUpdatedAt(),
                    ticket.getComments().size()
            );
        }
    }

    public record TicketDetail(
            Long id,
            String title,
            String description,
            TicketStatus status,
            TicketPriority priority,
            String requester,
            String assignee,
            String queue,
            Instant createdAt,
            Instant updatedAt,
            List<CommentResponse> comments
    ) {
        static TicketDetail from(Ticket ticket) {
            return new TicketDetail(
                    ticket.getId(),
                    ticket.getTitle(),
                    ticket.getDescription(),
                    ticket.getStatus(),
                    ticket.getPriority(),
                    ticket.getRequester(),
                    ticket.getAssignee(),
                    ticket.getQueue(),
                    ticket.getCreatedAt(),
                    ticket.getUpdatedAt(),
                    ticket.getComments().stream().map(CommentResponse::from).toList()
            );
        }
    }

    public record DeskStats(long open, long inProgress, long blocked, long resolved, long total) {
    }
}
