# 0001: Local Next.js + shadcn dashboard

Status: Approved (2026-11-29, Flovet in chat)

## User lens
1. Why open it: "What am I posting this week, and is it ready?"
2. How: desktop, a few minutes, read → edit → approve → copy into the platform.
3. Next: copy the text, open the graphics, mark as posted.
4. Left out: AI in the app, auth, database, API publishing, month analytics.

## Research (light, to save credits; from known tools, not opened this session)
| Reference | What they do | Adopt / adapt / reject | Why |
|---|---|---|---|
| Buffer / Typefully | Week calendar of queued posts, per-channel preview, approve step | Adopt week view + approve | Core of the loop |
| Notion content calendar | Month grid with cards per day | Adopt month view | Flovet asked for it |
| Hootsuite | Analytics per post | Defer | Needs APIs; fields only for now |

## Decision
A Next.js App Router app in `dashboard/` with Tailwind and shadcn/ui. Views: Week, Month, All posts. A side sheet to edit text, copy it, change status, enter link and numbers.

## Consequences
Runs locally only. Graphics pipeline unchanged.
