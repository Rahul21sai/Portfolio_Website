# Portfolio Redesign — Design Spec

**Date:** 2026-08-29
**Status:** Approved
**Scope:** Rewrite the presentation layer of the Vite + React + TS portfolio to an editorial design language, and close 90 audit findings.

---

## 1. Context

An adversarial 14-agent audit of the existing site produced 95 raw findings; 90 survived independent refutation (3 critical, 22 high, 30 medium, 35 low). Five were refuted and are explicitly out of scope.

The three critical findings:

1. **All three WebGL scenes are frozen.** Every `Canvas` sets `frameloop="demand"` while all animation is driven by `useFrame`, and nothing in the repo ever calls `invalidate()`. R3F renders ~1 frame at mount then cancels its loop. `SkillsOrbit` is worst: labels lerp 10%/frame from the origin toward `radius = 3`, get one or two steps, and stop — all ~30 labels render stacked at the canvas centre.
2. **Mobile layout breaks.** Measured live: the Contact grid forces a 386px track into a 375px viewport (`scrollWidth` 456 vs 375), clipping the form; Hero starts at `y=0` beneath the 80px fixed navbar; the Experience two-column timeline never renders so a pulsing dot lands on every card; the Projects "carousel" spans 8268px.
3. **Dead Tailwind classes cause visible defects.** `border-border`, `shadow-glow-violet`, `shadow-glow-amber` and `scrollbar-custom` compile to nothing because the theme defines no `border` colour and no `boxShadow` scale. Tailwind preflight's `#e5e7eb` default takes over, so every form input, the navbar rule, the footer rule and the Hero divider render a near-white border on near-black. The primary CTA glow does not exist.

The root design problem is structural, not cosmetic: 6 of 7 sections open with a byte-identical centered gradient `h2` + separator + muted subtitle, 22 glassmorphism cards carry nearly all content, and 28 elements share one `opacity:0, y:20` fade-up driven by the single easing curve defined in the entire app.

## 2. Decisions

| Decision | Choice |
|---|---|
| Direction | Editorial, typography-led, with one signature 3D moment |
| Palette | Ink + warm amber, single accent |
| Project imagery | Auto-captured from live demos where reachable, generated covers otherwise |
| Execution | Rewrite presentation layer; keep Vite + React + TS + Tailwind |
| Tenure claim | Drop the years counter; lead with concrete outcomes |
| Résumé | Build button + data slot; hidden until `public/resume.pdf` exists |
| Paper link | Do not render a link; keep award details as text |

## 3. Design system

### Type

Two families, self-hosted as woff2 (also removes the render-blocking 3-family Google Fonts `<link>`).

- **Geist Sans** — display and body. Fallback: Inter Tight.
- **Geist Mono** — labels, metrics, section numbers, tech tags.

| Token | Value | Use |
|---|---|---|
| `display-xl` | `clamp(3.5rem, 11vw, 10rem)`, tracking `-0.04em`, lh `0.92` | Hero statement |
| `display-l` | `clamp(2.5rem, 6vw, 5rem)`, tracking `-0.03em`, lh `1.0` | Section openers |
| `display-m` | `clamp(1.75rem, 3vw, 2.75rem)` | Project titles |
| `body-l` | `1.125rem`, lh `1.6`, max `62ch` | Lead paragraphs |
| `body` | `1rem`, lh `1.65`, max `68ch` | Body copy |
| `label` | `0.75rem` mono, uppercase, tracking `0.12em` | Metadata |

### Colour

```
ink    #08080A                    page
raise  #121215                    elevated surfaces
line   rgba(244,241,234,0.08)     borders
bone   #F4F1EA                    headings
ash    #8A8681                    body — 5.6:1 on ink (old #64748b was 3.5:1, failed AA)
amber  #E8A33D                    accent; at most one per viewport
```

Defining `line` and a `boxShadow` scale in `tailwind.config.js` is the same edit that fixes the dead-class defect.

Removed: gradient-on-text, all `blur-3xl` blobs, all glow shadows, glassmorphism, the glowing separator.

### Motion

Three named easings replacing the single `[0.6, -0.05, 0.01, 0.99]`:

- `expo-out` — `cubic-bezier(0.16, 1, 0.3, 1)` — entrances
- `quart-io` — `cubic-bezier(0.76, 0, 0.24, 1)` — state transitions
- `quad-out` — `cubic-bezier(0.25, 1, 0.5, 1)` — micro-interactions

Durations: `180 / 420 / 720 / 1200ms` (micro / element / section / signature). Stagger: `60ms` siblings, `120ms` groups.

**All motion gated behind `useReducedMotion`.** The hook exists today with zero consumers; that is a WCAG 2.3.3 failure and the primary a11y fix.

## 4. Information architecture

Six sections, six distinct layout rhythms. Only 02 and 05 use a conventional header.

| # | Section | Replaces | Rhythm |
|---|---|---|---|
| 01 | Hero | Hero | Full-bleed editorial statement interlocking with the 3D canvas |
| 02 | Selected Work | Projects | Image-led, alternating offset, ~one project per viewport |
| 03 | Now | About + Experience (merged) | Prose lead + compact dated list, no cards |
| 04 | Capabilities | Skills | Typographic statement + dense grouped index |
| 05 | Recognition | Publications | Editorial credentials block |
| 06 | Contact | Contact | Oversized type + minimal form + résumé download |

**Deleted:** `SkillsOrbit`, `AboutOrb`, all 22 glass cards, `.separator`, the 3s artificial `LoadingScreen`, emoji badges, the non-functional carousel dots, both pull-quotes, and the stat blocks duplicated between About and Experience.

## 5. Signature 3D moment

**Concept — orchestration graph.** Instanced nodes and edges assembling on scroll, with amber signal pulses propagating along edges. It depicts the AEM Orchestrator's actual behaviour (LLM calls fanning out into generated components, the watcher triggering builds) rather than a decorative primitive. Cheap to render: instanced points and lines, no `MeshDistortMaterial`.

The DOM headline overlaps the canvas so the two form one composition, replacing the generic text-left / canvas-right split.

### Correctness requirements

- `frameloop` toggles `'always'` ↔ `'never'` via IntersectionObserver. Animates in view, stops when off-screen. Never `'demand'`.
- `dpr={[1, 2]}` — unpins the hardcoded `[1, 1]` that guaranteed an upscaled aliased canvas.
- Mouse parallax via a **ref lerped inside `useFrame`**, never React state — removes the re-render-per-mousemove path.
- No competing `rotation +=` and lerp on the same axis (they currently cancel).
- Geometries and materials disposed on unmount.
- `prefers-reduced-motion` → render exactly one static frame.
- Mobile → pre-rendered poster still, not the `animate-pulse` gradient that reads as a loading state.
- Remove `performance={{min, max}}` (dead config; nothing consumes `performance.current`).

Exactly one `Canvas` in the application.

## 6. Component architecture

```
src/
  design/           tokens.css · type.css · motion.ts
  components/
    canvas/         OrchestrationGraph.tsx · useInView.ts
    sections/       Hero · Work · Now · Capabilities · Recognition · Contact
    ui/             MonoLabel · ProjectFigure · Marquee · ResumeButton
    layout/         Nav · Footer · SmoothScroll
  data/
    profile.ts      identity, now, contact
    work.ts         projects, metrics, imagery
    credentials.ts  paper, chapter, placements, certs
  hooks/            useReducedMotion · useInView · useMediaQuery
```

Splitting the 280-line `portfolio.ts` into three modules is a deliberate fix: a single opaque data file is what allowed the content drift to go unnoticed.

## 7. Content corrections

All corrections trace to the canonical profile at `~/.claude/rahul-profile.md`.

| Current | Corrected |
|---|---|
| Title "Prompt Wars Warmup" (repo name) | **WanderlustAI**; stack React 19, TS, Vite, Tailwind v4, Gemini, Firebase, Cloud Run |
| ReviewMind = customer-feedback sentiment platform | **Feedback-driven GitHub PR reviewer**; Flask, GPT-4o-mini, PyGithub, generated `TEAM_STYLE.md` |
| AEM Orchestrator tagged "Java 8" | **Java 11** |
| IBM "2025 – Present", generic bullets | **Nov 2025 – Present**, IBM.com AEM platform engineering, framed around public and verifiable engineering outcomes |
| `publication.link = "#"` with `target="_blank"` | Link not rendered |
| Location bound to `personalData.company` | Separate `location: "Bengaluru, India"` |
| "Vudumula Naga Sai Rahul" | **Naga Sai Rahul Vudumula** — matches LinkedIn/GitHub so name search resolves |
| "Years Experience: 2+" | Removed; replaced by concrete outcomes |
| `[ 6+ ] Cloud & DevOps Tools` (array has 5) | Derived from data |
| GSAP categorised under AI/ML | Moved to Frontend |
| `[ 3 ] Companies Worked With` (counts his university) | Relabelled or set to 2 |

**Added:** PulseBLR (marked in-progress, not deployed); the tsunami early-warning book chapter; HackerRank Orchestrate **#62 of 1,983**; EcoTrack 96.69/100; IBM Garage Essentials and Enterprise Design Thinking certifications; Facial Emotion Recognition specifics behind the Best Paper award (ResNet50 + VGG16, 90.2% on FER2013).

**Known bad external link:** the WanderlustAI demo at `promptwarwarmup-650374470515.europe-west1.run.app` returns HTTP 500. Until it is redeployed, the card renders a generated cover and no demo link. ReviewMind is reachable but cold-starts at ~32s on Render free tier.

## 8. Infrastructure fixes

- `index.html`: add Open Graph, Twitter card, canonical, `theme-color`, and JSON-LD `Person`. Currently a link pasted to a recruiter renders as a bare URL.
- Fix the favicon MIME mismatch (`type="image/svg+xml"` pointing at `favicon.ico`).
- Replace the unedited CRA `manifest.json`; link it, or delete it and its unused icons.
- `.gitignore`: ignore `/dist` (currently ignores CRA's `/build`) and `.env`.
- Untrack the committed, 4-commits-stale `dist/` directory.
- Remove the stray 373KB `Screenshot 2023-10-25 022056.png` from the repo root.
- Rewrite the stale CRA-boilerplate `README.md`; reconcile or delete `TECHNICAL_ARCHITECTURE.md`, which documents EmailJS, env vars, self-hosted `/fonts` and lazy Suspense sections that do not exist.
- Add Lenis's required stylesheet and remove the competing `html { scroll-behavior: smooth }`.
- Fix `SmoothScroll`'s `gsap.ticker.remove()`, which passes a freshly-allocated arrow function and is a provable no-op.
- Fix the nested `<button>` in the contact form that lets Enter bypass the `disabled` guard and double-POST to Formspree.
- Contact form: programmatic labels (`htmlFor`/`id`), `aria-live` on status, honeypot field.
- Mobile menu: `aria-expanded`, focus trap, Escape to close, `inert`/hidden background, body scroll lock.
- Resolve `body { cursor: none }` so no viewport can end up with no visible cursor.

## 9. Verification

No test suite exists. Evidence required before any completion claim:

1. `npm run build` — passes (this is also the type-check).
2. `npm run lint` — clean at `--max-warnings 0`.
3. Playwright at 320 / 375 / 768 / 1440px asserting `document.scrollWidth <= window.innerWidth` per breakpoint — directly catches the Contact clipping regression.
4. axe-core scan — zero critical/serious violations.
5. Scripted assertion that the 3D scene's frame counter advances over time while in view, and stops when out of view.
6. Re-run the same 14-agent adversarial audit against the rewritten code and confirm the 90 findings are closed.

## 10. Out of scope

The five refuted findings, which are not defects:

- "Phones mount three WebGL canvases then discard them" — R3F guards `createRoot` behind a debounced ResizeObserver measurement, so no WebGL context is ever created.
- "No `clamp()` / `dvh`" as a bug — `min-h-screen` never binds on phones; a fluid scale is adopted here for editorial reasons, not to fix a defect.
- "Top 10 vs 6th Place contradiction" — 6th is a subset of top 10, and the card reconciles both.
- "Hackathon Wins: 2 undercounts four placements" — none of the four was a first-place win.
- "Projects Shipped: 6 is already wrong" — it matches the array length.

Also out of scope: migrating to Next.js, and per-project case-study routes.
