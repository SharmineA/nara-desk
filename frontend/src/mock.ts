import type {
  CreateTicketInput,
  DeskStats,
  TicketDetail,
  TicketPriority,
  TicketStatus,
  TicketSummary,
} from "./types";

interface StoreTicket extends TicketDetail {
  commentCount: number;
}

const now = () => new Date().toISOString();

const tickets: StoreTicket[] = [
  {
    id: 1,
    title: "VPN drops on the Caloocan office circuit",
    description:
      "Finance cannot stay on the VPN for more than ten minutes. The FortiClient log shows TLS handshake timeouts after the ISP failover at 08:12.",
    status: "IN_PROGRESS",
    priority: "P1",
    requester: "Rica Santos",
    assignee: "Sharmine Alquiza",
    queue: "network",
    createdAt: now(),
    updatedAt: now(),
    comments: [
      {
        id: 1,
        author: "Sharmine Alquiza",
        body: "Checked the ISP modem. Packet loss is 12% on the backup link. Opening a ticket with PLDT and moving payroll users to the LTE failover.",
        createdAt: now(),
      },
    ],
    commentCount: 1,
  },
  {
    id: 2,
    title: "Leave portal 500s after the Spring Boot upgrade",
    description:
      "POST /api/leaves returns 500 for employees with a pending overtime request. Stack trace points to a null LocalDate on the approval DTO.",
    status: "TRIAGED",
    priority: "P2",
    requester: "Jonah Cruz",
    assignee: "Sharmine Alquiza",
    queue: "apps",
    createdAt: now(),
    updatedAt: now(),
    comments: [
      {
        id: 2,
        author: "Sharmine Alquiza",
        body: "Reproduced on staging. The mapper drops approvedOn when the request is still pending. Fix is in review.",
        createdAt: now(),
      },
    ],
    commentCount: 1,
  },
  {
    id: 3,
    title: "New hire laptops missing BitLocker recovery keys",
    description:
      "Three onboarding machines from last Friday never escrowed recovery keys to Azure AD. Helpdesk cannot recover a drive if one of them fails.",
    status: "NEW",
    priority: "P2",
    requester: "HR Operations",
    assignee: null,
    queue: "endpoint",
    createdAt: now(),
    updatedAt: now(),
    comments: [],
    commentCount: 0,
  },
];

let nextId = 4;
let nextComment = 3;

function summary(ticket: StoreTicket): TicketSummary {
  return {
    id: ticket.id,
    title: ticket.title,
    status: ticket.status,
    priority: ticket.priority,
    requester: ticket.requester,
    assignee: ticket.assignee,
    queue: ticket.queue,
    updatedAt: ticket.updatedAt,
    commentCount: ticket.comments.length,
  };
}

export const mockApi = {
  async list() {
    return [...tickets]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(summary);
  },
  async get(id: number) {
    const ticket = tickets.find((item) => item.id === id);
    if (!ticket) throw new Error("not found");
    return structuredClone(ticket);
  },
  async create(body: CreateTicketInput) {
    const ticket: StoreTicket = {
      id: nextId++,
      title: body.title,
      description: body.description,
      status: "NEW",
      priority: body.priority,
      requester: body.requester,
      assignee: body.assignee || null,
      queue: body.queue,
      createdAt: now(),
      updatedAt: now(),
      comments: [],
      commentCount: 0,
    };
    tickets.unshift(ticket);
    return structuredClone(ticket);
  },
  async update(
    id: number,
    body: { status?: TicketStatus; priority?: TicketPriority; assignee?: string; queue?: string }
  ) {
    const ticket = tickets.find((item) => item.id === id);
    if (!ticket) throw new Error("not found");
    if (body.status) ticket.status = body.status;
    if (body.priority) ticket.priority = body.priority;
    if (body.assignee !== undefined) ticket.assignee = body.assignee || null;
    if (body.queue) ticket.queue = body.queue;
    ticket.updatedAt = now();
    return structuredClone(ticket);
  },
  async comment(id: number, author: string, body: string) {
    const ticket = tickets.find((item) => item.id === id);
    if (!ticket) throw new Error("not found");
    ticket.comments.push({ id: nextComment++, author, body, createdAt: now() });
    if (ticket.status === "NEW") ticket.status = "TRIAGED";
    ticket.updatedAt = now();
    return structuredClone(ticket);
  },
  async stats(): Promise<DeskStats> {
    const open = tickets.filter((t) => t.status === "NEW" || t.status === "TRIAGED").length;
    const inProgress = tickets.filter((t) => t.status === "IN_PROGRESS").length;
    const blocked = tickets.filter((t) => t.status === "BLOCKED").length;
    const resolved = tickets.filter((t) => t.status === "RESOLVED").length;
    return { open, inProgress, blocked, resolved, total: tickets.length };
  },
};
