# Portfolio — Naga Sai Rahul Vudumula

Recruiter-first portfolio for an Application Developer building AI systems, developer tooling and Java/AEM platforms in Bengaluru.

The interface is the **Build Engine**: one scroll-driven WebGL system that moves through Specify → Reason → Build → Ship, backed by authored SVG fallbacks for mobile, reduced motion and WebGL failure. Three flagship case studies show engineering decisions in depth; four smaller projects live in a compact Lab.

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
npm run verify    # real-browser and repository-contract checks
npm run measure   # pixel contrast measured over the live WebGL scene
npm run capture -- --site-only # regenerate RV icons, OG, and site/policy review captures
```

There is no unit-test runner configured. With a live dev server, the complete gate is `npm run build`, `npm run lint`, `npm run verify`, `npm run measure`, and `npm run capture -- --site-only`, then inspect the generated captures.

## Editing content

All public claims live in typed modules under `src/data/`. Section components read from them and rarely need touching.

| File | Holds |
|---|---|
| `profile.ts` | Identity, hero statement, metrics, current role, prior roles, capabilities, contact, SEO strings |
| `work.ts` | Projects — summary, detail, outcome, stack, links, image slot |
| `caseStudies.ts` | Flagship problems, ownership, constraints, architecture, decisions and interview prompts |
| `credentials.ts` | Publications, competition placements, certifications, education |

Two conventions worth keeping:

- **`null` means "do not render".** `demo: null`, `repo: null`, `url: null` and `resume: null` all cause their control to be omitted rather than rendering a dead link. The previous build shipped a "Read Paper" button pointing at `#` and a live-demo link to a URL returning HTTP 500.
- **Derive counts from data.** Don't hardcode "6+ tools" above a list of five.

## Maintaining the résumé

The active résumé uses the exact user-selected PDF at `resume/Naga_Sai_Rahul_Vudumula_Amazon_SDE_Resume.pdf`. `node scripts/build-resume.mjs` copies that canonical source byte-for-byte to `public/resume.pdf`, which is exposed through the nav, mobile menu, contact section and footer. Replace the canonical source intentionally, then rerun the sync command, `python scripts/verify-resume.py public/resume.pdf`, and inspect `.preview/resume-page.png` before committing both PDFs.

## Adding the share image

`public/og.html` is the source of the committed 1200×630 share card. After changing the hero statement, run `npm run capture -- --site-only` and visually inspect `public/og.png`.

## Project imagery

`ProjectVisual` gives each flagship its own authored architecture: the AEM generation pipeline, ReviewMind's feedback loop, and WanderlustAI's grounded itinerary. ReviewMind intentionally uses the authored loop in production. The capture script writes only a review candidate after a visible ReviewMind heading replaces Render's cold-start interstitial; it never auto-publishes that external screenshot.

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

## The Build Engine

`src/components/canvas/BuildEngine.tsx`, lazy-loaded so Three.js stays out of the critical path. `buildEngineModel.ts` owns deterministic targets and the four exact ranges: Specify 0–0.18, Reason 0.18–0.42, Build 0.42–0.78, Ship 0.78–1.

The lazy branch is entered only on capable desktop with motion allowed. Mobile, reduced motion, loading and WebGL failure use `StaticBuildEngine` and never fetch Three/R3F. The live `frameloop` is `'always'` only while visible; otherwise it is `'demand'` with explicit `invalidate()`.

Pointer parallax is lerped from a ref inside `useFrame`, never React state.

## Case-study deep links

Flagship buttons open a native modal dialog at `#case-study/<slug>`. Back/Forward, Escape, focus containment/restoration, exact scroll restoration, invalid slugs and Lenis locking are browser-tested. No router or Vercel catch-all rewrite is required.

## License and engineering policy

Original portfolio source code is MIT-licensed; biography and case-study copy, resumes, certificates, personal branding, achievement media, screenshots, fonts, third-party libraries/assets, and third-party trademarks are outside that grant. See [`LICENSE`](LICENSE), [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md), and the complete [`THIRD_PARTY_LICENSES.txt`](THIRD_PARTY_LICENSES.txt).

The repository's change contracts live in [`CODING_STANDARDS.md`](CODING_STANDARDS.md). Locally, `/coding-standards.html` serves those engineering standards, `/license.txt` serves only the unmodified portfolio-code MIT grant, and `/third-party-licenses.txt` serves the complete font and production-runtime notices. The standards and code-grant routes are linked from the portfolio footer; the standards page links all three scopes directly.

Application branding is an original RV monogram. `public/favicon.svg` is the canonical artwork; `npm run capture -- --site-only` regenerates the committed 192px and 512px PNGs without adding a rasterizer dependency.

## Docs

- `docs/superpowers/specs/2026-09-21-build-engine-portfolio-design.md` — approved Build Engine design
- `docs/superpowers/plans/2026-09-21-build-engine-portfolio.md` — implementation and verification plan
- `docs/superpowers/specs/2026-08-29-portfolio-redesign-design.md` — verified editorial baseline this build evolved
- `docs/superpowers/specs/2026-09-22-portfolio-theme-credentials-standards-design.md` — approved theme, credentials, resume, and standards design
- `docs/superpowers/plans/2026-09-22-standards-license-branding.md` — code-license, policy, branding, and capture-provenance implementation
- `docs/archive/` — superseded design-time documents, kept for history. They describe a stack that no longer matches the code.
