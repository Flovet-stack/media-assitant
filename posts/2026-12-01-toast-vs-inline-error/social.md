---
title: Which is better? Toast vs inline error
platforms:
  linkedin:
    date: '2026-12-01'
    time: '15:00'
    status: draft
    url: ''
    impressions: 0
    reactions: 0
    comments: 0
  x:
    date: '2026-12-01'
    time: '15:30'
    status: draft
  bluesky:
    date: '2026-12-01'
    time: '20:00'
    status: approved
    url: ''
    impressions: 0
    reactions: 0
    comments: 0
  threads:
    date: '2026-12-01'
    time: '16:00'
    status: draft
---
# Social copy: Which is better? Toast vs inline error

Angle: product designers and front-end devs choosing how to show a failed save. Gets comments (people pick a side), then teaches the rule in the reveal. Goal: comments (people pick A or B).
Pillar: Craft. Format: "Which is better?" A/B image.

## LinkedIn
Attach: 01-which-is-better.png (single image post)

Your user clicks Save. It fails.

Where should the error go?

A: a small pop-up in the corner (a "toast") that says "Couldn't save changes."

B: a message right above the Save button, with a Retry link.

Both tell the truth.

But one of them disappears after a few seconds. If the user looked away, they never see it, and they think their work was saved.

The other one is still there when they look back.

Small choice, big difference for the person using your product.

A or B? Tell me why in the comments. I'll share what I'd pick, and the research behind it, tomorrow.

#UXDesign #UIDesign #ProductDesign

### Answer for the comments (post the next day)
B, for an error that comes from something the user just did.

Toasts are made to disappear. Carbon, IBM's design system, says they usually vanish after a few seconds. If the user glanced away, the error is gone.

Nielsen Norman Group's advice is simple: show the error close to where it happened. Shopify's guidelines keep toasts for short messages that confirm an action.

Toasts still have a job: "Saved" messages and updates that don't belong to one spot on the page.

Rule of thumb: success can be a toast. Failure stays next to the thing that failed.

## X
Attach 1 image: 01-which-is-better

The save failed. Where does the error go?

A: toast in the corner
B: inline, above the Save button, with Retry

Reply A or B. I'll post what I'd ship tomorrow.

## Bluesky

Attach 1 image: 01-which-is-better, with the alt text below.

A save fails. Where should the error go?

A: a toast in the corner that fades out
B: inline above the Save button, with a Retry link

Reply with your pick. I'll share mine and the reasoning tomorrow.

#UXDesign #UIDesign

### Alt text
01-which-is-better: Two versions of the same settings form after a failed save. Version A shows a dark toast in the top-right corner reading "Couldn't save changes." Version B shows a red message directly above the Save button reading "Couldn't save. Check your connection and try again." with a Retry link.

## Threads
Attach 1 image: 01-which-is-better

Hot take incoming tomorrow, but first: a save fails.

A: toast in the corner that fades after a few seconds
B: message right above the Save button, with Retry

Which one are you shipping? I'll share mine and why.

#UXDesign

## Graphics plan
Screens (captured 2026-11-29): screens/01-nngroup-error-guidelines.png, 02-carbon-notification-usage.png, 03-shopify-alerts.png. Use them in the next-day answer comment if a picture helps.
Flovet to capture: optional 5-second recording of a toast fading out in a real app you use (no need to name it).
Template: 07-poll-side. Title "Which is better?". Left card A: settings form with a toast top-right "Couldn't save changes". Right card B: same form, inline error above Save with Retry. Reaction chips under each.
Facts: NN/g "Error-message guidelines" (show errors close to their source); Carbon notification usage (toasts for system messages not tied to a UI section); Shopify app design guidelines (toasts for short non-critical confirmations). "About 5 seconds" is a common default, not a standard: keep "often". Note in REGISTRY.md.
