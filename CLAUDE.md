# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-page portfolio for Rahul (Naga Sai Rahul Vudumula) — Application Developer at IBM on the IBM.com AEM platform. **Vite + React 18 + TypeScript + Tailwind**, Framer Motion for animation, Lenis for smooth scroll, one React Three Fiber scene. Deployed to Vercel; `main` is production.

The design language is **editorial**: typography-led, near-monochrome ink with a single amber accent, asymmetric layouts, generous negative space. It replaced a templated dark-neon glassmorphism build in August 2026. The full rationale is in `docs/superpowers/specs/2026-08-29-portfolio-redesign-design.md`.

## Commands

```bash
npm run dev       # Vite dev server → http://localhost:5173
npm run build     # tsc type-check THEN vite build → dist/
npm run lint      # eslint on ts/tsx, --max-warnings 0 (zero tolerance)
npm run verify    # 34 end-to-end browser checks (dev server must be running)
npm run capture   # regenerate public/og.png, project art, .preview/ screenshots
npm run preview   # serve the production build
```

**There is no unit-test runner** — no Jest, no Vitest, no test files. Don't claim tests pass. The gate is `npm run build` + `npm run lint` + `npm run verify`.

`npm run verify` (`scripts/verify.mjs`) drives a real Chrome/Edge via `playwright-core` and is the only thing that catches the regressions this codebase historically shipped: horizontal overflow per breakpoint, the hero sitting under the fixed navbar, a frozen WebGL scene, unlabelled form fields, and Tailwind's `#e5e7eb` preflight border leaking through. Run it before claiming any visual or layout work is done.

`tsconfig.json` is strict with `noUnusedLocals`/`noUnusedParameters`, so unused imports break the **build**, not just lint.

## Architecture

`index.html` → `src/main.tsx` → `src/App.tsx`. `App.tsx` is a flat composition root: `SmoothScroll` wraps `Nav`, a `<main>` of six sections in fixed order (Hero → Work → Now → Capabilities → Recognition → Contact), `Footer`, and a grain overlay. No router; navigation is anchor scrolling driven through Lenis.

```
src/
  design/       tokens.css (fonts, CSS vars, base, @layer components) · motion.ts
  components/
    canvas/     OrchestrationGraph.tsx — the single WebGL scene, lazy-loaded
    sections/   Hero · Work · Now · Capabilities · Recognition · Contact
    ui/         MonoLabel (+ SectionHead) · ProjectFigure
    layout/     Nav · Footer · SmoothScroll · scroll.ts
  data/         profile.ts · work.ts · credentials.ts
  hooks/        useMediaQuery · useReducedMotion · useInView
```

**Path alias:** `@/*` → `./src/*`.

## Content changes

All copy and facts live in `src/data/`. Sections read from it and rarely need edits.

| File | Holds |
|---|---|
| `profile.ts` | Identity, hero statement, metrics, current role (`now`), prior roles, capabilities, contact, SEO |
| `work.ts` | Projects — summary, detail, outcome, stack, links, image slot |
| `credentials.ts` | Publications, competition placements, certifications, education |

Two rules that exist because breaking them shipped bugs:

- **`null` means "do not render".** `demo`, `repo`, `url` and `resume` are all nullable, and their controls are omitted when null. The old build shipped a "Read Paper" button pointing at `#` (which opened a blank duplicate tab) and a live-demo link to a URL returning HTTP 500. Never substitute a placeholder.
- **Derive counts from data.** The old Skills section hardcoded `[ 6+ ]` above a list of five.

Facts trace to Rahul's canonical profile at `~/.claude/rahul-profile.md`. Check claims against it — the previous content had drifted badly (tenure overstated ~2×, ReviewMind described as a sentiment tool when it's a GitHub PR reviewer, a project titled with its repo name).

## Styling conventions

Tokens are defined in two places that **must stay in sync**: Tailwind theme values in `tailwind.config.js` and CSS custom properties in `src/design/tokens.css`.

```
ink #08080A · raise #121215 · line 8% bone · bone #F4F1EA · ash #8A8681 · amber #E8A33D
```

- `amber` is an accent, not a colour — **at most one amber element per viewport**. No gradients on text, no glow shadows, no glassmorphism, no blurred colour blobs. Those were the tells that made the old build read as templated.
- `ash` on `ink` is 5.6:1. Don't introduce a dimmer body colour; the old `#64748b` was 3.5:1 and failed WCAG AA.
- **Any colour used with a Tailwind utility must exist in the theme.** `border-border` and `shadow-glow-violet` were used across eight files while being defined nowhere, so they compiled to nothing and Tailwind's preflight `#e5e7eb` default rendered near-white borders on near-black.
- **Component classes belong in `@layer components`** so utilities can override them. A bare `.separator { width: 100% }` sitting after `@tailwind utilities` beat `w-32` and rendered every section rule full-width.
- Type is Geist Sans + Geist Mono, self-hosted latin variable subsets in `public/fonts/` (52KB). Don't add a Google Fonts `<link>`.
- Two families only. Mono is for labels, metrics and metadata; sans does display and body.

## Motion

Everything goes through `src/design/motion.ts` — three easing curves with distinct jobs (`expoOut` entrances, `quartIo` state, `quadOut` micro), four durations, and variant factories that each take a `reduce` flag.

**Every animation must honour `useReducedMotion()`.** That hook previously existed with zero consumers, so all animation ignored the OS setting — a WCAG 2.3.3 failure.

Reveal variants translate elements from their resting position, which can push a full-width row past the viewport before it animates in. `main > section` carries `overflow-x: clip` in `tokens.css` to contain that; keep it.

## The WebGL scene

`src/components/canvas/OrchestrationGraph.tsx` — instanced nodes and edges with amber pulses, depicting the AEM Orchestrator's pipeline. Lazy-loaded via `React.lazy` in `Hero.tsx` so three.js (802KB) stays out of the critical path, which is ~292KB.

**Never set `frameloop="demand"` and animate from `useFrame` without calling `invalidate()`.** That combination froze all three of the previous scenes after roughly one frame — the "3D portfolio" was rendering stills, and `SkillsOrbit`'s ~30 labels all sat stacked at the canvas centre. Here `frameloop` is `'always'` only while in view and motion is allowed, otherwise `'demand'` with one explicit `invalidate()` for a single static frame.

Other invariants: pointer parallax is lerped from a **ref** inside `useFrame`, never React state; no axis gets both a continuous delta and a lerp (they cancel); geometries and materials are disposed on unmount; `dpr={[1, 2]}`.

There is exactly **one** `Canvas` in the app. It's desktop-only — `useIsBelowDesktop()` disables animation and the wrapper is `hidden lg:block`.

## Project imagery

`ProjectFigure` renders `project.image` when set, otherwise a generated cover: a deterministic abstract system diagram (nodes, edges, one amber node) keyed off the slug, echoing the hero scene. To use a real screenshot, add it to `public/work/` and set `image` — no layout changes needed. `scripts/capture.mjs` captures reachable live demos automatically.

## Contact form

`Contact.tsx` POSTs JSON to a public Formspree endpoint (`contact.formspree`). No backend, no env vars, no server in this repo. It has a `_gotcha` honeypot. The submit control must stay a **single** `<button>` — the old markup nested one inside `MagneticButton`'s own button, letting Enter bypass the `disabled` guard and double-POST.

## Deploy

Vercel via `vercel.json`: framework `vite`, output `dist/`, SPA rewrite excluding `/assets` and `/fonts`, immutable cache headers on both, plus `nosniff`/`Referrer-Policy`/`X-Frame-Options`. `dist/` is gitignored — it used to be committed and went stale.

## Known gaps

- **`public/resume.pdf` does not exist.** Add it and set `contact.resume = '/resume.pdf'` to light up the download in the nav, mobile menu and contact section.
- **The WanderlustAI demo returns HTTP 500.** `demo` is `null` for it until redeployed. ReviewMind works but cold-starts at ~30s on Render free tier.
- Publication `url`s are `null` — no DOI or Scholar link has been supplied.
- `public/og.png` is a generated artifact committed to the repo. Re-run `npm run capture` after changing the hero statement or `public/og.html`, or the share card will disagree with the site.
