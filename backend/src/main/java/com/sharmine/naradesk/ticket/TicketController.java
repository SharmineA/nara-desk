package com.sharmine.naradesk.ticket;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class TicketController {

    private final TicketService tickets;

    public TicketController(TicketService tickets) {
        this.tickets = tickets;
    }

    @GetMapping("/tickets")
    public List<TicketDtos.TicketSummary> list() {
        return tickets.list();
    }

    @GetMapping("/tickets/{id}")
    public TicketDtos.TicketDetail get(@PathVariable Long id) {
        return tickets.get(id);
    }

    @PostMapping("/tickets")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketDtos.TicketDetail create(@Valid @RequestBody TicketDtos.CreateTicketRequest request) {
        return tickets.create(request);
    }

    @PatchMapping("/tickets/{id}")
    public TicketDtos.TicketDetail update(
            @PathVariable Long id,
            @RequestBody TicketDtos.UpdateTicketRequest request
    ) {
        return tickets.update(id, request);
    }

    @PostMapping("/tickets/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketDtos.TicketDetail comment(
            @PathVariable Long id,
            @Valid @RequestBody TicketDtos.AddCommentRequest request
    ) {
        return tickets.addComment(id, request);
    }

    @GetMapping("/stats")
    public TicketDtos.DeskStats stats() {
        return tickets.stats();
    }
}
