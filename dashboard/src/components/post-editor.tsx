"use client";
import { useState, useTransition } from "react";
import { CalendarDays, Check, ChevronDown, Lightbulb, Copy, FolderOpen, Images, Link2Off, ListChecks, Paperclip, Undo2 } from "lucide-react";
import type { Entry, Status } from "@/lib/posts";
import { openPdfInFolder, reuseAsIdea, savePost, savePosts } from "@/app/actions";
import { charCount, extraSections, joinPost, postBody, splitPost, fmt, fromIso, iso, LIMIT, PLATFORM_LABEL, PLATFORM_ORDER, STATUS_LABEL, STATUSES } from "@/lib/ui";
import { PlatformIcon, StatusIcon } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const NEXT: Record<Status, { to: Status; label: string } | null> = {
  backlog: null, // picking a date moves it to review
  draft: { to: "approved", label: "Approve" },
  approved: { to: "scheduled", label: "Mark as scheduled" },
  scheduled: { to: "posted", label: "Mark as posted" },
  posted: null,
};

/** Side panel to review one post on one platform. `entries` is the live list, so saves show immediately. */
export function PostEditor({ entries, openId, onOpen }: { entries: Entry[]; openId: string | null; onOpen: (id: string | null) => void }) {
  const entry = entries.find((e) => e.id === openId) ?? null;
  return (
    <Sheet open={!!entry} onOpenChange={(o) => !o && onOpen(null)}>
      <SheetContent className="w-full gap-0 p-0 data-[side=right]:sm:max-w-3xl">
        {entry && <EditorBody key={`${entry.id}|${entry.status}|${entry.date}|${entry.time}`} entry={entry} siblings={entries.filter((e) => e.folder === entry.folder)} onOpen={onOpen} />}
      </SheetContent>
    </Sheet>
  );
}

function EditorBody({ entry: e, siblings, onOpen }: { entry: Entry; siblings: Entry[]; onOpen: (id: string) => void }) {
  const [d, setD] = useState(e);
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  // A status that needs a date waits here until one is picked.
  const [waiting, setWaiting] = useState<Status | null>(null);
  const [reused, setReused] = useState(false);

  const save = (patch: Partial<Entry> = {}) => {
    const n = { ...d, ...patch };
    setD(n);
    start(() => savePost(e.id, { text: n.text, date: n.date, time: n.time, status: n.status, skip: n.skip, url: n.url, impressions: n.impressions, reactions: n.reactions, comments: n.comments }));
  };
  const setStatus = (s: Status) => {
    if (!d.date && s !== "backlog" && s !== "posted") {
      setWaiting(s);
      setDateOpen(true);
    } else save(s === "backlog" ? { status: s, date: "" } : { status: s });
  };
  const copy = () => {
    navigator.clipboard.writeText(postBody(d.text)); // without the notes for you
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const parts = splitPost(d.text);
  // PDF notes become files in their own section; the rest stay as "When you post" notes.
  const pdfOf = (note: string) => note.match(/([\w.-]+\.pdf)/)?.[1];
  const pdfs = parts.notes.flatMap((note) => {
    const name = pdfOf(note);
    return name ? [{ name, note }] : [];
  });
  const notes = parts.notes.filter((note) => !pdfOf(note));
  const n = charCount(d.text);
  const max = LIMIT[e.platform];
  const next = NEXT[d.status];
  const ordered = PLATFORM_ORDER.map((p) => siblings.find((s) => s.platform === p)).filter(Boolean) as Entry[];

  return (
    <>
      <SheetHeader className="gap-3 border-b p-5 pr-12">
        <SheetTitle className="text-lg leading-snug font-semibold text-balance">{e.title}</SheetTitle>
        <SheetDescription className="sr-only">Review, edit and approve this post.</SheetDescription>
        {/* Same post on each platform: one click to review the next version. */}
        <nav aria-label="Platform" className="flex flex-wrap gap-1">
          {ordered.map((s) => (
            <button
              key={s.id}
              onClick={() => onOpen(s.id)}
              aria-current={s.id === e.id ? "page" : undefined}
              className={cn(
                "inline-flex h-8 items-center gap-2 rounded-md px-3 text-sm transition-colors",
                s.id === e.id ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <PlatformIcon platform={s.platform} />
              {PLATFORM_LABEL[s.platform]}
              {s.status !== "draft" && <StatusIcon status={s.status} />}
            </button>
          ))}
        </nav>
      </SheetHeader>

      <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            Status
            <span className="relative inline-flex items-center">
              <span className="pointer-events-none absolute left-2"><StatusIcon status={d.status} /></span>
              <select
                value={d.status}
                onChange={(ev) => setStatus(ev.target.value as Status)}
                className="h-7 appearance-none rounded-md border bg-background pr-7 pl-7 text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" aria-hidden />
            </span>
          </label>
          <Popover open={dateOpen} onOpenChange={(o) => { setDateOpen(o); if (!o) setWaiting(null); }}>
            <PopoverTrigger render={<Button variant="outline" size="sm" />}>
              <CalendarDays className="size-4" aria-hidden />
              {d.date ? fmt(fromIso(d.date), { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "No date"}
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              {waiting && <p className="border-b px-3 py-2 text-xs text-muted-foreground">Pick a date to move it to {STATUS_LABEL[waiting]}.</p>}
              <Calendar
                mode="single"
                weekStartsOn={1}
                selected={d.date ? fromIso(d.date) : undefined}
                defaultMonth={d.date ? fromIso(d.date) : new Date()}
                onSelect={(day) => {
                  if (day) save({ date: iso(day), status: waiting ?? (d.status === "backlog" ? "draft" : d.status) });
                  setWaiting(null);
                  setDateOpen(false);
                }}
              />
              {d.date && !waiting && (
                <div className="flex flex-col gap-1 border-t p-2">
                  <Button variant="ghost" size="sm" className="justify-start" onClick={() => { save({ date: "", status: d.status === "posted" ? "posted" : "backlog" }); setDateOpen(false); }}>
                    Remove date
                  </Button>
                  {siblings.length > 1 && (
                    <Button variant="ghost" size="sm" className="justify-start" onClick={() => { start(() => savePosts(siblings.filter((s) => s.status !== "posted").map((s) => s.id), { date: "" })); setDateOpen(false); }}>
                      Remove date from all platforms
                    </Button>
                  )}
                  <p className="px-2 pt-1 text-xs text-muted-foreground">It moves to Backlog. Pick a date again any time.</p>
                </div>
              )}
            </PopoverContent>
          </Popover>
          <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            Time
            <Input type="time" step={900} className="h-7 w-28 tabular-nums" value={d.time} onChange={(ev) => setD({ ...d, time: ev.target.value })} onBlur={() => d.time !== e.time && save()} aria-label="Posting time (your local time)" />
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={d.skip} onChange={(ev) => save({ skip: ev.target.checked })} className="size-4 accent-foreground" />
            Skip this platform
          </label>
          {pending && <span className="text-xs text-muted-foreground">Saving…</span>}
        </div>

        {notes.length > 0 && (
          <section aria-labelledby="attach-notes" className="rounded-lg border bg-muted/40 p-3">
            <h3 id="attach-notes" className="mb-2 text-xs font-medium text-muted-foreground">When you post</h3>
            <ul className="space-y-1.5">
              {notes.map((note) => {
                const { Icon, text } = describeNote(note);
                return (
                  <li key={note} className="flex gap-2 text-sm">
                    <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="min-w-0">{text}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <label htmlFor="post-text" className="text-sm font-medium">Post text</label>
            <span className={cn("text-xs tabular-nums", n > max ? "font-medium text-destructive" : "text-muted-foreground")}>
              {n.toLocaleString("en-GB")} / {max.toLocaleString("en-GB")}
              {n > max && ` · ${n - max} over`}
            </span>
          </div>
          <Textarea
            id="post-text"
            value={parts.body}
            onChange={(ev) => setD({ ...d, text: joinPost({ ...parts, body: ev.target.value }) })}
            onBlur={() => d.text !== e.text && save()}
            className="min-h-[22rem] resize-y text-[15px] leading-relaxed"
          />
          <p className="text-xs text-muted-foreground">Exactly what gets copied. Saves when you click outside.</p>
        </div>

        {extraSections(parts.extras).map((x) => (
          <ExtraCard key={x.title} title={x.title} text={x.text} />
        ))}

        {e.images.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-sm font-medium">Graphics <span className="font-normal text-muted-foreground">· {e.images.length}</span></h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {e.images.map((img) => (
                <a key={img} href={`/img/${e.folder}/${img}`} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/${e.folder}/${img}`} alt={img.replace(/\.png$/, "")} className="aspect-[4/5] w-full rounded-md object-cover outline-1 -outline-offset-1 outline-black/10 transition-opacity group-hover:opacity-90 dark:outline-white/10" />
                </a>
              ))}
            </div>
          </section>
        )}

        {pdfs.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-sm font-medium">Files <span className="font-normal text-muted-foreground">· {pdfs.length}</span></h3>
            <ul className="space-y-2">
              {pdfs.map((p) => <PdfFile key={p.name} folder={e.folder} name={p.name} note={p.note} built={e.files.includes(p.name)} />)}
            </ul>
          </section>
        )}

        {d.status === "posted" && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium">Performance</h3>
              <Button variant="outline" size="sm" disabled={reused} onClick={() => start(async () => { await reuseAsIdea(e.folder, e.title); setReused(true); })}>
                {reused ? <Check className="size-4" aria-hidden /> : <Lightbulb className="size-4" aria-hidden />}
                {reused ? "Added to ideas" : "Reuse as idea"}
              </Button>
            </div>
            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">Post link</span>
              <Input value={d.url} placeholder="https://…" onChange={(ev) => setD({ ...d, url: ev.target.value })} onBlur={() => save()} />
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(["impressions", "reactions", "comments"] as const).map((k) => (
                <label key={k} className="space-y-1 text-sm">
                  <span className="text-muted-foreground capitalize">{k}</span>
                  <Input type="number" min={0} inputMode="numeric" className="tabular-nums" value={d[k] || ""} onChange={(ev) => setD({ ...d, [k]: Number(ev.target.value) })} onBlur={() => save()} />
                </label>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky action bar: the next step is always in the same place. */}
      <footer className="flex flex-wrap items-center gap-2 border-t bg-background p-4">
        {d.status !== "draft" && d.status !== "backlog" && (
          <Button variant="ghost" onClick={() => setStatus("draft")}>
            <Undo2 className="size-4" aria-hidden /> Back to review
          </Button>
        )}
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={copy}>
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? "Copied" : "Copy text"}
          </Button>
          {d.status === "approved" && <Button variant="outline" onClick={() => save({ status: "posted" })}>Mark as posted</Button>}
          {next && <Button onClick={() => save({ status: next.to })}>{next.label}</Button>}
        </div>
      </footer>
    </>
  );
}

/** "Attach: x.pdf (document post…)" → icon + readable text without the "Attach:" prefix. */
function describeNote(note: string) {
  const text = note.replace(/^Attach:?\s*/, "");
  const t = text.charAt(0).toUpperCase() + text.slice(1);
  if (/^No links/.test(note)) return { Icon: Link2Off, text: note };
  if (/poll/i.test(note)) return { Icon: ListChecks, text: t };
  if (/image/i.test(note)) return { Icon: Images, text: t };
  return { Icon: Paperclip, text: t };
}

/** A "###" extra (alt text, reply links, answer for the comments): read-only, with its own copy button. */
function ExtraCard({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <section className="space-y-2 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{title}</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p className="text-sm whitespace-pre-wrap text-muted-foreground">{text}</p>
    </section>
  );
}

/** The carousel PDF as a file: icon, name, what it's for, and a button to show it in Explorer. */
function PdfFile({ folder, name, note, built }: { folder: string; name: string; note: string; built: boolean }) {
  const title = note.match(/title: "(.+?)"/)?.[1];
  const kind = /document post/i.test(note) ? "Document post" : "PDF";
  return (
    <li className="flex items-center gap-3 rounded-lg border p-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/pdf.png" alt="" width={40} height={40} className={cn("size-10 shrink-0", !built && "opacity-50")} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium" title={name}>{name}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {built ? kind : "Not built yet"}
          {title && ` · “${title}”`}
        </span>
      </span>
      <Button variant="outline" size="sm" disabled={!built} onClick={() => openPdfInFolder(folder, name)} title={built ? undefined : "Build the graphics first"}>
        <FolderOpen className="size-4" aria-hidden /> Open in folder
      </Button>
    </li>
  );
}
