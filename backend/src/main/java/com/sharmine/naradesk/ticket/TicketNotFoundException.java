package com.sharmine.naradesk.ticket;

public class TicketNotFoundException extends RuntimeException {

    public TicketNotFoundException(Long id) {
        super("Ticket %d was not found".formatted(id));
    }
}
