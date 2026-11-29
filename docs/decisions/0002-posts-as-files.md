# 0002: Posts are files, no database

Status: Approved (2026-11-29, Flovet in chat)

## Decision
Each post stays a folder `posts/<YYYY-MM-DD-slug>/`. Its `social.md` gets front matter; the body keeps the existing `## LinkedIn` / `## X` / `## Bluesky` sections (the dashboard edits the text inside each section).

```yaml
---
title: 6 Free Icon Libraries Worth Bookmarking
platforms:
  linkedin: { date: 2026-11-28, status: draft, url: "", impressions: 0, reactions: 0, comments: 0 }
  x:        { date: 2026-11-28, status: draft }
  bluesky:  { date: 2026-11-28, status: draft }
---
```

Graphics are shown from `out/<folder>/`.

## Why
Claude (the AI) and the dashboard work on the same files; no backend to run or pay for. Moves to a database later only if API publishing needs it.

## Consequences
One user, one machine. Missing front matter falls back to the folder date, status `draft`.
