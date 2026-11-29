# 0005: Posting times, best-time tracking, safer idea deletion

Status: Approved (2026-11-29, Flovet in chat: "Use these slots", "can we also track best performing posts based on the time they were posted?", "the delete button on the ideas should have a confirm dialog and the button should be red")

## Decision
- **Default slots, West Africa Time (UTC+1):** LinkedIn 3:00 pm · X 3:30 pm · Threads 4:00 pm · Bluesky 8:00 pm. Core days Tue–Thu, Mon/Fri lighter. 3 pm WAT = 9 am US Eastern = 3 pm Central Europe, so one slot covers several audience peaks.
- **Time per platform** stored in social.md front matter (`time: "15:00"`), editable in the post panel, shown on calendar cards.
- **Best times so far** panel on Posts: per platform, the weekday + hour with the highest average reactions + comments, only after 3+ posted posts with a time. Time column in the table.
- **Idea delete** is a red button that opens a confirm dialog ("Keep idea" / "Delete idea").

## Research
Buffer 2026 (52M+ posts): LinkedIn 3–6 pm Wed–Sun, X 8–11 am weekdays, Threads 7 am–noon weekdays (Thu 9 am top). Other sources conflict on LinkedIn (8–10 am) and Bluesky (10 am–noon vs 7–9 pm). Treat as starting points; after 3–4 weeks, the Best times panel uses Flovet's own numbers.

## Consequences
Times are wall-clock WAT strings, no timezone conversion. Average reactions + comments ignores impressions, so a slot with more reach can look better; revisit when the API phase brings impressions automatically.
