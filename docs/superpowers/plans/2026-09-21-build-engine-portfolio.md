# Build Engine Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Transform Rahul's verified editorial portfolio into a recruiter-first Build Engine experience with one phase-driven 3D system, three deep flagship case studies, a compact project lab, resilient contact behavior, and complete desktop/mobile verification.

**Architecture:** Preserve the Vite single-page architecture and its one lazy desktop canvas. Add typed case-study data, semantic flagship/lab sections, a native modal dialog synchronized to URL hashes, and a deterministic four-phase Build Engine driven by the existing scroll signal; all mobile, reduced-motion, WebGL-failure, and media-failure paths render authored fallbacks.

**Tech Stack:** Vite 5, React 18, strict TypeScript, Tailwind CSS 3, Framer Motion 10, Lenis, React Three Fiber 8, Three.js 0.160, Playwright Core.

**Spec:** docs/superpowers/specs/2026-09-21-build-engine-portfolio-design.md

## Global Constraints

- Exactly one Canvas may exist, and it must remain lazy-loaded, desktop-only, capped at dpr 2, and unmounted rather than CSS-hidden.
- Three.js must not be fetched below 1024px, when reduced motion is requested, or when WebGL capability detection fails.
- The phase map is Specify 0.00-0.18, Reason 0.18-0.42, Build 0.42-0.78, and Ship 0.78-1.00.
- Preserve ink #08080A, raise #121215, bone #F4F1EA, ash #8A8681, and amber #E8A33D in both Tailwind and CSS tokens.
- Geist Sans and Geist Mono remain the only type families; do not add a font dependency or Google Fonts request.
- Do not add a router, catch-all Vercel rewrite, animation library, analytics product, CMS, database, loader, custom cursor, audio, or second canvas.
- Every animation and scroll-linked behavior must honor prefers-reduced-motion.
- Do not publish IBM screenshots, source, ticket identifiers, endpoints, colleague names, or private implementation details.
- Foreground AI/SDE engineering without claiming authorship of work Rahul only verified.
- A null URL means the control is omitted; never substitute #, an empty string, or a known dead link.
- Keep the existing public Formspree endpoint, but intercept it in automated verification so tests never transmit a message.
- Do not stage or modify the user's untracked AGENTS.md.
- Every task must finish with npm run build, npm run lint, and the relevant browser checks; the final task also runs the entire verifier and pixel contrast measurement.

## File Map

### Data

- **src/data/caseStudies.ts** — exact flagship deep-dive content and its typed interfaces.
- **src/data/work.ts** — compact Project records and the derived secondary Lab list.
- **src/data/profile.ts** — approved hero, availability, metrics, story, contact.
- **src/data/credentials.ts** — unchanged source of publications, placements, certifications, and education.

### Build Engine

- **src/components/canvas/BuildEngine.tsx** — the only R3F Canvas and the frame loop.
- **src/components/canvas/buildEngineModel.ts** — deterministic phase targets, phase lookup, and position interpolation.
- **src/components/canvas/StaticBuildEngine.tsx** — SVG fallback for mobile, reduced motion, loading, and WebGL failure.
- **src/components/canvas/BuildEngineBoundary.tsx** — catches lazy/R3F failures and renders the static fallback.
- **src/hooks/useWebGLSupport.ts** — capability detection that releases its temporary context.

### Case studies and projects

- **src/components/case-study/CaseStudyPanel.tsx** — native modal dialog, focus lifecycle, and close behavior.
- **src/components/case-study/CaseStudyContent.tsx** — semantic deep-dive content.
- **src/components/case-study/ArchitectureDiagram.tsx** — authored, decorative SVG diagrams with adjacent text equivalents.
- **src/hooks/useCaseStudyRoute.ts** — hash parsing, Back/Forward, opener, and scroll restoration.
- **src/components/sections/FlagshipWork.tsx** — the three primary chapters.
- **src/components/sections/ProjectLab.tsx** — the three secondary projects.
- **src/components/ui/ProjectVisual.tsx** — distinct visual per flagship plus broken-media fallback.

### Page composition

- **src/components/sections/Hero.tsx** — approved positioning and primary actions.
- **src/components/sections/Proof.tsx** — the four verified metrics.
- **src/components/sections/Story.tsx** — engineering narrative and prior roles.
- **src/components/sections/Contact.tsx** — inline validation and resilient network states.
- **src/App.tsx** — final section order, case-study panel, and scene/fallback selection.
- **src/components/layout/Nav.tsx** — revised section labels and active-section logic.
- **src/components/layout/scroll.ts** — exact scroll restoration helper.
- **src/design/tokens.css** — panel, fallback, project visual, and responsive styles.

### Verification and delivery

- **scripts/verify.mjs** — all new behavioral checks.
- **scripts/capture.mjs** — current OG and review captures with a site-only option.
- **scripts/section-shots.mjs** — updated section names and Edge-first browser selection.
- **index.html**, **public/og.html**, **public/og.png** — approved positioning and share artifact.
- **README.md**, **CLAUDE.md** — current architecture and invariants.

## Execution preflight

- [ ] Confirm the task is still on branch redesign/editorial-2026-08 and the only unrelated working-tree item is the user's untracked AGENTS.md.

Run:

~~~bash
git branch --show-current
git status --short
~~~

Expected: branch redesign/editorial-2026-08; AGENTS.md remains untracked and is not staged.

- [ ] Start one Vite server and keep its process handle for all browser checks.

Run:

~~~bash
npm run dev -- --host 127.0.0.1
~~~

Expected: Vite serves http://127.0.0.1:5173.

- [ ] Establish the green baseline.

Run:

~~~bash
npm run build
npm run lint
npm run verify
~~~

Expected: build and lint exit 0; the existing suite reports 56/56.

---

### Task 1: Typed flagship case studies and Project Lab

**Files:**
- Create: src/data/caseStudies.ts
- Create: src/components/sections/FlagshipWork.tsx
- Create: src/components/sections/ProjectLab.tsx
- Modify: src/data/work.ts
- Modify: src/App.tsx
- Modify: scripts/verify.mjs
- Delete after replacement is rendered: src/components/sections/Work.tsx

**Interfaces:**
- Produces: CaseStudySlug, CaseStudyVisual, CaseStudy, caseStudies, caseStudyBySlug, isCaseStudySlug, and labProjects.
- Produces DOM contracts: #work, #lab, [data-case-study-slug], and [data-lab-project].
- Consumes: existing Project and projects from src/data/work.ts.

- [ ] **Step 1: Add failing browser checks for the new project hierarchy**

Append a block before browser.close() in scripts/verify.mjs:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });

  const hierarchy = await page.evaluate(() => ({
    flagships: [...document.querySelectorAll('[data-case-study-slug]')].map(
      (el) => el.getAttribute('data-case-study-slug')
    ),
    lab: [...document.querySelectorAll('[data-lab-project]')].map(
      (el) => el.getAttribute('data-lab-project')
    ),
    workHeading: document.querySelector('#work h2')?.textContent?.trim(),
    labHeading: document.querySelector('#lab h2')?.textContent?.trim(),
  }));

  record(
    'work is split into three flagship studies and three lab projects',
    JSON.stringify(hierarchy.flagships) ===
      JSON.stringify(['aem-orchestrator', 'reviewmind', 'wanderlust-ai']) &&
      JSON.stringify(hierarchy.lab) ===
        JSON.stringify(['pulseblr', 'gitguard', 'offline-rag']),
    JSON.stringify(hierarchy)
  );
  record(
    'work and lab have accessible headings',
    hierarchy.workHeading === 'Selected work' && hierarchy.labHeading === 'Project lab',
    String(hierarchy.workHeading) + ' / ' + String(hierarchy.labHeading)
  );

  await page.close();
}
~~~

- [ ] **Step 2: Run the verifier to prove the hierarchy check fails**

Run:

~~~bash
npm run verify
~~~

Expected: FAIL for the new hierarchy and heading checks because the current Work section renders six identical project rows and #lab does not exist.

- [ ] **Step 3: Define the complete typed case-study contract**

Create src/data/caseStudies.ts with these exported types and values:

~~~typescript
import { projects, type Project } from './work';

export type CaseStudySlug = 'aem-orchestrator' | 'reviewmind' | 'wanderlust-ai';
export type CaseStudyVisual = 'pipeline' | 'review-loop' | 'itinerary';

export interface ArchitectureStep {
  id: string;
  label: string;
  detail: string;
}

export interface CaseStudyDecision {
  title: string;
  choice: string;
  tradeoff: string;
}

export interface CaseStudy {
  slug: CaseStudySlug;
  project: Project;
  problem: string;
  role: string;
  context: string;
  constraints: readonly string[];
  architecture: readonly ArchitectureStep[];
  decisions: readonly CaseStudyDecision[];
  outcome: string;
  interviewPrompt: string;
  visual: CaseStudyVisual;
}

function project(slug: Project['slug']): Project {
  const match = projects.find((item) => item.slug === slug);
  if (!match) throw new Error('Missing project data for ' + slug);
  return match;
}

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: 'aem-orchestrator',
    project: project('aem-orchestrator'),
    problem:
      'AEM component work repeated the same translation from specification to HTL, Java Sling Models and a verified Maven build.',
    role:
      'Built the LLM generation pipeline and the standalone Java watcher that turns changed component definitions into automatic builds.',
    context:
      'Internal developer tooling for a Java 11 and Maven-based AEM component workflow.',
    constraints: [
      'Generated output had to follow established AEM component conventions.',
      'The build loop had to remain compatible with Java 11 and Maven.',
      'Different LLM providers produce materially different code from the same prompt.',
    ],
    architecture: [
      {
        id: 'spec',
        label: 'Structured specification',
        detail: 'A constrained component definition provides fields, behavior and output expectations.',
      },
      {
        id: 'generate',
        label: 'Provider-backed generation',
        detail: 'Groq, Claude or Gemini produces HTL and Java artifacts through one pipeline.',
      },
      {
        id: 'watch',
        label: 'Change watcher',
        detail: 'A Java service observes definition changes and selects the affected build.',
      },
      {
        id: 'build',
        label: 'Maven verification',
        detail: 'Generated artifacts compile through the normal project build instead of a parallel path.',
      },
    ],
    decisions: [
      {
        title: 'Constrain the input before generating code',
        choice: 'Use structured component definitions rather than an unrestricted prose prompt.',
        tradeoff: 'Less prompt freedom in exchange for repeatable files and easier validation.',
      },
      {
        title: 'Keep providers behind one generation boundary',
        choice: 'Treat Groq, Claude and Gemini as interchangeable generation backends.',
        tradeoff: 'More adapter work, but the workflow is not coupled to one model vendor.',
      },
      {
        title: 'Compile automatically after change',
        choice: 'Use a standalone Java watcher to trigger Maven builds.',
        tradeoff: 'A long-running process to manage, but no manual build step after generation.',
      },
    ],
    outcome: 'Reduced component development time by roughly 60%.',
    interviewPrompt:
      'How do you validate generated enterprise code when multiple models can produce different implementations?',
    visual: 'pipeline',
  },
  {
    slug: 'reviewmind',
    project: project('reviewmind'),
    problem:
      'Generic pull-request review comments repeat style preferences without learning from maintainer corrections.',
    role:
      'Built the Flask review workflow, feedback memory, generated TEAM_STYLE.md and Codex-powered fix-PR follow-up.',
    context:
      'A public hackathon project for feedback-driven GitHub pull-request review.',
    constraints: [
      'Reviews must stay grounded in the submitted diff.',
      'Maintainer corrections must improve later reviews without model fine-tuning.',
      'Automated fixes must be inspectable as a separate pull request.',
    ],
    architecture: [
      {
        id: 'diff',
        label: 'Pull-request diff',
        detail: 'PyGithub collects the changed files and review context.',
      },
      {
        id: 'review',
        label: 'Grounded review',
        detail: 'GPT-4o-mini evaluates the diff with stored team preferences.',
      },
      {
        id: 'learn',
        label: 'Feedback memory',
        detail: 'Maintainer corrections are distilled into an evolving TEAM_STYLE.md.',
      },
      {
        id: 'fix',
        label: 'Fix pull request',
        detail: 'A Codex follow-up applies accepted feedback on an inspectable branch.',
      },
    ],
    decisions: [
      {
        title: 'Learn from corrections in context',
        choice: 'Distill feedback into a small, explicit team-style document.',
        tradeoff: 'Transparent and editable memory, but bounded by context quality.',
      },
      {
        title: 'Keep review and repair separate',
        choice: 'Open fixes as their own pull request rather than mutating the source branch.',
        tradeoff: 'One extra review step in exchange for auditability and control.',
      },
      {
        title: 'Use a lightweight application boundary',
        choice: 'Serve the workflow through Flask with SQLite persistence.',
        tradeoff: 'Fast hackathon delivery while retaining a clear migration path for scale.',
      },
    ],
    outcome: 'Placed in the Top 1,000 at the OpenAI x Outskill AI Builders Hackathon.',
    interviewPrompt:
      'How do you prevent accumulated reviewer feedback from becoming contradictory or overly broad?',
    visual: 'review-loop',
  },
  {
    slug: 'wanderlust-ai',
    project: project('wanderlust-ai'),
    problem:
      'Travel prompts produce attractive prose but often invent places or ignore real geography and travel time.',
    role:
      'Built the React experience, Gemini itinerary pipeline, Google Places/Maps grounding, Firestore persistence and Cloud Run packaging.',
    context:
      'A city-hackathon product built for Google PromptWars.',
    constraints: [
      'Every suggested destination needed to resolve to a real place.',
      'The plan had to remain readable as a day-by-day itinerary.',
      'The product had to be demo-ready within a hackathon timeline.',
    ],
    architecture: [
      {
        id: 'intent',
        label: 'Travel intent',
        detail: 'A loose request is normalized into dates, interests, pace and constraints.',
      },
      {
        id: 'synth',
        label: 'Itinerary synthesis',
        detail: 'Gemini proposes a structured day plan rather than free-form travel prose.',
      },
      {
        id: 'ground',
        label: 'Places grounding',
        detail: 'Google Places and Maps resolve locations and travel relationships.',
      },
      {
        id: 'persist',
        label: 'Saved trip',
        detail: 'Firestore keeps the grounded itinerary available across sessions.',
      },
    ],
    decisions: [
      {
        title: 'Separate synthesis from grounding',
        choice: 'Generate a structured plan first, then resolve every place through Google APIs.',
        tradeoff: 'Additional API orchestration in exchange for trustworthy locations.',
      },
      {
        title: 'Make days the primary unit',
        choice: 'Render the trip as a mapped day-by-day sequence.',
        tradeoff: 'Less free-form storytelling, but faster scanning and editing.',
      },
      {
        title: 'Package the same app for the demo environment',
        choice: 'Containerize the Vite application and deploy it to Cloud Run.',
        tradeoff: 'More deployment setup during the event, but a reproducible runtime.',
      },
    ],
    outcome: 'Placed 6th at the Google PromptWars offline city event.',
    interviewPrompt:
      'Where should an AI itinerary stop making decisions and defer to deterministic travel data?',
    visual: 'itinerary',
  },
];

export const caseStudyBySlug = new Map(
  caseStudies.map((item) => [item.slug, item] as const)
);

export function isCaseStudySlug(value: string): value is CaseStudySlug {
  return caseStudyBySlug.has(value as CaseStudySlug);
}

const flagshipSlugs = new Set<string>(caseStudies.map((item) => item.project.slug));
export const labProjects = projects.filter((item) => !flagshipSlugs.has(item.slug));
~~~

- [ ] **Step 4: Render the flagship and Lab sections**

Create FlagshipWork.tsx so each article exposes the required selector and recruiter-facing evidence:

~~~tsx
import { caseStudies } from '../../data/caseStudies';
import { SectionHead } from '../ui/MonoLabel';
import { ProjectFigure } from '../ui/ProjectFigure';

export function FlagshipWork() {
  return (
    <section id="work" className="py-section">
      <div className="shell">
        <SectionHead index="01" title="Selected work" />
        <p className="readable mt-8 max-w-measure-wide text-display-m font-medium text-bone">
          Three systems, shown through the decisions that made them work.
        </p>
        <div className="mt-20 space-y-28">
          {caseStudies.map((study) => (
            <article
              key={study.slug}
              data-case-study-slug={study.slug}
              className="grid gap-10 border-t border-line pt-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-6">
                <ProjectFigure project={study.project} />
              </div>
              <div className="readable lg:col-span-5 lg:col-start-8">
                <p className="font-mono text-label uppercase text-amber">
                  {study.project.kind} · {study.project.year}
                </p>
                <h3 className="mt-5 text-display-m font-medium text-bone">
                  {study.project.title}
                </h3>
                <p className="mt-5 text-body-l text-ash">{study.problem}</p>
                <p className="mt-5 text-sm leading-relaxed text-ash">{study.role}</p>
                <p className="mt-7 font-mono text-label uppercase text-bone">
                  {study.outcome}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
~~~

Create ProjectLab.tsx with data-lab-project on each article and only valid links:

~~~tsx
import { labProjects } from '../../data/caseStudies';
import { MonoLabel } from '../ui/MonoLabel';

export function ProjectLab() {
  return (
    <section id="lab" className="border-t border-line py-section">
      <div className="shell">
        <MonoLabel as="h2" className="text-amber">02 · Project lab</MonoLabel>
        <div className="mt-12 divide-y divide-line border-y border-line">
          {labProjects.map((project) => (
            <article
              key={project.slug}
              data-lab-project={project.slug}
              className="grid gap-4 py-8 md:grid-cols-12"
            >
              <div className="md:col-span-3">
                <h3 className="text-xl font-medium text-bone">{project.title}</h3>
                <p className="mt-2 font-mono text-label uppercase text-ash">
                  {project.kind} · {project.status}
                </p>
              </div>
              <p className="max-w-measure text-ash md:col-span-6">{project.summary}</p>
              <div className="flex items-start gap-5 font-mono text-label uppercase md:col-span-3 md:justify-end">
                {project.repo && (
                  <a
                    className="link-underline text-bone"
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Source
                  </a>
                )}
                {project.demo && (
                  <a
                    className="link-underline text-bone"
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
~~~

Update App.tsx to render FlagshipWork then ProjectLab in place of Work. Remove Work.tsx only after the replacement compiles.

- [ ] **Step 5: Run type, lint and browser gates**

Run:

~~~bash
npm run build
npm run lint
npm run verify
~~~

Expected: build and lint exit 0; hierarchy checks pass; unrelated pre-existing checks remain green.

- [ ] **Step 6: Commit the project hierarchy**

~~~bash
git add src/data/caseStudies.ts src/data/work.ts src/components/sections/FlagshipWork.tsx src/components/sections/ProjectLab.tsx src/components/sections/Work.tsx src/App.tsx scripts/verify.mjs
git commit -m "feat: structure flagship case studies and project lab"
~~~

---

### Task 2: Accessible hash-addressed case-study panel

**Files:**
- Create: src/hooks/useCaseStudyRoute.ts
- Create: src/components/case-study/CaseStudyPanel.tsx
- Create: src/components/case-study/CaseStudyContent.tsx
- Create: src/components/case-study/ArchitectureDiagram.tsx
- Modify: src/components/sections/FlagshipWork.tsx
- Modify: src/components/layout/scroll.ts
- Modify: src/design/tokens.css
- Modify: src/App.tsx
- Modify: scripts/verify.mjs

**Interfaces:**
- Consumes: CaseStudy, CaseStudySlug, caseStudyBySlug, and isCaseStudySlug from Task 1.
- Produces: useCaseStudyRoute(): { activeCaseStudy, openCaseStudy, closeCaseStudy }.
- Produces: restoreScrollPosition(top: number): void.
- Produces DOM contracts: [data-open-case-study], dialog[data-case-study-panel], [data-close-case-study].

- [ ] **Step 1: Add failing panel, history and focus checks**

Add a verifier block that opens the first case study, exercises focus, Escape, direct loading, Back/Forward and invalid hashes:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('[data-open-case-study="aem-orchestrator"]');
  await page.waitForSelector('dialog[data-case-study-panel][open]');

  const opened = await page.evaluate(() => ({
    hash: location.hash,
    title: document.querySelector('dialog[open] h2')?.textContent?.trim(),
    focusedInside: !!document.activeElement?.closest('dialog[open]'),
    stopped: document.documentElement.classList.contains('lenis-stopped'),
  }));
  record(
    'case-study opener updates the hash, opens a modal and locks scroll',
    opened.hash === '#case-study/aem-orchestrator' &&
      opened.title === 'AEM Orchestrator' &&
      opened.focusedInside &&
      opened.stopped,
    JSON.stringify(opened)
  );

  const first = page.locator('dialog[open] [data-close-case-study]');
  await first.focus();
  await page.keyboard.press('Shift+Tab');
  const wrapped = await page.evaluate(() => !!document.activeElement?.closest('dialog[open]'));
  record('case-study panel traps keyboard focus', wrapped);

  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[data-case-study-panel]')?.open);
  const closed = await page.evaluate(() => ({
    hash: location.hash,
    stopped: document.documentElement.classList.contains('lenis-stopped'),
    focus: document.activeElement?.getAttribute('data-open-case-study'),
  }));
  record(
    'Escape closes the panel, unlocks scroll and restores focus',
    closed.hash !== '#case-study/aem-orchestrator' &&
      !closed.stopped &&
      closed.focus === 'aem-orchestrator',
    JSON.stringify(closed)
  );

  await page.goto(URL + '#case-study/reviewmind', { waitUntil: 'networkidle' });
  await page.waitForSelector('dialog[data-case-study-panel][open]');
  record(
    'direct case-study hashes open the requested study',
    (await page.locator('dialog[open] h2').textContent())?.trim() === 'ReviewMind'
  );

  await page.click('[data-close-case-study]');
  record(
    'closing a direct hash returns to work',
    await page.waitForFunction(() => location.hash === '#work').then(() => true)
  );

  await page.click('[data-open-case-study="reviewmind"]');
  await page.waitForFunction(() => location.hash === '#case-study/reviewmind');
  await page.goBack();
  await page.waitForFunction(() => !document.querySelector('dialog[data-case-study-panel]')?.open);
  await page.goForward();
  await page.waitForFunction(
    () =>
      location.hash === '#case-study/reviewmind' &&
      document.querySelector('dialog[data-case-study-panel]')?.open
  );
  record(
    'browser Back and Forward close and reopen the case study',
    (await page.locator('dialog[open] h2').textContent())?.trim() === 'ReviewMind'
  );
  await page.click('[data-close-case-study]');

  await page.goto(URL + '#case-study/not-real', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const invalid = await page.evaluate(() => ({
    hash: location.hash,
    open: !!document.querySelector('dialog[open]'),
  }));
  record(
    'invalid case-study hashes fail closed',
    invalid.hash === '#work' && !invalid.open,
    JSON.stringify(invalid)
  );

  await page.close();
}
~~~

- [ ] **Step 2: Run the verifier to confirm the panel checks fail**

Run npm run verify.

Expected: FAIL because no opener, dialog, routing hook, focus lifecycle or hash behavior exists.

- [ ] **Step 3: Add exact scroll restoration**

Extend src/components/layout/scroll.ts:

~~~typescript
export function restoreScrollPosition(top: number) {
  setScrollLocked(false);
  if (instance) {
    instance.scrollTo(top, { immediate: true });
  } else {
    window.scrollTo({ top, behavior: 'auto' });
  }
}
~~~

Keep the existing synchronous unlock ordering used by mobile navigation.

- [ ] **Step 4: Implement the hash routing hook**

Create src/hooks/useCaseStudyRoute.ts:

~~~typescript
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  caseStudyBySlug,
  isCaseStudySlug,
  type CaseStudy,
  type CaseStudySlug,
} from '../data/caseStudies';
import { restoreScrollPosition } from '../components/layout/scroll';

const PREFIX = '#case-study/';

function slugFromHash(hash: string): CaseStudySlug | null {
  if (!hash.startsWith(PREFIX)) return null;
  const value = decodeURIComponent(hash.slice(PREFIX.length));
  return isCaseStudySlug(value) ? value : null;
}

export function useCaseStudyRoute() {
  const initial = slugFromHash(window.location.hash);
  const [activeSlug, setActiveSlug] = useState<CaseStudySlug | null>(initial);
  const activeSlugRef = useRef<CaseStudySlug | null>(initial);
  const openerRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef(window.scrollY);

  useEffect(() => {
    if (window.location.hash.startsWith(PREFIX) && !initial) {
      history.replaceState(null, '', '#work');
    }
  }, [initial]);

  useEffect(() => {
    const onHistory = () => {
      const next = slugFromHash(window.location.hash);
      if (activeSlugRef.current === next) return;
      activeSlugRef.current = next;
      setActiveSlug(next);
      if (!next) {
        requestAnimationFrame(() => {
          restoreScrollPosition(scrollRef.current);
          (openerRef.current ?? document.querySelector<HTMLElement>('#work h2'))?.focus();
        });
      }
    };
    window.addEventListener('popstate', onHistory);
    window.addEventListener('hashchange', onHistory);
    return () => {
      window.removeEventListener('popstate', onHistory);
      window.removeEventListener('hashchange', onHistory);
    };
  }, []);

  const openCaseStudy = useCallback((slug: CaseStudySlug, opener: HTMLElement) => {
    scrollRef.current = window.scrollY;
    openerRef.current = opener;
    history.pushState({ caseStudyOverlay: true }, '', PREFIX + slug);
    activeSlugRef.current = slug;
    setActiveSlug(slug);
  }, []);

  const closeCaseStudy = useCallback(() => {
    if (history.state?.caseStudyOverlay) {
      history.back();
    } else {
      history.replaceState(null, '', '#work');
      activeSlugRef.current = null;
      setActiveSlug(null);
      requestAnimationFrame(() => {
        restoreScrollPosition(scrollRef.current);
        (openerRef.current ?? document.querySelector<HTMLElement>('#work h2'))?.focus();
      });
    }
  }, []);

  const activeCaseStudy: CaseStudy | null = activeSlug
    ? caseStudyBySlug.get(activeSlug) ?? null
    : null;

  return { activeCaseStudy, openCaseStudy, closeCaseStudy };
}
~~~

- [ ] **Step 5: Implement semantic content and diagrams**

Create ArchitectureDiagram.tsx as a text-backed decorative SVG:

~~~tsx
import type { ArchitectureStep, CaseStudyVisual } from '../../data/caseStudies';

export function ArchitectureDiagram({
  visual,
  steps,
}: {
  visual: CaseStudyVisual;
  steps: readonly ArchitectureStep[];
}) {
  return (
    <figure data-architecture-visual={visual}>
      <svg viewBox="0 0 720 240" role="img" aria-hidden="true" className="w-full">
        <path d="M72 120H648" className="diagram-line" />
        {steps.map((step, index) => {
          const x = 72 + index * 192;
          return (
            <g key={step.id} transform={'translate(' + x + ' 120)'}>
              <rect x="-42" y="-28" width="84" height="56" className="diagram-node" />
              <text x="0" y="5" textAnchor="middle" className="diagram-index">
                {String(index + 1).padStart(2, '0')}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        {steps.map((step) => step.label + ': ' + step.detail).join('. ')}
      </figcaption>
    </figure>
  );
}
~~~

Create CaseStudyContent.tsx with an h2 title, role/context, constraints list, ArchitectureDiagram, ordered architecture text, decisions with explicit trade-offs, outcome, stack, interview prompt, and only non-null project links.

Use this complete semantic shape:

~~~tsx
import type { CaseStudy } from '../../data/caseStudies';
import { ArchitectureDiagram } from './ArchitectureDiagram';

export function CaseStudyContent({
  study,
  headingId,
}: {
  study: CaseStudy;
  headingId: string;
}) {
  return (
    <article className="case-study-content">
      <p className="font-mono text-label uppercase text-amber">
        {study.project.kind} · {study.project.year}
      </p>
      <h2
        id={headingId}
        tabIndex={-1}
        className="mt-5 text-display-l font-medium text-bone"
      >
        {study.project.title}
      </h2>
      <p className="mt-7 max-w-measure text-body-l text-ash">{study.problem}</p>
      <dl className="mt-12 grid gap-8 border-y border-line py-8 md:grid-cols-2">
        <div>
          <dt className="font-mono text-label uppercase text-ash">Role</dt>
          <dd className="mt-3 text-bone">{study.role}</dd>
        </div>
        <div>
          <dt className="font-mono text-label uppercase text-ash">Context</dt>
          <dd className="mt-3 text-bone">{study.context}</dd>
        </div>
      </dl>
      <section className="mt-16" aria-labelledby={headingId + '-constraints'}>
        <h3 id={headingId + '-constraints'} className="text-2xl text-bone">Constraints</h3>
        <ul className="mt-6 space-y-3 text-ash">
          {study.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}
        </ul>
      </section>
      <section className="mt-16" aria-labelledby={headingId + '-architecture'}>
        <h3 id={headingId + '-architecture'} className="text-2xl text-bone">Architecture</h3>
        <ArchitectureDiagram visual={study.visual} steps={study.architecture} />
        <ol className="mt-8 grid gap-6 md:grid-cols-2">
          {study.architecture.map((step, index) => (
            <li key={step.id} className="border-t border-line pt-5">
              <span className="font-mono text-label text-amber">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h4 className="mt-3 text-bone">{step.label}</h4>
              <p className="mt-2 text-sm text-ash">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-16" aria-labelledby={headingId + '-decisions'}>
        <h3 id={headingId + '-decisions'} className="text-2xl text-bone">Key decisions</h3>
        <div className="mt-6 space-y-8">
          {study.decisions.map((decision) => (
            <div key={decision.title} className="border-t border-line pt-5">
              <h4 className="text-bone">{decision.title}</h4>
              <p className="mt-3 text-ash">{decision.choice}</p>
              <p className="mt-2 text-sm text-ash">Trade-off: {decision.tradeoff}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-16 border-y border-line py-8">
        <h3 className="font-mono text-label uppercase text-ash">Outcome</h3>
        <p className="mt-3 text-2xl text-bone">{study.outcome}</p>
      </section>
      <section className="mt-12">
        <h3 className="font-mono text-label uppercase text-ash">Stack</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {study.project.stack.map((item) => (
            <li key={item} className="border border-line px-3 py-2 text-sm text-bone">
              {item}
            </li>
          ))}
        </ul>
      </section>
      <aside className="mt-12 border-l border-amber pl-5">
        <p className="font-mono text-label uppercase text-ash">Discuss in an interview</p>
        <p className="mt-3 text-bone">{study.interviewPrompt}</p>
      </aside>
      <div className="mt-12 flex flex-wrap gap-6 font-mono text-label uppercase">
        {study.project.repo && (
          <a href={study.project.repo} target="_blank" rel="noopener noreferrer">
            Source on GitHub
          </a>
        )}
        {study.project.demo && (
          <a href={study.project.demo} target="_blank" rel="noopener noreferrer">
            Live demo
          </a>
        )}
      </div>
    </article>
  );
}
~~~

- [ ] **Step 6: Implement the native modal dialog**

Create CaseStudyPanel.tsx:

~~~tsx
import { useEffect, useRef } from 'react';
import type { CaseStudy } from '../../data/caseStudies';
import { setScrollLocked } from '../layout/scroll';
import { CaseStudyContent } from './CaseStudyContent';

export function CaseStudyPanel({
  study,
  onClose,
}: {
  study: CaseStudy | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (study && !dialog.open) {
      setScrollLocked(true);
      dialog.showModal();
      requestAnimationFrame(() => dialog.querySelector<HTMLElement>('h2')?.focus());
    } else if (!study && dialog.open) {
      dialog.close();
      setScrollLocked(false);
    }
    return () => setScrollLocked(false);
  }, [study]);

  return (
    <dialog
      ref={dialogRef}
      data-case-study-panel
      aria-labelledby={study ? 'case-study-' + study.slug : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => setScrollLocked(false)}
      className="case-study-dialog"
    >
      {study && (
        <div className="case-study-shell">
          <button
            type="button"
            data-close-case-study
            onClick={onClose}
            className="case-study-close"
          >
            Close
          </button>
          <CaseStudyContent study={study} headingId={'case-study-' + study.slug} />
        </div>
      )}
    </dialog>
  );
}
~~~

Native showModal supplies modal focus containment; the verifier still proves Tab and Shift+Tab remain inside.

- [ ] **Step 7: Wire panel routing into the page**

In App.tsx call useCaseStudyRoute once, pass openCaseStudy to FlagshipWork, and render CaseStudyPanel after Footer. In FlagshipWork add one button per article:

~~~tsx
type FlagshipWorkProps = {
  openCaseStudy: (slug: CaseStudySlug, opener: HTMLElement) => void;
};

<button
  type="button"
  data-open-case-study={study.slug}
  onClick={(event) => openCaseStudy(study.slug, event.currentTarget)}
  className="mt-8 border border-line-strong px-5 py-3 font-mono text-label uppercase text-bone"
>
  Read case study
</button>
~~~

- [ ] **Step 8: Add dialog styling and verify every close path**

Add @layer components rules in tokens.css for .case-study-dialog, .case-study-dialog::backdrop, .case-study-shell, and .case-study-close. The dialog must cover the viewport, use bg-ink, have max-height: 100dvh, overflow-y: auto, no browser margin, and a visible amber focus outline.

Run:

~~~bash
npm run build
npm run lint
npm run verify
~~~

Expected: all panel, history, focus, scroll-lock and invalid-hash checks pass.

- [ ] **Step 9: Commit the panel**

~~~bash
git add src/hooks/useCaseStudyRoute.ts src/components/case-study src/components/sections/FlagshipWork.tsx src/components/layout/scroll.ts src/design/tokens.css src/App.tsx scripts/verify.mjs
git commit -m "feat: add accessible case study deep links"
~~~

---

### Task 3: Approved hero, proof, story and navigation

**Files:**
- Create: src/components/sections/Proof.tsx
- Create: src/components/sections/Story.tsx
- Modify: src/data/profile.ts
- Modify: src/components/sections/Hero.tsx
- Modify: src/components/sections/Capabilities.tsx
- Modify: src/components/sections/Recognition.tsx
- Modify: src/components/sections/Contact.tsx
- Modify: src/components/layout/Nav.tsx
- Modify: src/App.tsx
- Modify: scripts/verify.mjs
- Delete after replacement: src/components/sections/Now.tsx

**Interfaces:**
- Preserves: identity, metrics, now, history, capabilities, contact exports.
- Produces DOM order: hero, proof, work, lab, story, capabilities, recognition, contact.
- Produces navigation hashes: #work, #story, #capabilities, #recognition, #contact.

- [ ] **Step 1: Add failing checks for approved copy and section order**

Add:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const composition = await page.evaluate(() => ({
    order: [...document.querySelectorAll('main > section[id]')].map((el) => el.id),
    h1: document.querySelector('#hero h1 .sr-only')?.textContent?.trim() ??
      document.querySelector('#hero h1')?.textContent?.replace(/\s+/g, ' ').trim(),
    availability: document.querySelector('[data-availability]')?.textContent?.trim(),
    proofCount: document.querySelectorAll('#proof dt').length,
    heroMetrics: document.querySelectorAll('#hero dt').length,
  }));

  record(
    'page follows the approved Build Engine information architecture',
    JSON.stringify(composition.order) === JSON.stringify([
      'hero', 'proof', 'work', 'lab', 'story', 'capabilities', 'recognition', 'contact',
    ]),
    JSON.stringify(composition.order)
  );
  record(
    'hero uses the approved positioning and proof is separate',
    composition.h1 ===
      'I build AI systems that turn specifications into shipped software.' &&
      composition.availability === 'Open to SDE and AI engineering roles.' &&
      composition.proofCount === 4 &&
      composition.heroMetrics === 0,
    JSON.stringify(composition)
  );

  await page.close();
}
~~~

Update the existing counter selector from #hero dt to #proof dt and update the heading expectation to the approved headline.

- [ ] **Step 2: Run npm run verify and confirm the copy/order checks fail**

Expected: FAIL because metrics are still in Hero, the old headline remains, and #proof/#story do not exist.

- [ ] **Step 3: Apply the approved identity copy**

Update identity in profile.ts exactly:

~~~typescript
export const identity = {
  name: 'Naga Sai Rahul Vudumula',
  shortName: 'Rahul',
  initials: 'RV',
  role: 'Application Developer',
  company: 'IBM',
  location: 'Bengaluru, India',
  statement: 'I build AI systems that turn specifications into shipped software.',
  lead:
    'Based in Bengaluru, I build LLM-powered developer tooling, Java/AEM platforms, and agent workflows. Published AI researcher and frequent hackathon competitor.',
  availability: 'Open to SDE and AI engineering roles.',
} as const;
~~~

- [ ] **Step 4: Make Hero a focused first viewport**

Remove the metric dl from Hero.tsx. Render identity.name in the identity line, the approved statement in RevealText, the approved lead, a visible data-availability line, and actions labelled View selected work and Contact Rahul. Keep the #work and #contact destinations and the existing scroll-linked departure.

- [ ] **Step 5: Move verified metrics into Proof**

Create Proof.tsx:

~~~tsx
import { metrics } from '../../data/profile';
import { CountUp } from '../ui/CountUp';

export function Proof() {
  return (
    <section id="proof" className="border-y border-line py-14">
      <h2 className="sr-only">Proof in numbers</h2>
      <div className="shell">
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="font-mono text-2xl text-amber">
                <CountUp value={metric.value} />
              </dt>
              <dd className="mt-3 text-sm text-bone">{metric.label}</dd>
              <dd className="mt-1 font-mono text-label uppercase text-ash">
                {metric.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
~~~

- [ ] **Step 6: Replace Now with Story**

Create Story.tsx from the proven Now layout, set id="story", heading "Engineering story", and keep now.summary, now.threads, identity.location and history sourced from profile.ts. Add one public human line after the technical threads:

~~~tsx
<p className="mt-12 max-w-measure text-ash">
  Based in Bengaluru, I compete in builder events because compressed timelines expose
  the decisions that matter: what to automate, what to measure, and what to leave out.
</p>
~~~

Do not import or render the QA tickets, release names, colleague names, or private tooling endpoints from the canonical profile.

- [ ] **Step 7: Recompose App and navigation**

Render the eight sections in the tested order. Replace the Now link with About targeting #story. Renumber visible section indices sequentially: Selected work 01, Project lab 02, Engineering story 03, Capabilities 04, Recognition 05, Contact 06.

- [ ] **Step 8: Run the full gates**

Run build, lint and verify.

Expected: exact headline, availability, section order, counters, navigation and heading-order checks pass; CTA remains above the fold at 1280x720, 1366x768 and 1440x900.

- [ ] **Step 9: Commit the page composition**

~~~bash
git add src/data/profile.ts src/components/sections/Hero.tsx src/components/sections/Proof.tsx src/components/sections/Story.tsx src/components/sections/Now.tsx src/components/sections/Capabilities.tsx src/components/sections/Recognition.tsx src/components/sections/Contact.tsx src/components/layout/Nav.tsx src/App.tsx scripts/verify.mjs
git commit -m "feat: recompose portfolio around engineering proof"
~~~

---

### Task 4: Phase-driven Build Engine and resilient scene fallback

**Files:**
- Create: src/components/canvas/buildEngineModel.ts
- Create: src/components/canvas/BuildEngine.tsx
- Create: src/components/canvas/StaticBuildEngine.tsx
- Create: src/components/canvas/BuildEngineBoundary.tsx
- Create: src/hooks/useWebGLSupport.ts
- Modify: src/App.tsx
- Modify: src/design/tokens.css
- Modify: scripts/verify.mjs
- Delete after replacement: src/components/canvas/OrchestrationGraph.tsx

**Interfaces:**
- Produces: BuildPhase, BUILD_PHASES, getBuildPhase(progress), getPhaseBlend(progress), createPhaseTargets(count), writeInterpolatedPositions(progress, targets, output).
- Produces DOM contracts: [data-build-engine], [data-build-phase], [data-build-fallback].
- Consumes: scrollSignal, useReducedMotion, useIsBelowDesktop, and useInView.

- [ ] **Step 1: Add failing phase and fallback checks**

Add a desktop phase test:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await instrumentDrawCalls(page);
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-build-engine] canvas');

  const samples = [];
  for (const [progress, expected] of [
    [0.05, 'specify'],
    [0.30, 'reason'],
    [0.60, 'build'],
    [0.90, 'ship'],
  ]) {
    await page.evaluate((value) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      scrollTo(0, max * value);
    }, progress);
    await page.waitForTimeout(900);
    samples.push({
      expected,
      actual: await page.locator('[data-build-phase]').getAttribute('data-build-phase'),
    });
  }
  record(
    'Build Engine follows the approved four-phase map',
    samples.every((sample) => sample.actual === sample.expected),
    JSON.stringify(samples)
  );
  await page.close();
}
~~~

Add WebGL-failure coverage:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (String(type).startsWith('webgl')) return null;
      return original.call(this, type, ...args);
    };
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-build-fallback]');
  record(
    'WebGL failure renders the authored static Build Engine',
    (await page.locator('canvas').count()) === 0 &&
      (await page.locator('[data-build-fallback]').count()) === 1
  );
  await page.close();
}
~~~

Extend the existing mobile and reduced-motion tests to assert data-build-fallback exists and no request URL contains the Three.js chunk.

- [ ] **Step 2: Run verify and prove the new scene checks fail**

Expected: FAIL because the current scene has no semantic phases or static Build Engine fallback.

- [ ] **Step 3: Implement the phase model as pure deterministic functions**

Create buildEngineModel.ts:

~~~typescript
export type BuildPhase = 'specify' | 'reason' | 'build' | 'ship';

export const BUILD_PHASES = [
  { id: 'specify', start: 0, end: 0.18 },
  { id: 'reason', start: 0.18, end: 0.42 },
  { id: 'build', start: 0.42, end: 0.78 },
  { id: 'ship', start: 0.78, end: 1 },
] as const;

export type PhaseTargets = Record<BuildPhase, Float32Array>;

const smooth = (value: number) => value * value * (3 - 2 * value);
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export function getBuildPhase(progress: number): BuildPhase {
  const value = clamp01(progress);
  return BUILD_PHASES.find((phase) => value >= phase.start && value < phase.end)?.id ?? 'ship';
}

export function getPhaseBlend(progress: number) {
  const value = clamp01(progress);
  const index = BUILD_PHASES.findIndex(
    (phase) => value >= phase.start && value < phase.end
  );
  const safeIndex = index < 0 ? BUILD_PHASES.length - 1 : index;
  const from = BUILD_PHASES[safeIndex];
  const to = BUILD_PHASES[Math.min(safeIndex + 1, BUILD_PHASES.length - 1)];
  const transitionWidth = Math.min(0.04, (from.end - from.start) * 0.25);
  const transitionStart = from.end - transitionWidth;
  const local = from.id === to.id
    ? 1
    : clamp01((value - transitionStart) / transitionWidth);
  return { from: from.id, to: to.id, mix: smooth(local) };
}

function rng(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPhaseTargets(count = 48): PhaseTargets {
  const random = rng(20260921);
  const targets: PhaseTargets = {
    specify: new Float32Array(count * 3),
    reason: new Float32Array(count * 3),
    build: new Float32Array(count * 3),
    ship: new Float32Array(count * 3),
  };

  for (let index = 0; index < count; index += 1) {
    const row = Math.floor(index / 8);
    const column = index % 8;
    const angle = (index / count) * Math.PI * 4;
    const module = index % 6;

    targets.specify.set(
      [(column - 3.5) * 0.9, (row - 2.5) * 0.75, -row * 1.2],
      index * 3
    );
    targets.reason.set(
      [
        Math.cos(angle) * (2.2 + random() * 2.8),
        Math.sin(angle * 0.7) * (1.6 + random() * 1.8),
        -index * 0.34,
      ],
      index * 3
    );
    targets.build.set(
      [
        (module - 2.5) * 1.1,
        (Math.floor(index / 6) - 3.5) * 0.72,
        -module * 2.1,
      ],
      index * 3
    );
    targets.ship.set(
      [
        Math.cos(angle) * (1.1 + (index % 4) * 0.24),
        (Math.floor(index / 12) - 1.5) * 0.72,
        -8 + Math.sin(angle) * 1.1,
      ],
      index * 3
    );
  }
  return targets;
}

export function writeInterpolatedPositions(
  progress: number,
  targets: PhaseTargets,
  output: Float32Array
) {
  const blend = getPhaseBlend(progress);
  const from = targets[blend.from];
  const to = targets[blend.to];
  for (let index = 0; index < output.length; index += 1) {
    output[index] = from[index] + (to[index] - from[index]) * blend.mix;
  }
}
~~~

- [ ] **Step 4: Implement capability detection and error boundary**

Create useWebGLSupport.ts:

~~~typescript
import { useEffect, useState } from 'react';

export function useWebGLSupport(enabled: boolean): boolean | null {
  const [supported, setSupported] = useState<boolean | null>(enabled ? null : false);

  useEffect(() => {
    if (!enabled) {
      setSupported(false);
      return;
    }
    const canvas = document.createElement('canvas');
    const context =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ??
      canvas.getContext('webgl', { powerPreference: 'high-performance' });
    setSupported(Boolean(context));
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }, [enabled]);

  return supported;
}
~~~

Create BuildEngineBoundary.tsx:

~~~tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StaticBuildEngine } from './StaticBuildEngine';

export class BuildEngineBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error('Build Engine failed', error, info);
  }

  render() {
    return this.state.failed ? <StaticBuildEngine /> : this.props.children;
  }
}
~~~

- [ ] **Step 5: Build the one-canvas engine**

Port the existing node, edge, pulse, visibility and disposal protections into BuildEngine.tsx. Replace fixed graph positions with createPhaseTargets and writeInterpolatedPositions. Inside useFrame:

~~~typescript
writeInterpolatedPositions(scrollSignal.progress, targets, positions);
const phase = getBuildPhase(scrollSignal.progress);
if (phaseRef.current !== phase) {
  phaseRef.current = phase;
  wrapperRef.current?.setAttribute('data-build-phase', phase);
  statusRef.current && (statusRef.current.textContent = phase);
}

for (let index = 0; index < nodeCount; index += 1) {
  dummy.position.set(
    positions[index * 3],
    positions[index * 3 + 1],
    positions[index * 3 + 2]
  );
  dummy.updateMatrix();
  nodesRef.current?.setMatrixAt(index, dummy.matrix);
}
if (nodesRef.current) nodesRef.current.instanceMatrix.needsUpdate = true;

for (let index = 0; index < edges.length; index += 1) {
  const edge = edges[index];
  edgePositions.set(
    [
      positions[edge.a * 3],
      positions[edge.a * 3 + 1],
      positions[edge.a * 3 + 2],
      positions[edge.b * 3],
      positions[edge.b * 3 + 1],
      positions[edge.b * 3 + 2],
    ],
    index * 6
  );
}
edgeGeometry.attributes.position.needsUpdate = true;
~~~

Keep pulse speed tied to scroll velocity, pointer input in a ref, capped delta, document visibility stopping, explicit invalidate for a single demand frame, and geometry/material disposal.

The exported component root and observable status contract are:

~~~tsx
return (
  <div
    ref={wrapperRef}
    data-build-engine
    data-build-phase="specify"
    className="build-engine"
  >
    <span ref={statusRef} className="build-engine-status" aria-hidden="true">
      specify
    </span>
    <Canvas
      camera={{ position: [0, 0, CAM_START], fov: 55 }}
      dpr={[1, 2]}
      frameloop={animate ? 'always' : 'demand'}
      fallback={<StaticBuildEngine />}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
      }}
    >
      <FrameControl active={animate} />
      <Scene
        animate={animate}
        pointer={pointer}
        wrapperRef={wrapperRef}
        statusRef={statusRef}
      />
    </Canvas>
  </div>
);
~~~

- [ ] **Step 6: Create the authored static fallback**

StaticBuildEngine.tsx renders one aria-hidden SVG with four structural clusters and no Three/R3F import:

~~~tsx
const clusters = [
  { id: 'specify', x: 72, label: 'SPEC' },
  { id: 'reason', x: 256, label: 'REASON' },
  { id: 'build', x: 440, label: 'BUILD' },
  { id: 'ship', x: 624, label: 'SHIP' },
] as const;

export function StaticBuildEngine() {
  return (
    <div data-build-fallback data-build-phase="specify" className="static-build-engine">
      <svg viewBox="0 0 720 420" aria-hidden="true" focusable="false">
        <path d="M72 210H624" className="engine-line" />
        {clusters.map((cluster, index) => (
          <g
            key={cluster.id}
            data-static-phase={cluster.id}
            transform={'translate(' + cluster.x + ' 210)'}
          >
            <rect x="-44" y="-44" width="88" height="88" className="engine-node" />
            <circle r={index === 0 ? 8 : 5} className="engine-signal" />
            <text y="72" textAnchor="middle" className="engine-label">
              {cluster.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
~~~

Use CSS media queries for a single load reveal only; do not run a continuous CSS animation. On mobile each cluster remains visible so the full specify/reason/build/ship sequence is understandable in a still frame.

Constrain the mobile fallback to the hero rather than leaving a fixed SVG behind every text section:

~~~css
@media (max-width: 1023px) {
  .scene-layer--static {
    position: absolute;
    inset: 0 0 auto;
    height: 100svh;
    overflow: hidden;
    opacity: 0.32;
    mask-image: linear-gradient(to bottom, #000 55%, transparent 94%);
  }

  .static-build-engine {
    position: absolute;
    inset: 5rem -16rem auto 35%;
    width: 42rem;
    max-width: none;
  }
}
~~~

- [ ] **Step 7: Select live scene or fallback without fetching Three.js**

In App.tsx:

~~~tsx
const BuildEngine = lazy(() =>
  import('./components/canvas/BuildEngine').then((module) => ({
    default: module.BuildEngine,
  }))
);

const belowDesktop = useIsBelowDesktop();
const reduce = useReducedMotion();
const webGL = useWebGLSupport(!belowDesktop && !reduce);
const useLiveEngine = !belowDesktop && !reduce && webGL === true;

<div
  className={'scene-layer ' + (useLiveEngine ? 'scene-layer--live' : 'scene-layer--static')}
  aria-hidden="true"
>
  {useLiveEngine ? (
    <BuildEngineBoundary>
      <Suspense fallback={<StaticBuildEngine />}>
        <BuildEngine />
      </Suspense>
    </BuildEngineBoundary>
  ) : (
    <StaticBuildEngine />
  )}
</div>
~~~

The lazy component must appear only in the true branch so the browser never requests it for mobile, reduced motion or failed support.

- [ ] **Step 8: Run engine-specific and full gates**

Run build, lint, verify and measure.

Expected: four phases match their scroll ranges; exactly one canvas animates only in the allowed state; mobile/reduced/failure paths have one fallback, zero canvases and no Three chunk; measured contrast remains at least AA with the coverage guard intact.

- [ ] **Step 9: Commit the Build Engine**

~~~bash
git add src/components/canvas src/hooks/useWebGLSupport.ts src/App.tsx src/design/tokens.css scripts/verify.mjs
git commit -m "feat: evolve the scene into a four-phase Build Engine"
~~~

---

### Task 5: Project-specific visual art direction and media fallbacks

**Files:**
- Create: src/components/ui/ProjectVisual.tsx
- Modify: src/components/sections/FlagshipWork.tsx
- Modify: src/components/sections/ProjectLab.tsx
- Modify: src/components/case-study/ArchitectureDiagram.tsx
- Modify: src/design/tokens.css
- Modify: scripts/verify.mjs

**Interfaces:**
- Consumes: CaseStudy, CaseStudyVisual and Project.
- Produces: ProjectVisual({ study, mode }): JSX.Element where mode is 'chapter' or 'panel'.
- Produces DOM contracts: [data-project-visual], [data-project-visual-fallback].

- [ ] **Step 1: Add failing distinctness and media-failure checks**

Add:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const visuals = await page.evaluate(() =>
    [...document.querySelectorAll('[data-project-visual]')].map(
      (el) => el.getAttribute('data-project-visual')
    )
  );
  record(
    'each flagship has distinct authored art direction',
    JSON.stringify(visuals.slice(0, 3)) ===
      JSON.stringify(['pipeline', 'review-loop', 'itinerary']),
    JSON.stringify(visuals)
  );

  await page.evaluate(() => {
    const image = document.querySelector('[data-project-visual="review-loop"] img');
    image?.dispatchEvent(new Event('error', { bubbles: true }));
  });
  record(
    'failed project media switches to an authored fallback',
    (await page.locator('[data-project-visual-fallback="review-loop"]').count()) === 1
  );
  await page.close();
}
~~~

- [ ] **Step 2: Run verify and confirm both checks fail**

Expected: FAIL because ProjectFigure repeats the same generated system cover and has no error-state contract.

- [ ] **Step 3: Implement three exact visual systems**

ProjectVisual.tsx uses study.visual:

- pipeline: four offset modules labelled SPEC, GENERATE, WATCH and BUILD with directional connectors and one amber active signal.
- review-loop: four quadrants labelled DIFF, REVIEW, FEEDBACK and FIX PR around a central TEAM_STYLE.md node.
- itinerary: three day columns connected to a simplified route, with grounded PLACE nodes and one saved-trip marker.

The SVG remains aria-hidden because the adjacent chapter/panel text carries the meaning. Use viewBox 0 0 720 480, bone/ash strokes, amber only for the active state, vector-effect="non-scaling-stroke", and no SVG filters or gradients.

For review-loop, attempt /work/reviewmind.png in chapter mode. On image error set failed=true and render the authored review-loop SVG with data-project-visual-fallback="review-loop". Never render alt text that duplicates the adjacent heading; use alt="".

Use one component with explicit visual branches:

~~~tsx
import { useState } from 'react';
import type { CaseStudy, CaseStudyVisual } from '../../data/caseStudies';

const node = 'fill-raise stroke-line-strong';
const line = 'fill-none stroke-ash';
const signal = 'fill-amber stroke-amber';

function Diagram({ visual, fallback = false }: {
  visual: CaseStudyVisual;
  fallback?: boolean;
}) {
  const labels =
    visual === 'pipeline'
      ? ['SPEC', 'GENERATE', 'WATCH', 'BUILD']
      : visual === 'review-loop'
        ? ['DIFF', 'REVIEW', 'FEEDBACK', 'FIX PR']
        : ['INTENT', 'DAY PLAN', 'PLACES', 'SAVED TRIP'];
  const positions =
    visual === 'review-loop'
      ? [[180, 120], [540, 120], [540, 360], [180, 360]]
      : [[96, 240], [272, 150], [448, 330], [624, 240]];

  return (
    <svg
      viewBox="0 0 720 480"
      aria-hidden="true"
      focusable="false"
      data-project-visual-fallback={fallback ? visual : undefined}
      className="project-diagram"
    >
      <path
        d={
          visual === 'review-loop'
            ? 'M180 120H540V360H180V120'
            : 'M96 240L272 150L448 330L624 240'
        }
        className={line}
        vectorEffect="non-scaling-stroke"
      />
      {positions.map(([x, y], index) => (
        <g key={labels[index]} transform={'translate(' + x + ' ' + y + ')'}>
          <rect x="-62" y="-32" width="124" height="64" className={node} />
          <text textAnchor="middle" y="5" className="project-diagram-label">
            {labels[index]}
          </text>
          {index === 1 && <circle cx="48" cy="-24" r="7" className={signal} />}
        </g>
      ))}
      {visual === 'review-loop' && (
        <g transform="translate(360 240)">
          <rect x="-76" y="-28" width="152" height="56" className={node} />
          <text textAnchor="middle" y="5" className="project-diagram-label">
            TEAM_STYLE.md
          </text>
        </g>
      )}
    </svg>
  );
}

export function ProjectVisual({
  study,
  mode,
}: {
  study: CaseStudy;
  mode: 'chapter' | 'panel';
}) {
  const [failed, setFailed] = useState(false);
  const useImage =
    study.visual === 'review-loop' &&
    mode === 'chapter' &&
    Boolean(study.project.image) &&
    !failed;

  return (
    <figure
      data-project-visual={study.visual}
      className={'project-visual project-visual--' + study.visual}
    >
      {useImage ? (
        <img
          src={study.project.image ?? undefined}
          alt=""
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Diagram visual={study.visual} fallback={failed} />
      )}
      <figcaption className="sr-only">
        Architecture visual for {study.project.title}. {study.architecture
          .map((step) => step.label + ': ' + step.detail)
          .join('. ')}
      </figcaption>
    </figure>
  );
}
~~~

- [ ] **Step 4: Replace ProjectFigure in flagship chapters**

Render:

~~~tsx
<ProjectVisual study={study} mode="chapter" />
~~~

Keep ProjectFigure only for Lab entries if its compact cover improves scanning; otherwise render a small deterministic LabVisual keyed by project.slug. Do not give the three Lab entries the same scale as flagship visuals.

- [ ] **Step 5: Give panel diagrams the same project grammar**

ArchitectureDiagram must reuse the pipeline, loop and itinerary node placement rather than one generic horizontal path. Its figcaption remains a complete text equivalent built from the architecture steps.

- [ ] **Step 6: Verify layout and contrast**

Run build, lint, verify and measure.

Capture desktop views at the three chapter scroll positions and mobile views at 375x812. Confirm each visual is recognizable without reading its title, no SVG text drops below AA, and no chapter creates horizontal overflow.

- [ ] **Step 7: Commit project art direction**

~~~bash
git add src/components/ui/ProjectVisual.tsx src/components/sections/FlagshipWork.tsx src/components/sections/ProjectLab.tsx src/components/case-study/ArchitectureDiagram.tsx src/design/tokens.css scripts/verify.mjs
git commit -m "feat: art-direct each flagship project"
~~~

---

### Task 6: Contact validation, retry and duplicate-submit protection

**Files:**
- Modify: src/components/sections/Contact.tsx
- Modify: scripts/verify.mjs

**Interfaces:**
- Preserves: the current Formspree JSON payload and honeypot.
- Produces DOM contracts: [data-field-error], [data-contact-status], and one button[type=submit].
- Produces: synchronous submittingRef guard so two submit events cannot create two POSTs.

- [ ] **Step 1: Add intercepted contact behavior checks**

Add these three isolated browser cases. Validation must create four inline errors without a request:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  let requests = 0;
  await page.route('https://formspree.io/**', async (route) => {
    requests += 1;
    await route.abort();
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('#contact button[type="submit"]');
  const errors = await page.evaluate(() =>
    [...document.querySelectorAll('[data-field-error]')].map((el) => ({
      field: el.getAttribute('data-field-error'),
      text: el.textContent?.trim(),
    }))
  );
  record(
    'contact validation identifies every required field without transmitting',
    JSON.stringify(errors) === JSON.stringify([
      { field: 'name', text: 'Enter your name.' },
      { field: 'email', text: 'Enter your email.' },
      { field: 'subject', text: 'Enter a subject.' },
      { field: 'message', text: 'Enter a message.' },
    ]) && requests === 0,
    JSON.stringify({ errors, requests })
  );
  await page.close();
}
~~~

Success must reset the fields, and two synchronous submit events must still produce one request:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  let calls = 0;
  await page.route('https://formspree.io/**', async (route) => {
    calls += 1;
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    });
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.fill('#contact input[name="name"]', 'Rahul test');
  await page.fill('#contact input[name="email"]', 'rahul@example.com');
  await page.fill('#contact input[name="subject"]', 'Portfolio');
  await page.fill('#contact textarea[name="message"]', 'Testing the guarded form.');
  await page.evaluate(() => {
    const form = document.querySelector('#contact form');
    form?.requestSubmit();
    form?.requestSubmit();
  });
  await page.waitForSelector('[data-contact-status="sent"]');
  const values = await page.evaluate(() => ({
    name: document.querySelector('input[name="name"]')?.value,
    email: document.querySelector('input[name="email"]')?.value,
    subject: document.querySelector('input[name="subject"]')?.value,
    message: document.querySelector('textarea[name="message"]')?.value,
  }));
  record(
    'contact success resets fields and prevents duplicate POSTs',
    calls === 1 && Object.values(values).every((value) => value === ''),
    JSON.stringify({ calls, values })
  );
  await page.close();
}
~~~

Failure must preserve values and a second submit must retry successfully:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  let calls = 0;
  await page.route('https://formspree.io/**', async (route) => {
    calls += 1;
    await route.fulfill({
      status: calls === 1 ? 500 : 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: calls > 1 }),
    });
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.fill('#contact input[name="name"]', 'Rahul test');
  await page.fill('#contact input[name="email"]', 'rahul@example.com');
  await page.fill('#contact input[name="subject"]', 'Portfolio');
  await page.fill('#contact textarea[name="message"]', 'Keep this after failure.');
  await page.click('#contact button[type="submit"]');
  await page.waitForSelector('[data-contact-status="error"]');
  const preserved = await page.inputValue('#contact textarea[name="message"]');
  const directEmail = await page.locator('#contact a[href^="mailto:"]').count();
  await page.click('#contact button[type="submit"]');
  await page.waitForSelector('[data-contact-status="sent"]');
  record(
    'contact failure preserves input and permits retry',
    preserved === 'Keep this after failure.' && directEmail === 1 && calls === 2,
    JSON.stringify({ preserved, directEmail, calls })
  );
  await page.close();
}
~~~

- [ ] **Step 2: Run verify and confirm inline validation/duplicate checks fail**

Expected: native validation does not create [data-field-error], and two synchronous requestSubmit calls may pass the React state guard before it re-renders.

- [ ] **Step 3: Implement deterministic field validation**

Add:

~~~typescript
type FieldName = 'name' | 'email' | 'subject' | 'message';
type FieldErrors = Partial<Record<FieldName, string>>;

function validate(data: FormData): FieldErrors {
  const errors: FieldErrors = {};
  const name = String(data.get('name') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  const subject = String(data.get('subject') ?? '').trim();
  const message = String(data.get('message') ?? '').trim();
  if (!name) errors.name = 'Enter your name.';
  if (!email) errors.email = 'Enter your email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!subject) errors.subject = 'Enter a subject.';
  if (!message) errors.message = 'Enter a message.';
  return errors;
}
~~~

Add errors state and submittingRef, and set noValidate on the form so submission reaches this deterministic validator instead of a browser-specific tooltip. At the top of handleSubmit:

~~~typescript
if (submittingRef.current) return;
const errors = validate(data);
setErrors(errors);
const firstError = Object.keys(errors)[0] as FieldName | undefined;
if (firstError) {
  form.elements.namedItem(firstError) instanceof HTMLElement &&
    (form.elements.namedItem(firstError) as HTMLElement).focus();
  return;
}
submittingRef.current = true;
setStatus('sending');
~~~

Reset submittingRef.current in finally. Clear only the edited field's error on input. Reset fields and errors only after a successful response; preserve both on failure.

- [ ] **Step 4: Render accessible inline errors and states**

Each field receives aria-invalid and aria-describedby when invalid. Render:

~~~tsx
{errors[field.name] && (
  <p
    id={fieldId + '-error'}
    data-field-error={field.name}
    className="mt-2 text-sm text-amber"
  >
    {errors[field.name]}
  </p>
)}
~~~

Add data-contact-status={status} to the existing role=status element. Error copy is: "Message could not be sent. Try again or email me directly at nagasairahulvudumula@gmail.com." Success copy remains explicit. The single button label becomes Sending... only during the guarded request.

- [ ] **Step 5: Run all gates**

Run build, lint and verify.

Expected: validation creates field-specific errors, success resets, failure preserves values, retry works, and two synchronous submits produce exactly one intercepted request.

- [ ] **Step 6: Commit contact resilience**

~~~bash
git add src/components/sections/Contact.tsx scripts/verify.mjs
git commit -m "fix: make contact states explicit and retry-safe"
~~~

---

### Task 7: SEO, share card, capture tooling and architecture docs

**Files:**
- Modify: index.html
- Modify: public/og.html
- Modify: public/og.png
- Modify: scripts/capture.mjs
- Modify: scripts/section-shots.mjs
- Modify: scripts/verify.mjs
- Modify: README.md
- Modify: CLAUDE.md

**Interfaces:**
- Produces metadata that exactly matches the approved public positioning.
- Produces capture flag: npm run capture -- --site-only.
- Preserves canonical URL, Person JSON-LD, sitemap, robots, manifest and real 404 behavior.

- [ ] **Step 1: Add failing metadata checks**

Add:

~~~javascript
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const metadata = await page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute('content'),
    ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content'),
    ogAlt: document.querySelector('meta[property="og:image:alt"]')?.getAttribute('content'),
    h1: document.querySelector('h1 .sr-only')?.textContent?.trim(),
  }));
  const expectedTitle =
    'Naga Sai Rahul Vudumula — AI Systems & Software Engineering';
  const expectedDescription =
    'Application Developer in Bengaluru building LLM-powered developer tooling, Java/AEM platforms and agent workflows. Explore selected AI and SDE case studies.';
  record(
    'metadata matches the approved Build Engine positioning',
    metadata.title === expectedTitle &&
      metadata.ogTitle === expectedTitle &&
      metadata.description === expectedDescription &&
      metadata.ogAlt ===
        'Naga Sai Rahul Vudumula — I build AI systems that turn specifications into shipped software.' &&
      metadata.h1 ===
        'I build AI systems that turn specifications into shipped software.',
    JSON.stringify(metadata)
  );
  await page.close();
}
~~~

- [ ] **Step 2: Run verify and confirm metadata check fails**

Expected: title/description/OG alt still describe the former IBM.com headline.

- [ ] **Step 3: Update metadata and no-script copy**

Use the exact title, description and image alt from the test. Keep jobTitle "Application Developer" in JSON-LD and add "Model Context Protocol", "Retrieval-Augmented Generation", and "Software Engineering" to knowsAbout. Update noscript to the approved lead and availability without claiming the enhanced case-study interface works without JavaScript.

- [ ] **Step 4: Update the OG source and make capture deterministic**

Change public/og.html to use the approved headline and title. In capture.mjs:

- select Edge before Chrome because Edge is the verified local Playwright target;
- accept const siteOnly = process.argv.includes('--site-only');
- skip DEMOS when siteOnly is true;
- capture desktop hero, each flagship chapter, an open AEM case study, contact, mobile hero, mobile work and a mobile open panel;
- use waitUntil: 'domcontentloaded' plus explicit selectors rather than networkidle so external media cannot hang the capture.

Use these concrete capture primitives:

~~~javascript
const siteOnly = process.argv.includes('--site-only');
const CANDIDATES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const executablePath = CANDIDATES.find(existsSync);
if (!executablePath) throw new Error('No supported Edge/Chrome executable found');

async function openPage(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.waitForSelector('#hero h1');
  await page.waitForTimeout(900);
  return page;
}

if (!siteOnly) {
  for (const demo of DEMOS) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
    try {
      await page.goto(demo.url, {
        waitUntil: 'domcontentloaded',
        timeout: demo.timeout,
      });
      await page.waitForTimeout(4000);
      await page.screenshot({
        path: 'public/work/' + demo.slug + '.png',
        clip: { x: 0, y: 0, width: 1440, height: 1080 },
      });
    } finally {
      await page.close();
    }
  }
}
~~~

Capture the required review set with exact selectors:

~~~javascript
const desktop = await openPage(1440, 900);
await desktop.screenshot({ path: '.preview/build-engine-hero.png' });
for (const slug of ['aem-orchestrator', 'reviewmind', 'wanderlust-ai']) {
  await desktop.locator('[data-case-study-slug="' + slug + '"]').scrollIntoViewIfNeeded();
  await desktop.waitForTimeout(800);
  await desktop.locator('[data-case-study-slug="' + slug + '"]').screenshot({
    path: '.preview/build-engine-' + slug + '.png',
  });
}
await desktop.click('[data-open-case-study="aem-orchestrator"]');
await desktop.locator('dialog[data-case-study-panel][open]').screenshot({
  path: '.preview/build-engine-panel.png',
});
await desktop.click('[data-close-case-study]');
await desktop.locator('#contact').scrollIntoViewIfNeeded();
await desktop.locator('#contact').screenshot({ path: '.preview/build-engine-contact.png' });
await desktop.close();

const mobile = await openPage(375, 812);
await mobile.screenshot({ path: '.preview/build-engine-mobile-hero.png' });
await mobile.locator('#work').scrollIntoViewIfNeeded();
await mobile.screenshot({ path: '.preview/build-engine-mobile-work.png' });
await mobile.click('[data-open-case-study="aem-orchestrator"]');
await mobile.screenshot({ path: '.preview/build-engine-mobile-panel.png' });
await mobile.close();
~~~

Update section-shots.mjs with ids work, lab, story, capabilities, recognition and contact plus the same Edge-first browser selection.

- [ ] **Step 5: Regenerate the share card without touching external demos**

Run:

~~~bash
npm run capture -- --site-only
~~~

Expected: public/og.png is 1200x630 and new .preview review images exist. Verify the OG image visually before staging it.

- [ ] **Step 6: Update repository documentation**

README.md must describe Build Engine, the flagship/Lab split, case-study hash behavior, fallback hierarchy, content files and the complete gate. CLAUDE.md must replace OrchestrationGraph references with BuildEngine, document the four phase ranges, panel history/focus rules, contact request interception, and the site-only capture command.

- [ ] **Step 7: Run build, lint and verify**

Expected: metadata check passes, OG tags point to the regenerated artifact, no placeholder links exist, and no SPA rewrite was introduced.

- [ ] **Step 8: Commit metadata, assets and docs**

~~~bash
git add index.html public/og.html public/og.png scripts/capture.mjs scripts/section-shots.mjs scripts/verify.mjs README.md CLAUDE.md
git commit -m "docs: align sharing and guidance with Build Engine"
~~~

---

### Task 8: Full regression, visual critique and completion evidence

**Files:**
- Modify only files that fail an objective gate found in this task.
- Review: every file changed since commit 62c89c4.

**Interfaces:**
- Consumes all earlier tasks.
- Produces the evidence required by all ten acceptance criteria in the design spec.

- [ ] **Step 1: Verify the complete diff is scoped**

Run:

~~~bash
git diff --stat 62c89c4..HEAD
git diff --check 62c89c4..HEAD
git status --short
~~~

Expected: only portfolio implementation/docs/assets are changed; AGENTS.md remains untracked; diff check emits nothing.

- [ ] **Step 2: Run the four mandatory gates from a clean server**

Stop the existing Vite process by its saved handle, start a fresh one on 127.0.0.1:5173, then run:

~~~bash
npm run build
npm run lint
npm run verify
npm run measure
~~~

Expected:

- build exits 0 under strict TypeScript;
- lint exits 0 with max warnings 0;
- every old and new browser check passes;
- pixel contrast reports zero failures, at least 25 measured regions, at least one heading, and worst sustained contrast at or above the applicable AA threshold.

- [ ] **Step 3: Capture final desktop and mobile states**

Run:

~~~bash
npm run capture -- --site-only
~~~

Inspect desktop hero, all three flagship chapters, AEM panel, contact, mobile hero, mobile work and mobile panel.

- [ ] **Step 4: Grade the screenshots against the approved visual contract**

Every statement below must be true before completion:

- Hero identity, headline, lead, availability and both actions are visible at 1366x768.
- The canvas interlocks with type but never lowers measured contrast.
- Exactly one amber focal element dominates each viewport.
- The three flagship visuals are distinguishable by composition, not just labels.
- Every paragraph remains below 80 characters per line at desktop reading widths.
- Project chapters have different rhythms without becoming alternating template rows.
- The Lab is visibly secondary to flagship work.
- Open panels show heading, role, architecture, decisions, outcome and close control without clipping.
- Mobile contains no horizontal overflow, no canvas, no desktop-scaled typography, and no undersized controls.
- Contact status and field errors do not shift or overlap adjacent content.

- [ ] **Step 5: Re-run the gate after any visual correction**

Any change to scene opacity, node brightness, .readable, type color, SVG text or panel background requires both npm run verify and npm run measure. Any interaction change requires the relevant browser behavior to be exercised again, not only inspected.

- [ ] **Step 6: Audit every spec acceptance criterion**

Record evidence in the final handoff for:

1. first-viewport identity/role/focus/proof/action;
2. four observable Build Engine phases with one canvas;
3. three distinct, public-safe flagship chapters and complete panels;
4. three secondary Lab entries;
5. deep-link, Back/Forward, focus, Escape, scroll restore and mobile behavior;
6. intercepted contact validation/success/failure/retry/duplicate behavior;
7. desktop/reduced/WebGL-failure/mobile/image fallbacks;
8. absence of internal IBM detail and unsupported claims;
9. build/lint/verify/measure results;
10. final screenshot locations and visual review result.

- [ ] **Step 7: Commit only if Task 8 required corrections**

If Task 8 changed tracked files:

~~~bash
git add -u -- src public scripts index.html README.md CLAUDE.md
git commit -m "fix: close Build Engine verification findings"
~~~

If no correction was required, do not create an empty commit.

- [ ] **Step 8: Leave deployment as an explicit handoff**

Report the verified branch and commit. Do not push, merge to main, or deploy to Vercel unless Rahul explicitly asks for that external state change.
