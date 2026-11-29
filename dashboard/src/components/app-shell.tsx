"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Lightbulb, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Calendar", icon: CalendarDays },
  { href: "/posts", label: "Posts", icon: ListChecks },
  { href: "/ideas", label: "Ideas", icon: Lightbulb },
];

export function AppShell({ children, counts }: { children: React.ReactNode; counts: { review: number; ideas: number } }) {
  const path = usePathname();
  const badge: Record<string, number> = { "/posts": counts.review, "/ideas": counts.ideas };
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="border-b bg-sidebar md:sticky md:top-0 md:h-dvh md:w-56 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex items-center gap-4 px-4 py-3 md:flex-col md:items-stretch md:gap-6 md:py-5">
          <div className="hidden text-sm font-semibold tracking-tight md:block md:px-2">Content studio</div>
          <nav aria-label="Main" className="flex w-full gap-1 md:flex-col">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? path === "/" : path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors",
                    active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" strokeWidth={active ? 2 : 1.75} aria-hidden />
                  {label}
                  {!!badge[href] && (
                    <span className="ml-auto hidden rounded-full bg-background px-1.5 text-xs tabular-nums text-muted-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.08)] md:inline">
                      {badge[href]}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8 2xl:px-10">
        <div className="w-full">{children}</div>
      </main>
    </div>
  );
}
