export type TicketStatus = "NEW" | "TRIAGED" | "IN_PROGRESS" | "BLOCKED" | "RESOLVED";
export type TicketPriority = "P1" | "P2" | "P3" | "P4";

export interface TicketSummary {
  id: number;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  requester: string;
  assignee: string | null;
  queue: string;
  updatedAt: string;
  commentCount: number;
}

export interface Comment {
  id: number;
  author: string;
  body: string;
  createdAt: string;
}

export interface TicketDetail extends Omit<TicketSummary, "commentCount"> {
  description: string;
  createdAt: string;
  comments: Comment[];
}

export interface DeskStats {
  open: number;
  inProgress: number;
  blocked: number;
  resolved: number;
  total: number;
}

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
  requester: string;
  assignee?: string;
  queue: string;
}
