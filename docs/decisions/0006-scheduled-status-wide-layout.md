# 0006: Scheduled status, full-width layout, no rich text

Status: Approved (Flovet, 2026-11-29: "Ignore the richtext and [do] the other tasks")

## Decision
- New status `scheduled` between `approved` and `posted`: the post is queued in the platform's own scheduler. Flow: draft → approved → scheduled → posted. An approved post can still go straight to posted (posted by hand, or no native scheduler). Requested by Flovet, 2026-11-29.
- Content fills the screen width (no 1152px cap). Week and month calendars fill the screen height; month titles wrap to two lines on very wide screens. Ideas keeps a reading width. Requested by Flovet, 2026-11-29.
- The post text stays plain text. No rich-text editor. (Claude's recommendation; Flovet asked for rich text.)

## Why
- Flovet uses a large screen, and the calendar was capped at 1152px.
- Rich text: LinkedIn, X, Bluesky and Threads feed posts have no native bold or italic. The workaround (Unicode lookalike letters) is read out wrongly by screen readers, isn't searchable, and can count double on X. A rich-text field would promise formatting that doesn't survive the paste.

## Revisit when
- A platform ships native formatting for feed posts, or we publish through APIs that accept it.
