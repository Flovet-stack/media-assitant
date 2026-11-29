import { Suspense } from "react";
import { connection } from "next/server";
import { readEntries } from "@/lib/posts";
import { PostsTable } from "@/components/posts-table";

async function Content() {
  await connection();
  return <PostsTable entries={readEntries()} />;
}

export default function Page() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}
