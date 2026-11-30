import { Suspense } from "react";
import { connection } from "next/server";
import { readEntries } from "@/lib/posts";
import { PostsView } from "@/components/posts-view";

async function Content() {
  await connection();
  return <PostsView entries={readEntries()} />;
}

export default function Page() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}
