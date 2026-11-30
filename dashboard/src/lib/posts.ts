import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import matter from "gray-matter";

export const ROOT = path.resolve(process.cwd(), "..");
const POSTS = path.join(ROOT, "posts");
const OUT = path.join(ROOT, "out");

export const PLATFORMS = ["linkedin", "x", "bluesky", "threads"] as const;
export type Platform = (typeof PLATFORMS)[number];
export const LABEL: Record<Platform, string> = { linkedin: "LinkedIn", x: "X", bluesky: "Bluesky", threads: "Threads" };
const HEADING: Record<Platform, string> = { linkedin: "LinkedIn", x: "X", bluesky: "Bluesky", threads: "Threads" };
export type Status = "backlog" | "draft" | "approved" | "scheduled" | "posted";

export type Entry = {
  id: string; // folder:platform
  folder: string;
  title: string;
  platform: Platform;
  date: string; // "" = no date (backlog)
  time: string; // "HH:MM" in Flovet's local time (WAT), "" if not set
  status: Status;
  skip: boolean; // Flovet won't post this platform
  url: string;
  impressions: number;
  reactions: number;
  comments: number;
  text: string;
  images: string[];
  files: string[]; // other files in out/<folder>, e.g. the carousel PDF
};

function sectionRange(body: string, p: Platform) {
  // [ \t] not \s: \s would swallow the blank lines after the heading, and every save would add two more.
  const re = new RegExp(`^## ${HEADING[p]}[ \\t]*$`, "m");
  const m = re.exec(body);
  if (!m) return null;
  const start = m.index + m[0].length;
  const rest = body.slice(start);
  const next = /^## /m.exec(rest);
  return { start, end: next ? start + next.index : body.length };
}

function toDate(v: unknown, fallback: string) {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (v === "") return ""; // deliberately no date
  return typeof v === "string" && v ? v : fallback;
}

export function readEntries(): Entry[] {
  if (!fs.existsSync(POSTS)) return [];
  const out: Entry[] = [];
  for (const folder of fs.readdirSync(POSTS)) {
    const file = path.join(POSTS, folder, "social.md");
    if (!fs.existsSync(file)) continue;
    const { data, content } = matter(fs.readFileSync(file, "utf8"), {}); // {} turns off gray-matter's cache, which shares (and leaks) mutated data objects
    const folderDate = folder.slice(0, 10);
    const imgDir = path.join(OUT, folder);
    const built = fs.existsSync(imgDir) ? fs.readdirSync(imgDir) : [];
    const images = built.filter((f) => f.endsWith(".png"));
    const files = built.filter((f) => f.endsWith(".pdf"));
    for (const p of PLATFORMS) {
      const r = sectionRange(content, p);
      if (!r) continue;
      const meta = data.platforms?.[p] ?? {};
      out.push({
        id: `${folder}:${p}`,
        folder,
        title: data.title ?? folder,
        platform: p,
        date: toDate(meta.date, folderDate),
        time: typeof meta.time === "string" ? meta.time : "",
        status: meta.status ?? "draft",
        skip: meta.skip === true,
        url: meta.url ?? "",
        impressions: Number(meta.impressions ?? 0),
        reactions: Number(meta.reactions ?? 0),
        comments: Number(meta.comments ?? 0),
        text: content.slice(r.start, r.end).trim(),
        images,
        files,
      });
    }
  }
  return out.sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999") || (a.time || "99").localeCompare(b.time || "99"));
}

export type Update = Partial<Pick<Entry, "date" | "time" | "status" | "skip" | "url" | "impressions" | "reactions" | "comments" | "text">>;

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** Backlog means "no date" (decision 0007): keep the two in step. */
function applyRules(cur: Record<string, unknown>, u: Update): Update {
  const r = { ...u };
  const status = (r.status ?? cur.status ?? "draft") as Status;
  if (r.status === "backlog") r.date = "";
  else if (r.date === "" && status !== "posted") r.status = "backlog";
  else if (r.date && status === "backlog") r.status = "draft";
  if (status === "posted" && !(r.date ?? cur.date)) r.date = today();
  return r;
}

export function updateEntry(folder: string, p: Platform, u: Update) {
  if (!/^[\w-]+$/.test(folder) || !PLATFORMS.includes(p)) throw new Error("Bad post id");
  const file = path.join(POSTS, folder, "social.md");
  const parsed = matter(fs.readFileSync(file, "utf8"), {}); // {} turns off gray-matter's cache, which shares (and leaks) mutated data objects
  const data = parsed.data as { platforms?: Record<string, Record<string, unknown>> };
  let content = parsed.content;
  data.platforms ??= {};
  const { text, ...meta } = applyRules(data.platforms[p] ?? {}, u);
  data.platforms[p] = { ...(data.platforms[p] ?? {}), ...meta };
  if (meta.skip === false) delete data.platforms[p].skip;
  for (const m of Object.values(data.platforms)) if (m.date instanceof Date) m.date = m.date.toISOString().slice(0, 10);
  if (text !== undefined) {
    const r = sectionRange(content, p);
    if (r) content = content.slice(0, r.start) + "\n\n" + text.trim() + "\n\n" + content.slice(r.end);
  }
  fs.writeFileSync(file, matter.stringify(content, data));
}

function pdfPath(folder: string, name: string) {
  if (!/^[\w-]+$/.test(folder) || !/^[\w.-]+\.pdf$/.test(name)) return null;
  return path.join(OUT, folder, name);
}
/** Open the file manager with the PDF selected (local app only). */
export function revealPdf(folder: string, name: string) {
  const f = pdfPath(folder, name);
  if (!f || !fs.existsSync(f)) return false;
  if (process.platform === "win32") spawn("explorer.exe", [`/select,"${f}"`], { detached: true, stdio: "ignore", windowsVerbatimArguments: true }).unref();
  else if (process.platform === "darwin") spawn("open", ["-R", f], { detached: true, stdio: "ignore" }).unref();
  else spawn("xdg-open", [path.dirname(f)], { detached: true, stdio: "ignore" }).unref();
  return true;
}

export function imagePath(folder: string, name: string) {
  if (!/^[\w-]+$/.test(folder) || !/^[\w.-]+\.png$/.test(name)) return null;
  return path.join(OUT, folder, name);
}

// Idea bank: posts/IDEAS.md, one "- idea" line each.
const IDEAS = path.join(POSTS, "IDEAS.md");
const IDEAS_HEAD = "# Ideas\n\nOne idea per line. Claude and the dashboard both edit this file.\n\n";

export function readIdeas(): string[] {
  if (!fs.existsSync(IDEAS)) return [];
  return fs.readFileSync(IDEAS, "utf8").split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2).trim()).filter(Boolean);
}

export function writeIdeas(ideas: string[]) {
  fs.writeFileSync(IDEAS, IDEAS_HEAD + ideas.map((i) => `- ${i.replace(/\n/g, " ")}`).join("\n") + "\n");
}

export function createPostFromIdea(title: string, date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Bad date");
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "post";
  let folder = `${date}-${slug}`;
  for (let n = 2; fs.existsSync(path.join(POSTS, folder)); n++) folder = `${date}-${slug}-${n}`;
  fs.mkdirSync(path.join(POSTS, folder));
  const platforms = Object.fromEntries(PLATFORMS.map((p) => [p, { date, status: "draft" }]));
  const body = `# Social copy: ${title}\n\n` + PLATFORMS.map((p) => `## ${HEADING[p]}\n\n`).join("");
  fs.writeFileSync(path.join(POSTS, folder, "social.md"), matter.stringify(body, { title, platforms }));
}
