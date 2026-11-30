# Project brief: LinkedIn Graphics (content studio)
Last updated: 2026-11-30

## Product
- What it is: Flovet's personal content studio: post graphics (HTML templates rendered to PNG/PDF) plus a local dashboard to plan, review and approve posts.
- Users: Flovet only. Builds a personal brand on LinkedIn, X and Bluesky.
- Core loop: Claude (in chat) researches a topic, writes `posts/<date-slug>/social.md` and builds the graphics → Flovet opens the dashboard, reads each draft, edits, approves → copies the text and posts by hand → marks it posted.
- Differentiator: the AI is Claude in chat, working on the same files the dashboard reads. No AI in the app.

## Current milestone
- Goal: dashboard with week view, month view and an all-posts overview; edit, copy, approve.
- Out of scope: AI in the app, logins, database, publishing via APIs, automatic performance tracking (fields exist, entered by hand).

## Stack
- Graphics: `render.mjs` (Playwright), `system/`, `templates/`, `posts/`, `out/`. **Never remove or replace graphics generation.**
- Dashboard: `dashboard/`, Next.js + Tailwind + shadcn/ui + Poppins; pages Calendar (`/`), Posts, Ideas, runs locally (`npm run dev` in `dashboard/`). Reads and writes files in `posts/` (decision 0002).

## Decisions (newest first)
- 2026-11-30: [0007](docs/decisions/0007-after-posting.md) Posts board with filters, Backlog status, 14-day Posted column, List as archive.
- 2026-11-29: [0006](docs/decisions/0006-scheduled-status-wide-layout.md) Scheduled status, full-width layout, post text stays plain text.
- 2026-11-29: [0005](docs/decisions/0005-posting-times.md) Posting slots in WAT, best-time tracking, confirm before deleting ideas.
- 2026-11-29: [0004](docs/decisions/0004-ui-redesign.md) Redesign: sidebar pages, one card per post, wide drawer, Poppins.
- 2026-11-29: [0003](docs/decisions/0003-ideas-threads-limits.md) Threads, idea bank, character limits, sort, drag.
- 2026-11-29: [0002](docs/decisions/0002-posts-as-files.md) Posts are files; no database.
- 2026-11-29: [0001](docs/decisions/0001-local-dashboard.md) Local Next.js + shadcn dashboard inside this project.

## Domain rules
- Platforms: `linkedin`, `x`, `bluesky`, `threads` (decision 0003).
- Status per platform: `backlog` → `draft` → `approved` → `scheduled` → `posted`; any direction allowed; backlog means no date (decisions 0006, 0007).
- Post text is plain text; no rich text (decision 0006).
- Posting slots (WAT): LinkedIn 3:00 pm · X 3:30 pm · Threads 4:00 pm · Bluesky 8:00 pm (decision 0005).
- Platform rules: `docs/platform-guide.md`.

## Later (not now)
- Post via platform APIs; pull performance automatically; repurpose top posts.

## Constraints
- Keep it simple and minimal; low credit use.
