---
title: Figma Auto Layout → CSS Flexbox cheat sheet
platforms:
  linkedin:
    date: '2026-11-30'
    time: '15:00'
    status: draft
    url: ''
    impressions: 0
    reactions: 0
    comments: 0
  x:
    date: '2026-11-30'
    time: '15:30'
    status: draft
  bluesky:
    date: '2026-11-30'
    time: '20:00'
    status: draft
    url: ''
    impressions: 0
    reactions: 0
    comments: 0
  threads:
    date: '2026-11-30'
    time: '16:00'
    status: draft
---
# Social copy: Figma Auto Layout → CSS Flexbox cheat sheet

Angle: for designers and front-end devs who pass Figma files back and forth. They get a one-page translation, plus the one bug almost everyone hits (Fill + long text). Goal: saves and follows.
Pillar: Design ↔ code. Format: infographic carousel.

## LinkedIn
Attach: 2026-11-30-auto-layout-to-flexbox.pdf (document post, title: "Figma Auto Layout → CSS Flexbox")

Designers and developers use different words for the same layout.

In Figma you say Hug, Fill and Spacing.

In CSS you write fit-content, flex: 1 and gap.

Same result, two languages. That's why so many handoffs turn into back-and-forth.

So I made a one-page translation. Every Auto Layout setting next to the CSS that does the same job.

Don't skip the last slide.

A row of cards set to "Fill container" looks perfect in Figma. Then a long title breaks it in the browser.

The fix is one line: min-width: 0.

Learn the translation once, and handoff gets a lot shorter.

Save this for your next handoff, and follow me for more Figma-to-code tips.

#Figma #CSS #FrontendDevelopment

## X
Attach 4 images: 01-cover, 02-sizing, 03-spacing, 05-gotcha

Figma Auto Layout is Flexbox with different names:

Hug → fit-content
Fill → flex: 1
Fixed → width + flex-shrink: 0
Spacing → gap
Auto spacing → space-between
Wrap → flex-wrap: wrap

And the one everyone misses: Fill + long text needs min-width: 0.

## Bluesky

Attach 4 images: 01-cover, 02-sizing, 03-spacing, 05-gotcha, each with the alt text below.

Figma's Auto Layout panel is Flexbox with friendlier names.

Made a one-page translation: Hug, Fill, Fixed, Spacing, Wrap and their CSS. Last slide is the bug that bites everyone: Fill + long text needs min-width: 0.

#Figma #CSS

### Alt text
01-cover: Title slide reading "Figma Auto Layout → CSS Flexbox".
02-sizing: Three rows mapping Figma sizing to CSS. Hug contents to width: fit-content. Fill container to flex: 1 on the main axis or align-self: stretch on the cross axis. Fixed to a set width plus flex-shrink: 0.
03-spacing: Rows mapping Direction to flex-direction, Spacing between items to gap, Auto spacing to justify-content: space-between, Padding to padding, Wrap to flex-wrap: wrap.
05-gotcha: A card whose long title overflows its column, next to the fixed version with min-width: 0 on the flex child.

## Threads
Attach 4 images: 01-cover, 02-sizing, 03-spacing, 05-gotcha

Auto Layout is Flexbox with friendlier names. Once you see it, handoff gets easier.

Hug → fit-content
Fill → flex: 1
Fixed → set width + flex-shrink: 0
Spacing → gap
Auto spacing → justify-content: space-between
Wrap → flex-wrap: wrap

The one that bites everyone: Fill + a long title overflows in the browser. Add min-width: 0 to the child.

Which setting causes the most arguments on your team?

#Figma

## Graphics plan
Screens (captured 2026-11-29): screens/01-figma-help-resizing.png, 02-mdn-min-width.png, 03-csswg-flex-min-size.png.
Flovet to capture: a short screen recording in Figma of a row of cards set to Fill container, then a long title pasted in; and the same row in the browser overflowing, then fixed with min-width: 0. Also a crop of the Auto Layout panel (Hug / Fill / Fixed dropdown open) for slide 2.
Template: 01-cover, 04-stacked-rows (×3), 08-cta. 1080×1350.
1. Cover: "Figma Auto Layout → CSS Flexbox". Subtitle: "The same layout, two vocabularies."
2. Sizing: Hug contents → width: fit-content · Fill container → flex: 1 (main axis) / align-self: stretch (cross axis) · Fixed → width: 240px; flex-shrink: 0
3. Spacing and flow: Direction → flex-direction · Spacing between items → gap · Auto → justify-content: space-between · Padding → padding · Wrap → flex-wrap: wrap
4. Alignment and position: Alignment grid → justify-content + align-items · Ignore auto layout (absolute) → position: absolute (parent: position: relative)
5. Gotcha: card with a long title overflowing vs fixed with min-width: 0. One line: "Flex items won't shrink below their content by default."
6. CTA: "Save this for your next handoff."
Facts: Figma Help Center (Hug, Fill, Fixed behaviour); CSS mapping and min-width: auto default from the CSS Flexbox spec / MDN. Note in REGISTRY.md.
