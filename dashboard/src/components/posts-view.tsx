"use client";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Columns3, ImageOff, List, Rows3 } from "lucide-react";
import type { Entry, Platform, Status } from "@/lib/posts";
import { PLATFORM_LABEL, PLATFORM_ORDER } from "@/lib/ui";
import { PlatformIcon } from "@/components/status";
import { PostsBoard, type When } from "@/components/posts-board";
import { PostsTable } from "@/components/posts-table";
import { PostEditor } from "@/components/post-editor";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const WHEN: { value: When; label: string }[] = [
  { value: "all", label: "Any time" },
  { value: "week", label: "This week" },
  { value: "2weeks", label: "Next 2 weeks" },
  { value: "nodate", label: "No date" },
];

/** Posts page: Board (default) or List. Every view setting lives in the URL, so a view can be bookmarked. */
export function PostsView({ entries }: { entries: Entry[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);

  const view = params.get("view") === "list" ? "list" : "board";
  const platform = (PLATFORM_ORDER as string[]).includes(params.get("platform") ?? "") ? (params.get("platform") as Platform) : "all";
  const when = (WHEN.find((w) => w.value === params.get("when"))?.value ?? "all") as When;
  const gfx = params.get("gfx") === "1";
  const group = params.get("group") === "1";
  const status = (params.get("status") ?? "all") as "all" | Status;

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === "all" || (k === "view" && v === "board")) next.delete(k);
      else next.set(k, v);
    }
    const q = next.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Posts</h1>
          <p className="text-sm text-muted-foreground">
            {view === "board" ? "Where every post stands. Drag a card to change its status." : "Every post on every platform. Sort by a number to find what worked."}
          </p>
        </div>
        <ToggleGroup variant="outline" size="sm" spacing={0} value={[view]} onValueChange={(v) => v[0] && set({ view: v[0] })} aria-label="View">
          <ToggleGroupItem value="board" className="gap-1.5 px-3"><Columns3 className="size-4" aria-hidden />Board</ToggleGroupItem>
          <ToggleGroupItem value="list" className="gap-1.5 px-3"><List className="size-4" aria-hidden />List</ToggleGroupItem>
        </ToggleGroup>
      </header>

      {view === "board" ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup variant="outline" size="sm" spacing={0} value={[platform]} onValueChange={(v) => v[0] && set({ platform: v[0] })} aria-label="Platform">
              <ToggleGroupItem value="all" className="px-3">All platforms</ToggleGroupItem>
              {PLATFORM_ORDER.map((p) => (
                <ToggleGroupItem key={p} value={p} className="gap-1.5 px-3">
                  <PlatformIcon platform={p} />
                  {PLATFORM_LABEL[p]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <ToggleGroup variant="outline" size="sm" spacing={0} value={[when]} onValueChange={(v) => v[0] && set({ when: v[0] })} aria-label="When">
              {WHEN.map((w) => <ToggleGroupItem key={w.value} value={w.value} className="px-3">{w.label}</ToggleGroupItem>)}
            </ToggleGroup>
            <Toggle variant="outline" size="sm" pressed={gfx} onPressedChange={(p) => set({ gfx: p ? "1" : null })} className="gap-1.5 px-3">
              <ImageOff className="size-4" aria-hidden />
              Graphics not built
            </Toggle>
            <Toggle variant="outline" size="sm" pressed={group && platform === "all"} disabled={platform !== "all"} onPressedChange={(p) => set({ group: p ? "1" : null })} className="gap-1.5 px-3">
              <Rows3 className="size-4" aria-hidden />
              Group by platform
            </Toggle>
          </div>
          <PostsBoard entries={entries} filters={{ platform, when, gfx, group }} onOpen={setOpenId} onSeeAllPosted={() => set({ view: "list", status: "posted" })} />
        </>
      ) : (
        <PostsTable entries={entries} filter={status} onFilter={(f) => set({ status: f })} onOpen={setOpenId} />
      )}

      <PostEditor entries={entries} openId={openId} onOpen={setOpenId} />
    </div>
  );
}
