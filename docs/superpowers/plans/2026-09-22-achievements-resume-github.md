# Achievements, Resume, and Public GitHub Work Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish Rahul's verified September 2026 achievement, held credentials, ProofClock and PulseBLR links, and a corrected one-page public resume with tested download controls.

**Architecture:** Keep typed portfolio data as the only source for visible website claims, add one static achievement asset with an authored image-failure fallback, and extend the existing Project Lab and Recognition renderers. Author the resume as repository HTML outside `public/`, generate `public/resume.pdf` deterministically with the installed Playwright/Chrome stack, validate its PDF structure and text with `pypdf`, and exercise every website control through the existing browser verifier.

**Tech Stack:** Vite 5, React 18, strict TypeScript, Tailwind CSS 3, Framer Motion 10, Playwright Core 1.49, bundled Python, Pillow 12.3, pypdf 6.10, Poppler.

**Spec:** `docs/superpowers/specs/2026-09-22-portfolio-theme-credentials-standards-design.md`

## Global Constraints

- Execute this plan after `2026-09-22-dual-theme-system.md`; preserve its provider, token, verifier, and theme capture matrix.
- Source precedence is certificates and Rahul's current statement, healthy public GitHub artifacts, the canonical profile, the September 2026 SDE resume, then the December 2025 resume.
- The layout baseline is `C:\Users\NagaSaiRahulVudumula\Downloads\Naga_Sai_Rahul_Vudumula_Amazon_SDE_Resume.pdf`; `C:\Users\NagaSaiRahulVudumula\Downloads\personal\RESUME_09_12_2025.pdf` is comparison-only and must not be copied or published.
- Publish September HackerRank as `#17 / 3,062`, `top 1%`, `250 expense scenarios`, bounded LLM routing, deterministic Python calculations, and `987 tests`.
- August HackerRank is `#62 / 1,983`; `#62 / 15,000+` is forbidden.
- Do not render a repository or demo control for Buy or Wait? and do not imply that its source is public.
- The ICOECA Best Paper is the hybrid ResNet50-VGG16 facial-emotion paper at `90.2%` on FER2013, not the Anime GAN.
- Keep PromptWars 6th, OpenAI x Outskill Top 1,000, and EcoTrack 96.69/100; remove the standalone August HackerRank placement.
- Render all ten credentials as held. The four Anthropic credentials and the watsonx Challenge badge are not pursuing items.
- ProofClock uses `https://github.com/Rahul21sai/AI-Legal` and `https://proofclock-legal.vercel.app/`. PulseBLR uses `https://github.com/Rahul21sai/PULSEBLR` and `https://pulseblr-u9f1.vercel.app/`.
- Retain PulseBLR's supported `800+ events tracked` outcome without a current-feed count.
- The public resume contains name, Bengaluru, personal email, LinkedIn, GitHub, and portfolio, and contains no phone number.
- The public resume must not contain stale movie-booking, Anime GAN accuracy, inference-reduction, ARAMBH, MERN-certificate, private IBM workflow, QA-productivity, or `production-ready` claims.
- `null` continues to mean omit a control; never add `#`, an empty URL, or a dead URL.
- Do not modify theme, licensing, branding, or standards files in this plan.
- Preserve the user's untracked `AGENTS.md`; stage only the explicit files listed in each commit.

## File Map

- Create `public/achievements/hackerrank-orchestrate-september-2026.webp` - frame 33 extracted from the supplied GIF.
- Create `src/components/ui/AchievementMedia.tsx` - static achievement image and authored failure fallback.
- Modify `src/data/profile.ts` - verified proof metric and final resume path.
- Modify `src/data/credentials.ts` - featured placement, remaining placements, and ten held credentials.
- Modify `src/components/sections/Recognition.tsx` - featured result/media and Credentials list.
- Modify `src/data/work.ts` - ProofClock plus shipped PulseBLR public links.
- Modify `src/components/sections/ProjectLab.tsx` - testable status metadata for public Lab entries.
- Create `resume/resume.html` - ATS-readable authored resume source outside `public/`.
- Create `scripts/build-resume.mjs` - deterministic HTML-to-PDF generator.
- Create `scripts/verify-resume.py` - one-page, text, link, privacy, form, JavaScript, and render checks.
- Create `public/resume.pdf` - generated public artifact.
- Modify `src/components/layout/Footer.tsx` - conditional resume control.
- Verify unchanged conventions in `src/components/layout/Nav.tsx` and `src/components/sections/Contact.tsx` - both already render only when `contact.resume` is non-null.
- Modify `scripts/verify.mjs` - behavioral content, link, media-fallback, PDF-response, and control checks.
- Modify `scripts/capture.mjs` - focused Project Lab, achievement, Recognition, resume-menu, Contact, and footer captures.

## Execution Preflight

- [ ] Confirm branch and preserve unrelated work.

Run:

```powershell
git branch --show-current
git status --short
```

Expected: branch `redesign/editorial-2026-08`; the user's untracked `AGENTS.md` remains unstaged.

- [ ] Start Vite in a separate terminal for all browser checks.

Run:

```powershell
npm run dev -- --host 127.0.0.1
```

Expected: Vite serves `http://127.0.0.1:5173/`.

- [ ] Establish the unchanged baseline.

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
```

Expected: all three commands exit 0 before the first red test is added.

---

### Task 1: Featured #17 Achievement and Held Credentials

**Files:**
- Create: `public/achievements/hackerrank-orchestrate-september-2026.webp`
- Create: `src/components/ui/AchievementMedia.tsx`
- Modify: `src/data/profile.ts:30-35`
- Modify: `src/data/credentials.ts:47-105`
- Modify: `src/components/sections/Recognition.tsx:1-158`
- Modify: `scripts/verify.mjs`

**Interfaces:**
- Produces: `featuredPlacement: FeaturedPlacement`, `credentials: Credential[]`, and `AchievementMedia(props: AchievementMediaProps): JSX.Element`.
- `FeaturedPlacement.media` is `{ src: string; alt: string }`; `Credential.date` is optional text; every credential has `status: 'held'`.
- Recognition exposes `[data-featured-achievement]`, `[data-achievement-media]`, `[data-achievement-fallback]`, and `[data-credential]` for behavioral checks.

- [ ] **Step 1: Add failing achievement and credential browser contracts**

Append this block before `await browser.close()` in `scripts/verify.mjs`:

```js
// ------------------------------------- verified achievement and credentials
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.locator('#recognition').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);

  const content = await page.evaluate(() => {
    const featured = document.querySelector('[data-featured-achievement]');
    return {
      proof: [...document.querySelectorAll('#proof dl > div')].map((node) => ({
        value: node.querySelector('dt .sr-only')?.textContent?.trim(),
        label: node.querySelector('dd:nth-of-type(1)')?.textContent?.trim(),
        detail: node.querySelector('dd:nth-of-type(2)')?.textContent?.trim(),
      })),
      result: featured?.querySelector('[data-achievement-result]')?.textContent?.trim(),
      event: featured?.querySelector('[data-achievement-event]')?.textContent?.trim(),
      project: featured?.querySelector('[data-achievement-project]')?.textContent?.trim(),
      detail: featured?.querySelector('[data-achievement-detail]')?.textContent?.replace(/\s+/g, ' ').trim(),
      links: featured?.querySelectorAll('a').length ?? -1,
      imageAlt: featured?.querySelector('img')?.getAttribute('alt'),
      imageSrc: featured?.querySelector('img')?.getAttribute('src'),
      placements: [...document.querySelectorAll('[data-placement-result]')].map((node) =>
        node.textContent?.trim()
      ),
      credentialHeading: document.querySelector('[data-credentials-heading]')?.textContent?.trim(),
      credentials: [...document.querySelectorAll('[data-credential]')].map((node) => ({
        name: node.getAttribute('data-credential'),
        text: node.textContent?.replace(/\s+/g, ' ').trim(),
      })),
      body: document.body.textContent?.replace(/\s+/g, ' ') ?? '',
    };
  });

  record(
    'September HackerRank proof and featured architecture are exact',
    content.proof.some((item) =>
      JSON.stringify(item) ===
        JSON.stringify({
          value: '#17',
          label: 'of 3,062 · HackerRank Orchestrate',
          detail: 'September 2026 · top 1%',
        })
    ) &&
      content.result === '#17 / 3,062' &&
      content.event === 'HackerRank Orchestrate · September 2026' &&
      content.project === 'Buy or Wait?' &&
      content.detail ===
        'A bounded LLM router selected evidence and explanations while a deterministic Python core owned every financial calculation across 250 expense scenarios, backed by 987 tests. Improved from #62 / 1,983 in August.' &&
      content.links === 0 &&
      content.imageAlt ===
        'HackerRank Orchestrate September 2026 certificate showing final rank 17 of 3,062.' &&
      content.imageSrc === '/achievements/hackerrank-orchestrate-september-2026.webp',
    JSON.stringify(content)
  );

  const requiredCredentials = [
    'AEM Sites Developer (ADO-E128)',
    'Cloud Practitioner',
    'Generative & Agentic AI Foundation',
    'Garage Essentials',
    'Enterprise Design Thinking Practitioner',
    '2026 IBMer watsonx Challenge',
    'Claude Certified Architect — Professional',
    'Claude Certified Architect — Foundations',
    'Claude Certified Developer — Foundations',
    'Claude Certified Associate — Foundations',
  ];
  record(
    'Recognition renders ten held credentials with verified dates',
    content.credentialHeading === 'Credentials' &&
      JSON.stringify(content.credentials.map((item) => item.name)) ===
        JSON.stringify(requiredCredentials) &&
      content.credentials.every((item) => !item.text?.includes('In progress')) &&
      content.credentials.some((item) => item.text?.includes('Valid through Sep 6 2027')) &&
      content.credentials.some((item) => item.text?.includes('Issued Jul 28 2026')),
    JSON.stringify(content.credentials)
  );

  record(
    'remaining placements exclude a standalone August row and stale rank claims',
    JSON.stringify(content.placements) ===
      JSON.stringify(['6th place', 'Top 1,000', '96.69 / 100']) &&
      !content.body.includes('#62 / 15,000+') &&
      !content.body.includes('#62 / 1,983 HackerRank Orchestrate'),
    JSON.stringify(content.placements)
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route('**/achievements/hackerrank-orchestrate-september-2026.webp', (route) =>
    route.abort()
  );
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.locator('[data-featured-achievement]').scrollIntoViewIfNeeded();
  const fallback = await page
    .locator('[data-achievement-fallback]')
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => 1)
    .catch(() => 0);
  record('failed achievement media renders its authored certificate frame', fallback === 1, `${fallback} fallbacks`);
  await page.close();
}
```

- [ ] **Step 2: Run the red browser check**

Run:

```powershell
npm run verify -- http://127.0.0.1:5173/
```

Expected: FAIL for the four new named checks because the featured block, credentials, and fallback do not exist.

- [ ] **Step 3: Extract the approved static frame**

Run exactly this PowerShell command; it extracts frame 33 from the supplied 720x490, 48-frame GIF and writes a 38-45 KB static WebP without committing the animated source:

```powershell
New-Item -ItemType Directory -Force -Path 'public\achievements' | Out-Null
@'
from pathlib import Path
from PIL import Image

source = Path(r'C:\Users\NagaSaiRahulVudumula\Downloads\hackerrank-orchestrate-september26.gif')
target = Path(r'public\achievements\hackerrank-orchestrate-september-2026.webp')
image = Image.open(source)
assert image.size == (720, 490)
assert image.n_frames == 48
image.seek(33)
image.convert('RGB').save(target, 'WEBP', quality=88, method=6)
'@ | & 'C:\Users\NagaSaiRahulVudumula\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -
```

Expected: `public/achievements/hackerrank-orchestrate-september-2026.webp` is 720x490 and is not animated.

- [ ] **Step 4: Add the exact typed data**

Replace the HackerRank metric in `src/data/profile.ts` with:

```ts
{ value: '#17', label: 'of 3,062 · HackerRank Orchestrate', detail: 'September 2026 · top 1%' },
```

In `src/data/credentials.ts`, define and export:

```ts
export interface FeaturedPlacement {
  result: string;
  event: string;
  project: string;
  detail: string;
  media: { src: string; alt: string };
}

export const featuredPlacement: FeaturedPlacement = {
  result: '#17 / 3,062',
  event: 'HackerRank Orchestrate · September 2026',
  project: 'Buy or Wait?',
  detail:
    'A bounded LLM router selected evidence and explanations while a deterministic Python core owned every financial calculation across 250 expense scenarios, backed by 987 tests. Improved from #62 / 1,983 in August.',
  media: {
    src: '/achievements/hackerrank-orchestrate-september-2026.webp',
    alt: 'HackerRank Orchestrate September 2026 certificate showing final rank 17 of 3,062.',
  },
};

export const placements: Placement[] = [
  {
    result: '6th place',
    event: 'Google PromptWars · Hack2Skill × Google for Developers',
    detail: 'Grounded AI itinerary planning on Gemini with Google Places and Maps.',
    project: 'WanderlustAI',
    year: '2026',
  },
  {
    result: 'Top 1,000',
    event: 'OpenAI × Outskill AI Builders Hackathon',
    detail: 'A pull-request reviewer that learns team style from maintainer feedback.',
    project: 'ReviewMind',
    year: '2026',
  },
  {
    result: '96.69 / 100',
    event: 'PromptWars challenge round · Hack2Skill',
    detail: 'Sustainability tracking built against a scored prompt-engineering brief.',
    project: 'EcoTrack',
    year: '2026',
  },
];

export interface Credential {
  name: string;
  issuer: string;
  score: string | null;
  date?: string;
  status: 'held';
}

export const credentials: Credential[] = [
  { name: 'AEM Sites Developer (ADO-E128)', issuer: 'Adobe', score: '90%', status: 'held' },
  { name: 'Cloud Practitioner', issuer: 'AWS', score: null, status: 'held' },
  {
    name: 'Generative & Agentic AI Foundation',
    issuer: 'IBM',
    score: null,
    date: 'Valid through Dec 15 2026',
    status: 'held',
  },
  {
    name: 'Garage Essentials',
    issuer: 'IBM',
    score: null,
    date: 'Issued Jan 11 2026',
    status: 'held',
  },
  {
    name: 'Enterprise Design Thinking Practitioner',
    issuer: 'IBM',
    score: null,
    date: 'Issued Jan 11 2026',
    status: 'held',
  },
  {
    name: '2026 IBMer watsonx Challenge',
    issuer: 'IBM',
    score: null,
    date: 'Issued Jul 28 2026',
    status: 'held',
  },
  {
    name: 'Claude Certified Architect — Professional',
    issuer: 'Anthropic',
    score: null,
    date: 'Valid through Sep 6 2027',
    status: 'held',
  },
  {
    name: 'Claude Certified Architect — Foundations',
    issuer: 'Anthropic',
    score: null,
    date: 'Valid through Sep 20 2027',
    status: 'held',
  },
  {
    name: 'Claude Certified Developer — Foundations',
    issuer: 'Anthropic',
    score: null,
    date: 'Valid through Aug 15 2027',
    status: 'held',
  },
  {
    name: 'Claude Certified Associate — Foundations',
    issuer: 'Anthropic',
    score: null,
    date: 'Valid through Aug 16 2027',
    status: 'held',
  },
];
```

Delete the old `Certification` interface, `certifications` export, and August placement object.

- [ ] **Step 5: Add static media with a designed failure state**

Create `src/components/ui/AchievementMedia.tsx`:

```tsx
import { useState } from 'react';

export interface AchievementMediaProps {
  src: string;
  alt: string;
  result: string;
  event: string;
}

export function AchievementMedia({ src, alt, result, event }: AchievementMediaProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        data-achievement-fallback
        className="flex aspect-[720/490] flex-col justify-between border border-line-strong bg-raise p-6"
      >
        <span className="font-mono text-label uppercase text-ash">HackerRank Orchestrate</span>
        <strong className="font-mono text-display-m text-amber">{result}</strong>
        <span className="font-mono text-label uppercase text-ash">{event}</span>
      </div>
    );
  }

  return (
    <img
      data-achievement-media
      src={src}
      alt={alt}
      width={720}
      height={490}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="aspect-[720/490] w-full border border-line object-cover"
    />
  );
}
```

- [ ] **Step 6: Render the feature before the remaining placements and rename Credentials**

Change the credentials import in `Recognition.tsx` to:

```tsx
import {
  publications,
  featuredPlacement,
  placements,
  credentials,
  education,
} from '../../data/credentials';
import { AchievementMedia } from '../ui/AchievementMedia';
```

Insert this article immediately after the `Placements` label and before the existing placement list:

```tsx
<motion.article
  data-featured-achievement
  variants={revealUp(reduce, 14)}
  className="readable mt-8 grid gap-8 border-y border-line py-8 lg:grid-cols-12 lg:items-center"
>
  <div className="lg:col-span-5">
    <AchievementMedia
      src={featuredPlacement.media.src}
      alt={featuredPlacement.media.alt}
      result={featuredPlacement.result}
      event={featuredPlacement.event}
    />
  </div>
  <div className="lg:col-span-7">
    <p data-achievement-result className="font-mono text-display-m text-amber">
      {featuredPlacement.result}
    </p>
    <p data-achievement-event className="mt-3 font-mono text-label uppercase text-ash">
      {featuredPlacement.event}
    </p>
    <h3 data-achievement-project className="mt-6 text-2xl font-medium text-bone">
      {featuredPlacement.project}
    </h3>
    <p data-achievement-detail className="mt-4 max-w-measure text-ash">
      {featuredPlacement.detail}
    </p>
  </div>
</motion.article>
```

Add `data-placement-result` to each remaining result span. Replace the Certifications block with:

```tsx
<motion.div variants={revealUp(reduce, 12)} className="readable lg:col-span-7">
  <div data-credentials-heading>
    <MonoLabel>Credentials</MonoLabel>
  </div>
  <ul className="mt-8 space-y-4">
    {credentials.map((credential) => (
      <li
        key={credential.name}
        data-credential={credential.name}
        className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line pt-4"
      >
        <span className="text-bone/90">
          {credential.name}
          <span className="text-ash"> · {credential.issuer}</span>
        </span>
        <span className="text-right font-mono text-label uppercase text-ash">
          {credential.score ?? credential.date ?? 'Held'}
          {credential.score && credential.date && <span className="mt-1 block">{credential.date}</span>}
        </span>
      </li>
    ))}
  </ul>
</motion.div>
```

- [ ] **Step 7: Run the green gates and commit**

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
```

Expected: build and lint exit 0; all old checks and the four new checks pass.

Commit:

```powershell
git add public/achievements/hackerrank-orchestrate-september-2026.webp src/components/ui/AchievementMedia.tsx src/data/profile.ts src/data/credentials.ts src/components/sections/Recognition.tsx scripts/verify.mjs
git commit -m "feat: feature verified HackerRank achievement"
```

---

### Task 2: ProofClock and Shipped PulseBLR in Project Lab

**Files:**
- Modify: `src/data/work.ts:38-142`
- Modify: `src/components/sections/ProjectLab.tsx:41-84`
- Modify: `scripts/verify.mjs:876-910`

**Interfaces:**
- Produces two `Project` records with non-null `repo` and `demo` values.
- Project Lab exposes `data-project-status={project.status}` while preserving the existing null-omits-control behavior.
- `labProjects` remains derived from `projects`; expected order becomes PulseBLR, ProofClock, GitGuard, Offline RAG Assistant.

- [ ] **Step 1: Tighten the failing hierarchy and public-link contracts**

Change the existing hierarchy expectation in `scripts/verify.mjs` from three Lab projects to four and use:

```js
JSON.stringify(hierarchy.lab) ===
  JSON.stringify(['pulseblr', 'proofclock', 'gitguard', 'offline-rag'])
```

Change the record name to `work is split into three flagship studies and four lab projects`, then append inside the same browser block:

```js
const publicProjects = await page.evaluate(() =>
  ['proofclock', 'pulseblr'].map((slug) => {
    const article = document.querySelector(`[data-lab-project="${slug}"]`);
    return {
      slug,
      status: article?.getAttribute('data-project-status'),
      title: article?.querySelector('[data-project-title]')?.textContent?.trim(),
      meta: article?.querySelector('[data-project-meta]')?.textContent?.replace(/\s+/g, ' ').trim(),
      summary: article?.querySelector('[data-project-summary]')?.textContent?.replace(/\s+/g, ' ').trim(),
      outcome: article?.querySelector('[data-project-outcome]')?.textContent?.replace(/\s+/g, ' ').trim(),
      links: Object.fromEntries(
        [...(article?.querySelectorAll('a') ?? [])].map((anchor) => [
          anchor.textContent?.trim(),
          anchor.getAttribute('href'),
        ])
      ),
    };
  })
);
record(
  'ProofClock and PulseBLR expose exact healthy public links',
  JSON.stringify(publicProjects) ===
    JSON.stringify([
      {
        slug: 'proofclock',
        status: 'shipped',
        title: 'ProofClock',
        meta: 'legal deadline engine · Shipped',
        summary:
          'A human-bound statutory-clock engine that separates deterministic deadlines from optional AI extraction.',
        outcome: '110 tests · verified',
        links: {
          Source: 'https://github.com/Rahul21sai/AI-Legal',
          Live: 'https://proofclock-legal.vercel.app/',
        },
      },
      {
        slug: 'pulseblr',
        status: 'shipped',
        title: 'PulseBLR',
        meta: 'Events aggregator · Shipped',
        summary:
          'Every tech event in Bangalore, scraped, de-duplicated, auto-tagged by an LLM and pushed to you before it sells out.',
        outcome: '800+ · events tracked',
        links: {
          Source: 'https://github.com/Rahul21sai/PULSEBLR',
          Live: 'https://pulseblr-u9f1.vercel.app/',
        },
      },
    ]),
  JSON.stringify(publicProjects)
);
```

- [ ] **Step 2: Run the red browser check**

Run:

```powershell
npm run verify -- http://127.0.0.1:5173/
```

Expected: FAIL because ProofClock is absent and PulseBLR is still in progress with null links.

- [ ] **Step 3: Add the exact Project records**

Keep PulseBLR at index `04`, replace its record fields with:

```ts
status: 'shipped',
summary:
  'Every tech event in Bangalore, scraped, de-duplicated, auto-tagged by an LLM and pushed to you before it sells out.',
detail:
  'Solo build: a scraping pipeline across community sources, deterministic de-duplication, LLM topic and seniority tagging, digest email, PWA install, and Google Calendar sync. The shipped dataset has tracked 800+ events.',
outcome: { value: '800+', label: 'events tracked' },
stack: ['Next.js', 'MongoDB', 'TypeScript', 'LLM tagging', 'PWA'],
repo: 'https://github.com/Rahul21sai/PULSEBLR',
demo: 'https://pulseblr-u9f1.vercel.app/',
image: null,
```

Insert immediately after PulseBLR:

```ts
{
  slug: 'proofclock',
  index: '05',
  title: 'ProofClock',
  kind: 'legal deadline engine',
  year: '2026',
  status: 'shipped',
  summary:
    'A human-bound statutory-clock engine that separates deterministic deadlines from optional AI extraction.',
  detail:
    'Deterministic safety states, explicit coverage limits, 110 Vitest tests, and 14 Playwright runs.',
  outcome: { value: '110 tests', label: 'verified' },
  stack: ['TypeScript', 'deterministic rules', 'Vitest', 'Playwright', 'Gemini'],
  repo: 'https://github.com/Rahul21sai/AI-Legal',
  demo: 'https://proofclock-legal.vercel.app/',
  image: null,
},
```

Renumber GitGuard to `06` and Offline RAG Assistant to `07`; do not change their content.

- [ ] **Step 4: Expose status as stable test metadata**

Add stable metadata to the existing Lab article and its visible fields:

```tsx
<motion.article
  key={project.slug}
  data-lab-project={project.slug}
  data-project-status={project.status}
  variants={revealUp(reduce, 12)}
  className="grid gap-x-8 gap-y-5 py-8 md:grid-cols-12"
>
```

```tsx
<h3 data-project-title className="text-xl font-medium text-bone">{project.title}</h3>
<p data-project-meta className="mt-2 font-mono text-label uppercase text-ash">
  {project.kind} · {STATUS_COPY[project.status]}
</p>
<p data-project-summary className="max-w-measure text-ash">{project.summary}</p>
{project.outcome && (
  <p data-project-outcome className="mt-4 font-mono text-label uppercase text-amber">
    {project.outcome.value} · {project.outcome.label}
  </p>
)}
```

- [ ] **Step 5: Run the green gates and commit**

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
```

Expected: build and lint exit 0; the hierarchy and exact-link checks pass; the no-placeholder-link check remains green.

Commit:

```powershell
git add src/data/work.ts src/components/sections/ProjectLab.tsx scripts/verify.mjs
git commit -m "feat: publish ProofClock and PulseBLR links"
```

---

### Task 3: Corrected One-Page Resume Source, Generator, and PDF Verification

**Files:**
- Create: `resume/resume.html`
- Create: `scripts/build-resume.mjs`
- Create: `scripts/verify-resume.py`
- Create: `public/resume.pdf`

**Interfaces:**
- `node scripts/build-resume.mjs` reads `resume/resume.html` and overwrites only `public/resume.pdf`.
- The bundled workspace Python running `scripts/verify-resume.py [path]` defaults to `public/resume.pdf`, exits non-zero on any structural/content/privacy failure, and renders `.preview/resume-page.png` with Poppler.
- The PDF contains only `/Link` annotations for the eight required public/contact URIs; it has no form tree or document JavaScript.

- [ ] **Step 1: Add the PDF verifier first**

Create `scripts/verify-resume.py`:

```python
from __future__ import annotations

import re
import shutil
import subprocess
import sys
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
PDF = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "public" / "resume.pdf"
PREVIEW = ROOT / ".preview" / "resume-page"

EXPECTED_TEXT = (
    "Naga Sai Rahul Vudumula",
    "Bengaluru, India",
    "#17 / 3,062",
    "#62 / 1,983",
    "250 expense scenarios",
    "987 tests",
    "ProofClock",
    "110 Vitest tests",
    "14 Playwright runs",
    "PulseBLR",
    "800+ events",
    "Claude Certified Architect - Professional",
    "Claude Certified Architect - Foundations",
    "Claude Certified Developer - Foundations",
    "Claude Certified Associate - Foundations",
    "Facial emotion recognition",
    "90.2%",
    "FER2013",
)

FORBIDDEN_TEXT = (
    "15,000+",
    "Anime Character Generator",
    "95% accuracy",
    "75%",
    "1000+ concurrent users",
    "bookings by 30%",
    "ARAMBH",
    "MERN Full Stack Development Certification",
    "production-ready",
    "test-scope analysis",
    "QA engineer",
)

EXPECTED_URLS = {
    "mailto:nagasairahulvudumula@gmail.com",
    "https://www.linkedin.com/in/naga-sai-rahul-vudumula-93419524b/",
    "https://github.com/Rahul21sai",
    "https://portfolio-website-rosy-nu.vercel.app/",
    "https://github.com/Rahul21sai/AI-Legal",
    "https://proofclock-legal.vercel.app/",
    "https://github.com/Rahul21sai/PULSEBLR",
    "https://pulseblr-u9f1.vercel.app/",
}


def resolved(value):
    return value.get_object() if hasattr(value, "get_object") else value


assert PDF.exists(), f"resume missing: {PDF}"
reader = PdfReader(str(PDF))
assert len(reader.pages) == 1, f"expected one page, found {len(reader.pages)}"

page = reader.pages[0]
text = page.extract_text() or ""
compact = re.sub(r"\s+", " ", text).strip()
assert len(compact) > 2200, f"selectable text is unexpectedly short: {len(compact)} chars"
for expected in EXPECTED_TEXT:
    assert expected.casefold() in compact.casefold(), f"missing expected text: {expected}"
for forbidden in FORBIDDEN_TEXT:
    assert forbidden.casefold() not in compact.casefold(), f"stale claim present: {forbidden}"

phone = re.compile(r"(?:\+?91[\s.-]*)?[6-9](?:[\s.-]*\d){9}\b")
assert phone.search(compact) is None, "phone number must not appear in public resume"

root = resolved(reader.trailer["/Root"])
assert root.get("/AcroForm") is None, "PDF must not contain forms"
names = resolved(root.get("/Names", {}))
assert not names or names.get("/JavaScript") is None, "PDF must not contain document JavaScript"

urls = set()
for annotation_ref in page.get("/Annots", []):
    annotation = resolved(annotation_ref)
    assert annotation.get("/Subtype") == "/Link", f"unexpected annotation: {annotation.get('/Subtype')}"
    action = resolved(annotation.get("/A", {}))
    assert action.get("/S") == "/URI", f"unexpected link action: {action.get('/S')}"
    urls.add(str(action["/URI"]))
missing_urls = EXPECTED_URLS - urls
assert not missing_urls, f"missing link annotations: {sorted(missing_urls)}"

media_box = page.mediabox
width = float(media_box.width)
height = float(media_box.height)
assert abs(width - 595.28) < 1 and abs(height - 841.89) < 1, (width, height)

renderer = shutil.which("pdftoppm")
assert renderer, "pdftoppm is required to render the final PDF"
PREVIEW.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(
    [renderer, "-f", "1", "-singlefile", "-png", "-r", "160", str(PDF), str(PREVIEW)],
    check=True,
)
print(f"verified one-page resume; {len(compact)} selectable chars; {len(urls)} URL annotations")
print(f"rendered {PREVIEW}.png")
```

- [ ] **Step 2: Use the bundled PDF runtime and prove the test is red**

Run:

```powershell
& 'C:\Users\NagaSaiRahulVudumula\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts/verify-resume.py
```

Expected: FAIL with `resume missing: ...\public\resume.pdf`.

- [ ] **Step 3: Create the exact authored resume source**

Create `resume/resume.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Naga Sai Rahul Vudumula - Resume</title>
    <style>
      @page { size: A4; margin: 9mm 12mm 8mm; }
      * { box-sizing: border-box; }
      html { color: #111820; font: 9.2pt/1.22 Arial, Helvetica, sans-serif; }
      body { margin: 0; }
      header { text-align: center; }
      h1 { margin: 0; font-size: 21pt; letter-spacing: .02em; }
      h2 { margin: 6px 0 3px; border-bottom: 1px solid #4b5968; padding-bottom: 2px; font-size: 9.5pt; letter-spacing: .08em; text-transform: uppercase; }
      p { margin: 0; }
      a { color: inherit; text-decoration: none; }
      ul { margin: 2px 0 0 15px; padding: 0; }
      li { margin: 1px 0; padding-left: 1px; }
      .contact { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 10px; margin-top: 3px; font-size: 8.5pt; }
      .contact a { text-decoration: underline; text-underline-offset: 2px; }
      .summary { margin-top: 3px; }
      .entry { break-inside: avoid; margin-top: 3px; }
      .entry-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
      .entry-head strong { font-size: 9.5pt; }
      .meta { color: #4b5968; font-size: 8.4pt; white-space: nowrap; }
      .subhead { display: flex; justify-content: space-between; gap: 10px; color: #263340; font-style: italic; }
      .project-links { font-size: 8.2pt; white-space: nowrap; }
      .project-links a { text-decoration: underline; text-underline-offset: 2px; }
      .skills p { margin: 1px 0; }
      .credentials { font-size: 8.7pt; }
    </style>
  </head>
  <body>
    <header>
      <h1>Naga Sai Rahul Vudumula</h1>
      <div class="contact">
        <span>Bengaluru, India</span>
        <a href="mailto:nagasairahulvudumula@gmail.com">nagasairahulvudumula@gmail.com</a>
        <a href="https://www.linkedin.com/in/naga-sai-rahul-vudumula-93419524b/">LinkedIn</a>
        <a href="https://github.com/Rahul21sai">GitHub</a>
        <a href="https://portfolio-website-rosy-nu.vercel.app/">Portfolio</a>
      </div>
    </header>

    <section>
      <h2>Summary</h2>
      <p class="summary">Software engineer at IBM building Java/AEM platforms and AI developer tooling. Ranked #17 / 3,062 (top 1%) at HackerRank Orchestrate in September 2026 for an agent whose bounded LLM router selected evidence while deterministic Python owned every financial calculation across 250 expense scenarios, backed by 987 tests. Targeting SDE and AI engineering roles.</p>
    </section>

    <section>
      <h2>Experience</h2>
      <article class="entry">
        <div class="entry-head"><strong>IBM</strong><span class="meta">Nov 2025 - Present</span></div>
        <div class="subhead"><span>Application Developer</span><span>Bengaluru, India</span></div>
        <ul>
          <li>Built an AI-powered AEM Orchestrator that turns structured specifications into reviewable HTL and Java Sling Model drafts through Groq, Claude, and Gemini; a separate Java 11 watcher triggers Maven builds, reducing component development time by roughly 60%.</li>
          <li>Shipped two reusable Model Context Protocol workflow skills across Jira, GitHub, Figma, Slack, and AEM integrations, and led internal enablement demos.</li>
          <li>Develop full-stack AEM platform components with Java 11, HTL, Apache Sling, OSGi, and Maven against shared engineering conventions and release gates.</li>
        </ul>
      </article>
      <article class="entry">
        <div class="entry-head"><strong>Outlier</strong><span class="meta">Nov 2024 - Jun 2025</span></div>
        <div class="subhead"><span>AI / LLM Evaluator (contract)</span><span>Remote</span></div>
        <ul>
          <li>Evaluated model output for code quality, factual accuracy, and reasoning across 500+ RLHF tasks, writing adversarial prompts and structured corrections for training pipelines.</li>
        </ul>
      </article>
    </section>

    <section>
      <h2>Selected Projects</h2>
      <article class="entry">
        <div class="entry-head">
          <strong>ProofClock <span class="meta">TypeScript, deterministic rules, Gemini, Vitest, Playwright</span></strong>
          <span class="project-links"><a href="https://github.com/Rahul21sai/AI-Legal">GitHub</a> | <a href="https://proofclock-legal.vercel.app/">Live</a></span>
        </div>
        <ul>
          <li>Built a human-bound statutory-clock engine that keeps deadline rules, safety states, and coverage limits deterministic while optional Gemini extraction proposes evidence for user confirmation; verified by 110 Vitest tests and 14 Playwright runs.</li>
        </ul>
      </article>
      <article class="entry">
        <div class="entry-head">
          <strong>PulseBLR <span class="meta">Next.js, TypeScript, MongoDB, LLM tagging, PWA</span></strong>
          <span class="project-links"><a href="https://github.com/Rahul21sai/PULSEBLR">GitHub</a> | <a href="https://pulseblr-u9f1.vercel.app/">Live</a></span>
        </div>
        <ul>
          <li>Solo-built and shipped a Bengaluru tech-events platform with multi-source ingestion, deterministic de-duplication, LLM topic and seniority tagging, digest email, PWA install, and calendar sync across 800+ events.</li>
        </ul>
      </article>
    </section>

    <section class="skills">
      <h2>Technical Skills</h2>
      <p><strong>Languages:</strong> Java, Python, JavaScript, TypeScript, SQL</p>
      <p><strong>AI engineering:</strong> LLM integration, deterministic AI systems, RAG, LangChain, LlamaIndex, Model Context Protocol, TensorFlow, PyTorch</p>
      <p><strong>Backend and web:</strong> AEM, HTL, Apache Sling, OSGi, Maven, React, Next.js, Node.js, Flask, REST APIs, MongoDB, SQLite</p>
      <p><strong>Delivery:</strong> Git, GitHub, Docker, AWS, CI/CD, Vitest, Playwright, Cypress</p>
    </section>

    <section class="credentials">
      <h2>Achievements &amp; Credentials</h2>
      <ul>
        <li><strong>HackerRank Orchestrate:</strong> #17 / 3,062, September 2026; improved from #62 / 1,983, August 2026.</li>
        <li><strong>Other placements:</strong> 6th, Google PromptWars; Top 1,000, OpenAI x Outskill AI Builders Hackathon; 96.69 / 100, PromptWars challenge round.</li>
        <li><strong>Research:</strong> Best Paper, ICOECA 2024 - Facial emotion recognition with a hybrid ResNet50-VGG16 architecture, 90.2% on FER2013.</li>
        <li><strong>Anthropic:</strong> Claude Certified Architect - Professional; Architect - Foundations; Developer - Foundations; Associate - Foundations.</li>
        <li><strong>Additional credentials:</strong> Adobe AEM Sites Developer (ADO-E128), 90%; AWS Cloud Practitioner; IBM Generative &amp; Agentic AI Foundation; IBM Garage Essentials; IBM Enterprise Design Thinking Practitioner; 2026 IBMer watsonx Challenge.</li>
      </ul>
    </section>

    <section>
      <h2>Education</h2>
      <div class="entry-head"><strong>VIT-AP University</strong><span class="meta">2021 - 2025</span></div>
      <div class="subhead"><span>B.Tech, Computer Science &amp; Engineering - AI &amp; ML</span><span>CGPA 8.98 / 10</span></div>
    </section>
  </body>
</html>
```

- [ ] **Step 4: Add deterministic PDF generation**

Create `scripts/build-resume.mjs`:

```js
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'resume', 'resume.html');
const output = join(root, 'public', 'resume.pdf');
const candidates = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const executablePath = candidates.find((candidate) => existsSync(candidate));

if (!existsSync(source)) throw new Error(`Resume source not found: ${source}`);
if (!executablePath) throw new Error('No supported Chrome/Edge executable found');

mkdirSync(dirname(output), { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(source).href, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: output,
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: false,
    tagged: true,
    outline: true,
  });
  console.log(`wrote ${output}`);
} finally {
  await browser.close();
}
```

Immediately before the first PDF creation command, follow the PDF skill's artifact contract once:

```powershell
node 'C:\Users\NagaSaiRahulVudumula\.cache\codex-runtimes\codex-primary-runtime\plugins\openai-primary-runtime\plugins\pdf\skills\pdf\container_tools\mark_artifact_operation_started.mjs' --operation-kind create --expected-output-count 1 --output-format pdf
node scripts/build-resume.mjs
```

Expected: `public/resume.pdf` is created from the repository source; the two supplied source PDFs are not copied into `public/`.

- [ ] **Step 5: Prove the generated PDF is structurally and factually green**

Run:

```powershell
& 'C:\Users\NagaSaiRahulVudumula\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts/verify-resume.py
```

Expected: PASS with one page, more than 2,200 selectable characters, all eight URI annotations, no phone/form/JavaScript/stale claim, and `.preview/resume-page.png` rendered.

Open `.preview/resume-page.png` at full resolution and inspect all four edges, the Experience-to-Projects transition, the credentials list, and the Education baseline. Required visual result: no clipped line, overlapping glyph, orphaned heading, black square, or content beyond the A4 page.

- [ ] **Step 6: Reopen the final PDF and commit the source, generator, verifier, and artifact**

Run:

```powershell
& 'C:\Users\NagaSaiRahulVudumula\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts/verify-resume.py public/resume.pdf
git diff --check
```

Expected: the reopened artifact passes identically and `git diff --check` is clean.

Commit:

```powershell
git add resume/resume.html scripts/build-resume.mjs scripts/verify-resume.py public/resume.pdf
git commit -m "feat: add verified one-page public resume"
```

---

### Task 4: Nav, Mobile Menu, Contact, and Footer Resume Controls

**Files:**
- Modify: `src/data/profile.ts:126-136`
- Modify: `src/components/layout/Footer.tsx:19-42`
- Verify: `src/components/layout/Nav.tsx:159-236`
- Verify: `src/components/sections/Contact.tsx:240-284`
- Modify: `scripts/verify.mjs`

**Interfaces:**
- `contact.resume` changes from `null` to the literal `'/resume.pdf'` only after Task 3's verifier is green.
- Header desktop, mobile menu, Contact, and Footer controls all use `href={contact.resume}` and `download`; no separate URL constant is introduced.
- The Vite-served PDF response must begin with `%PDF-` and advertise `application/pdf`.

- [ ] **Step 1: Add the failing delivery and control checks**

Append before `await browser.close()` in `scripts/verify.mjs`:

```js
// ------------------------------------------------ public resume delivery
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const controls = await page.evaluate(() => ({
    nav: document.querySelectorAll('header a[href="/resume.pdf"][download]').length,
    contact: document.querySelectorAll('#contact a[href="/resume.pdf"][download]').length,
    footer: document.querySelectorAll('footer a[href="/resume.pdf"][download]').length,
  }));
  const pdf = await page.request.get(new URL('/resume.pdf', URL).href);
  const body = await pdf.body();
  record(
    'desktop Nav, Contact, and Footer expose the verified resume',
    JSON.stringify(controls) === JSON.stringify({ nav: 1, contact: 1, footer: 1 }) &&
      pdf.ok() &&
      pdf.headers()['content-type']?.startsWith('application/pdf') &&
      body.subarray(0, 5).toString() === '%PDF-',
    JSON.stringify({ controls, status: pdf.status(), type: pdf.headers()['content-type'] })
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('[aria-controls="mobile-menu"]');
  const mobileResume = await page.locator('#mobile-menu a[href="/resume.pdf"][download]').count();
  record('mobile menu exposes one verified resume control', mobileResume === 1, `${mobileResume} controls`);
  await page.close();
}
```

- [ ] **Step 2: Run the red browser check**

Run:

```powershell
npm run verify -- http://127.0.0.1:5173/
```

Expected: the PDF response is green because Task 3 created it, while both named control checks fail because `contact.resume` is still null and Footer has no resume link.

- [ ] **Step 3: Enable the single data source and add the Footer control**

In `src/data/profile.ts`, set:

```ts
resume: '/resume.pdf' as string | null,
```

In Footer's `nav[aria-label="Elsewhere"]`, insert before the Top button:

```tsx
{contact.resume && (
  <a
    href={contact.resume}
    download
    className="link-underline py-2.5 text-ash transition-colors duration-micro hover:text-bone"
  >
    Résumé
  </a>
)}
```

Keep the existing conditional links in desktop Nav, mobile Nav, and Contact unchanged; the non-null data value activates them.

- [ ] **Step 4: Run PDF, build, lint, and browser gates**

Run:

```powershell
& 'C:\Users\NagaSaiRahulVudumula\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts/verify-resume.py
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
```

Expected: PDF verification, TypeScript, lint, every prior browser check, the desktop delivery check, and the mobile menu check pass.

- [ ] **Step 5: Commit only the control activation**

```powershell
git add src/data/profile.ts src/components/layout/Footer.tsx scripts/verify.mjs
git commit -m "feat: expose verified resume downloads"
```

---

### Task 5: Focused Captures and Final Content Gate

**Files:**
- Modify: `scripts/capture.mjs`
- Generate (gitignored): `.preview/theme-{dark|light}-project-lab.png`
- Generate (gitignored): `.preview/theme-{dark|light}-achievement-spotlight.png`
- Verify (gitignored): `.preview/theme-{dark|light}-recognition.png`
- Verify (gitignored): `.preview/theme-{dark|light}-contact.png`
- Verify (gitignored): `.preview/theme-{dark|light}-footer.png`
- Verify (gitignored): `.preview/theme-{dark|light}-mobile-menu.png`
- Generate (gitignored): `.preview/resume-page.png`

**Interfaces:**
- `npm run capture -- --site-only` extends the dual-theme review matrix without fetching external project demos.
- The bundled workspace Python running `scripts/verify-resume.py` recreates the resume PNG from the actual final PDF.
- Capture artifacts remain ignored; only the deterministic capture script is committed.

- [ ] **Step 1: Prove the focused capture set is red**

Run:

```powershell
npm run capture -- --site-only
@(
  '.preview/theme-dark-project-lab.png',
  '.preview/theme-light-project-lab.png',
  '.preview/theme-dark-achievement-spotlight.png',
  '.preview/theme-light-achievement-spotlight.png'
) | ForEach-Object { "$_ = $(Test-Path $_)" }
```

Expected: all four entries report `False` because the theme capture script does not yet create the content-specific review set.

- [ ] **Step 2: Add exact desktop and mobile captures**

Inside the existing `for (const theme of THEMES)` desktop loop, immediately after the theme work screenshot and before opening a case study, insert:

```js
for (const [selector, name] of [
  ['#lab', 'project-lab'],
  ['[data-featured-achievement]', 'achievement-spotlight'],
]) {
  const target = desktop.locator(selector);
  await target.scrollIntoViewIfNeeded();
  await desktop.waitForTimeout(800);
  await target.screenshot({ path: `.preview/theme-${theme}-${name}.png` });
}
```

Do not add a second mobile-menu capture. The theme plan already captures `.preview/theme-${theme}-mobile-menu.png`; after Task 4 enables the resume, those same captures must contain the resume control.

- [ ] **Step 3: Generate and inspect every final artifact**

Run:

```powershell
& 'C:\Users\NagaSaiRahulVudumula\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts/verify-resume.py
npm run capture -- --site-only
```

Expected: the four new content captures, the existing dual-theme matrix, and the resume PNG exist. Inspect them at full size and require:

- Achievement certificate text and `#17 / 3,062` remain legible without animation.
- Featured copy has no overlap at 1440px and the remaining placement rows start below it.
- All ten credentials render with dates without clipping or an unintended horizontal scrollbar.
- ProofClock and PulseBLR each show Source and Live controls in Project Lab.
- Both theme Contact and Footer captures expose one resume control.
- Both theme mobile-menu captures expose one visible resume control and no horizontal overflow at 375px.
- Resume PNG is one complete A4 page with no clipped/overlapping content.

- [ ] **Step 4: Run the full completion gate**

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
npm run measure
& 'C:\Users\NagaSaiRahulVudumula\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts/verify-resume.py
npm run capture -- --site-only
git diff --check
git status --short
```

Expected: every command exits 0; browser checks include achievement fallback, exact credentials, public project URLs, PDF delivery, and all four resume controls; pixel contrast remains green; `git status` shows only intended tracked work plus the user's unstaged `AGENTS.md`.

- [ ] **Step 5: Commit the deterministic capture coverage**

```powershell
git add scripts/capture.mjs
git commit -m "test: capture achievement and resume delivery"
```

Do not stage `.preview/` or `AGENTS.md`.
