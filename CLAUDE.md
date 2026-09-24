# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-page portfolio for Rahul (Naga Sai Rahul Vudumula) — Application Developer at IBM on the IBM.com AEM platform. **Vite + React 18 + TypeScript + Tailwind**, Framer Motion for animation, Lenis for smooth scroll, one React Three Fiber scene. Deployed to Vercel; `main` is production.

The design language is **Build Engine editorial**: typography-led, near-monochrome ink with one amber signal, asymmetric layouts, authored project schematics and one phase-driven spatial system. The approved rationale is in `docs/superpowers/specs/2026-09-21-build-engine-portfolio-design.md`.

## Commands

```bash
npm run dev       # Vite dev server → http://localhost:5173
npm run build     # tsc type-check THEN vite build → dist/
npm run lint      # eslint on ts/tsx, --max-warnings 0 (zero tolerance)
npm run verify    # real-browser and repository-contract checks (dev server must be running)
npm run capture -- --site-only # regenerate RV icons, OG, and site/policy review captures
npm run measure   # measured contrast of every text run over the WebGL scene
npm run preview   # serve the production build
```

**There is no unit-test runner** — no Jest, no Vitest, no test files. Don't claim tests pass. With a live dev server, the completion gate is `npm run build` + `npm run lint` + `npm run verify` + `npm run measure` + `npm run capture -- --site-only`, then inspect the generated captures.

`npm run verify` (`scripts/verify.mjs`) drives a real Chrome/Edge via `playwright-core`, covering horizontal overflow, hero bounds, phase mapping, draw-call gating, mobile/reduced-motion non-fetch, WebGL fallback, case-study history/focus/scroll behavior, project-media fallback, intercepted contact states, metadata, contrast and navigation.

Two lessons baked into that file, both learned the hard way:

- **Structural checks are not behavioural checks.** The suite once passed while every mobile nav link did nothing at all, because it never opened the menu or clicked a link. When you add a feature, add a check that *exercises* it.
- **Count WebGL draw calls, don't diff screenshots.** Two captures of a provably static canvas still differ byte-wise, and two captures of a healthy animating one can match. `instrumentDrawCalls`/`drawRate` in `verify.mjs` are exact; pixel comparison was flaky in both directions.

The suite computes real contrast ratios for every text node, so a colour regression fails the build. It exempts decorative text — anything inside `[aria-hidden="true"]` or with a transparent fill, such as the outlined numerals on the generated project covers.

**That CSS-based check is blind to the WebGL layer** — it walks up for the first opaque background and finds `ink`. So there is a second, pixel-based probe: it hides the glyphs, screenshots what is actually rendered behind them, decodes the PNG (`scripts/pixel-contrast.mjs`, hand-rolled on `node:zlib`) and takes a low percentile of per-pixel contrast. `npm run measure` runs it standalone with a per-region table; `verify` gates on it.

Three things that probe gets right, each of which produced a wrong answer first:

- **Hide glyphs, not containers.** `visibility: hidden` on `main` also hides the `.readable` scrims, which are its descendants, so the probe measured a scene with no scrim and reported failures the page didn't have. It sets `color: transparent` instead.
- **Percentiles over contrast, not luminance.** Contrast is not monotonic in background luminance — it bottoms out where the background matches the text and rises past it — so a luminance percentile reports a healthy number while the true worst case sits mid-range.
- **Inset the sample rect by 2px and clip below the fixed header.** Otherwise an element's own border or text already occluded by the 80px header is sampled as normal reading background.

There is also a coverage guard asserting the probe still matches ≥25 regions including a heading; when the depth list was trimmed as an optimisation it silently fell to 14 regions and 0 headings.

`tsconfig.json` is strict with `noUnusedLocals`/`noUnusedParameters`, so unused imports break the **build**, not just lint.

## Architecture

`index.html` → `src/main.tsx` → `src/App.tsx`. `App.tsx` composes eight sections in fixed order: Hero → Proof → Flagship Work → Project Lab → Engineering Story → Capabilities → Recognition → Contact. A hash-addressed native dialog provides deep case studies without a router or server rewrite.

```
src/
  design/       tokens.css · motion.ts · scrollSignal.ts
  components/
    canvas/     BuildEngine · model · static fallback · error boundary
    case-study/ modal panel · semantic content · architecture diagrams
    sections/   Hero · Proof · FlagshipWork · ProjectLab · Story · Capabilities · Recognition · Contact
    ui/         MonoLabel · ProjectVisual · RevealText · CountUp
    layout/     Nav · Footer · SmoothScroll · scroll.ts
  data/         profile.ts · work.ts · caseStudies.ts · credentials.ts
  hooks/        useMediaQuery · useReducedMotion · useInView · useCaseStudyRoute · useWebGLSupport
```

`App.tsx` also mounts the WebGL layer as a **fixed sibling of `<main>`**, not inside the Hero, so one camera move spans the whole page.

**Path alias:** `@/*` → `./src/*`.

## Content changes

All copy and facts live in `src/data/`. Sections read from it and rarely need edits.

| File | Holds |
|---|---|
| `profile.ts` | Identity, hero statement, metrics, current role (`now`), prior roles, capabilities, contact |
| `work.ts` | Projects — summary, detail, outcome, stack, links, image slot |
| `caseStudies.ts` | Flagship problem, role, constraints, architecture, decisions, outcome, interview prompt |
| `credentials.ts` | Publications, competition placements, certifications, education |

Two rules that exist because breaking them shipped bugs:

- **`null` means "do not render".** `demo`, `repo`, `url` and `resume` are all nullable, and their controls are omitted when null. The old build shipped a "Read Paper" button pointing at `#` (which opened a blank duplicate tab) and a live-demo link to a URL returning HTTP 500. Never substitute a placeholder.
- **Derive counts from data.** The old Skills section hardcoded `[ 6+ ]` above a list of five.

The résumé's canonical source is `resume/Naga_Sai_Rahul_Vudumula_Amazon_SDE_Resume.pdf`. `scripts/build-resume.mjs` copies that selected binary byte-for-byte to `public/resume.pdf`; `scripts/verify-resume.py` pins its hash, structure and public links. Replace the canonical PDF deliberately rather than regenerating from an HTML template.

Facts trace to Rahul's canonical profile at `~/.claude/rahul-profile.md`. Check claims against it — the previous content had drifted badly (tenure overstated ~2×, ReviewMind described as a sentiment tool when it's a GitHub PR reviewer, a project titled with its repo name).

### Positioning

**Rahul is targeting SDE and AI engineering roles, so the site foregrounds what he builds.** His day-to-day on the IBM.com AEM platform includes broader engineering and delivery responsibilities that do not need public operational detail: `now.threads` leads with the AI-powered AEM Orchestrator and the MCP integrations, `capabilities` leads with AI engineering rather than enterprise, and the Contact heading names the target roles outright.

This is emphasis, not fabrication — and the line matters. Don't reintroduce internal operational detail, and equally, **don't claim he authored work he only verified**. `now.threads[2]` describes his AEM development in general terms for exactly that reason.

## Styling conventions

Tokens are defined in two places that **must stay in sync**: Tailwind theme values in `tailwind.config.js` and CSS custom properties in `src/design/tokens.css`.

```
ink #08080A · raise #121215 · line 8% bone · bone #F4F1EA · ash #8A8681 · amber #E8A33D
```

- `amber` is an accent, not a colour — **at most one amber element per viewport**. No gradients on text, no glow shadows, no glassmorphism, no blurred colour blobs. Those were the tells that made the old build read as templated.
- `ash` on `ink` is 5.6:1. Don't introduce a dimmer body colour, and **don't apply an opacity modifier to it** — `text-ash/80` measured 3.88:1 and shipped on the densest copy on the page. The old `#64748b` was 3.5:1.
- **Any colour used with a Tailwind utility must exist in the theme.** `border-border` and `shadow-glow-violet` were used across eight files while being defined nowhere, so they compiled to nothing and Tailwind's preflight `#e5e7eb` default rendered near-white borders on near-black.
- **Component classes belong in `@layer components`** so utilities can override them. A bare `.separator { width: 100% }` sitting after `@tailwind utilities` beat `w-32` and rendered every section rule full-width.
- Type is Geist Sans + Geist Mono, self-hosted latin variable subsets in `public/fonts/` (52KB). Don't add a Google Fonts `<link>`.
- Two families only. Mono is for labels, metrics and metadata; sans does display and body.
- **Every section needs an `h1` or `h2`** for an accessible name. `SectionHead` renders an `h2`; where a section opens on a `MonoLabel` instead, pass `as="h2"`. `Now` and `Capabilities` once had `h3`s nested under no `h2` at all.
- Anchor targets and focusables carry `scroll-margin-top` in `tokens.css` so the fixed 80px header cannot obscure them (SC 2.4.11). Keep it.

## Scrolling and the mobile menu

Lenis owns scrolling; `src/components/layout/scroll.ts` holds the instance as a module singleton and exposes `scrollToSection`, `scrollToTop` and `setScrollLocked`. Under `prefers-reduced-motion` no Lenis is created at all and those helpers fall back to native behaviour.

Two ordering rules, both of which were real bugs:

- **Release the scroll lock synchronously before scrolling.** `Lenis.scrollTo()` is silently ignored while the instance is stopped. Calling `setOpen(false)` only queues a re-render, so the unlock in the effect cleanup runs *after* the click handler — which made every mobile nav link a no-op (measured `scrollY 0 → 0`). `Nav.tsx`'s `go()` calls `setScrollLocked(false)` explicitly first.
- **Close the menu when the viewport grows past the breakpoint.** The overlay is `md:hidden`, so widening while open hid it but left `open` true, leaving the page scroll-locked with no visible control.

## Motion

Everything goes through `src/design/motion.ts` — three easing curves with distinct jobs (`expoOut` entrances, `quartIo` state, `quadOut` micro), four durations, and variant factories that each take a `reduce` flag.

**Every animation must honour `useReducedMotion()`.** That hook previously existed with zero consumers, so all animation ignored the OS setting — a WCAG 2.3.3 failure.

Reveal variants translate elements from their resting position, which can push a full-width row past the viewport before it animates in. `main > section` carries `overflow-x: clip` in `tokens.css` to contain that; keep it.

## The Build Engine

`src/components/canvas/BuildEngine.tsx` morphs one deterministic node system through Specify (0–0.18), Reason (0.18–0.42), Build (0.42–0.78) and Ship (0.78–1). `buildEngineModel.ts` owns those ranges and target interpolation. It is lazy-loaded so Three/R3F stays out of the critical path.

`App.tsx` enters the lazy branch only on desktop when reduced motion is off and `useWebGLSupport` succeeds. Mobile, reduced motion, loading and WebGL failure render `StaticBuildEngine`; tests assert those paths have zero canvases and make no heavy scene requests.

It is a **persistent fixed layer behind the entire page**, and scrolling dollies the camera through the graph. Scroll is read from `src/design/scrollSignal.ts` — a plain mutable object updated by one rAF-throttled listener — because reading scroll from React state would re-render the tree on every scroll event.

`.scene-layer` in `tokens.css` carries `pointer-events: none` — a fixed full-viewport layer that swallows clicks breaks the entire site, and `verify` clicks the hero CTA through it.

It runs at 0.88 opacity with **no positional mask**. An earlier version faded the scene left-to-right to protect the type, which cannot work: `Work` alternates its text column between the left and right halves, so the right-hand copy landed in the brightest part of the scene and measured **1.47:1** against a required 4.5:1.

Legibility is handled per-block by **`.readable`** instead — a near-opaque ink field behind the block, feathered by a *fixed* distance on every side and applied only from `lg` up (below that there is no scene, and its 36px overhang caused real horizontal scroll at 375px). Two details matter: a radial gradient is the wrong shape, because scaled to a tall column it leaves the bottom tech tags at ~1.5:1; and apply it to **small `ash` copy, not whole columns** — scrimming the Hero's entire text block flattened the graph into a dark rectangle, while the bone display type needs no protection at 3:1.

Current worst sustained contrast over the scene is ~5.26:1. **Run `npm run measure` after touching `.scene-layer` opacity, node brightness, or `.readable`.**

**Never set `frameloop="demand"` and animate from `useFrame` without calling `invalidate()`.** That combination froze the old scenes after roughly one frame. The live engine uses `'always'` only while in view and the tab is visible; otherwise it switches to `'demand'` and explicitly invalidates one settling frame.

**Gate the canvas by conditional rendering, never with CSS.** A `display: none` container measures 0×0, R3F skips `configure()`, and the prior loop kept drawing into an invisible element. Resizing below desktop must unmount the canvas and replace it with the authored static fallback.

Other invariants: pointer parallax is lerped from a **ref** inside `useFrame`, never React state; no axis gets both a continuous delta and a lerp (they cancel); geometries and materials are disposed on unmount; `dpr={[1, 2]}`.

There is exactly **one** `Canvas` in the app, and it is desktop-only.

## Motion components

- `RevealText` — word-by-word masked rise for display type. Renders plain text under reduced motion, and keeps the full string in an `sr-only` span so the word splitting never reaches assistive tech.
- `CountUp` — animates only the numeric run inside an authored string (`"60%"`, `"#62"`, `"90.2%"`), so the data layer stays authoritative. **Its cleanup must reset the "already started" ref.** Cancelling the frame on unmount without clearing the guard deadlocks under StrictMode's mount/unmount/remount and every metric sits at 0 for the whole session; `verify` asserts each counter lands on its authored value.

## Project imagery

`ProjectVisual` gives each flagship a different architecture grammar: generation pipeline, review-learning loop, and grounded itinerary. `ProjectFigure` is retained only as a compact generic utility.

## Contact form

`Contact.tsx` POSTs JSON to a public Formspree endpoint (`contact.formspree`). It has inline deterministic validation, a `_gotcha` honeypot, one submit button and a synchronous ref guard against duplicate events. Verification intercepts every Formspree request; automated checks must never transmit a real message.

## License, standards and original branding

`LICENSE` applies MIT only to original portfolio source code, and `public/license.txt` must stay byte-equivalent. `THIRD_PARTY_LICENSES.txt` is the canonical complete font/production-runtime notice artifact; keep `public/third-party-licenses.txt` LF byte-equivalent and refresh its lockfile-derived package markers and exact license texts whenever production dependencies or redistributed fonts change. `CODING_STANDARDS.md` is canonical, while `public/coding-standards.html` is the standalone system-light/dark local page. The local scopes are distinct: `/coding-standards.html` is policy, `/license.txt` is only the code grant, and `/third-party-licenses.txt` is upstream licensing. Footer URLs come from `policies` in `src/data/profile.ts`.

`public/favicon.svg` is the canonical original RV mark. `scripts/capture.mjs --site-only` renders `icon-192.png`, `icon-512.png`, the OG card, and site/policy review captures without external demos; do not restore `favicon.ico`, `logo192.png`, `logo512.png`, or framework branding.

ReviewMind production media remains `null` until a separately reviewed product capture is deliberately promoted. Capture must wait for a visible heading matching `/ReviewMind/i`, reject Render interstitial text, and write only `.preview/reviewmind-product.png`; the authored review-loop diagram is the shipping fallback.

## Deploy

Vercel via `vercel.json`: framework `vite`, output `dist/`, immutable cache headers on `/assets` and `/fonts`, plus `nosniff`/`Referrer-Policy`/`X-Frame-Options`. `dist/` is gitignored — it used to be committed and went stale.

**There is deliberately no SPA rewrite.** Navigation is anchor-based, so the server only ever receives `/` — refreshes and deep links already work. Rewriting unknown paths to `index.html` would return HTTP 200 for typos and stale URLs, manufacturing soft 404s that search engines penalise. `public/404.html` handles unmatched paths instead.

Keep `vercel.json` to schema-valid keys only — no `_comment` or other unknown top-level properties, which Vercel's validator rejects.

## Known gaps

- **The WanderlustAI demo returns HTTP 500.** `demo` is `null` for it until redeployed. ReviewMind cold-starts behind Render, so production uses the authored diagram and capture writes only a heading-verified review candidate.
- Publication `url`s are `null` — no DOI or Scholar link has been supplied.
- `public/og.png` is a generated artifact committed to the repo. Re-run `npm run capture -- --site-only` after changing the hero statement or `public/og.html`, or the share card will disagree with the site.
