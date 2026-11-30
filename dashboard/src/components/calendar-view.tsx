"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Entry } from "@/lib/posts";
import { savePost } from "@/app/actions";
import { addDays, fmt, iso, PLATFORM_LABEL, PLATFORM_ORDER, STATUS_LABEL, startOfWeek, fmtTime } from "@/lib/ui";
import { PlatformIcon, StatusIcon } from "@/components/status";
import { PostEditor } from "@/components/post-editor";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type View = "week" | "month";
const groupByPost = (items: Entry[]) => [...Map.groupBy(items, (e) => e.folder).values()];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView({ entries }: { entries: Entry[] }) {
  const [view, setView] = useState<View>("week");
  const [anchor, setAnchor] = useState(() => new Date());
  const [openId, setOpenId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const today = iso(new Date());

  const byDay = new Map<string, Entry[]>();
  for (const e of entries) if (e.date && !e.skip) byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);

  const weekStart = startOfWeek(anchor);
  const monthStart = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const days =
    view === "week"
      ? Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
      : Array.from({ length: 42 }, (_, i) => addDays(startOfWeek(monthStart), i));

  const step = (dir: number) =>
    setAnchor(view === "week" ? addDays(anchor, 7 * dir) : new Date(anchor.getFullYear(), anchor.getMonth() + dir, 1));

  const weekEnd = addDays(weekStart, 6);
  const title =
    view === "month"
      ? fmt(monthStart, { month: "long", year: "numeric" })
      : weekStart.getMonth() === weekEnd.getMonth()
        ? `${weekStart.getDate()}–${fmt(weekEnd, { day: "numeric", month: "long", year: "numeric" })}`
        : `${fmt(weekStart, { day: "numeric", month: "short" })} – ${fmt(weekEnd, { day: "numeric", month: "short", year: "numeric" })}`;

  // Drag a card onto a day to move it.
  const drop = (date: string) => ({
    onDragOver: (ev: React.DragEvent) => {
      ev.preventDefault();
      setDragOver(date);
    },
    onDragLeave: () => setDragOver((d) => (d === date ? null : d)),
    onDrop: (ev: React.DragEvent) => {
      ev.preventDefault();
      setDragOver(null);
      for (const id of ev.dataTransfer.getData("text/plain").split(",")) if (id.includes(":")) savePost(id, { date });
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 basis-full text-xl font-semibold tracking-tight sm:flex-1 sm:basis-auto">{title}</h1>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={() => setAnchor(new Date())}>Today</Button>
          <Button variant="ghost" size="icon-sm" onClick={() => step(-1)} aria-label={`Previous ${view}`}><ChevronLeft className="size-4" /></Button>
          <Button variant="ghost" size="icon-sm" onClick={() => step(1)} aria-label={`Next ${view}`}><ChevronRight className="size-4" /></Button>
        </div>
        <ToggleGroup variant="outline" size="sm" spacing={0} value={[view]} onValueChange={(v) => v[0] && setView(v[0] as View)} aria-label="Calendar view">
          <ToggleGroupItem value="week" className="px-3">Week</ToggleGroupItem>
          <ToggleGroupItem value="month" className="px-3">Month</ToggleGroupItem>
        </ToggleGroup>
      </header>

      {/* Equal 7 columns that never resize with their content. */}
      <div className={cn("overflow-hidden rounded-xl border bg-card", view === "week" && "hidden md:block")}>
        <div className="grid grid-cols-7 border-b bg-muted/40 text-xs font-medium text-muted-foreground">
          {WEEKDAYS.map((w, i) => (
            <div key={w} className="px-2 py-2 sm:px-3">
              {view === "week" ? <DayHead d={days[i]} label={w} isToday={iso(days[i]) === today} /> : w}
            </div>
          ))}
        </div>
        <div className={cn("grid grid-cols-7", view === "week" ? "min-h-[calc(100dvh-14rem)]" : "min-h-[calc(100dvh-14rem)] auto-rows-fr")}>
          {days.map((d, i) => {
            const key = iso(d);
            const items = byDay.get(key) ?? [];
            const outside = view === "month" && d.getMonth() !== monthStart.getMonth();
            return (
              <div
                key={key}
                {...drop(key)}
                className={cn(
                  "min-w-0 border-r p-1.5 transition-colors sm:p-2 [&:nth-child(7n)]:border-r-0",
                  view === "month" && "min-h-28 border-b [&:nth-last-child(-n+7)]:border-b-0",
                  outside && "bg-muted/30",
                  dragOver === key && "bg-primary/5 ring-2 ring-primary/30 ring-inset",
                )}
              >
                {view === "month" && (
                  <div className={cn("mb-1 flex size-6 items-center justify-center rounded-full text-xs tabular-nums", key === today ? "bg-primary font-semibold text-primary-foreground" : outside ? "text-muted-foreground/60" : "text-muted-foreground")}>
                    {d.getDate()}
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  {groupByPost(items).map((g) => <PostCard key={g[0].folder} items={g} compact={view === "month"} onOpen={setOpenId} />)}
                </div>
                {view === "week" && items.length === 0 && i === 0 && entries.length === 0 && (
                  <p className="p-2 text-xs text-muted-foreground">Nothing planned. Ask Claude to plan the week.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {/* Phones: week as an agenda list, one day per row. */}
      {view === "week" && (
        <ol className="flex flex-col divide-y rounded-xl border bg-card md:hidden">
          {days.map((d) => {
            const key = iso(d);
            const items = byDay.get(key) ?? [];
            return (
              <li key={key} className="flex gap-3 p-3">
                <div className="w-10 shrink-0 text-center">
                  <div className="text-[11px] text-muted-foreground uppercase">{fmt(d, { weekday: "short" })}</div>
                  <div className={cn("mx-auto mt-0.5 flex size-7 items-center justify-center rounded-full text-sm tabular-nums", key === today ? "bg-primary font-semibold text-primary-foreground" : "font-medium")}>{d.getDate()}</div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  {items.length === 0 ? <p className="pt-2 text-xs text-muted-foreground">Nothing planned</p> : groupByPost(items).map((g) => <PostCard key={g[0].folder} items={g} compact={false} onOpen={setOpenId} />)}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <p className="hidden text-xs text-muted-foreground md:block">Drag a post to another day to reschedule it.</p>

      <PostEditor entries={entries} openId={openId} onOpen={setOpenId} />
    </div>
  );
}

function DayHead({ d, label, isToday }: { d: Date; label: string; isToday: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span>{label}</span>
      <span className={cn("flex size-6 items-center justify-center rounded-full tabular-nums", isToday ? "bg-primary font-semibold text-primary-foreground" : "text-foreground")}>
        {d.getDate()}
      </span>
    </div>
  );
}

function PostCard({ items, compact, onOpen }: { items: Entry[]; compact: boolean; onOpen: (id: string) => void }) {
  const first = items[0];
  const sorted = PLATFORM_ORDER.map((p) => items.find((e) => e.platform === p)).filter(Boolean) as Entry[];
  const ids = sorted.map((e) => e.id).join(",");
  return (
    <div
      draggable
      onDragStart={(ev) => ev.dataTransfer.setData("text/plain", ids)}
      className="group min-w-0 cursor-grab rounded-lg border border-transparent bg-background shadow-[0_0_0_1px_oklch(0_0_0/0.08),0_1px_2px_oklch(0_0_0/0.05)] transition-shadow hover:shadow-[0_0_0_1px_oklch(0_0_0/0.12),0_2px_8px_oklch(0_0_0/0.08)] active:cursor-grabbing dark:shadow-[0_0_0_1px_oklch(1_0_0/0.1)]"
    >
      {compact ? (
        <button onClick={() => onOpen(sorted[0].id)} title={first.title} className="flex w-full min-w-0 items-center gap-1.5 px-1.5 py-1 text-left">
          <span className="flex shrink-0 gap-0.5">
            {sorted.map((e) => <PlatformIcon key={e.id} platform={e.platform} className="size-3" />)}
          </span>
          <span className="truncate text-xs font-medium 2xl:line-clamp-2 2xl:whitespace-normal">{first.title}</span>
        </button>
      ) : (
        <>
          <button onClick={() => onOpen(sorted[0].id)} className="block w-full px-2.5 pt-2 pb-1.5 text-left">
            <span className="line-clamp-3 text-[13px] leading-snug font-medium 2xl:text-sm">{first.title}</span>
          </button>
          <ul className="@container border-t px-1 py-1">
            {sorted.map((e) => (
              <li key={e.id}>
                <button onClick={() => onOpen(e.id)} className="flex w-full min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-xs hover:bg-muted" aria-label={`${PLATFORM_LABEL[e.platform]}, ${STATUS_LABEL[e.status]}`}>
                  <PlatformIcon platform={e.platform} className="size-3" />
                  <span className="min-w-0 flex-1 truncate">{PLATFORM_LABEL[e.platform]}</span>
                  {/* Time only when the card is wide enough; the name truncates first. */}
                  {e.time && <span className="hidden shrink-0 text-[11px] text-muted-foreground tabular-nums @[10rem]:inline">{fmtTime(e.time)}</span>}
                  <StatusIcon status={e.status} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
