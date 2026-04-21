# PLAN.md — Todo App

## App Description

A real-time todo application where users can create, manage, and track tasks. Todos sync live across all open tabs and clients via Electric SQL.

## User Flows

### Create a Todo
1. User sees the main page with a text input at the top and the todo list below.
2. User types a task title and presses Enter (or clicks Add).
3. The new todo appears immediately (optimistic insert) in the list as uncompleted.

### Complete a Todo
1. User clicks the checkbox next to a todo item.
2. The todo is immediately marked complete with a strikethrough on the title.
3. Change is persisted to Postgres and reflected across all clients.

### Edit a Todo
1. User double-clicks a todo title to enter inline edit mode.
2. User edits the text and presses Enter or clicks away to save.
3. Change is applied optimistically and synced.

### Delete a Todo
1. User hovers over a todo item to reveal a delete button (trash icon).
2. User clicks delete; the todo is removed immediately (optimistic delete).

### Filter Todos
1. Three filter tabs at the bottom of the list: **All**, **Active**, **Completed**.
2. Clicking a tab filters the visible todos client-side.
3. A counter shows the number of active (incomplete) todos.

### Clear Completed
1. A "Clear completed" button is visible when at least one completed todo exists.
2. Clicking it bulk-deletes all completed todos.

## Data Model

```ts
// src/db/schema.ts

import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const todos = pgTable("todos", {
  id:          text("id").primaryKey().default(sql`gen_random_uuid()`),
  title:       text("title").notNull(),
  completed:   boolean("completed").notNull().default(false),
  order:       integer("order").notNull().default(0),
  created_at:  timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at:  timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
```

## Key Technical Decisions

| Problem | Product | Package |
|---|---|---|
| Live-sync todos across clients | Electric SQL shapes | `@electric-sql/client` |
| Client-side reactive queries + optimistic mutations | TanStack DB | `@tanstack/db` + `@tanstack/react-db` |
| Schema definition + migrations | Drizzle ORM | `drizzle-orm` + `drizzle-kit` |
| Full-stack React framework + API routes | TanStack Start | `@tanstack/react-start` |
| UI components | shadcn/ui + Tailwind CSS | `@/components/ui/*` |
| Icons | lucide-react | `lucide-react` |

This is a **Standard CRUD app** — no Durable Streams, no Yjs, no StreamDB needed. Electric shapes handle live sync; TanStack DB handles client-side queries and optimistic mutations.

## Required Skills

The coder must read these intent skills (in node_modules) before writing any code:

### Always required
- `node_modules/@electric-sql/client/skills/electric-new-feature/SKILL.md`
- `node_modules/@tanstack/db/skills/db-core/SKILL.md`
- `node_modules/@tanstack/db/skills/db-core/live-queries/SKILL.md`
- `node_modules/@tanstack/db/skills/db-core/collection-setup/SKILL.md`

## API Routes

All routes defined in `src/routes/api/`:

| Method | Path | Description |
|---|---|---|
| POST | `/api/todos` | Create a new todo |
| PATCH | `/api/todos/$id` | Update a todo (title, completed, order) |
| DELETE | `/api/todos/$id` | Delete a single todo |
| DELETE | `/api/todos` | Bulk-delete all completed todos (query param `?completed=true`) |
| GET | `/api/shape/todos` | Electric shape proxy for the todos table |

## UI Components

- `src/routes/index.tsx` — Main page (SSR disabled, uses live queries)
- `src/components/TodoApp.tsx` — Root container: input bar + list + footer
- `src/components/TodoInput.tsx` — Controlled text input, submits on Enter
- `src/components/TodoList.tsx` — Renders filtered todo items
- `src/components/TodoItem.tsx` — Single row: checkbox, title (inline edit), delete button
- `src/components/TodoFooter.tsx` — Active count, filter tabs (All/Active/Completed), Clear Completed button

## Implementation Tasks

### Phase 0: Infrastructure
- [ ] Provision Postgres + Electric source via Electric CLI (`services create postgres`)
- [ ] Store credentials via `set_secret` and write to `.env`
  (No Durable Streams service needed — this is a standard CRUD app)

### Phase 1: Schema & Migrations
- [ ] Define `todos` table in `src/db/schema.ts` using Drizzle pgTable with UUID PK, title, completed, order, created_at, updated_at
- [ ] Generate and run initial migration with `drizzle-kit generate` + `drizzle-kit migrate`
- [ ] Export typed schema for use in API routes

### Phase 2: Electric Shape Proxy
- [ ] Create `src/routes/api/shape/todos.ts` — proxy route that forwards Electric shape requests for the todos table, injecting auth credentials server-side

### Phase 3: API Mutation Routes
- [ ] `POST /api/todos` — validate with drizzle-zod, insert into Postgres, return the created row
- [ ] `PATCH /api/todos/$id` — validate partial update (title, completed, order), update row, return updated row
- [ ] `DELETE /api/todos/$id` — delete single todo by id
- [ ] `DELETE /api/todos?completed=true` — bulk delete all completed todos

### Phase 4: TanStack DB Collection
- [ ] Set up `todosCollection` in `src/lib/collections.ts` pointing at the Electric shape proxy; include a `parser` for `timestamptz` columns; define a Zod schema for client-side mutations
- [ ] Export the collection for use in components

### Phase 5: UI
- [ ] `src/routes/index.tsx` — disable SSR (`ssr: false`), render `<TodoApp />`
- [ ] `TodoInput` — controlled input with Enter-key submit, calls `todosCollection.insert` optimistically
- [ ] `TodoItem` — checkbox toggles `completed` via `todosCollection.update`; double-click title enables inline edit; hover reveals trash icon that calls `todosCollection.delete`
- [ ] `TodoList` — uses `useLiveQuery` on `todosCollection`, applies client-side filter (all/active/completed), renders `TodoItem` rows
- [ ] `TodoFooter` — shows active item count, three filter tab buttons, "Clear completed" button that calls the bulk-delete API route
- [ ] `TodoApp` — composes all sub-components, holds filter state with `useState`

### Phase 6: Polish
- [ ] Empty state: when there are no todos, show a centered prompt ("What needs to be done?")
- [ ] Keyboard a11y: Escape key cancels inline edit without saving
- [ ] Loading state: show a skeleton or spinner while the Electric shape is initializing
- [ ] Responsive layout: comfortable on mobile (full-width input, adequate tap targets)

### Phase 7: README
- [ ] Write `README.md` with setup instructions, env var descriptions, and how to run

## Parallel Work

### Sequential (must be in order)
1. Phase 0 — Infrastructure (credentials needed before anything else)
2. Phase 1 — Schema + migrations (table must exist before proxy or API routes)
3. Phase 2 — Electric shape proxy (collection depends on this route being available)
4. Phase 4 — TanStack DB collection (depends on proxy route)

### Parallel Group A (after Phase 1 is done)
- [ ] Phase 3 — All four API mutation routes (independent of each other, only depend on schema)

### Parallel Group B (after Phase 4 is done)
- [ ] Phase 5 — All UI components (can be built in parallel once collection is set up)

### Sequential (final)
- Phase 6 — Polish (after UI is in place)
- Phase 7 — README (last step before review request)
