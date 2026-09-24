# Build Engine Portfolio — Design Specification

**Date:** 2026-09-21
**Status:** Approved
**Supersedes:** Presentation and interaction decisions in `2026-08-29-portfolio-redesign-design.md` while preserving its verified correctness constraints
**Audience:** SDE and AI engineering recruiters, hiring managers, and technical interviewers

## 1. Objective

Turn Rahul's existing editorial portfolio into a distinctive, production-ready "Build Engine" experience: a recruiter-readable portfolio whose interface demonstrates the same systems thinking, AI integration, and engineering discipline described by the work.

The finished site must feel custom and premium without becoming a design demo that hides the evidence a hiring manager needs. It will use one continuous 3D system as the signature experience, deepen the strongest projects into inspectable case studies, retain the current accessibility and performance protections, and keep every public claim traceable to Rahul's canonical profile.

## 2. Starting point

The current portfolio is already a strong, verified baseline:

- Vite, React 18, strict TypeScript, Tailwind, Framer Motion, Lenis, and React Three Fiber.
- One lazy-loaded desktop WebGL scene, with mobile and reduced-motion protections.
- Six clear sections, truthful AI/SDE positioning, a working contact form, SEO metadata, and a branded 404 page.
- A 56-check browser verification suite plus pixel-based contrast measurement over the live WebGL layer.
- Clean editorial art direction: ink, bone, ash, and amber; Geist Sans and Geist Mono; no glassmorphism or decorative gradients.

The main weakness is not correctness. It is depth and authorship. The present graph is visually strong but remains one abstract treatment behind a long editorial page, while five of six project covers are generated variations of the same diagram. Projects explain what they do, but not enough of the reasoning, architecture, constraints, or Rahul's exact contribution to make the site a compelling technical interview artifact.

## 3. Research synthesis

The direction was informed by live review of the following public references:

- [Ruben Marcus](https://www.rubenmarcus.dev/) — strong role positioning, a memorable human/technical hero, explicit offers, and deep proof. Avoid copying its cyberpunk portrait, terminal styling, or green palette.
- [Loop Creative Agency](https://loop-agency.framer.website/home-loop) — a single spatial project-selection idea executed with restraint. Reuse the principle of one memorable interaction, not its rotating-image gallery.
- [Bruno Simon](https://bruno-simon.com/) — a personal 3D world whose interaction expresses the creator. Reuse the principle that the 3D concept must be personal and understandable; do not turn a recruiter portfolio into a game.
- [Dennis Snellenberg](https://www.dennissnellenberg.com/) — disciplined typography, pacing, and project hierarchy. Reuse its confidence and restraint, not its agency positioning.

The shared lesson is that premium work is not the number of effects. It is one ownable idea, strong content hierarchy, purposeful motion, project-specific art direction, and meticulous behavior across devices.

## 4. Core concept: Build Engine

The portfolio behaves like a system that turns an initial specification into deployed software.

The persistent 3D scene evolves through four semantic phases as the visitor moves down the page:

1. **Specify** — sparse input nodes and constraints assemble around the hero statement.
2. **Reason** — signals fan through an orchestration network as proof and work enter view.
3. **Build** — the network resolves into structured modules around the flagship case studies.
4. **Ship** — modules converge into a stable deployed system as the page reaches recognition and contact.

This is not a literal recreation of private IBM architecture. It is an original, public-safe visualization of Rahul's broader engineering identity: specifications, AI orchestration, code generation, verification, and delivery.

The scene remains one WebGL context. Scroll changes its state; it does not introduce unrelated canvases or decorative objects.

### 4.1 Phase map

The normalized document scroll signal maps to phases in one shared constant:

| Phase | Scroll range | Visual behavior |
|---|---:|---|
| Specify | `0.00–0.18` | Constraints and input nodes assemble from a sparse field |
| Reason | `0.18–0.42` | Connections fan outward and amber signals traverse candidate paths |
| Build | `0.42–0.78` | Paths resolve into aligned, modular structures around project chapters |
| Ship | `0.78–1.00` | Modules converge into a stable release form and the motion settles |

Transitions interpolate across a narrow overlap rather than snapping at the boundary. The same phase map drives the canvas, the visible system-state label, and behavioral verification.

## 5. Experience architecture

### 5.1 Page sequence

1. **Hero / Build Engine**
   - Rahul's name, role, concise value proposition, location/availability, and two clear actions.
   - The first Build Engine state interlocks with the headline without reducing legibility.
   - The headline speaks to AI/SDE outcomes, not internal operational process or employer branding alone.

   Approved hero content:

   - Identity: **Naga Sai Rahul Vudumula — Application Developer at IBM**.
   - Headline: **I build AI systems that turn specifications into shipped software.**
   - Supporting line: **Based in Bengaluru, I build LLM-powered developer tooling, Java/AEM platforms, and agent workflows. Published AI researcher and frequent hackathon competitor.**
   - Availability: **Open to SDE and AI engineering roles.**
   - Primary action: **View selected work**.
   - Secondary action: **Contact Rahul**.

2. **Proof strip**
   - Four verified outcomes: AEM build-time reduction, HackerRank placement, research accuracy, and degree result.
   - Concise context makes each number understandable without animation-dependent meaning.

3. **Flagship case studies**
   - AEM Orchestrator.
   - ReviewMind.
   - WanderlustAI.
   - Each chapter has a distinct visual composition and immediately states problem, Rahul's role, key decision, and outcome.
   - A control opens a deep-dive panel without navigating away from the page.

4. **Project Lab**
   - PulseBLR, GitGuard, and Offline RAG Assistant.
   - A compact, scan-friendly archive that shows breadth without giving every project equal visual weight.

5. **Engineering story**
   - Current IBM work, AI tooling, platform engineering, prior roles, and a short human note about building from Bengaluru and competing in hackathons.
   - Engineering is foregrounded truthfully. QA-specific work remains omitted, and the site never claims authorship of components Rahul only verified.

6. **Capabilities and recognition**
   - Capability groups stay concise and evidence-linked.
   - Research, placements, certifications, and education remain easy to scan.

7. **Contact**
   - Clear availability for SDE and AI engineering roles.
   - Form, direct email, GitHub, LinkedIn, location, and conditional resume download.
   - Contact remains usable without WebGL, animation, or JavaScript enhancements.

### 5.2 Recruiter scan path

Within the first viewport a visitor must understand:

- who Rahul is;
- the roles he is targeting;
- the type of systems he builds;
- one measurable outcome;
- how to inspect work or contact him.

Within three scrolls a visitor must reach the first flagship case study and see problem, contribution, architecture, and outcome without opening a panel.

## 6. Visual system

### 6.1 Palette

Preserve the existing compact token system:

| Token | Value | Role |
|---|---:|---|
| Ink | `#08080A` | Primary field |
| Raise | `#121215` | Structured depth and panels |
| Bone | `#F4F1EA` | Display text and primary controls |
| Ash | `#8A8681` | Body copy |
| Amber | `#E8A33D` | Live signal and one focal accent per viewport |

No additional brand gradients, glow colours, or generic neon effects will be introduced. Project visuals may use tonal bone/ash values, but amber remains the sole chromatic signal.

### 6.2 Type

Continue using the self-hosted Geist Sans and Geist Mono variable fonts. Distinction comes from composition rather than another download:

- large, clipped Sans display statements;
- restrained body widths below 80 characters;
- Mono only for real system metadata, states, measurements, and controls;
- no decorative all-caps eyebrow above every heading;
- no single-word colour or italic treatment inside headlines.

### 6.3 Layout

- A 12-column desktop grid with asymmetric text/media relationships.
- Primarily left-aligned copy; centered layouts appear only when a system state requires a deliberate pause.
- Full-width project chapters alternate composition without alternating merely for decoration.
- Negative space separates modes of reading; content is not chopped into a uniform card grid.
- Technical rules, state labels, and diagrams encode actual information.

### 6.4 Motion

- One orchestrated page-load sequence introduces the Build Engine and headline.
- Scroll controls semantic scene transitions and project chapter pacing.
- Pointer response is subtle depth/parallax, never a control requirement.
- Hover/focus motion explains what is interactive; every hover behavior has a keyboard-focus equivalent.
- Project panels use one consistent enter/exit transition.
- All motion respects `prefers-reduced-motion`; reduced mode removes spatial travel rather than merely shortening it.

## 7. Flagship case-study model

Each flagship project exposes the same information contract while receiving distinct art direction.

### 7.1 Required content

- One-sentence problem.
- Rahul's role and ownership boundary.
- Users or operating context.
- Constraints.
- Architecture or flow.
- Two or three consequential decisions and their trade-offs.
- Outcome with a verifiable metric where one exists.
- Stack.
- Public links only when valid.
- A short interview prompt: the hardest technical decision Rahul can discuss.

### 7.2 Visual direction by project

- **AEM Orchestrator:** a public-safe specification-to-component pipeline. No IBM screenshots, repositories, ticket identifiers, internal endpoints, colleague names, or private implementation detail.
- **ReviewMind:** a diff, feedback, learned-style, and fix-PR loop built from public repository/product information. The existing live screenshot is retained only if it remains representative and legible.
- **WanderlustAI:** an itinerary-generation flow from prompt to grounded places and mapped days. The broken Cloud Run URL remains hidden until it is actually healthy.

### 7.3 Deep-dive panel

The deep dive is an accessible route-like layer on the existing single page:

- URL hash: `#case-study/<slug>`.
- Direct loading opens the requested panel after content hydration.
- Browser Back closes the panel and restores the prior section/scroll position.
- Opening moves focus to the panel heading and traps focus inside.
- Escape and the explicit close control dismiss it.
- Closing restores focus to the opener.
- Background content is inert and scrolling is locked while open.
- Content remains present in semantic HTML so the site is useful to crawlers and assistive technology without depending on animation.
- Unknown slugs do not open a blank layer; they return to `#work` with no error toast.

No router or catch-all Vercel rewrite is introduced. This preserves correct server-side 404 behavior and avoids soft 404s.

## 8. Project Lab

The Lab is not a second grid of full case-study cards. It is a compact technical index with:

- project name and status;
- one useful sentence;
- one proof point where available;
- stack summary;
- valid repository/demo controls only.

PulseBLR remains honestly marked in progress. GitGuard and Offline RAG are supporting evidence, not inflated into flagship work.

## 9. Component and data architecture

### 9.1 New or changed modules

```text
src/
  components/
    canvas/
      BuildEngine.tsx              semantic scene phases
      buildEngineModel.ts          deterministic geometry and phase mapping
    case-study/
      CaseStudyPanel.tsx           focus, history and scroll lifecycle
      CaseStudyContent.tsx         semantic deep-dive layout
      ArchitectureDiagram.tsx      accessible project-specific diagrams
    sections/
      Hero.tsx
      Proof.tsx
      FlagshipWork.tsx
      ProjectLab.tsx
      Story.tsx
      Recognition.tsx
      Contact.tsx
    ui/
      StatusLine.tsx
      SystemLabel.tsx
      ProjectVisual.tsx
  data/
    profile.ts
    caseStudies.ts
    projects.ts
    credentials.ts
  hooks/
    useCaseStudyRoute.ts
    useWebGLSupport.ts
```

Names may be adjusted during implementation to follow the smallest clear module boundaries, but responsibilities must remain separated.

### 9.2 Data flow

- Typed data modules remain the source of truth for public copy.
- The active case-study slug is derived from `window.location.hash` through one routing hook.
- Section scroll progress is written to the existing mutable scroll signal; the canvas reads it inside `useFrame` without React render churn.
- Build Engine phase boundaries are defined once and consumed by both the scene and DOM state labels.
- Contact submission state remains local to the form and never affects page routing.

### 9.3 Content provenance

- Public claims are checked against `~/.claude/rahul-profile.md` and existing verified project sources.
- Internal details are used only to understand the work, never copied into the public site.
- `null` continues to mean do not render for unavailable links and resume assets.
- Counts continue to be derived from typed arrays.

## 10. Responsive and capability strategy

### Desktop, capable device

- Full Build Engine canvas with capped DPR and one animation loop.
- Scroll-driven phase interpolation and subtle pointer depth.

### Desktop, reduced motion or WebGL unavailable

- Static first-frame system illustration or semantic SVG phase artwork.
- All content and controls remain identical.
- No hidden render loop.

### Mobile and tablet

- Do not fetch Three.js.
- Purpose-built SVG/CSS phase sequences preserve the specify/reason/build/ship narrative.
- Case-study panels become full-screen sheets with native-feeling vertical scrolling.
- Touch targets, content density, and headline sizes are designed independently rather than scaled from desktop.

### Weak or constrained devices

- WebGL support failure falls back immediately.
- The site does not infer sensitive device information or introduce a complex device-scoring system; existing breakpoint, reduced-motion, and context-failure signals are sufficient.

## 11. Error and empty states

- **WebGL failure:** replace the canvas with the matching static system artwork; never show a technical error to the visitor.
- **Project image failure:** render the project's authored diagram, not a broken image or generic placeholder.
- **Invalid case-study hash:** close the panel and return to the Work anchor.
- **Contact validation:** identify the field and corrective action inline.
- **Contact network failure:** preserve entered values and offer retry plus the direct email link.
- **Contact success:** replace the action state with a concise confirmation and prevent accidental duplicate submission.
- **Missing resume:** omit every resume control, as today.
- **Unavailable demo/publication:** omit the control; never render `#` or a dead URL.

## 12. Accessibility requirements

- One `h1`; every section has an accessible `h2`.
- Logical heading order inside panels.
- WCAG AA text contrast, including pixels rendered behind text by WebGL.
- Visible focus styles on every control.
- Full keyboard operation for navigation, case studies, and the form.
- Focus trap, inert background, Escape, focus restoration, and body/Lenis lock for panels.
- Reduced-motion path verified behaviorally.
- Decorative canvas and diagrams are hidden from assistive technology; each meaningful architecture diagram has an adjacent textual explanation.
- No information conveyed only by colour, motion, pointer position, or canvas.

## 13. Performance requirements

- Exactly one canvas.
- Three.js remains lazy and desktop-only.
- No new animation library; Framer Motion, Lenis, and the canvas share the existing architecture.
- Cap DPR at 2.
- Pause drawing when motion is disabled, the page is hidden, or the canvas is not active.
- Dispose geometries/materials and unregister every listener.
- Do not read scroll through React state per frame.
- Project panels and diagrams add minimal JavaScript; content is authored HTML/SVG where possible.
- Preserve a usable page before the WebGL chunk arrives.

## 14. Contact and external behavior

The existing Formspree endpoint remains the submission backend. Implementation verification must intercept the request locally; automated checks must not send test messages to Rahul or a third party.

The form keeps:

- name, email, and message fields;
- programmatic labels;
- honeypot protection;
- a single submit button;
- disabled/loading/success/error states;
- direct email as a reliable alternative.

## 15. SEO and sharing

- Preserve canonical, Open Graph, Twitter, Person JSON-LD, sitemap, robots, manifest, and honest 404 behavior.
- Update title, description, and share card only if the hero positioning changes.
- Keep primary project evidence in the initial semantic document even when detailed panels are closed.
- Hash deep links are for user sharing and navigation, not claimed as independently indexed pages.

## 16. Verification plan

The existing build, lint, browser verification, and pixel-contrast gates remain mandatory. The browser suite will be expanded to exercise, not merely inspect, the new behavior.

### 16.1 Existing regression coverage to preserve

- no horizontal overflow at 320, 375, 768, and 1440 pixels;
- hero clears the fixed header;
- desktop canvas animates and stops in the correct states using draw-call instrumentation;
- no canvas or Three.js transfer below desktop;
- reduced motion produces no continuous drawing;
- mobile menu navigation and scroll-lock lifecycle work;
- text and pixel-level WebGL contrast pass;
- contact inputs remain labelled;
- authored counters land on their values;
- fixed scene does not intercept clicks.

### 16.2 New behavioral coverage

- each flagship opener opens the correct case study;
- direct hash loading opens the correct panel;
- invalid hashes fail closed;
- focus enters, cycles within, and returns from the panel;
- Escape, close control, browser Back, and browser Forward behave correctly;
- scroll position is restored after close;
- background is inert and both native/Lenis scrolling are locked;
- every public project control has a valid non-placeholder target;
- project-image failure activates the authored fallback;
- mobile sheets fit without overflow and remain keyboard-operable;
- WebGL failure renders the static fallback;
- Build Engine phase changes are observable at defined scroll depths;
- Formspree success, validation failure, server failure, retry, and duplicate-submit prevention are exercised with request interception.

### 16.3 Visual review

- Capture desktop hero, each flagship chapter, an open case study, final contact, mobile hero, mobile work, and mobile panel.
- Critique hierarchy, line length, overlap, project distinctiveness, and whether the single amber focal point is respected.
- Run `npm run measure` after every material scene/readability adjustment.

### 16.4 Completion commands

```bash
npm run build
npm run lint
npm run verify
npm run measure
```

No completion claim is made from build/lint alone.

## 17. Acceptance criteria

The redesign is complete only when all of the following are true:

1. The first viewport clearly communicates Rahul's identity, target role, engineering focus, proof, and next action.
2. The Build Engine visibly and semantically progresses through specify, reason, build, and ship with one canvas.
3. AEM Orchestrator, ReviewMind, and WanderlustAI each have a distinct, public-safe flagship chapter and complete deep dive.
4. PulseBLR, GitGuard, and Offline RAG appear in a concise secondary Lab.
5. Deep links, Back/Forward, focus, Escape, scroll restoration, and mobile sheet behavior work end to end.
6. Contact validation and all network states work without automated external submissions.
7. Desktop, reduced-motion, WebGL-failure, mobile, and broken-image fallbacks are designed rather than accidental.
8. No internal IBM/client detail is published and no project claim exceeds Rahul's verified ownership.
9. The expanded behavioral suite passes alongside build, lint, and measured WebGL contrast.
10. Final screenshots show a coherent, project-specific experience without generic repeated cards, decorative animation noise, or copied reference-site styling.

## 18. Explicit non-goals

- Copying Ruben Marcus's portrait/cyberpunk visual language.
- Turning the site into a 3D game or requiring visitors to learn novel controls.
- Introducing multiple canvases, heavy GLB environments, audio, a custom cursor, or a loader sequence.
- Migrating frameworks solely for novelty.
- Publishing private IBM artifacts or presenting QA verification as authored engineering work.
- Rendering unavailable resume, demo, publication, or repository controls.
- Adding analytics, a CMS, authentication, or a database to the portfolio.
