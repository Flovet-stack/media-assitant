# 0004: UI redesign: navigation, calendar, drawer, Poppins

Status: Approved (2026-11-29, Flovet in chat: "make the call yourself, I trust your judgement")
Supersedes the screen layout in 0001 (tabs). 0001's stack and scope stand.

## User lens (Flovet)
1. Why open it: "What's going out this week, and is it ready?" Then: "What worked?" and "What could I write next?"
2. How: desktop, a few minutes, reading and approving; sometimes on the phone to check the week.
3. Next: from a post on one platform to the same post on the next platform, then copy, then approve.
4. Left out: dark-mode toggle, search, platform filter, bulk actions, notifications.

## Findings (before) → fix
| Problem | Law / heuristic | Fix |
|---|---|---|
| Font fell back to Times New Roman (`--font-sans` referenced itself) | Aesthetic-usability | Poppins via `next/font`, fixed token |
| Width jumped between weeks | Consistency, Doherty | Fixed 7 equal columns + `scrollbar-gutter: stable` (measured 1137px on every week) |
| Week/Month mixed with Posts/Ideas in one tab row | Jakob's law, common region | Sidebar: Calendar · Posts · Ideas pages; Week/Month is a toggle inside Calendar |
| Same title repeated 4× per day (one card per platform) | Common region, Miller | One card per post: title once, a row per platform with status icon |
| Drawer 384px (sheet default overrode our width) | Fitts, readability | 768px drawer, sticky action bar, platform switcher at top |
| Status shown by colour only | WCAG 1.4.1 | Icon + word ("To review", "Approved", "Posted") |
| Copy text copied the "Attach:" notes | Error prevention | Copies only the post body |
| 7 columns unreadable on phones | Jakob's law (Google Calendar) | Week becomes an agenda list under 768px |
| Native date input | Consistency | shadcn Calendar in a Popover (drawer + idea scheduling) |

## Research
| Reference | What they do | Adopt / adapt / reject |
|---|---|---|
| Google Calendar | Sidebar nav, view toggle top right, today as filled circle, agenda on phones | Adopt |
| Buffer / Typefully | Per-post card with channel avatars, wide composer panel | Adapt (one card per post, platform rows) |
| Laws of UX (lawsofux.com) | Jakob, Hick, Fitts, common region, Doherty, aesthetic-usability | Applied above |
Skills applied: better-ui (shadow over border for cards, image outlines, overscroll contain), emil-design-eng (press feedback, no animation on frequent actions).
