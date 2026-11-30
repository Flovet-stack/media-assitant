# Post Registry

One row per LinkedIn post. Add a row when a post is created; update **Status** and **Link** when it goes live.

Status: `draft` → `ready` → `posted`

| Date | Folder | Title | Format | Slides | Templates used | Status | Posted | Link | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 2026-11-28 | [2026-11-28-free-icon-libraries](2026-11-28-free-icon-libraries/) | 6 Free Icon Libraries Worth Bookmarking | Carousel (PDF) | 9 | cover, icon-grid, spotlight ×6, cta | draft | | | Libraries: Phosphor, Lucide, Heroicons, Tabler, Iconoir, Remix Icon. Copy for LinkedIn, X, Bluesky in social.md; blog versions (Medium, dev.to, Hashnode) to do |
| 2026-11-30 | [2026-11-30-auto-layout-to-flexbox](2026-11-30-auto-layout-to-flexbox/) | Figma Auto Layout → CSS Flexbox | Carousel (PDF) | 6 | cover, stacked-rows ×3, cta | draft | | | Graphics not built yet |
| 2026-12-01 | [2026-12-01-toast-vs-inline-error](2026-12-01-toast-vs-inline-error/) | Which is better? Toast vs inline error | Image | 1 | poll-side | draft | | | Answer goes in comments next day. Graphics not built yet |
| 2026-12-03 | [2026-12-03-vibe-coded-tells](2026-12-03-vibe-coded-tells/) | You can spot a vibe-coded app in 3 seconds | Carousel (PDF) | 5 | cover, stacked-rows ×2, icon-evolution, cta | draft | | | Mock page only, no real brands. Graphics not built yet |
| 2026-12-04 | [2026-12-04-where-do-you-start](2026-12-04-where-do-you-start/) | Poll: where do you start a new UI now? | Native poll | 0 | none | draft | | | Results feed next week's post |

## Sources for this registry's posts

### 2026-11-28-free-icon-libraries
Facts checked on 2026-11-28 against each project's GitHub repo or README.
- **Logos:** each project's official GitHub organisation avatar (`assets/logos/`). Heroicons has no separate logo, so it uses the Tailwind Labs logo.
- **Preview icons:** the real SVGs from each library's npm package via unpkg (`assets/icons/<library>/`), all MIT/open-source licensed.
- **Phosphor:** 1,248 icons, 6 weights (phosphor-icons/homepage README)
- **Lucide:** 2,000+ icons (lucide-icons/lucide repo description)
- **Heroicons:** by Tailwind Labs; outline, solid, mini, micro
- **Tabler Icons:** 6,500+ icons (tabler/tabler-icons repo description)
- **Iconoir:** 1,383 icons (iconoir-icons/iconoir repo description)
- **Remix Icon:** 3,200+ icons (Remix-Design/RemixIcon README)

### 2026-11-30-auto-layout-to-flexbox
- Hug / Fill / Fixed behaviour: Figma Help Center, "Guide to auto layout" resizing table (help.figma.com/hc/articles/360040451373), checked 2026-11-29. Screenshot: screens/01-figma-help-resizing.png.
- Flex items default to min-width: auto, so they won't shrink below their content: MDN "min-width" and CSS Flexbox spec §4.5 "Automatic Minimum Size of Flex Items", checked 2026-11-29. Screenshots: screens/02, 03.

### 2026-12-01-toast-vs-inline-error
- Show errors close to their source: NN/g "Error-message guidelines" (nngroup.com/articles/error-message-guidelines/).
- Toasts for system messages not tied to a UI section: Carbon notification usage (carbondesignsystem.com/components/notification/usage/).
- Toasts for short, non-critical messages: Shopify app design guidelines, alerts (shopify.dev/docs/apps/design/user-experience/alerts): "Use toasts for only short messages that confirm an action."
- Carbon: toasts "disappear after a few seconds" (same Carbon page). All three checked 2026-11-29; screenshots in screens/.
