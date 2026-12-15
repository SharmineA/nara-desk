# Nara Desk

Live console: https://sharminea.github.io/nara-desk/

Internal IT helpdesk I use to practice the same shape of work I do on product teams: a Spring Boot ticket API, a React TypeScript console, and a queue a dispatcher can actually work.

Tickets move through NEW, TRIAGED, IN_PROGRESS, BLOCKED, and RESOLVED. Agents can reassign, change priority, and leave a thread so the next person does not have to reconstruct the story from Slack.

## Stack

- Java 21, Spring Boot 3.4, Spring Data JPA, H2
- React 18, TypeScript, Vite
- REST JSON API on `http://localhost:8080`

## Run

Backend:

```
cd backend
mvn spring-boot:run
```

Frontend:

```
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` to the Spring Boot app. If the API is down, the console falls back to sample tickets so the UI still runs.

## API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/tickets` | Queue, newest activity first |
| GET | `/api/tickets/{id}` | Ticket plus comment thread |
| POST | `/api/tickets` | Open a ticket |
| PATCH | `/api/tickets/{id}` | Status, priority, assignee, queue |
| POST | `/api/tickets/{id}/comments` | Add a note; NEW tickets move to TRIAGED |
| GET | `/api/stats` | Open / in progress / blocked / resolved counts |

Seed data loads five tickets from a Caloocan office network, a leave-portal regression, BitLocker escrow, a staging cert, and a closed printer job.
