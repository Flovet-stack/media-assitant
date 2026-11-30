// Screenshot the websites a post mentions, before writing it.
// Usage: node capture.mjs <post-folder> name=url[::text to scroll to] [...] [--video]
//   → posts/<post-folder>/screens/<name>.png (1440×900; top of page, or scrolled to the text)
//   → out/research/<post-folder>/<name>.txt (page text, for checking facts; not committed)
//   --video also records each page load + a slow scroll to screens/<name>.webm
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, renameSync } from "node:fs";
import { join } from "node:path";

const [folder, ...rest] = process.argv.slice(2);
const video = rest.includes("--video");
const pairs = rest.filter((a) => a.includes("=")).map((a) => [a.slice(0, a.indexOf("=")), a.slice(a.indexOf("=") + 1)]);
if (!folder || !pairs.length) {
  console.log("Usage: node capture.mjs <post-folder> name=url [name=url ...] [--video]");
  process.exit(1);
}

const shots = join("posts", folder, "screens");
const text = join("out", "research", folder);
mkdirSync(shots, { recursive: true });
mkdirSync(text, { recursive: true });

// Cookie banners: prefer the "reject / necessary only" button, otherwise hide common banners.
const REJECT = /^(reject( all)?|decline( all)?|necessary only|only necessary|use necessary cookies only|deny)$/i;
const HIDE = "#onetrust-consent-sdk, #CybotCookiebotDialog, .cc-window, [id*='cookie' i][class*='banner' i], [class*='cookie-banner' i], [aria-label*='cookie' i][role='dialog']";

const browser = await chromium.launch();
for (const [name, spec] of pairs) {
  const [url, target] = spec.split("::");
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    ...(video ? { recordVideo: { dir: shots, size: { width: 1440, height: 900 } } } : {}),
  });
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 }).catch(() => page.waitForLoadState("load"));
    const btn = page.getByRole("button", { name: REJECT }).first();
    if (await btn.isVisible().catch(() => false)) await btn.click().catch(() => {});
    await page.addStyleTag({ content: `${HIDE} { display: none !important; }` });
    // Fixed popups that mention cookies or privacy (consent notices without a reject button).
    await page.evaluate(() => {
      for (const el of document.querySelectorAll("body *")) {
        const s = getComputedStyle(el);
        if ((s.position === "fixed" || s.position === "sticky") && /cookie|privacy/i.test(el.textContent || "") && el.textContent.length < 1500) el.remove();
      }
    });
    if (target) {
      const el = page.getByText(target, { exact: false }).first();
      await el.scrollIntoViewIfNeeded().catch(() => {});
      await page.evaluate(() => window.scrollBy(0, -120));
    }
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(shots, `${name}.png`) });
    writeFileSync(join(text, `${name}.txt`), `${url}\n\n${await page.innerText("body")}`);
    if (video) {
      for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(400); }
    }
    console.log(`ok   ${name}  ${url}`);
  } catch (e) {
    console.log(`fail ${name}  ${url}  ${e.message.split("\n")[0]}`);
  }
  const v = page.video();
  await ctx.close();
  if (v) renameSync(await v.path(), join(shots, `${name}.webm`));
}
await browser.close();
