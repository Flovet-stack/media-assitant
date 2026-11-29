import { Suspense } from "react";
import { connection } from "next/server";
import { readEntries } from "@/lib/posts";
import { CalendarView } from "@/components/calendar-view";

async function Content() {
  await connection();
  return <CalendarView entries={readEntries()} />;
}

export default function Page() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}
