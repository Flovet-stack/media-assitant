import type { Entry, Platform } from "@/lib/posts";
import { fmt, fmtTime, fromIso, PLATFORM_ORDER } from "@/lib/ui";
import { PlatformLabel } from "@/components/status";

const MIN_POSTS = 3; // below this, a "best time" is noise

/** Per platform: which weekday + time slot earned the most reactions + comments on average, from posted posts. */
export function BestTimes({ entries }: { entries: Entry[] }) {
  const posted = entries.filter((e) => e.status === "posted" && e.time);

  return (
    <section aria-labelledby="best-times" className="rounded-xl border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="best-times" className="text-sm font-semibold">Best times so far</h2>
        <p className="text-xs text-muted-foreground">Average reactions + comments per slot, your local time. Needs {MIN_POSTS}+ posted posts per platform.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PLATFORM_ORDER.map((p) => <PlatformBest key={p} platform={p} posts={posted.filter((e) => e.platform === p)} />)}
      </div>
    </section>
  );
}

function PlatformBest({ platform, posts }: { platform: Platform; posts: Entry[] }) {
  const slots = new Map<string, { total: number; n: number; day: string; time: string }>();
  for (const e of posts) {
    const day = fmt(fromIso(e.date), { weekday: "short" });
    const hour = `${e.time.slice(0, 2)}:00`; // group by the hour
    const key = `${day} ${hour}`;
    const s = slots.get(key) ?? { total: 0, n: 0, day, time: hour };
    s.total += e.reactions + e.comments;
    s.n += 1;
    slots.set(key, s);
  }
  const best = [...slots.values()].sort((a, b) => b.total / b.n - a.total / a.n)[0];

  return (
    <div className="rounded-lg bg-muted/40 p-3">
      <PlatformLabel platform={platform} className="text-xs font-medium" />
      {posts.length < MIN_POSTS || !best ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {posts.length} of {MIN_POSTS} posted posts with a time set. Set the time in a posted post to include it.
        </p>
      ) : (
        <>
          <p className="mt-2 text-lg font-semibold tabular-nums">{best.day} · {fmtTime(best.time)}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {Math.round(best.total / best.n).toLocaleString("en-GB")} avg reactions + comments · {best.n} {best.n === 1 ? "post" : "posts"} · from {posts.length} posted
          </p>
        </>
      )}
    </div>
  );
}
