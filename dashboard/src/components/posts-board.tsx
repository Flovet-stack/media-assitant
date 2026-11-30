"use client";
import { useState, useTransition } from "react";
import { ArrowRight, ImageOff } from "lucide-react";
import type { Entry, Platform, Status } from "@/lib/posts";
import { savePosts } from "@/app/actions";
import { addDays, fmt, fmtTime, fromIso, iso, PLATFORM_LABEL, PLATFORM_ORDER, splitPost, startOfWeek, STATUSES, STATUS_LABEL } from "@/lib/ui";
import { PlatformIcon, StatusIcon, StatusLabel } from "@/components/status";
import { Calendar } from "@/components/ui/calendar";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export type When = "all" | "week" | "2weeks" | "nodate";
export type BoardFilters = { platform: "all" | Platform; when: When; gfx: boolean; group: boolean };

const rank = (s: Status) => STATUSES.indexOf(s);
const POSTED_DAYS = 14;
const EMPTY: Record<Status, string> = {
  backlog: "Drag a post here to park it without a date",
  draft: "Nothing waiting for review",
  approved: "Approved posts land here",
  scheduled: "Posts queued in a platform's scheduler",
  posted: `Nothing posted in the last ${POSTED_DAYS} days`,
};

type Card = { key: string; title: string; status: Status; date: string; entries: Entry[]; gfx: boolean };

/** True when a note names a graphic (PDF, PNG or "Attach 4 images: a, b") that isn't in out/<folder> yet. */
export function needsGraphics(e: Entry) {
  return splitPost(e.text).notes.some((note) => {
    if (!note.startsWith("Attach")) return false;
    const files = [...note.matchAll(/([\w-]+\.(?:pdf|png))/g)].map((m) => m[1]);
    const list = note.match(/^Attach \d+ images?:\s*([^(\n]+)/)?.[1];
    if (list && !files.length) files.push(...list.split(",").map((s) => (s.trim().match(/^[\w-]+/)?.[0] ?? "") + ".png").filter((s) => s !== ".png"));
    return files.some((f) => !(f.endsWith(".pdf") ? e.files : e.images).includes(f));
  });
}

function toCards(entries: Entry[], platform: BoardFilters["platform"]): Card[] {
  if (platform !== "all")
    return entries
      .filter((e) => e.platform === platform && !e.skip)
      .map((e) => ({ key: e.id, title: e.title, status: e.status, date: e.date, entries: [e], gfx: needsGraphics(e) }));
  return [...Map.groupBy(entries, (e) => e.folder).entries()].map(([folder, all]) => {
    const active = all.filter((e) => !e.skip).length ? all.filter((e) => !e.skip) : all;
    const status = active.reduce((m, e) => (rank(e.status) < rank(m) ? e.status : m), "posted" as Status);
    const dates = active.map((e) => e.date).filter(Boolean).sort();
    return {
      key: folder,
      title: all[0].title,
      status,
      date: (status === "posted" ? dates.at(-1) : dates[0]) ?? "",
      entries: PLATFORM_ORDER.map((p) => active.find((e) => e.platform === p)).filter(Boolean) as Entry[],
      gfx: active.some(needsGraphics),
    };
  });
}

export function PostsBoard({ entries, filters, onOpen, onSeeAllPosted }: { entries: Entry[]; filters: BoardFilters; onOpen: (id: string) => void; onSeeAllPosted: () => void }) {
  const [pending, start] = useTransition();
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [ask, setAsk] = useState<{ ids: string[]; status: Status; title: string } | null>(null);

  const today = iso(new Date());
  const inWhen = (c: Card) => {
    if (c.status === "backlog" || filters.when === "all") return true;
    if (filters.when === "nodate") return !c.date;
    if (!c.date) return false;
    const [from, to] = filters.when === "week" ? [iso(startOfWeek(new Date())), iso(addDays(startOfWeek(new Date()), 6))] : [today, iso(addDays(new Date(), 13))];
    return c.date >= from && c.date <= to;
  };
  const since = iso(addDays(new Date(), -POSTED_DAYS));

  const move = (cards: Card[], key: string, target: Status) => {
    const card = cards.find((c) => c.key === key);
    if (!card || card.status === target) return;
    // Forward: bring the platforms that are behind up. Backward: bring the ones ahead back.
    const forward = rank(target) > rank(card.status);
    const ids = card.entries.filter((e) => (forward ? rank(e.status) < rank(target) : rank(e.status) > rank(target))).map((e) => e.id);
    if (!ids.length) return;
    const undated = card.entries.some((e) => ids.includes(e.id) && !e.date);
    if (target !== "backlog" && target !== "posted" && undated) setAsk({ ids, status: target, title: card.title });
    else start(() => savePosts(ids, { status: target }));
  };

  const lane = (platform: BoardFilters["platform"], key: string, scroll: boolean) => {
    const cards = toCards(entries, platform).filter((c) => !filters.gfx || c.gfx);
    const allPosted = cards.filter((c) => c.status === "posted").length;
    return (
      <div key={key} className={cn("grid min-w-[60rem] grid-cols-[repeat(5,minmax(11rem,1fr))] gap-3", scroll && "h-[calc(100dvh-13rem)] min-h-96")}>
        {STATUSES.map((s) => {
          const col = cards
            .filter((c) => c.status === s && inWhen(c) && (s !== "posted" || c.date >= since))
            .sort((a, b) => (s === "posted" ? b.date.localeCompare(a.date) : s === "backlog" ? a.key.localeCompare(b.key) : a.date.localeCompare(b.date)));
          const zone = `${key}:${s}`;
          return (
            <section
              key={s}
              aria-label={STATUS_LABEL[s]}
              onDragOver={(ev) => {
                ev.preventDefault();
                setOver(zone);
              }}
              onDragLeave={() => setOver((o) => (o === zone ? null : o))}
              onDrop={(ev) => {
                ev.preventDefault();
                setOver(null);
                move(cards, ev.dataTransfer.getData("text/plain"), s);
              }}
              className={cn("flex min-h-0 min-w-0 flex-col rounded-xl border bg-muted/30 transition-colors", over === zone && "border-foreground/30 bg-muted")}
            >
              <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5">
                <StatusLabel status={s} className="text-sm" />
                <span className="text-xs text-muted-foreground tabular-nums">{col.length}</span>
              </header>
              <ul className={cn("flex flex-1 flex-col gap-2 p-2 pt-1", scroll && "min-h-0 overflow-y-auto overscroll-contain")}>
                {col.map((c) => (
                  <li key={c.key}>
                    <BoardCard card={c} single={platform !== "all"} dragging={dragKey === c.key} onOpen={onOpen} onDrag={setDragKey} />
                  </li>
                ))}
                {col.length === 0 && <li className="px-1 py-3 text-xs text-muted-foreground">{EMPTY[s]}</li>}
              </ul>
              {s === "posted" && allPosted > col.length && (
                <button onClick={onSeeAllPosted} className="mx-2 mb-2 inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground">
                  See all {allPosted} posted
                  <ArrowRight className="size-3.5" aria-hidden />
                </button>
              )}
            </section>
          );
        })}
      </div>
    );
  };

  return (
    <div className={cn("flex flex-col gap-4 transition-opacity", pending && "opacity-70")}>
      <div className="-mx-2 overflow-x-auto px-2 pb-2">
        {filters.group && filters.platform === "all" ? (
          <div className="flex flex-col gap-5">
            {PLATFORM_ORDER.map((p) => (
              <div key={p} className="flex flex-col gap-2">
                <h2 className="flex items-center gap-1.5 text-sm font-medium">
                  <PlatformIcon platform={p} />
                  {PLATFORM_LABEL[p]}
                </h2>
                {lane(p, p, false)}
              </div>
            ))}
          </div>
        ) : (
          lane(filters.platform, "board", true)
        )}
      </div>

      <AlertDialog open={!!ask} onOpenChange={(o) => !o && setAsk(null)}>
        <AlertDialogContent className="sm:max-w-fit">
          <AlertDialogHeader>
            <AlertDialogTitle>Pick a date</AlertDialogTitle>
            <AlertDialogDescription>
              “{ask?.title}” has no date. Choose one to move it to {ask && STATUS_LABEL[ask.status]}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Calendar
            mode="single"
            weekStartsOn={1}
            defaultMonth={new Date()}
            className="mx-auto"
            onSelect={(day) => {
              if (day && ask) start(() => savePosts(ask.ids, { status: ask.status, date: iso(day) }));
              setAsk(null);
            }}
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function BoardCard({ card: c, single, dragging, onOpen, onDrag }: { card: Card; single: boolean; dragging: boolean; onOpen: (id: string) => void; onDrag: (k: string | null) => void }) {
  const first = c.entries.find((e) => e.status === c.status) ?? c.entries[0];
  const e = c.entries[0];
  return (
    <button
      draggable
      onDragStart={(ev) => {
        ev.dataTransfer.setData("text/plain", c.key);
        ev.dataTransfer.effectAllowed = "move";
        onDrag(c.key);
      }}
      onDragEnd={() => onDrag(null)}
      onClick={() => onOpen(first.id)}
      className={cn(
        "flex w-full cursor-grab flex-col gap-2 rounded-lg border bg-card p-2.5 text-left shadow-xs transition hover:border-foreground/20 active:cursor-grabbing",
        dragging && "opacity-40",
      )}
    >
      <span className="line-clamp-2 text-sm leading-snug font-medium">{c.title}</span>
      <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {c.date ? fmt(fromIso(c.date), { weekday: "short", day: "numeric", month: "short" }) : "No date"}
          {single && e.time && ` · ${fmtTime(e.time)}`}
        </span>
        {c.gfx && (
          <span className="inline-flex items-center gap-1" title="Graphics not built yet">
            <ImageOff className="size-3.5" aria-hidden />
            <span className="sr-only">Graphics not built yet</span>
          </span>
        )}
      </span>
      {!single && (
        <span className="flex flex-wrap gap-x-2.5 gap-y-1">
          {c.entries.map((x) => (
            <span key={x.id} className="inline-flex items-center gap-1" aria-label={`${PLATFORM_LABEL[x.platform]}: ${STATUS_LABEL[x.status]}`}>
              <PlatformIcon platform={x.platform} className="size-3" />
              <StatusIcon status={x.status} />
            </span>
          ))}
        </span>
      )}
    </button>
  );
}
