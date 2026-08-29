# Portfolio — Naga Sai Rahul Vudumula

Single-page portfolio for an Application Developer at IBM working on the IBM.com Adobe Experience Manager platform.

Editorial, typography-led, near-monochrome with one accent. One WebGL scene — an orchestration graph depicting the AEM Orchestrator's behaviour — rather than decorative canvases.

**Live:** https://portfolio-website-rosy-nu.vercel.app

## Stack

Vite · React 18 · TypeScript · Tailwind CSS · Framer Motion · Lenis · React Three Fiber / three.js. Deployed on Vercel.

Six runtime dependencies. No GSAP, no drei, no icon library — each was removed once nothing imported it.

## Commands

```bash
npm install
npm run dev       # dev server on http://localhost:5173
npm run build     # tsc type-check, then vite build → dist/
npm run preview   # serve the production build
npm run lint      # eslint, --max-warnings 0
```

There is no test runner configured. `npm run build` is the type-check; treat it and `npm run lint` as the gate.

## Editing content

All copy and facts live in three typed modules under `src/data/`. Section components read from them and rarely need touching.

| File | Holds |
|---|---|
| `profile.ts` | Identity, hero statement, metrics, current role, prior roles, capabilities, contact, SEO strings |
| `work.ts` | Projects — summary, detail, outcome, stack, links, image slot |
| `credentials.ts` | Publications, competition placements, certifications, education |

Two conventions worth keeping:

- **`null` means "do not render".** `demo: null`, `repo: null`, `url: null` and `resume: null` all cause their control to be omitted rather than rendering a dead link. The previous build shipped a "Read Paper" button pointing at `#` and a live-demo link to a URL returning HTTP 500.
- **Derive counts from data.** Don't hardcode "6+ tools" above a list of five.

## Adding the résumé

Drop a PDF at `public/resume.pdf`, then set `resume: '/resume.pdf'` in `src/data/profile.ts`. Download controls appear in the nav, the mobile menu and the contact section automatically.

## Adding the share image

`index.html` ships Open Graph and Twitter metadata without an image, so shared links render a card with title and description. To add the image, open `/og.html` in the dev server, screenshot the 1200×630 card to `public/og.png`, then add the `og:image` tags — instructions are in the comment at the top of that file.

## Project imagery

`Project.image` is `null` for every entry, so `ProjectFigure` renders a generated cover: a technical grid, offset translucent panels and the project index in outlined mono, all deterministic from the slug. Drop a screenshot in `public/work/` and set `image` to its path to replace it — no layout changes needed.

## Design system

Tokens are defined once, in two places that must agree: Tailwind theme values in `tailwind.config.js` and CSS custom properties in `src/design/tokens.css`.

```
ink    #08080A   page          bone   #F4F1EA   headings
raise  #121215   surfaces      ash    #8A8681   body (5.6:1 on ink)
line   8% bone   borders       amber  #E8A33D   accent, one per viewport
```

Type is Geist Sans and Geist Mono, self-hosted as latin variable subsets in `public/fonts/` (52KB total).

Motion lives in `src/design/motion.ts` — three easing curves with distinct jobs, four durations, and variant factories that all take a `reduce` flag. **Every animation must honour `useReducedMotion`**; that hook previously existed with zero consumers, which was a WCAG 2.3.3 failure.

Component classes belong in `@layer components` in `tokens.css` so Tailwind utilities can override them. A bare `.separator { width: 100% }` once beat `w-32` and rendered every section rule at full container width.

## The WebGL scene

`src/components/canvas/OrchestrationGraph.tsx`, lazy-loaded so three.js stays out of the critical path.

`frameloop` is `'always'` only while the canvas is in view and motion is allowed; otherwise it is `'demand'` with a single explicit `invalidate()` for one static frame. **Never set `frameloop="demand"` and animate from `useFrame` without calling `invalidate()`** — that combination froze all three of the previous scenes after roughly one frame.

Pointer parallax is lerped from a ref inside `useFrame`, never React state.

## Docs

- `docs/superpowers/specs/2026-08-29-portfolio-redesign-design.md` — the design spec this rebuild followed
- `docs/archive/` — superseded design-time documents, kept for history. They describe a stack that no longer matches the code.
