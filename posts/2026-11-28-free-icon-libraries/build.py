import os, sys
root = sys.argv[1]
SLUG = "2026-11-28-free-icon-libraries"
D = os.path.join(root, "posts", SLUG)
os.makedirs(D, exist_ok=True)
R = "../.."
TOPIC = "Icon Libraries"

SAVE = '<svg viewBox="0 0 24 24" fill="#1d1d1f"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>Save for later'
SWIPE = 'Swipe <svg viewBox="0 0 24 24" fill="none" stroke="#1d1d1f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

def page(num, body, right=SAVE):
    return f'''<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="{R}/system/base.css"></head>
<body><div class="frame">
  <div class="topbar"><span>{TOPIC}</span><span>{num:02d}</span></div>
{body}
  <div class="footer">
    <div class="author"><img class="avatar" src="{R}/assets/avatar.jpg" alt="Flovet Asong"><div><b>Flovet Asong</b><span>@Flovet Asong</span></div></div>
    <div class="save">{right}</div>
  </div>
</div></body></html>
'''

LIBS = [
  # key, name, logo file, round?, stat, description, url
  ("phosphor", "Phosphor", "phosphor-icons.png", False, "1,248 icons × 6 weights",
   "Every icon comes in six weights, from thin to duotone, so one set covers subtle and bold UIs.", "phosphoricons.com"),
  ("lucide", "Lucide", "lucide-icons.png", False, "2,000+ icons",
   "A community-run fork of Feather with a consistent 2px stroke. Packages for every major framework.", "lucide.dev"),
  ("heroicons", "Heroicons", "tailwindlabs.png", False, "By the makers of Tailwind CSS",
   "Hand-crafted icons in outline, solid, mini and micro styles. Pairs perfectly with Tailwind projects.", "heroicons.com"),
  ("tabler", "Tabler Icons", "tabler.png", False, "6,500+ icons",
   "One of the largest free sets, drawn on a 24×24 grid with a 2px stroke. Great when you need breadth.", "tabler.io/icons"),
  ("iconoir", "Iconoir", "iconoir-icons.png", False, "1,383 icons",
   "Clean, open-source icons with solid variants, plus plugins for Figma and Framer.", "iconoir.com"),
  ("remix", "Remix Icon", "Remix-Design.png", True, "3,200+ icons",
   "A neutral-style system with line and fill versions of every icon. Easy to keep a UI consistent.", "remixicon.com"),
]
N = len(LIBS) + 3  # cover + overview + spotlights + cta

slides = {}
slides["01-cover"] = page(0, f'''  <div class="content">
    <h1 class="title left xl" style="margin-top:0">6 Free Icon<span class="muted">Libraries Worth</span>Bookmarking</h1>
    <p style="font-size:28px;color:var(--ink-2);margin-top:48px;max-width:720px;line-height:1.5">Open-source, free for commercial work, and ready for Figma and code.</p>
    <div style="margin-top:56px"><span class="pill">Swipe <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div>
  </div>''', right=SWIPE)

grid = "\n".join(
  f'      <figure><img class="logo lg{" round" if rnd else ""}" src="{R}/assets/logos/{logo}" alt="{name}"><figcaption>{name}<small>{stat.split(" × ")[0] if "×" in stat else stat if "+" in stat or stat[0].isdigit() else "Tailwind Labs"}</small></figcaption></figure>'
  for k, name, logo, rnd, stat, d, u in LIBS)
slides["02-overview"] = page(1, f'''  <h1 class="title left">The Libraries<span class="muted">At A Glance</span></h1>
  <div class="content"><div class="tile-grid">
{grid}
  </div></div>''', right=SWIPE)

for i, (k, name, logo, rnd, stat, desc, url) in enumerate(LIBS):
    icons = "".join(
      f'<div style="aspect-ratio:1;border-radius:16px;background:rgba(29,29,31,.05);display:grid;place-items:center"><img src="{R}/assets/icons/{k}/{n}.svg" style="width:56px;height:56px" alt=""></div>'
      for n in range(1, 7))
    slides[f"{i+3:02d}-{k}"] = page(i + 2, f'''  <div class="content" style="align-items:center;gap:32px">
    <img class="logo lg{" round" if rnd else ""}" src="{R}/assets/logos/{logo}" alt="{name} logo">
    <h1 class="title" style="margin-top:8px">{name}</h1>
    <span style="font-size:22px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)">{stat}</span>
    <p style="font-size:28px;color:var(--ink-2);text-align:center;max-width:720px;line-height:1.5">{desc}</p>
    <div class="card" style="width:100%;padding:36px;display:grid;grid-template-columns:repeat(6,1fr);gap:18px">{icons}</div>
    <span class="pill"><svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></svg>{url}</span>
  </div>''', right=SWIPE)

slides[f"{N:02d}-cta"] = page(N - 1, '''  <div class="content">
    <h1 class="title left xl" style="margin-top:0">Found This<span class="muted">Useful?</span></h1>
    <div style="display:flex;flex-direction:column;gap:28px;margin-top:72px;font-size:30px;font-weight:500">
      <div style="display:flex;gap:24px;align-items:center"><div class="tile">&#8635;</div>Repost to help another designer</div>
      <div style="display:flex;gap:24px;align-items:center"><div class="tile mid">+</div>Follow for weekly UI/UX resources</div>
      <div style="display:flex;gap:24px;align-items:center"><div class="tile light">&#9998;</div>Which icon library do you use?</div>
    </div>
  </div>''')

for k, v in slides.items():
    open(os.path.join(D, k + ".html"), "w", encoding="utf-8").write(v)
print("wrote", len(slides), "slides to", D)
