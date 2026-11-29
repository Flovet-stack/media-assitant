"use client";
import { useState } from "react";
import { ArrowDown } from "lucide-react";
import type { Entry, Status } from "@/lib/posts";
import { fmt, fmtTime, fromIso, PLATFORM_ORDER } from "@/lib/ui";
import { BestTimes } from "@/components/best-times";
import { PlatformLabel, StatusLabel } from "@/components/status";
import { PostEditor } from "@/components/post-editor";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type Sort = "date" | "impressions" | "reactions" | "comments";
const FILTERS: { value: "all" | Status; label: string }[] = [
  { value: "all", label: "All" },
  { value: "draft", label: "To review" },
  { value: "approved", label: "Approved" },
  { value: "scheduled", label: "Scheduled" },
  { value: "posted", label: "Posted" },
];

export function PostsTable({ entries }: { entries: Entry[] }) {
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [sort, setSort] = useState<Sort>("date");
  const [openId, setOpenId] = useState<string | null>(null);

  const count = (f: "all" | Status) => (f === "all" ? entries.length : entries.filter((e) => e.status === f).length);
  const list = entries
    .filter((e) => filter === "all" || e.status === filter)
    .sort((a, b) => b.date.localeCompare(a.date) || PLATFORM_ORDER.indexOf(a.platform) - PLATFORM_ORDER.indexOf(b.platform));
  if (sort !== "date") list.sort((a, b) => b[sort] - a[sort]);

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
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Posts</h1>
          <p className="text-sm text-muted-foreground">Every post on every platform. Sort by a number to find what worked.</p>
        </div>
        <ToggleGroup variant="outline" size="sm" spacing={0} value={[filter]} onValueChange={(v) => v[0] && setFilter(v[0] as typeof filter)} aria-label="Filter by status">
          {FILTERS.map((f) => (
            <ToggleGroupItem key={f.value} value={f.value} className="gap-1.5 px-3">
              {f.label}
              <span className="text-xs text-muted-foreground tabular-nums">{count(f.value)}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </header>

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
            {list.map((e) => (
              <tr key={e.id} className="border-b last:border-0 hover:bg-muted/40">
                <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground tabular-nums">{fmt(fromIso(e.date), { weekday: "short", day: "numeric", month: "short" })}</td>
                <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground tabular-nums">{e.time ? fmtTime(e.time) : "–"}</td>
                <td className="max-w-80 px-3 py-2.5 xl:max-w-xl">
                  <button onClick={() => setOpenId(e.id)} className="truncate text-left font-medium hover:underline">{e.title}</button>
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap"><PlatformLabel platform={e.platform} /></td>
                <td className="px-3 py-2.5 whitespace-nowrap"><StatusLabel status={e.status} /></td>
                {(["impressions", "reactions", "comments"] as const).map((k) => (
                  <td key={k} className="px-3 py-2.5 text-right tabular-nums">{e[k] ? e[k].toLocaleString("en-GB") : <span className="text-muted-foreground">–</span>}</td>
                ))}
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={8} className="px-3 py-10 text-center text-muted-foreground">No posts with this status.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Numbers and times are set in the post panel. Times are your local time (WAT).</p>

      <PostEditor entries={entries} openId={openId} onOpen={setOpenId} />
    </div>
  );
}
