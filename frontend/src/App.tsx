import { FormEvent, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import type {
  DeskStats,
  TicketDetail,
  TicketPriority,
  TicketStatus,
  TicketSummary,
} from "./types";

const STATUSES: TicketStatus[] = ["NEW", "TRIAGED", "IN_PROGRESS", "BLOCKED", "RESOLVED"];
const PRIORITIES: TicketPriority[] = ["P1", "P2", "P3", "P4"];

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function App() {
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [stats, setStats] = useState<DeskStats | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<TicketDetail | null>(null);
  const [filter, setFilter] = useState<"all" | TicketStatus>("all");
  const [error, setError] = useState<string | null>(null);
  const [composer, setComposer] = useState(false);
  const [comment, setComment] = useState("");

  async function refresh() {
    try {
      const [nextTickets, nextStats] = await Promise.all([api.list(), api.stats()]);
      setTickets(nextTickets);
      setStats(nextStats);
      if (selectedId) {
        setDetail(await api.get(selectedId));
      }
      setError(
        api.usingMock()
          ? "Spring Boot is not running on port 8080. This console is using sample tickets."
          : null
      );
    } catch {
      setError("The desk could not load tickets.");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    void api.get(selectedId).then(setDetail).catch(() => setDetail(null));
  }, [selectedId]);

  const visible = useMemo(
    () => (filter === "all" ? tickets : tickets.filter((ticket) => ticket.status === filter)),
    [tickets, filter]
  );

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const created = await api.create({
      title: String(form.get("title")),
      description: String(form.get("description")),
      priority: String(form.get("priority")) as TicketPriority,
      requester: String(form.get("requester")),
      assignee: String(form.get("assignee") || "") || undefined,
      queue: String(form.get("queue")),
    });
    setComposer(false);
    setSelectedId(created.id);
    await refresh();
  }

  async function onStatus(status: TicketStatus) {
    if (!detail) return;
    setDetail(await api.update(detail.id, { status }));
    await refresh();
  }

  async function onComment(event: FormEvent) {
    event.preventDefault();
    if (!detail || !comment.trim()) return;
    setDetail(await api.comment(detail.id, "Sharmine Alquiza", comment.trim()));
    setComment("");
    await refresh();
  }

  return (
    <div className="shell">
      <aside>
        <p className="eyebrow">Internal tools</p>
        <h1>Nara Desk</h1>
        <p className="lede">
          Route, triage, and close IT tickets without bouncing between email threads.
        </p>
        <div className="stats">
          <Stat label="Open" value={stats?.open ?? "–"} />
          <Stat label="In progress" value={stats?.inProgress ?? "–"} />
          <Stat label="Blocked" value={stats?.blocked ?? "–"} />
          <Stat label="Resolved" value={stats?.resolved ?? "–"} />
        </div>
        <button className="primary" onClick={() => setComposer(true)}>
          New ticket
        </button>
      </aside>

      <main>
        {error && <div className="banner">{error}</div>}
        <header className="toolbar">
          <div className="filters">
            <button className={filter === "all" ? "chip on" : "chip"} onClick={() => setFilter("all")}>
              All
            </button>
            {STATUSES.map((status) => (
              <button
                key={status}
                className={filter === status ? "chip on" : "chip"}
                onClick={() => setFilter(status)}
              >
                {status.replace("_", " ")}
              </button>
            ))}
          </div>
          <span className="count">{visible.length} tickets</span>
        </header>

        <section className="workspace">
          <ul className="queue">
            {visible.map((ticket) => (
              <li key={ticket.id}>
                <button
                  className={ticket.id === selectedId ? "row selected" : "row"}
                  onClick={() => setSelectedId(ticket.id)}
                >
                  <span className={`priority ${ticket.priority}`}>{ticket.priority}</span>
                  <div>
                    <strong>{ticket.title}</strong>
                    <p>
                      {ticket.queue} · {ticket.requester}
                      {ticket.assignee ? ` → ${ticket.assignee}` : " · unassigned"}
                    </p>
                  </div>
                  <em>{ticket.status.replace("_", " ")}</em>
                </button>
              </li>
            ))}
          </ul>

          <article className="detail">
            {!detail && <p className="empty">Select a ticket to read the thread.</p>}
            {detail && (
              <>
                <p className="meta">
                  #{detail.id} · {detail.queue} · updated {formatWhen(detail.updatedAt)}
                </p>
                <h2>{detail.title}</h2>
                <p className="body">{detail.description}</p>
                <p className="people">
                  {detail.requester} requested this
                  {detail.assignee ? ` · assigned to ${detail.assignee}` : " · no assignee"}
                </p>
                <div className="status-row">
                  {STATUSES.map((status) => (
                    <button
                      key={status}
                      className={detail.status === status ? "chip on" : "chip"}
                      onClick={() => void onStatus(status)}
                    >
                      {status.replace("_", " ")}
                    </button>
                  ))}
                </div>
                <ol className="thread">
                  {detail.comments.map((item) => (
                    <li key={item.id}>
                      <strong>{item.author}</strong>
                      <span>{formatWhen(item.createdAt)}</span>
                      <p>{item.body}</p>
                    </li>
                  ))}
                </ol>
                <form className="comment" onSubmit={(event) => void onComment(event)}>
                  <textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Add a note for the next person on this ticket"
                    rows={3}
                  />
                  <button className="primary" type="submit">
                    Post note
                  </button>
                </form>
              </>
            )}
          </article>
        </section>
      </main>

      {composer && (
        <div className="overlay" onClick={() => setComposer(false)}>
          <form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={(event) => void onCreate(event)}>
            <h3>Open a ticket</h3>
            <label>
              Title
              <input name="title" required placeholder="What broke?" />
            </label>
            <label>
              Description
              <textarea name="description" required rows={4} placeholder="What did you try, and who is blocked?" />
            </label>
            <div className="split">
              <label>
                Priority
                <select name="priority" defaultValue="P3">
                  {PRIORITIES.map((priority) => (
                    <option key={priority}>{priority}</option>
                  ))}
                </select>
              </label>
              <label>
                Queue
                <input name="queue" required defaultValue="apps" />
              </label>
            </div>
            <div className="split">
              <label>
                Requester
                <input name="requester" required defaultValue="Sharmine Alquiza" />
              </label>
              <label>
                Assignee
                <input name="assignee" placeholder="Optional" />
              </label>
            </div>
            <div className="actions">
              <button type="button" className="ghost" onClick={() => setComposer(false)}>
                Cancel
              </button>
              <button className="primary" type="submit">
                Create ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
