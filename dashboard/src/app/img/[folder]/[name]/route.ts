import fs from "node:fs";
import { imagePath } from "@/lib/posts";

export async function GET(_: Request, { params }: { params: Promise<{ folder: string; name: string }> }) {
  const { folder, name } = await params;
  const p = imagePath(folder, name);
  if (!p || !fs.existsSync(p)) return new Response("Not found", { status: 404 });
  return new Response(fs.readFileSync(p), { headers: { "content-type": "image/png" } });
}
