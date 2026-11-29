// Render one post with different display fonts for comparison.
// Usage: node compare-fonts.mjs [post-name]   → out/compare/<post>--<font>.png
import { chromium } from "playwright";
import { mkdirSync } from "fs";
import { resolve } from "path";
import { pathToFileURL } from "url";

const post = process.argv[2] || "icon-evolution";
const fonts = {
  "instrument-serif": { family: "Instrument Serif", css: "" },
  "eb-garamond": {
    family: "EB Garamond",
    url: "https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500&display=swap",
    css: ".title { font-weight: 400; letter-spacing: -0.025em; line-height: 0.95; font-size: 94px; }",
  },
  "bricolage-grotesque": {
    family: "Bricolage Grotesque",
    url: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&display=swap",
    css: ".title { font-weight: 500; letter-spacing: -0.04em; line-height: 0.98; font-size: 96px; }",
  },
};

mkdirSync("out/compare", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
for (const [name, f] of Object.entries(fonts)) {
  await page.goto(pathToFileURL(resolve("templates", `${post}.html`)).href, { waitUntil: "networkidle" });
  if (f.url) await page.addStyleTag({ url: f.url });
  await page.addStyleTag({ content: `:root{--font-display:"${f.family}",Georgia,serif} ${f.css}` });
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  const out = `out/compare/${post}--${name}.png`;
  await page.screenshot({ path: out });
  console.log("✓", out);
}
await browser.close();
