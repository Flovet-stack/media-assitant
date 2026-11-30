// Client-safe helpers shared by every screen (no Node imports here).
import type { Platform, Status } from "@/lib/posts";

export const PLATFORM_ORDER: Platform[] = ["linkedin", "x", "bluesky", "threads"];
export const PLATFORM_LABEL: Record<Platform, string> = { linkedin: "LinkedIn", x: "X", bluesky: "Bluesky", threads: "Threads" };
// Post text limits in characters: LinkedIn 3,000 · X 280 (non-Premium) · Bluesky 300 · Threads 500.
export const LIMIT: Record<Platform, number> = { linkedin: 3000, x: 280, bluesky: 300, threads: 500 };
/** Least ready first. */
export const STATUSES: Status[] = ["backlog", "draft", "approved", "scheduled", "posted"];
export const STATUS_LABEL: Record<Status, string> = { backlog: "Backlog", draft: "To review", approved: "Approved", scheduled: "Scheduled", posted: "Posted" };

// Count only what gets pasted: drop note lines ("Attach:", "No links…") and "###" sub-sections.
export const postBody = (t: string) =>
  t.split(/^### /m)[0].split("\n").filter((l) => !/^(Attach|No links)\b/.test(l)).join("\n").trim();
export const charCount = (t: string) => [...postBody(t)].length;

const NOTE = /^(Attach|No links)\b/;
/** Split a platform section into: notes (Attach / No links lines), the body you paste, and the "###" extras kept verbatim. */
export function splitPost(t: string) {
  const at = t.search(/^### /m);
  const main = at === -1 ? t : t.slice(0, at);
  const extras = at === -1 ? "" : t.slice(at).trim();
  const lines = main.split("\n");
  return {
    notes: lines.filter((l) => NOTE.test(l)),
    body: lines.filter((l) => !NOTE.test(l)).join("\n").trim(),
    extras,
  };
}
export const joinPost = (p: { notes: string[]; body: string; extras: string }) =>
  [p.notes.join("\n"), p.body, p.extras].filter(Boolean).join("\n\n");
/** "### Alt text\n…" → [{ title: "Alt text", text: "…" }] */
export const extraSections = (extras: string) =>
  extras
    .split(/^### /m)
    .filter((s) => s.trim())
    .map((s) => {
      const [title, ...rest] = s.split("\n");
      return { title: title.trim(), text: rest.join("\n").trim() };
    });

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const startOfWeek = (d: Date) => addDays(d, -((d.getDay() + 6) % 7)); // Monday
/** "15:30" → "3:30 pm" */
export const fmtTime = (t: string) => {
  if (!/^\d{2}:\d{2}$/.test(t)) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
export const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", o);
