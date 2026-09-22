# Portfolio Theme, Credentials, Resume, and Standards — Design Specification

**Date:** 2026-09-22
**Status:** Approved
**Extends:** 2026-09-21-build-engine-portfolio-design.md
**Audience:** SDE and AI engineering recruiters, hiring managers, technical interviewers, and public source-code readers

## 1. Objective

Extend the verified Build Engine portfolio with:

1. an intentional light theme alongside the current dark theme;
2. Rahul's verified September 2026 achievements and credentials;
3. selected recent public GitHub work;
4. a corrected, downloadable public resume;
5. public engineering standards and a code-only MIT license.

The update must preserve the existing recruiter-first hierarchy, one-canvas performance architecture, accessible case-study navigation, measured WebGL contrast, and public/private provenance boundary.

## 2. Evidence and conflict resolution

### 2.1 Current evidence

- The September 2026 HackerRank certificate confirms rank **#17 / 3,062**.
- Rahul's statement confirms top 1%, 250 expense scenarios, a bounded LLM evidence router, deterministic Python arithmetic, and 987 tests.
- The current September 2026 SDE resume is the newest resume source.
- The December 2025 resume is historical comparison only.
- Credential screenshots confirm:
  - Claude Certified Architect — Professional;
  - Claude Certified Architect — Foundations;
  - Claude Certified Associate — Foundations;
  - Claude Certified Developer — Foundations;
  - 2026 IBMer watsonx Challenge;
  - IBM Enterprise Design Thinking Practitioner;
  - IBM Garage Essentials;
  - IBM Generative & Agentic AI Foundation.
- Public GitHub review confirms ProofClock, PulseBLR, ReviewMind and their healthy public URLs.

### 2.2 Claims that must not be imported

The supplied resumes contain stale or conflicting statements. The public portfolio and corrected resume must not publish:

- August HackerRank as #62 / 15,000+; the verified result is **#62 / 1,983**.
- The ICOECA Best Paper as the Anime GAN; the verified portfolio record remains the hybrid ResNet50–VGG16 facial-emotion paper at 90.2% on FER2013.
- Old movie-booking concurrency, booking-growth, GAN accuracy, inference reduction, ARAMBH, MERN-certificate, microservices, distributed-systems, or other unsupported claims.
- A source-code or GitHub link for the September HackerRank agent; no public repository is discoverable.
- Private IBM screenshots, repositories, endpoints, ticket identifiers, colleague names, or detailed operational workflow.

### 2.3 Source precedence

Use this order when facts disagree:

1. user-supplied certificates and explicit current statements;
2. currently healthy public GitHub artifacts;
3. the canonical verified portfolio/profile record;
4. the September 2026 resume;
5. the December 2025 resume.

## 3. Dual-theme concept

The light theme is not an inverted dark theme. Both are expressions of the same technical editorial identity:

- dark: night-build environment, warm signal against ink;
- light: cool engineering paper, graphite systems, darker copper signal.

Spatial hierarchy, layout, typography, focus behavior, and information density stay identical. Only semantic colors, scene materials, shadows, grain, and browser chrome change.

## 4. Theme tokens

Existing Tailwind color names remain as compatibility aliases to avoid a high-risk class migration. Their values become RGB channel variables so opacity utilities continue to work.

### 4.1 Dark values

| Role | Existing alias | RGB | Hex |
|---|---|---:|---:|
| Page | ink | 8 8 10 | #08080A |
| Surface | raise | 18 18 21 | #121215 |
| Primary text | bone | 244 241 234 | #F4F1EA |
| Secondary text | ash | 138 134 129 | #8A8681 |
| Signal | amber | 232 163 61 | #E8A33D |

### 4.2 Light values

| Role | Existing alias | RGB | Hex |
|---|---|---:|---:|
| Page | ink | 244 247 249 | #F4F7F9 |
| Surface | raise | 232 237 241 | #E8EDF1 |
| Primary text | bone | 17 24 32 | #111820 |
| Secondary text | ash | 75 89 104 | #4B5968 |
| Signal | amber | 139 82 0 | #8B5200 |

Light lines derive from primary text at 12% and 22% alpha. Dark lines continue to derive from primary text at 8% and 16%.

The light palette is cool and mineral rather than cream/terracotta, and the signal color is dark enough for small-text AA contrast.

## 5. Theme state and initialization

### 5.1 Storage contract

- Storage key: **rahul-portfolio-theme**
- Valid persisted values: **light** and **dark**
- No persisted value means system-controlled.
- Invalid or unavailable storage is ignored.

### 5.2 First paint

An inline script in the document head must:

1. read the storage key inside try/catch;
2. use the valid stored value when present;
3. otherwise query prefers-color-scheme;
4. set documentElement.dataset.theme before application CSS/React paints;
5. set documentElement.style.colorScheme to the resolved value.

This prevents a dark-to-light or light-to-dark flash.

### 5.3 Runtime behavior

ThemeProvider exposes:

- resolvedTheme: light or dark;
- hasManualOverride: boolean;
- toggleTheme(): void.

When there is no manual override, operating-system theme changes update the site live. After a manual toggle, the selection persists and later OS changes do not override it.

If localStorage throws, the visual theme still changes for the current session and the site remains system-based on the next load.

### 5.4 Toggle UX

- Desktop: one compact mono control in the main navigation.
- Mobile: the same control inside the mobile menu.
- Label describes the action: “Use light theme” or “Use dark theme.”
- aria-pressed reflects whether dark is active.
- The control has a 44px minimum touch target, visible focus, and no icon-library dependency.
- The toggle is not duplicated elsewhere.

## 6. Theme-aware rendering

### 6.1 CSS and metadata

- color-scheme follows the resolved theme.
- meta theme-color becomes #08080A in dark and #F4F7F9 in light.
- Grain opacity is lower in light.
- All page, surface, text, signal, line, shadow, scrim, form, dialog, diagram, and static-engine colors use variables.
- The light readable scrim uses the light page color; it must not paint dark boxes on light pages.

### 6.2 Build Engine

App passes the resolved theme into the lazy Build Engine.

Dark material palette:

- nodes/edges/lattice: #F4F1EA;
- pulses: #E8A33D.

Light material palette:

- nodes/edges/lattice: #111820;
- pulses: #8B5200.

Changing theme updates existing Three.js material colors without creating another canvas, recreating geometry, or adding another frame loop.

StaticBuildEngine and project SVGs inherit theme variables automatically.

### 6.3 Motion

Theme change uses the existing micro duration for DOM color transitions. It does not cross-fade the canvas, animate the whole page, or ignore reduced-motion.

## 7. Achievement update

### 7.1 Proof strip

Replace the old HackerRank proof with:

- value: **#17**
- label: **of 3,062 · HackerRank Orchestrate**
- detail: **September 2026 · top 1%**

Keep the other three verified proof values unchanged.

### 7.2 Featured HackerRank achievement

Recognition opens its placement area with a featured editorial block:

- result: **#17 / 3,062**
- event: **HackerRank Orchestrate · September 2026**
- project: **Buy or Wait?**
- copy: **A bounded LLM router selected evidence and explanations while a deterministic Python core owned every financial calculation across 250 expense scenarios, backed by 987 tests. Improved from #62 / 1,983 in August.**
- no repository/demo control;
- no claim that the implementation is publicly available.

Create a static WebP/PNG achievement image from the supplied GIF. Do not embed an auto-playing GIF because its motion cannot reliably honor reduced-motion.

The image alt text is: **HackerRank Orchestrate September 2026 certificate showing final rank 17 of 3,062.**

### 7.3 Remaining placements

Keep PromptWars 6th, OpenAI x Outskill Top 1,000, and EcoTrack 96.69/100. Remove the standalone August #62 row because it is now provenance inside the featured September result.

## 8. Credential update

Rename the visual group from Certifications to **Credentials** because it also contains the watsonx Challenge badge.

The typed credential model gains optional date text.

Render these held credentials:

1. Adobe AEM Sites Developer (ADO-E128), 90%.
2. AWS Cloud Practitioner.
3. IBM Generative & Agentic AI Foundation, valid through Dec 15 2026.
4. IBM Garage Essentials, issued Jan 11 2026.
5. IBM Enterprise Design Thinking Practitioner, issued Jan 11 2026.
6. 2026 IBMer watsonx Challenge, issued Jul 28 2026.
7. Claude Certified Architect — Professional, valid through Sep 6 2027.
8. Claude Certified Architect — Foundations, valid through Sep 20 2027.
9. Claude Certified Developer — Foundations, valid through Aug 15 2027.
10. Claude Certified Associate — Foundations, valid through Aug 16 2027.

Raw badge-page screenshots are evidence only and are not used as UI art.

## 9. Public GitHub updates

### 9.1 ProofClock

Add ProofClock to Project Lab:

- slug: proofclock;
- kind: legal deadline engine;
- status: shipped;
- summary: a human-bound statutory-clock engine that separates deterministic deadlines from optional AI extraction;
- detail: deterministic safety states, explicit coverage limits, 110 Vitest tests, and 14 Playwright runs;
- outcome: 110 tests;
- stack: TypeScript, deterministic rules, Vitest, Playwright, Gemini;
- repository: https://github.com/Rahul21sai/AI-Legal
- demo: https://proofclock-legal.vercel.app/

Do not claim a competition result.

### 9.2 PulseBLR

Update PulseBLR:

- status: shipped;
- repository: https://github.com/Rahul21sai/PULSEBLR
- demo: https://pulseblr-u9f1.vercel.app/
- retain the supported 800+ tracked-events outcome;
- do not hardcode the time-sensitive current-feed count.

### 9.3 Exclusions

Do not add Amedous QA Companion because its public framing conflicts with the AI/SDE portfolio goal. Do not add additional GitHub projects merely to increase count.

## 10. Corrected downloadable resume

### 10.1 Source selection

Use the September 2026 SDE resume as the layout/content baseline. The December 2025 resume is not published.

### 10.2 Public privacy

The downloadable public resume includes:

- name;
- Bengaluru;
- personal email;
- LinkedIn;
- GitHub;
- portfolio.

It omits the phone number.

### 10.3 Corrections

The public resume must:

- use #17 / 3,062 for September and #62 / 1,983 for August;
- use the verified FER2013 Best Paper subject, not the Anime GAN;
- present PulseBLR as live/shipped with accurate public links;
- include the four held Anthropic credentials;
- include ProofClock;
- avoid “production-ready” for generated AEM output;
- avoid private IBM platform details and QA-productivity metrics;
- distinguish deterministic logic from AI extraction/routing.

### 10.4 Delivery

- Create one polished, ATS-readable page.
- Final website path: /resume.pdf
- Keep the authored source or generator outside public/.
- Render the final PDF to PNG and inspect the complete page.
- Reopen the PDF and verify one page, selectable text, working links, no JavaScript/forms, and no clipped/overlapping content.

The Nav, mobile menu, Contact section and footer render resume controls only after the verified file exists.

## 11. Coding standards and licensing

### 11.1 MIT scope

Add a standard MIT license for **original portfolio source code only**:

- copyright: 2026 Naga Sai Rahul Vudumula;
- do not modify the standard license text.

Explicitly exclude from that grant:

- biography and case-study copy;
- resume and certificates;
- personal branding and achievement media;
- IBM, HackerRank, Anthropic, AWS, Adobe and other trademarks;
- screenshots;
- fonts;
- third-party libraries and assets.

Those items retain their respective rights.

### 11.2 Repository documents

Add:

- LICENSE
- CODING_STANDARDS.md
- THIRD_PARTY_NOTICES.md

CODING_STANDARDS.md covers:

- strict TypeScript and typed data;
- semantic heading order and keyboard behavior;
- WCAG contrast and focus;
- token discipline and dual-theme rules;
- reduced motion;
- one-canvas Build Engine lifecycle;
- null means omit unavailable controls;
- no private IBM/client material;
- intercepted external requests in automation;
- required build, lint, browser, and pixel-contrast gates.

### 11.3 Website documents

Add:

- /coding-standards.html
- /license.txt

Footer labels:

- Engineering standards
- Code: MIT

The local pages must work before any branch is pushed to GitHub. Coding standards HTML uses a small standalone light/dark stylesheet respecting system preference.

### 11.4 Package metadata

Keep private: true and add:

- license: MIT;
- repository URL: https://github.com/Rahul21sai/Portfolio_Website;
- homepage: https://portfolio-website-rosy-nu.vercel.app/.

Do not update dependency versions.

### 11.5 Third-party notices and original branding

THIRD_PARTY_NOTICES.md identifies:

- Geist font subsets — SIL Open Font License 1.1;
- React, React DOM, React Three Fiber, Three.js, Framer Motion and Lenis — their upstream permissive licenses;
- build and development dependencies — their upstream licenses remain in force.

Replace inherited Create React App favicon and React-logo assets with original **RV** monogram assets:

- favicon.svg;
- icon-192.png;
- icon-512.png.

Update index.html and manifest.json to those exact assets. The monogram uses the portfolio page, foreground and signal colors and contains no third-party logo.

The ReviewMind capture must show the actual product, not Render's loading screen. Capture waits for a product-specific heading after the cold start; if product content cannot be confirmed, set the project image to null and use the authored review-loop diagram.

## 12. Component architecture

Create:

~~~text
src/theme/
  ThemeProvider.tsx       state, persistence, system listener, metadata
  themePalette.ts         typed live-canvas palettes
src/components/ui/
  ThemeToggle.tsx         one accessible two-state control
  AchievementMedia.tsx   static media plus image-failure fallback
~~~

Modify:

~~~text
index.html                         pre-paint bootstrap and neutral metadata
tailwind.config.js                 RGB channel color definitions
src/design/tokens.css              dark/light variables and theme transitions
src/main.tsx                       ThemeProvider boundary
src/App.tsx                        resolved theme into Build Engine
src/components/canvas/BuildEngine theme-aware material colors
src/components/layout/Nav          desktop/mobile toggle
src/components/layout/Footer       resume, standards and license links
src/data/profile.ts                proof, resume and policy URLs
src/data/work.ts                   ProofClock and PulseBLR
src/data/credentials.ts            featured placement and credentials
src/components/sections/Recognition featured result/media and credentials
public/favicon.svg and icon-192/512.png original RV branding
public/manifest.json                original icon references
scripts/verify.mjs                 all behavior contracts
README.md and CLAUDE.md            current commands/invariants/counts
~~~

## 13. Data flow

1. The inline head script resolves first paint.
2. ThemeProvider reads the document state, synchronizes React state, OS changes, storage and theme-color.
3. ThemeToggle calls one context action.
4. App consumes resolvedTheme and passes it only to the lazy live engine.
5. CSS variables drive every DOM/SVG/static-fallback surface.
6. Typed data remains the only source for public facts and links.

## 14. Accessibility and UX

- Both themes meet WCAG AA for body, labels, signal text, controls and focus.
- Toggle name communicates the action, not only the current state.
- Theme is never indicated by color alone; label changes.
- Toggle works from keyboard and at 320px without nav overflow.
- Reduced-motion path remains static and does not fetch Three.js.
- Achievement media has meaningful alt text and a designed failure fallback.
- Resume, standards and license are discoverable from footer and direct controls without cluttering top-level section navigation.
- Light mode does not use pure white, pure black, low-contrast gray, or dark-theme shadows.

## 15. Error and fallback behavior

- localStorage unavailable: current-session toggle works; reload returns to system.
- invalid stored value: ignore and follow system.
- OS preference changes: update only when no manual override exists.
- Build Engine load/WebGL failure: retain theme-aware StaticBuildEngine.
- achievement image failure: show result, event and a compact authored certificate frame.
- missing resume: omit all resume controls.
- unavailable project URL: null and omit, never #.
- standards/license route missing: browser verification fails before completion.
- ReviewMind product capture unavailable: omit the image and use the authored diagram.

## 16. Verification

### 16.1 Theme behavior

Browser checks must prove:

- first visit follows emulated light system;
- first visit follows emulated dark system;
- toggle updates data-theme, color-scheme, theme-color and label;
- reload preserves the manual choice;
- OS change updates a system-controlled session;
- OS change does not override a manual choice;
- storage exceptions do not crash rendering;
- desktop and mobile have exactly one usable toggle;
- mobile/reduced paths still do not request Three/R3F.

### 16.2 Both-theme visual correctness

At 320, 375, 768, 1024 and 1440 widths in both themes:

- no horizontal overflow;
- hero and navigation bounds pass;
- all sections reveal;
- CSS contrast passes;
- pixel-level scene contrast passes on desktop;
- dialogs, project diagrams, forms, footer and focus remain readable.

### 16.3 Content and asset contracts

Checks must prove:

- #17 / 3,062 is present and #62 / 15,000+ is absent;
- featured achievement architecture and 987-test evidence render;
- four held Anthropic credentials and watsonx credential render;
- ProofClock and PulseBLR use exact public links;
- no HackerRank repository link renders;
- resume controls point to /resume.pdf and the file returns PDF;
- standards/license footer links resolve locally;
- package metadata and root policy files exist;
- public policy copies match their canonical scope;
- manifest and favicon reference original RV assets rather than inherited React logos;
- ReviewMind never displays a Render loading-screen capture;
- no placeholder links.

### 16.4 PDF verification

- one page;
- selectable text;
- expected headings and corrected results;
- working public links;
- no phone number;
- no stale/unsupported claims;
- full-page render has no clipping or overlap.

### 16.5 Completion gate

~~~bash
npm run build
npm run lint
npm run verify
npm run measure
npm run capture -- --site-only
~~~

Capture and inspect:

- dark/light desktop hero;
- dark/light project work;
- dark/light Recognition;
- dark/light Contact/footer;
- mobile toggle in both themes;
- achievement spotlight;
- resume render;
- standards and license pages.

## 17. Acceptance criteria

The update is complete only when:

1. First paint follows system preference without a visible theme flash.
2. Manual selection persists and is never overridden by later OS changes.
3. Both themes retain the Build Engine identity and meet measured contrast.
4. #17 / 3,062, top 1%, 250 scenarios, deterministic finance, bounded LLM use and 987 tests appear accurately.
5. Four Anthropic credentials and the watsonx credential are held, not pursuing.
6. ProofClock and shipped PulseBLR have verified repository/demo links.
7. No public HackerRank source link is invented.
8. The corrected one-page resume is downloadable from every intended control and contains no stale claims or phone number.
9. Coding standards and code-only MIT license are visible locally and canonical in the repository.
10. Personal content and third-party assets are explicitly outside the MIT code grant.
11. Original RV favicon/PWA assets replace inherited framework branding.
12. ReviewMind displays verified product media or the authored fallback, never a loading screen.
13. All old and new browser checks, build, lint, PDF validation and both contrast probes pass.
14. Final desktop/mobile screenshots in both themes pass visual review.

## 18. Non-goals

- Publishing the December 2025 resume.
- Editing GitHub pins, profile README, repository topics or GitHub About fields.
- Publishing private HackerRank or IBM source code.
- Adding every recent GitHub repository.
- Replacing the Build Engine design, typography, section architecture or case-study routing.
- Adding a third theme, theme scheduler, account sync, analytics or server storage.
- Licensing personal content, employer material, trademarks, fonts or third-party assets under MIT.
