# LinkedIn Graphics — Flovet Asong

A small design system for LinkedIn post graphics (1080×1350, 4:5 portrait).

## Structure
- `system/tokens.css` — colours, fonts, sizes, spacing
- `system/base.css` — shared layout: background, frame, header, headline, footer
- `system/components.css` — reusable pieces: pills, tiles, logos, cards, rows, reactions
- `templates/*.html` — the layout library (sample content)
- `posts/<YYYY-MM-DD-slug>/` — one folder per real post: numbered slide files + `build.py`
- `posts/REGISTRY.md` — log of every post, its status, link and fact sources
- `assets/` — background, profile photo, `logos/`, `icons/`, `reactions/`
- `out/` — rendered PNGs, plus a carousel PDF per post

## Making a new post
1. Create `posts/<date>-<slug>/` and copy the templates you need in, numbered in slide order (`01-cover.html`, ...). Asset paths are `../../`.
2. Put real logos in `assets/logos/` (official sources only) and note where facts came from.
3. `node render.mjs <date>-<slug>` → PNGs + PDF in `out/<date>-<slug>/`.
4. Add a row to `posts/REGISTRY.md`.

LinkedIn carousels are uploaded as a **document** post using the PDF.

## Templates (`templates/`)
| File | Layout | Use for |
|---|---|---|
| `01-cover` | Big left-aligned headline + Swipe pill | First slide of a carousel |
| `02-arrow-list` | Category → tile → name | "Tool for each X" lists |
| `03-icon-grid` | 3×2 grid of tiles with captions | Resource roundups |
| `04-stacked-rows` | White row cards with a visual + text | Scales, breakpoints, steps |
| `05-spotlight` | Tile, name, description, preview card, link pill | One tool per carousel slide |
| `06-poll-stacked` | Three stacked options + reaction chips | "Which is better?" (3 options) |
| `07-poll-side` | Two options side by side + reactions | "Which is better?" (A/B) |
| `08-cta` | Closing headline + 3 actions | Last slide of a carousel |
| `icon-evolution` | Old → New comparison table | Before/after comparisons |

Monogram tiles (e.g. "Lc") are placeholders in templates; real posts use `<img class="logo">` with files from `assets/logos/`.

## Commands
- `node render.mjs` — render templates and every post
- `node render.mjs templates` — render only the templates
- `node render.mjs <post-folder>` — render one post (PNGs + PDF)
- `node compare-fonts.mjs icon-evolution` — render a template in several display fonts to `out/compare/`

## Design decisions
- **Display font:** Bricolage Grotesque (weight 500, -0.03em tracking)
- **Text font:** Inter
- **Colours:** Apple-style neutrals — `#1d1d1f` ink, `#6e6e73` secondary, `#86868b` meta
- **Background:** `assets/background-noise.jpg`, a light noise texture
- **Profile photo:** `assets/avatar.jpg`, shown in black and white via CSS `grayscale(1)` (the file itself is unchanged)
- **Footer handle:** `@Flovet Asong`
- **Poll reactions:** LinkedIn's own reaction icons in `assets/reactions/`: `like`, `celebrate`, `support`, `love`, `insightful`, `funny`, `curious` (`.png`). Use as `<div class="react"><img src="…/assets/reactions/like.png" alt="Like"></div>`.

## Resources
- **Platform guide:** `docs/platform-guide.md` — what works on LinkedIn, X and Bluesky (researched 2026-11-28), with sources.
- **Noise & gradient backgrounds:** https://www.noiseandgradient.com — used to make the background texture. Use it again for new textures or variants (e.g. a dark version).

## Dashboard (`dashboard/`)
Local content calendar: Week, Month, All posts. Reads/writes `posts/*/social.md` (front matter = date, status, link, numbers per platform). Shows graphics from `out/`.

    cd dashboard && npm run dev   # http://localhost:3000

See `PROJECT_BRIEF.md` and `docs/decisions/`.

## Writing posts
Claude uses the `social-content` skill (`~/.claude/skills/social-content/SKILL.md`): angles, hooks, per-platform rules, the `social.md` format and a self-review checklist.
