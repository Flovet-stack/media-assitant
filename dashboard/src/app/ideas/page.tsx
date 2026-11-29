import { Suspense } from "react";
import { connection } from "next/server";
import { readIdeas } from "@/lib/posts";
import { IdeasList } from "@/components/ideas-list";

async function Content() {
  await connection();
  return <IdeasList ideas={readIdeas()} />;
}

export default function Page() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}
