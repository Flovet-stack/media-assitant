"use server";
import { revalidatePath } from "next/cache";
import { createPostFromIdea, revealPdf, readIdeas, updateEntry, writeIdeas, type Platform, type Update } from "@/lib/posts";

export async function savePost(id: string, u: Update) {
  const [folder, platform] = id.split(":");
  updateEntry(folder, platform as Platform, u);
  revalidatePath("/", "layout");
}

/** Several platforms at once (board drag): same update for each id. */
export async function savePosts(ids: string[], u: Update) {
  for (const id of ids) {
    const [folder, platform] = id.split(":");
    updateEntry(folder, platform as Platform, u);
  }
  revalidatePath("/", "layout");
}

export async function addIdea(text: string) {
  if (!text.trim()) return;
  writeIdeas([...readIdeas(), text.trim()]);
  revalidatePath("/", "layout");
}

export async function removeIdea(index: number) {
  writeIdeas(readIdeas().filter((_, i) => i !== index));
  revalidatePath("/", "layout");
}

export async function scheduleIdea(index: number, date: string) {
  const ideas = readIdeas();
  const idea = ideas[index];
  if (!idea) return;
  createPostFromIdea(idea, date);
  writeIdeas(ideas.filter((_, i) => i !== index));
  revalidatePath("/", "layout");
}

/** Decision 0007: a posted post becomes a new idea; the original stays untouched. */
export async function reuseAsIdea(folder: string, title: string) {
  const line = `[Reuse · ${folder}] ${title}`;
  const ideas = readIdeas();
  if (!ideas.includes(line)) writeIdeas([...ideas, line]);
  revalidatePath("/", "layout");
}

export async function openPdfInFolder(folder: string, name: string) {
  return revealPdf(folder, name);
}
