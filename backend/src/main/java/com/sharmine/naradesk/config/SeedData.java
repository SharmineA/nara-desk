package com.sharmine.naradesk.config;

import com.sharmine.naradesk.ticket.Ticket;
import com.sharmine.naradesk.ticket.TicketComment;
import com.sharmine.naradesk.ticket.TicketPriority;
import com.sharmine.naradesk.ticket.TicketRepository;
import com.sharmine.naradesk.ticket.TicketStatus;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class SeedData implements ApplicationRunner {

    private final TicketRepository tickets;

    public SeedData(TicketRepository tickets) {
        this.tickets = tickets;
    }

    @Override
    public void run(ApplicationArguments args) {
        tickets.save(ticket(
                "VPN drops on the Caloocan office circuit",
                "Finance cannot stay on the VPN for more than ten minutes. The FortiClient log shows TLS handshake timeouts after the ISP failover at 08:12.",
                TicketStatus.IN_PROGRESS,
                TicketPriority.P1,
                "Rica Santos",
                "Sharmine Alquiza",
                "network",
                "Checked the ISP modem. Packet loss is 12% on the backup link. Opening a ticket with PLDT and moving payroll users to the LTE failover."
        ));
        tickets.save(ticket(
                "Leave portal 500s after the Spring Boot upgrade",
                "POST /api/leaves returns 500 for employees with a pending overtime request. Stack trace points to a null LocalDate on the approval DTO.",
                TicketStatus.TRIAGED,
                TicketPriority.P2,
                "Jonah Cruz",
                "Sharmine Alquiza",
                "apps",
                "Reproduced on staging. The mapper drops approvedOn when the request is still pending. Fix is in review."
        ));
        tickets.save(ticket(
                "New hire laptops missing BitLocker recovery keys",
                "Three onboarding machines from last Friday never escrowed recovery keys to Azure AD. Helpdesk cannot recover a drive if one of them fails.",
                TicketStatus.NEW,
                TicketPriority.P2,
                "HR Operations",
                null,
                "endpoint",
                null
        ));
        tickets.save(ticket(
                "Staging RDS certificate expired",
                "The React admin app cannot talk to the catalog API on staging. Browser console shows ERR_CERT_DATE_INVALID for api-staging.nara.internal.",
                TicketStatus.BLOCKED,
                TicketPriority.P2,
                "QA Guild",
                "Sharmine Alquiza",
                "platform",
                "Waiting on the ACM renewal. DNS validation record is in the infra PR."
        ));
        tickets.save(ticket(
                "Printer queue stuck on 4th floor",
                "HR shared printer will not clear jobs. Restarting the spooler did not help.",
                TicketStatus.RESOLVED,
                TicketPriority.P4,
                "Mara Villanueva",
                "Desk Duty",
                "endpoint",
                "Cleared a jammed tray and reset the queue. Test page printed."
        ));
    }

    private static Ticket ticket(
            String title,
            String description,
            TicketStatus status,
            TicketPriority priority,
            String requester,
            String assignee,
            String queue,
            String comment
    ) {
        Ticket ticket = new Ticket();
        ticket.setTitle(title);
        ticket.setDescription(description);
        ticket.setStatus(status);
        ticket.setPriority(priority);
        ticket.setRequester(requester);
        ticket.setAssignee(assignee);
        ticket.setQueue(queue);
        if (comment != null) {
            TicketComment note = new TicketComment();
            note.setAuthor(assignee == null ? "Nara Desk" : assignee);
            note.setBody(comment);
            ticket.addComment(note);
        }
        return ticket;
    }
}
