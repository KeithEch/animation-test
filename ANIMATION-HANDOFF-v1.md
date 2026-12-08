# Animation handoff for the MVP: v1 (interim)

**Version 1 · Status: interim, 2026-12-07. Placeholders, not final.** Testing and revision continue in this repo.
Expect the chosen animations, their settings, or both to change. Build them so they're easy to
swap or retune: keep timing and distance values in one place, and keep motion code separate from
layout.

Live demos: https://animation75.netlify.app/ · Full test notes: [README.md](README.md)

## Leading animations

| Effect | Pick | Demo to copy |
|---|---|---|
| Parallax | **C · Motion, Strong intensity (224px)** | [site/parallax/motion.html](site/parallax/motion.html) |
| Page transition | **T3 · Scripted fade** | [site/transitions/t3/](site/transitions/t3/) |

Fade-in on enter is **not** part of this handoff. See [Not included yet](#not-included-yet).

### 1. Parallax: C · Motion at Strong (224px)

Layers in a scene drift at different speeds as the scene crosses the viewport. Text never moves.

- **Files:**
  - [site/parallax/motion.js](site/parallax/motion.js): the motion.
  - [site/parallax/parallax.css](site/parallax/parallax.css): scene layout and resting state. Nothing in it animates.
  - [site/vendor/motion-14.14.0-animate-scroll.min.js](site/vendor/motion-14.14.0-animate-scroll.min.js): Motion, MIT, 28.6 KB gzip, tree-shaken to `animate` and `scroll`. To rebuild it, see [site/vendor/README.md](site/vendor/README.md).
- **Markup:** a `.px-scene` section holds `.px-layer` elements, each with a speed factor `--f`:

  | Layer | `--f` | Drift at 224px |
  |---|---|---|
  | Background (`.px-bg`, `aria-hidden`) | `1` | ±112px |
  | Mid-ground (images) | `0.5` | ±56px |
  | Foreground (chips, cards) | `-0.5` | ∓56px |
  | Text | no layer | 0 |

- **How it works:** each layer is animated from `translate3d(0, -a, 0)` to `translate3d(0, a, 0)`,
  where `a = 224 × --f / 2`. The easing is linear. The animation is bound to the scene's trip
  through the viewport with `scroll(anim, { target: scene, offset: ['start end', 'end start'] })`.
  Every layer is at rest when its scene is centred on screen.
- **Headroom:** at 224px the background needs `.px-bg { inset: -120px 0 }`, and the scene needs
  `overflow: clip`. Without both, the drift shows the background's edges or widens the page. Leave
  room for mid and foreground layers to move ±56px without covering text.
- **Changes from the demo for production:**
  - Hard-code the intensity as one value (224px). Remove the `#noticeable` / `#strong` / `#loud`
    hash picker, its `.px-hash` elements, the `hashchange` reload and the Loud setting. Loud is a
    test setting only.
  - Keep the reduced-motion behaviour: if `prefers-reduced-motion: reduce` is set, never start
    the animation. The demo reloads the page when the setting changes, which is acceptable.
  - Keep the resting state: the page must look complete with no JavaScript and with reduced
    motion, so every layer sits at `transform: none`.

### 2. Page transition: T3 · Scripted fade

When a same-site link is clicked, the page fades out (200ms, ease-in) and then the browser
navigates. The new page fades in (260ms, ease-out). It uses real page loads, with no client-side
router.

- **Files:**
  - [site/transitions/t3.js](site/transitions/t3.js): 0.7 KB.
  - [site/transitions/t3.css](site/transitions/t3.css).
- **How to include it:** load both on every page:

  ```html
  <link rel="stylesheet" href="/transitions/t3.css">
  <script src="/transitions/t3.js" defer></script>
  ```

  Copy them unchanged. They are already production code.
- **What it handles:**
  - It ignores modified clicks, new-tab links, downloads, other sites and links to the same page.
  - `pageshow` clears the faded state when Back restores a page from memory. Without this, the
    page comes back blank.
  - A 4s safety net clears the fade if navigation never happens.
- **Reduced motion:** no fade and an instant navigation.
- **Cost:** it adds 200ms before the next page starts loading. It works in every current browser,
  including Firefox.
- **Back button:** browser Back and swipe-back show no transition. This is expected: T3 only runs
  on link clicks.
- **May change:** T5 Color bars (a dark fade with rising colour bars) is still being refined, and
  might replace T3. T5 hooks in the same way: a click handler, an arrival class and `pageshow`
  cleanup. Keep the transition code in its own two files so it can be swapped.

## Caveats

- **No performance numbers yet.** Frame rate, long tasks and layout shift (CLS) haven't been
  measured. Only JS weight is known.
- **Reviews used Chrome only**, on Windows and on iPhone. iPhone Safari is untested, including its
  swipe-back behaviour.
- **Parallax C is not fully understood.** In current browsers Motion hands the animation to the
  browser's native scroll timeline, the same mechanism as the CSS-only version, which reviewed as
  "clunky". C reviewed as good, and that gap hasn't been explained yet.
- **Parallax with a mouse wheel:** it feels less smooth than with a trackpad, scrollbar or touch,
  because the wheel scrolls in jumps of about 100px.
- **Assumes real page loads.** If the MVP adopts a client-side router, T3 and any scroll-triggered
  code need rework. The steps are in the README, under "If a client-side router is ever adopted".
- **Don't copy the test tooling.** Leave out `shared/hud-loader.js`, `status.js` and `hud.js` (the
  meter and the motion status pill), and every script tag marked `data-tooling`.
- **Only `transform` and `opacity` are animated.** Keep it that way: animating layout properties
  causes jank and layout shift.

## Not included yet

- **Fade-in on enter:** dropped from this handoff. The leading version (IntersectionObserver with
  a 32px rise over 900ms) has **never been tested together with parallax**. Both effects use
  `transform`, so on the same element one overrides the other. The fade-in must only go on text or
  cards inside a scene, never on a `.px-layer` or a whole `.px-scene`. A combined test is planned.
- **T5 Color bars:** still in revision. See T3 above.

## Notes for Claude Code

- Treat this file as the spec. [README.md](README.md) explains how the effects were tested and why
  these were picked, and can be skipped for implementation.
- Port the behaviour, not the demo pages. The demo HTML includes test controls, comparison tables
  and tooling that don't belong in the MVP.
- Keep durations, the 224px intensity and the `--f` factors as named constants or CSS custom
  properties. They are the values most likely to change.
- Content must never be left hidden if a script fails or never runs. Both picks already follow
  this rule: keep it when porting.
