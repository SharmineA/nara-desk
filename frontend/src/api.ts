import type {
  CreateTicketInput,
  DeskStats,
  TicketDetail,
  TicketPriority,
  TicketStatus,
  TicketSummary,
} from "./types";

const API = "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  list: () => request<TicketSummary[]>("/tickets"),
  get: (id: number) => request<TicketDetail>(`/tickets/${id}`),
  create: (body: CreateTicketInput) =>
    request<TicketDetail>("/tickets", { method: "POST", body: JSON.stringify(body) }),
  update: (
    id: number,
    body: { status?: TicketStatus; priority?: TicketPriority; assignee?: string; queue?: string }
  ) => request<TicketDetail>(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  comment: (id: number, author: string, body: string) =>
    request<TicketDetail>(`/tickets/${id}/comments`, {
      method: "POST",
      body: JSON.stringify({ author, body }),
    }),
  stats: () => request<DeskStats>("/stats"),
};
