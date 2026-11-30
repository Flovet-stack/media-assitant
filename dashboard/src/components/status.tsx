import { CalendarClock, Inbox, CircleCheck, CircleDashed, Send } from "lucide-react";
import type { Platform, Status } from "@/lib/posts";
import { PLATFORM_LABEL, STATUS_LABEL } from "@/lib/ui";
import { cn } from "@/lib/utils";

const ICON = { backlog: Inbox, draft: CircleDashed, approved: CircleCheck, scheduled: CalendarClock, posted: Send } as const;
const TONE: Record<Status, string> = {
  backlog: "text-muted-foreground",
  draft: "text-amber-700 dark:text-amber-400",
  approved: "text-emerald-700 dark:text-emerald-400",
  scheduled: "text-sky-700 dark:text-sky-400",
  posted: "text-muted-foreground",
};

// Icon + word, never colour alone.
export function StatusLabel({ status, className }: { status: Status; className?: string }) {
  const Icon = ICON[status];
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium", TONE[status], className)}>
      <Icon className="size-3.5" strokeWidth={2} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function PlatformLabel({ platform, className }: { platform: Platform; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <PlatformIcon platform={platform} />
      {PLATFORM_LABEL[platform]}
    </span>
  );
}

export function StatusIcon({ status }: { status: Status }) {
  const Icon = ICON[status];
  return <Icon className={cn("size-3.5 shrink-0", TONE[status])} strokeWidth={2} aria-label={STATUS_LABEL[status]} />;
}

// Official marks from Simple Icons (CC0), 24×24, drawn in each brand's colour.
const LOGO: Record<Platform, { d: string; color: string }> = {
  linkedin: {
    color: "text-[#0a66c2]",
    d: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  x: {
    color: "text-foreground",
    d: "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z",
  },
  bluesky: {
    color: "text-[#1185fe]",
    d: "M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.970-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026",
  },
  threads: {
    color: "text-foreground",
    d: "M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.970 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z",
  },
};

/** The platform's logo. Decorative: always sits next to the platform name or inside a labelled control. */
export function PlatformIcon({ platform, className }: { platform: Platform; className?: string }) {
  const { d, color } = LOGO[platform];
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-3.5 shrink-0 fill-current", color, className)}>
      <path d={d} />
    </svg>
  );
}
