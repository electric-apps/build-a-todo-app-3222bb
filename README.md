# Todo App

A real-time todo application with live sync across all open tabs and clients via Electric SQL.

Generated with [one-shot-electric-app](https://github.com/anthropics/one-shot-electric-app) — an Electric SQL + TanStack DB + shadcn/ui scaffold.

## Prerequisites

- Node.js 22+
- pnpm 9+
- Docker (for local Postgres + Electric)

## Setup

```bash
pnpm install
```

### Environment variables

Copy `.env.example` to `.env` and fill in the values. The scaffold expects:

| Variable | Purpose | How to get it |
|---|---|---|
| `DATABASE_URL` | Postgres connection | Auto-provisioned by `docker compose up` (local) or from your Electric Cloud claim |
| `ELECTRIC_URL` | Electric shape sync endpoint | `http://localhost:3000` (local) or `https://api.electric-sql.cloud` |

## Running

```bash
# Start local infra (Postgres + Electric)
docker compose up -d

# Run migrations
pnpm drizzle-kit migrate

# Start the dev server
pnpm dev
```

App runs at `http://localhost:5174`.

> **Inside the agent sandbox**, `pnpm dev:start` launches Vite behind a Caddy reverse proxy with HTTP/2 multiplexing (avoids the browser's ~6-connection-per-origin SSE cap). Outside the sandbox, `pnpm dev` runs Vite directly.
>
> **Preview URLs** (from the orchestrator output):
> - **HTTPS** `https://localhost:<preview-port>` — primary, with HTTP/2 multiplexing
> - **HTTP** `http://localhost:<http-port>` — fallback if HTTPS cert isn't trusted yet
>
> **HTTPS setup (one-time):** from the Electric Studio repo root run `pnpm trust-cert` and restart your browser. This installs the Caddy CA into your macOS system keychain — after that every preview link loads with a green lock.

## Architecture

- **Sync**: Electric SQL shapes → TanStack DB collections → `useLiveQuery`
- **Mutations**: Optimistic via `collection.insert/update/delete`, reconciled through API routes
- **Forms / UI**: shadcn/ui + Tailwind CSS + lucide-react
- **Validation**: zod/v4

See [`PLAN.md`](./PLAN.md) for the full implementation plan.

## Tests

```bash
pnpm test          # unit + integration tests
pnpm build         # type check + production build
```

## Deploying

The scaffold is dev-oriented. For production deployment patterns, see the [Electric SQL docs](https://electric-sql.com/docs).
