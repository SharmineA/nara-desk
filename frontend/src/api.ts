import { mockApi } from "./mock";
import type {
  CreateTicketInput,
  DeskStats,
  TicketDetail,
  TicketPriority,
  TicketStatus,
  TicketSummary,
} from "./types";

const API = "/api";
let mode: "live" | "mock" | "unknown" = "unknown";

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

async function call<T>(live: () => Promise<T>, mock: () => Promise<T>): Promise<T> {
  if (mode === "mock") {
    return mock();
  }
  try {
    const result = await live();
    mode = "live";
    return result;
  } catch {
    mode = "mock";
    return mock();
  }
}

export const api = {
  usingMock: () => mode === "mock",
  list: () => call(() => request<TicketSummary[]>("/tickets"), () => mockApi.list()),
  get: (id: number) => call(() => request<TicketDetail>(`/tickets/${id}`), () => mockApi.get(id)),
  create: (body: CreateTicketInput) =>
    call(
      () => request<TicketDetail>("/tickets", { method: "POST", body: JSON.stringify(body) }),
      () => mockApi.create(body)
    ),
  update: (
    id: number,
    body: { status?: TicketStatus; priority?: TicketPriority; assignee?: string; queue?: string }
  ) =>
    call(
      () => request<TicketDetail>(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
      () => mockApi.update(id, body)
    ),
  comment: (id: number, author: string, body: string) =>
    call(
      () =>
        request<TicketDetail>(`/tickets/${id}/comments`, {
          method: "POST",
          body: JSON.stringify({ author, body }),
        }),
      () => mockApi.comment(id, author, body)
    ),
  stats: () => call(() => request<DeskStats>("/stats"), () => mockApi.stats()),
};
