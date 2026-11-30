# 0007: Posts board, Backlog status, and what happens after posting

Status: Approved (Flovet, 2026-11-30: "Approve it")

## User lens (Flovet, posting by hand, using the dashboard for years)
1. **Why open it?** To see where every written post stands at a glance, move posts along (or back), park posts he won't post on their date, and fix a wrong status.
2. **How?** Desktop, large screen. Posts page, Board view: drags cards between columns, opens a card to edit. Weeks later: "what did I post in March, and how did it do?"
3. **What next?** From a card: open the drawer to edit, date or copy it. From the Posted column: "see everything I've posted" → the full history.
4. **Left out:** ideas on the board (Ideas keeps its own page), an Ideas column, auto-deleting anything, swimlanes, WIP limits, per-platform cards.

## Research
| Reference | What they do | Adopt / adapt / reject | Why |
|---|---|---|---|
| Notion content calendar | Same posts as a calendar view and a Kanban board by status; drag a card to change status. | Adopt | The calendar is "when", the board is "how ready" |
| Jira Kanban | "Hide completed issues older than" a set time (1 or 2 weeks typical); older done items stay findable through a filter. | Adopt | Keeps the Done column short without moving anything |
| GitHub Projects | Auto-archive workflow (e.g. updated more than 14 days ago); archived items keep their data and can be restored from an archive page. | Adapt | A view, not a move: we don't need a separate archive store |
| Linear | Closed issues auto-archive after a set period (default 6 months). | Reject as default | Too long for a board of one person's posts |
| Typefully | "Remove date" takes a post off the calendar and back to Drafts. | Adopt | That's Backlog |
| Buffer | Sent posts stay in a Sent tab with metrics; "Duplicate" reuses one. | Adopt | Posted is the record; reuse via Ideas |

Sources: notion.com/help/guides/this-content-calendar-drives-high-performance-marketing-teamwork · support.atlassian.com/jira/kb/kanban-board-shows-or-hides-completed-work-unexpectedly-in-jira-cloud · docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/archiving-items-automatically · linear.app/docs/archive-issues · support.typefully.com/en/articles/16213506-planned-posts · support.buffer.com (sent post metrics, duplicate posts).

## Decision
1. **Ideas stay on the Ideas page.** One-line ideas are not posts and never appear on the board.
2. **New status `backlog`:** written, no date, not now. Statuses: Backlog → To review → Approved → Scheduled → Posted.
   - Removing a post's date moves it to Backlog. Moving a card into Backlog removes its dates.
   - Moving a card out of Backlog asks for a date first.
   - New posts I write without a date land in Backlog; with a date, in To review.
3. **Posts page has two views: Board (default) and List.**
   - Board columns: Backlog · To review · Approved · Scheduled · Posted.
   - One card per post. It sits in the column of its least-ready platform; the card shows the four platform logos with their status icons.
   - Dragging a card moves every platform that's behind up to that column. To change one platform, open the drawer.
   - Any direction is allowed (Approved → To review, Posted → Approved to fix a mistake). The drawer's status becomes a menu with all five statuses, which is also the keyboard way to move a card.
4. **The Posted column shows the last 14 days only.** Its footer: "See all 37 posted →", which opens List filtered to Posted. Nothing moves or gets deleted; older posts are just not drawn on the board.
5. **List view is the archive.** Filters (All, Backlog, To review, Approved, Scheduled, Posted), a search box on titles, and Posted sorted newest first, grouped by month, with the performance numbers.
6. **Board filters** (in a bar above the board, saved in the URL so a view can be bookmarked):
   - **Platform:** All · LinkedIn · X · Bluesky · Threads. With one platform picked, each card is that platform's version: its column is that platform's status, and dragging changes only that platform.
   - **When:** All · This week · Next 2 weeks · No date. Backlog stays visible.
   - **Needs work:** "Graphics not built" (a PDF or image in the notes that isn't in `out/` yet).
   - **Group by platform** (optional): one row per platform across the columns, for spotting a platform that's falling behind.
   - Research: Linear, Jira and GitHub Projects all offer filter + group-by on boards and save views; Notion saves filtered views per workflow.
7. **Reuse:** a "Reuse as idea" button on posted posts adds `- [Reuse · <folder>] <title>` to IDEAS.md. The original is untouched.

## Edge cases
| Case | Rule |
|---|---|
| Platforms at different statuses | Card in the least-ready column; logos show each platform's status |
| Flovet won't post on one platform (e.g. Threads) | "Skip this platform" in the drawer (`skip: true`). Skipped platforms don't count for the column or the calendar, and the text is kept |
| Marked Posted with no date | The date becomes today |
| Removing the date from a Scheduled post | It goes to Backlog (it isn't queued anywhere any more) |
| Edited a post that's older than 14 days | Still hidden from the board; the window uses the post date, not edit time (Jira's edit-resets-the-timer behaviour is a known annoyance) |
| Long Backlog | Columns scroll on their own; Backlog sorted by folder name, others by date |
| Empty column | One muted line, e.g. "Nothing waiting for review" |
| Narrow window | Columns scroll sideways; each keeps a fixed width |

## Consequences
- File format: `status: backlog`, `date: ''`, optional `skip: true` per platform. Existing posts need no change. Folder names keep their date prefix; they're only IDs.
- The calendar shows only dated, non-skipped platforms.
- Bigger than one session: board view, drag and drop, status menu, list search and grouping, skip, reuse. Split into two specs (board + statuses; list archive + reuse).

## Revisit when
- Search by title isn't enough to find old posts (add tags or full-text).
- We publish through APIs, where Scheduled would mean queued in our own app.
