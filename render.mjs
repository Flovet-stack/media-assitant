// Render slides to PNG (1080×1350 @2x) and each post folder to a carousel PDF.
//   node render.mjs                 → everything
//   node render.mjs templates       → only templates/
//   node render.mjs <post-folder>   → one post, e.g. 2026-11-28-free-icon-libraries
import { chromium } from "playwright";
import { readdirSync, mkdirSync, statSync } from "fs";
import { resolve, join } from "path";
import { pathToFileURL } from "url";

const only = process.argv[2];
const jobs = []; // { name, dir, outDir, pdf }
if (!only || only === "templates") jobs.push({ name: "templates", dir: "templates", outDir: "out/templates", pdf: false });
for (const d of readdirSync("posts")) {
  if (!statSync(join("posts", d)).isDirectory() || (only && only !== d)) continue;
  jobs.push({ name: d, dir: join("posts", d), outDir: join("out", d), pdf: true });
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
for (const job of jobs) {
  mkdirSync(job.outDir, { recursive: true });
  const slides = readdirSync(job.dir).filter(f => f.endsWith(".html")).sort();
  const pngs = [];
  for (const f of slides) {
    await page.goto(pathToFileURL(resolve(job.dir, f)).href, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const out = join(job.outDir, f.replace(".html", ".png"));
    await page.screenshot({ path: out });
    pngs.push(await page.screenshot({ type: "jpeg", quality: 90 }));
    console.log("✓", out);
  }
  if (job.pdf && pngs.length) {
    const imgs = pngs.map(p => `<img src="data:image/jpeg;base64,${p.toString("base64")}">`).join("");
    await page.setContent(`<style>@page{size:1080px 1350px;margin:0}body{margin:0}img{display:block;width:1080px;height:1350px;page-break-after:always}</style>${imgs}`);
    const pdf = join(job.outDir, `${job.name}.pdf`);
    await page.pdf({ path: pdf, width: "1080px", height: "1350px", printBackground: true });
    console.log("✓", pdf, "(carousel for LinkedIn document post)");
  }
}
await browser.close();
