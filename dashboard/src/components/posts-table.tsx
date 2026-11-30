"use client";
import { Fragment, useState } from "react";
import { ArrowDown, Search } from "lucide-react";
import type { Entry, Status } from "@/lib/posts";
import { fmt, fmtTime, fromIso, PLATFORM_ORDER } from "@/lib/ui";
import { BestTimes } from "@/components/best-times";
import { PlatformLabel, StatusLabel } from "@/components/status";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type Sort = "date" | "impressions" | "reactions" | "comments";
const FILTERS: { value: "all" | Status; label: string }[] = [
  { value: "all", label: "All" },
  { value: "backlog", label: "Backlog" },
  { value: "draft", label: "To review" },
  { value: "approved", label: "Approved" },
  { value: "scheduled", label: "Scheduled" },
  { value: "posted", label: "Posted" },
];

export function PostsTable({ entries, filter, onFilter, onOpen }: { entries: Entry[]; filter: "all" | Status; onFilter: (f: "all" | Status) => void; onOpen: (id: string) => void }) {
  const [sort, setSort] = useState<Sort>("date");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const count = (f: "all" | Status) => (f === "all" ? entries.length : entries.filter((e) => e.status === f).length);
  const list = entries
    .filter((e) => (filter === "all" || e.status === filter) && (!q || e.title.toLowerCase().includes(q)))
    .sort((a, b) => b.date.localeCompare(a.date) || PLATFORM_ORDER.indexOf(a.platform) - PLATFORM_ORDER.indexOf(b.platform));
  if (sort !== "date") list.sort((a, b) => b[sort] - a[sort]);
  // Sorted by date: a heading row whenever the month changes, so old posts stay easy to scan.
  const month = (e: Entry) => (e.date ? fmt(fromIso(e.date), { month: "long", year: "numeric" }) : "No date");

  const sortHead = (k: Sort, label: string) => (
    <th key={k} scope="col" className="px-3 py-2.5 text-right font-medium" aria-sort={sort === k ? "descending" : "none"}>
      <button onClick={() => setSort(sort === k ? "date" : k)} className={cn("inline-flex items-center gap-1 hover:text-foreground", sort === k && "text-foreground")}>
        {label}
        <ArrowDown className={cn("size-3.5", sort === k ? "opacity-100" : "opacity-0")} aria-hidden />
      </button>
    </th>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup variant="outline" size="sm" spacing={0} value={[filter]} onValueChange={(v) => v[0] && onFilter(v[0] as typeof filter)} aria-label="Filter by status">
          {FILTERS.map((f) => (
            <ToggleGroupItem key={f.value} value={f.value} className="gap-1.5 px-3">
              {f.label}
              <span className="text-xs text-muted-foreground tabular-nums">{count(f.value)}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search posts by title</span>
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" value={query} onChange={(ev) => setQuery(ev.target.value)} placeholder="Search titles" className="h-8 pl-8" />
        </label>
      </div>

      <BestTimes entries={entries} />

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[44rem] text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-medium">Date</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Time</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Post</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Platform</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
              {sortHead("impressions", "Impressions")}
              {sortHead("reactions", "Reactions")}
              {sortHead("comments", "Comments")}
            </tr>
          </thead>
          <tbody>
            {list.map((e, i) => (
              <Fragment key={e.id}>
              {sort === "date" && month(e) !== (i ? month(list[i - 1]) : "") && (
                <tr className="border-b bg-muted/20">
                  <th colSpan={8} scope="rowgroup" className="px-3 pt-4 pb-1.5 text-left text-xs font-medium text-muted-foreground">{month(e)}</th>
                </tr>
              )}
              <tr className="border-b last:border-0 hover:bg-muted/40">
                <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground tabular-nums">{e.date ? fmt(fromIso(e.date), { weekday: "short", day: "numeric", month: "short", year: e.date.slice(0, 4) === String(new Date().getFullYear()) ? undefined : "numeric" }) : "No date"}</td>
                <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground tabular-nums">{e.time ? fmtTime(e.time) : "–"}</td>
                <td className="max-w-80 px-3 py-2.5 xl:max-w-xl">
                  <button onClick={() => onOpen(e.id)} className="truncate text-left font-medium hover:underline">{e.title}</button>
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap"><PlatformLabel platform={e.platform} /></td>
                <td className="px-3 py-2.5 whitespace-nowrap"><StatusLabel status={e.status} /></td>
                {(["impressions", "reactions", "comments"] as const).map((k) => (
                  <td key={k} className="px-3 py-2.5 text-right tabular-nums">{e[k] ? e[k].toLocaleString("en-GB") : <span className="text-muted-foreground">–</span>}</td>
                ))}
              </tr>
              </Fragment>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={8} className="px-3 py-10 text-center text-muted-foreground">{q ? `No posts match “${query.trim()}”.` : "No posts with this status."}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Numbers and times are set in the post panel. Times are your local time (WAT).</p>

    </div>
  );
}
