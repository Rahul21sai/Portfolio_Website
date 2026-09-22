# Standards, Code-Only License, and Original Branding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a code-only MIT grant, engineering standards, third-party notices, local policy pages, accurate package metadata, original RV application icons, provenance-safe ReviewMind media, and discoverable footer links.

**Architecture:** Keep repository Markdown files canonical and serve deliberately duplicated static policy pages from `public/` so they work on localhost and Vercel without a router. Extend the existing Playwright verifier with filesystem and browser contracts, generate PNG application icons from one authored SVG source, and make ReviewMind fail closed to its existing authored diagram unless a product-specific heading proves a capture is real.

**Tech Stack:** Vite 5, React 18, strict TypeScript, Tailwind CSS 3, Playwright Core, static HTML/CSS, SVG, PNG.

**Spec:** `docs/superpowers/specs/2026-09-22-portfolio-theme-credentials-standards-design.md`

## Global Constraints

- Execute this plan after `2026-09-22-dual-theme-system.md` and `2026-09-22-achievements-resume-github.md`; preserve their theme matrix, resume controls, captures, and verifier additions.
- The MIT grant applies only to original portfolio source code authored by Naga Sai Rahul Vudumula; personal content, media, trademarks, fonts, libraries, screenshots, resumes, and certificates remain outside that grant.
- Preserve the standard MIT license text verbatim and use copyright `2026 Naga Sai Rahul Vudumula`.
- `public/license.txt` must byte-for-byte match the canonical root `LICENSE` after LF normalization.
- `public/coding-standards.html` must be standalone, use no JavaScript, work before any GitHub push, and follow `prefers-color-scheme` with the portfolio light and dark colors.
- Keep `package.json.private` equal to `true`; add metadata without changing any dependency name or version.
- Footer labels are exactly `Engineering standards` and `Code: MIT`.
- Original application assets are exactly `public/favicon.svg`, `public/icon-192.png`, and `public/icon-512.png`; inherited `favicon.ico`, `logo192.png`, and `logo512.png` must not remain.
- The RV monogram uses page `#08080A`, foreground `#F4F1EA`, and signal `#E8A33D`, and contains no third-party logo.
- The known Render loading-screen PNG is not product media. Until a human verifies a candidate containing the ReviewMind product heading, `projects.reviewmind.image` remains `null` and the authored review-loop diagram renders.
- Do not add a license dependency, icon library, Markdown renderer, router, SPA rewrite, or network request to a policy page.
- Automated browser checks must not send Formspree messages or depend on a third-party deployment being available.
- Do not modify or stage the user's untracked `AGENTS.md`.

## File Map

- **`LICENSE`** — the unmodified standard MIT text; scope exclusions live in README and THIRD_PARTY_NOTICES.
- **`CODING_STANDARDS.md`** — canonical engineering rules and release gates.
- **`THIRD_PARTY_NOTICES.md`** — font, runtime, build, and asset rights.
- **`public/license.txt`** — local byte-equivalent copy of `LICENSE`.
- **`public/coding-standards.html`** — standalone, system-aware policy page.
- **`package.json` / `package-lock.json`** — private package plus MIT, repository, and homepage metadata.
- **`src/data/profile.ts`** — typed local policy URLs through `policies.standards` and `policies.license`.
- **`src/components/layout/Footer.tsx`** — exact policy link labels.
- **`public/favicon.svg`** — canonical original RV artwork.
- **`public/icon-192.png` / `public/icon-512.png`** — generated PWA icons.
- **`public/manifest.json` / `index.html`** — only the new original icon references.
- **`scripts/capture.mjs`** — deterministic icon generation, provenance-gated ReviewMind candidate, and final policy/footer captures.
- **`src/data/work.ts` / `src/components/ui/ProjectVisual.tsx`** — null production image and explicit authored fallback state.
- **`scripts/verify.mjs`** — filesystem, route, footer, brand, and media-provenance contracts.
- **`README.md` / `CLAUDE.md`** — public licensing, standards, branding, capture, and count-independent verifier documentation.

## Execution Preflight

- [ ] Confirm the branch and preserve unrelated work.

Run:

```powershell
git branch --show-current
git status --short
```

Expected: branch `redesign/editorial-2026-08`; the untracked `AGENTS.md` remains unstaged.

- [ ] Start one Vite server and keep it running for all red/green browser cycles.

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

Expected: build and lint succeed; record the current verifier total and confirm every baseline check passes.

---

### Task 1: Canonical policy documents and local policy pages

**Files:**
- Create: `LICENSE`
- Create: `CODING_STANDARDS.md`
- Create: `THIRD_PARTY_NOTICES.md`
- Create: `public/license.txt`
- Create: `public/coding-standards.html`
- Modify: `scripts/verify.mjs`

**Interfaces:**
- Produces: direct routes `GET /license.txt` and `GET /coding-standards.html`.
- Produces: canonical section names `Type safety and data`, `Semantics and accessibility`, `Tokens and themes`, `Motion and the Build Engine`, `Privacy and automation`, and `Required gates`.
- Consumes: existing `record(name: string, pass: boolean, detail?: string)` in `scripts/verify.mjs`.

- [ ] **Step 1: Add safe repository-file helpers and five failing policy checks.**

Change the filesystem import and add these helpers immediately after `record`:

```js
import { existsSync, readFileSync } from 'node:fs';

const repoFile = (path) => new globalThis.URL(`../${path}`, import.meta.url);
const normalizeText = (value) => value.replace(/\r\n/g, '\n');
function readRepoText(path) {
  try {
    return normalizeText(readFileSync(repoFile(path), 'utf8'));
  } catch {
    return null;
  }
}

const MIT_BODY = `MIT License

Copyright (c) 2026 Naga Sai Rahul Vudumula

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

const policyDocs = {
  license: readRepoText('LICENSE'),
  standards: readRepoText('CODING_STANDARDS.md'),
  notices: readRepoText('THIRD_PARTY_NOTICES.md'),
};

record(
  'root policy documents exist',
  Object.values(policyDocs).every((value) => typeof value === 'string' && value.length > 0),
  Object.entries(policyDocs)
    .filter(([, value]) => !value)
    .map(([name]) => name)
    .join(', ') || 'LICENSE, CODING_STANDARDS.md, THIRD_PARTY_NOTICES.md'
);

record(
  'LICENSE is the unmodified standard MIT grant',
  policyDocs.license === `${MIT_BODY}\n`,
  policyDocs.license ? 'exact MIT body' : 'LICENSE missing'
);

const requiredStandards = [
  'strict TypeScript',
  'null means omit',
  'WCAG AA',
  'prefers-reduced-motion',
  'one live Canvas',
  'private IBM or client material',
  'intercepted',
  'npm run build',
  'npm run lint',
  'npm run verify',
  'npm run measure',
];
record(
  'standards and notices preserve engineering and upstream-rights contracts',
  requiredStandards.every((value) => policyDocs.standards?.includes(value)) &&
    policyDocs.notices?.includes('SIL Open Font License 1.1') &&
    policyDocs.notices?.includes('React Three Fiber') &&
    policyDocs.notices?.includes('upstream licenses remain in force'),
  'required standards and third-party license families'
);
```

After `const browser = await chromium.launch(...)`, add route and system-theme checks:

```js
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const licenseResponse = await page.request.get(
    new globalThis.URL('/license.txt', URL).href
  );
  const publicLicense = normalizeText(await licenseResponse.text());
  const standardsResponse = await page.goto(
    new globalThis.URL('/coding-standards.html', URL).href,
    { waitUntil: 'domcontentloaded' }
  );
  const policyPage = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector('h1')?.textContent?.trim(),
    sections: [...document.querySelectorAll('main section h2')].map((heading) =>
      heading.textContent?.trim()
    ),
    home: document.querySelector('a[href="/"]')?.textContent?.trim(),
  }));
  record(
    'local policy routes match their canonical scope',
    licenseResponse.ok() &&
      publicLicense === policyDocs.license &&
      standardsResponse?.ok() === true &&
      policyPage.title === 'Engineering Standards — Naga Sai Rahul Vudumula' &&
      policyPage.h1 === 'Engineering standards' &&
      JSON.stringify(policyPage.sections) === JSON.stringify([
        'Type safety and data',
        'Semantics and accessibility',
        'Tokens and themes',
        'Motion and the Build Engine',
        'Privacy and automation',
        'Required gates',
      ]) &&
      policyPage.home === 'Back to portfolio',
    JSON.stringify(policyPage)
  );
  await page.close();
}

async function policyPalette(colorScheme) {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    colorScheme,
  });
  await page.goto(new globalThis.URL('/coding-standards.html', URL).href, {
    waitUntil: 'domcontentloaded',
  });
  const palette = await page.evaluate(() => {
    const style = getComputedStyle(document.body);
    return { background: style.backgroundColor, color: style.color };
  });
  await page.close();
  return palette;
}
const policyLight = await policyPalette('light');
const policyDark = await policyPalette('dark');
record(
  'standalone standards page follows the system color scheme',
  policyLight.background === 'rgb(244, 247, 249)' &&
    policyLight.color === 'rgb(17, 24, 32)' &&
    policyDark.background === 'rgb(8, 8, 10)' &&
    policyDark.color === 'rgb(244, 241, 234)',
  JSON.stringify({ light: policyLight, dark: policyDark })
);
```

- [ ] **Step 2: Run the verifier and confirm the intended red state.**

Run:

```powershell
npm run verify -- http://127.0.0.1:5173/
```

Expected: the five new checks fail because the repository documents and local pages do not exist; every pre-existing check remains green.

- [ ] **Step 3: Create the unmodified `LICENSE` and copy the same bytes to `public/license.txt`.**

Use this exact content in both files, including the untouched MIT block:

```text
MIT License

Copyright (c) 2026 Naga Sai Rahul Vudumula

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

- [ ] **Step 4: Create `CODING_STANDARDS.md`.**

```markdown
# Coding Standards

These standards apply to original portfolio source code in this repository.

## Type safety and data

- Keep TypeScript strict. `noUnusedLocals` and `noUnusedParameters` remain build failures.
- Public facts and links live in typed modules under `src/data/`; components render that data instead of duplicating it.
- `null` means omit an unavailable control. Never substitute `#`, an empty string, or a known-dead URL.
- Derive counts and labels from their source data instead of maintaining parallel literals.

## Semantics and accessibility

- Every section has an `h1` or `h2`, and heading levels do not skip.
- All interactive behavior works with a keyboard, has a visible focus indicator, and clears the fixed header when focused or targeted.
- Body text, labels, signal text, controls, and focus indicators meet WCAG AA contrast in both themes.
- Controls expose names and state through native semantics or ARIA; labels describe actions rather than color alone.

## Tokens and themes

- Semantic colors remain synchronized between `tailwind.config.js` and `src/design/tokens.css`.
- Dark uses page `#08080A`, foreground `#F4F1EA`, and signal `#E8A33D`; light uses page `#F4F7F9`, foreground `#111820`, and signal `#8B5200`.
- New UI uses semantic tokens, not isolated hex colors. Amber is a signal, not decoration.
- Component classes live in `@layer components` so utilities can override them.

## Motion and the Build Engine

- Every animation honors `prefers-reduced-motion`; the reduced path renders useful static content.
- The site has one live Canvas. It is lazy, desktop-only, capped at DPR 2, and unmounted when unavailable or out of scope rather than hidden with CSS.
- `useFrame` reads mutable refs rather than React state, and a demand loop explicitly calls `invalidate()`.
- Build Engine changes preserve the static fallback, geometry disposal, inert scene layer, and measured text contrast.

## Privacy and automation

- Do not publish private IBM or client material, repositories, endpoints, ticket identifiers, colleague names, screenshots, or operational workflow.
- Public claims distinguish authored engineering from work that Rahul only verified.
- Automated contact checks use intercepted Formspree requests; test data never reaches the public endpoint.
- External demo capture requires a product-specific readiness signal and fails closed to authored media.

## Required gates

Run all of these against a live development server before completion:

```bash
npm run build
npm run lint
npm run verify
npm run measure
npm run capture -- --site-only
```

Inspect the generated review captures. A green command is not evidence when the user-visible result is wrong.
```

- [ ] **Step 5: Create `THIRD_PARTY_NOTICES.md`.**

```markdown
# Third-Party Notices

The repository's MIT grant covers only original portfolio source code. Third-party software, fonts, trademarks, screenshots, and other assets retain their own terms.

## Fonts

The subset files `public/fonts/geist-sans-var.woff2` and `public/fonts/geist-mono-var.woff2` are from the Geist type family and remain available under the SIL Open Font License 1.1. They are not relicensed by this repository.

## Runtime libraries

- React and React DOM — upstream MIT license.
- React Three Fiber — upstream MIT license.
- Three.js — upstream MIT license.
- Framer Motion — upstream MIT license.
- Lenis (`@studio-freight/lenis`) — upstream MIT license.

## Build and development dependencies

Vite, TypeScript, Tailwind CSS, PostCSS, Autoprefixer, ESLint, Playwright Core, type declarations, and their transitive dependencies remain under their upstream licenses. The exact installed dependency graph is recorded in `package-lock.json`; those upstream licenses remain in force.

## Content, media, and marks

Resumes, certificates, biography and case-study copy, achievement media, screenshots, and personal branding are not covered by the repository's MIT grant. IBM, HackerRank, Anthropic, AWS, Adobe, Render, GitHub, and other names or marks belong to their respective owners.
```

- [ ] **Step 6: Create the complete standalone `public/coding-standards.html`.**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>Engineering Standards — Naga Sai Rahul Vudumula</title>
    <style>
      :root {
        color-scheme: light dark;
        --page: #f4f7f9;
        --surface: #e8edf1;
        --text: #111820;
        --muted: #4b5968;
        --signal: #8b5200;
        --line: rgb(17 24 32 / 16%);
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --page: #08080a;
          --surface: #121215;
          --text: #f4f1ea;
          --muted: #8a8681;
          --signal: #e8a33d;
          --line: rgb(244 241 234 / 16%);
        }
      }
      * { box-sizing: border-box; }
      html { background: var(--page); }
      body {
        margin: 0;
        background: var(--page);
        color: var(--text);
        font: 16px/1.7 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      a { color: var(--signal); text-underline-offset: 0.22em; }
      a:focus-visible { outline: 2px solid var(--signal); outline-offset: 4px; }
      main { width: min(100% - 2rem, 76rem); margin: 0 auto; padding: 4rem 0 6rem; }
      header { max-width: 54rem; padding-bottom: 3rem; border-bottom: 1px solid var(--line); }
      .eyebrow {
        margin: 0 0 1rem;
        color: var(--signal);
        font: 700 0.75rem/1.4 ui-monospace, SFMono-Regular, Consolas, monospace;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      h1 { margin: 0; font-size: clamp(2.7rem, 8vw, 6.5rem); line-height: 0.96; letter-spacing: -0.055em; }
      .lede { max-width: 46rem; margin: 1.5rem 0 0; color: var(--muted); font-size: 1.125rem; }
      .grid { display: grid; gap: 1rem; margin-top: 2rem; }
      section { padding: 1.5rem; border: 1px solid var(--line); background: var(--surface); }
      h2 { margin: 0 0 0.75rem; font-size: 1.25rem; }
      ul { margin: 0; padding-left: 1.25rem; }
      li + li { margin-top: 0.45rem; }
      code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
      footer { display: flex; flex-wrap: wrap; gap: 1.25rem; margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid var(--line); }
      @media (min-width: 760px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    </style>
  </head>
  <body>
    <main>
      <header>
        <p class="eyebrow">Public engineering policy</p>
        <h1>Engineering standards</h1>
        <p class="lede">The contracts used to keep this portfolio truthful, accessible, performant, and safe to change.</p>
      </header>
      <div class="grid">
        <section><h2>Type safety and data</h2><ul><li>Keep strict TypeScript, including unused-local and unused-parameter failures.</li><li>Keep public claims and links in typed data modules.</li><li><code>null</code> means omit an unavailable control; never render a placeholder link.</li><li>Derive counts from source data.</li></ul></section>
        <section><h2>Semantics and accessibility</h2><ul><li>Preserve heading order, keyboard behavior, visible focus, and fixed-header clearance.</li><li>Meet WCAG AA contrast in both themes.</li><li>Expose control names and state through native semantics or ARIA.</li></ul></section>
        <section><h2>Tokens and themes</h2><ul><li>Keep Tailwind and CSS semantic tokens synchronized.</li><li>Use the approved page, surface, text, line, and signal roles.</li><li>Use amber as a signal and keep component rules overrideable.</li></ul></section>
        <section><h2>Motion and the Build Engine</h2><ul><li>Honor <code>prefers-reduced-motion</code> with useful static output.</li><li>Keep one lazy desktop Canvas and unmount it when unavailable.</li><li>Preserve the authored fallback, resource disposal, inert scene layer, and measured contrast.</li></ul></section>
        <section><h2>Privacy and automation</h2><ul><li>Do not publish private IBM or client material.</li><li>Distinguish authored work from work Rahul verified.</li><li>Intercept external requests in automation.</li><li>Require product-specific readiness before external-demo capture.</li></ul></section>
        <section><h2>Required gates</h2><ul><li><code>npm run build</code></li><li><code>npm run lint</code></li><li><code>npm run verify</code></li><li><code>npm run measure</code></li><li><code>npm run capture -- --site-only</code> plus visual inspection</li></ul></section>
      </div>
      <footer><a href="/">Back to portfolio</a><a href="/license.txt">Read the code license</a></footer>
    </main>
  </body>
</html>
```

- [ ] **Step 7: Run the green checks and commit only Task 1 files.**

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
git add LICENSE CODING_STANDARDS.md THIRD_PARTY_NOTICES.md public/license.txt public/coding-standards.html scripts/verify.mjs
git commit -m "docs: publish code license and engineering standards"
```

Expected: build and lint succeed; every baseline and policy check passes; the commit contains no `AGENTS.md`.

---

### Task 2: Package metadata and footer policy links

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/data/profile.ts`
- Modify: `src/components/layout/Footer.tsx`
- Modify: `scripts/verify.mjs`

**Interfaces:**
- Produces: `policies: { readonly standards: '/coding-standards.html'; readonly license: '/license.txt' }`.
- Consumes: `policies.standards` and `policies.license` only in `Footer`.
- Preserves: `contact.resume` and all existing resume rendering behavior.

- [ ] **Step 1: Add two failing metadata and footer checks.**

Place the package check beside the Task 1 filesystem checks:

```js
const packageJson = JSON.parse(readRepoText('package.json') ?? '{}');
const packageLock = JSON.parse(readRepoText('package-lock.json') ?? '{}');
record(
  'private package publishes exact license repository and homepage metadata',
  packageJson.private === true &&
    packageJson.license === 'MIT' &&
    packageJson.repository === 'https://github.com/Rahul21sai/Portfolio_Website' &&
    packageJson.homepage === 'https://portfolio-website-rosy-nu.vercel.app/' &&
    packageLock.packages?.['']?.license === 'MIT',
  JSON.stringify({
    private: packageJson.private,
    license: packageJson.license,
    repository: packageJson.repository,
    homepage: packageJson.homepage,
    lockLicense: packageLock.packages?.['']?.license,
  })
);
```

Add this browser block after the no-dead-links check:

```js
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const links = await page.evaluate(() =>
    [...document.querySelectorAll('footer nav[aria-label="Repository policies"] a')].map((link) => ({
      label: link.textContent?.trim(),
      href: link.getAttribute('href'),
      target: link.getAttribute('target'),
    }))
  );
  record(
    'footer exposes local engineering standards and code license',
    JSON.stringify(links) === JSON.stringify([
      { label: 'Engineering standards', href: '/coding-standards.html', target: null },
      { label: 'Code: MIT', href: '/license.txt', target: null },
    ]),
    JSON.stringify(links)
  );
  await page.close();
}
```

- [ ] **Step 2: Run the verifier and confirm both new checks fail.**

Run:

```powershell
npm run verify -- http://127.0.0.1:5173/
```

Expected: failures are `private package publishes exact license repository and homepage metadata` and `footer exposes local engineering standards and code license`.

- [ ] **Step 3: Add exact package metadata without changing dependencies.**

Add these keys after `version` in `package.json`:

```json
"license": "MIT",
"repository": "https://github.com/Rahul21sai/Portfolio_Website",
"homepage": "https://portfolio-website-rosy-nu.vercel.app/",
```

Add only this root-package key after `version` inside `package-lock.json.packages[""]`:

```json
"license": "MIT",
```

Run `git diff -- package.json package-lock.json` and confirm no dependency or resolved-version line changed.

- [ ] **Step 4: Export the typed local policy URLs.**

Add after `contact` in `src/data/profile.ts`:

```ts
export const policies = {
  standards: '/coding-standards.html',
  license: '/license.txt',
} as const;
```

- [ ] **Step 5: Render the two policy links in the footer.**

Change the import to:

```ts
import { identity, contact, policies } from '../../data/profile';
```

Replace the current final metadata row with:

```tsx
<div className="readable mt-14 grid gap-5 border-t border-line pt-6 font-mono text-label uppercase text-ash sm:grid-cols-[1fr_auto] sm:items-end">
  <span>
    © {new Date().getFullYear()} {identity.name}
  </span>
  <nav
    aria-label="Repository policies"
    className="flex flex-wrap gap-x-6 gap-y-2 sm:justify-end"
  >
    <a
      href={policies.standards}
      className="link-underline py-2.5 transition-colors duration-micro hover:text-bone"
    >
      Engineering standards
    </a>
    <a
      href={policies.license}
      className="link-underline py-2.5 transition-colors duration-micro hover:text-bone"
    >
      Code: MIT
    </a>
  </nav>
  <span className="sm:col-span-2 sm:text-right">{identity.location}</span>
</div>
```

- [ ] **Step 6: Run the green checks and commit only Task 2 files.**

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
git add package.json package-lock.json src/data/profile.ts src/components/layout/Footer.tsx scripts/verify.mjs
git commit -m "feat: expose repository policies in the footer"
```

Expected: every verifier check passes; footer links wrap at 375px with no overflow.

---

### Task 3: Original RV favicon and PWA icons

**Files:**
- Create: `public/favicon.svg`
- Create: `public/icon-192.png`
- Create: `public/icon-512.png`
- Delete: `public/favicon.ico`
- Delete: `public/logo192.png`
- Delete: `public/logo512.png`
- Modify: `public/manifest.json`
- Modify: `index.html`
- Modify: `scripts/capture.mjs`
- Modify: `scripts/verify.mjs`

**Interfaces:**
- Produces: one canonical vector source at `/favicon.svg` and exact generated PNG dimensions 192x192 and 512x512.
- Produces: manifest icon URLs `/favicon.svg`, `/icon-192.png`, and `/icon-512.png`.
- Consumes: the existing local Vite server in `scripts/capture.mjs`; no rasterizer dependency is added.

- [ ] **Step 1: Add two failing original-brand checks.**

Add these helpers beside `readRepoText`:

```js
function readRepoBytes(path) {
  try {
    return readFileSync(repoFile(path));
  } catch {
    return null;
  }
}
function pngDimensions(bytes) {
  if (!bytes || bytes.length < 24 || bytes.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}
```

Add these checks with the other filesystem checks:

```js
const faviconSvg = readRepoText('public/favicon.svg');
const icon192 = pngDimensions(readRepoBytes('public/icon-192.png'));
const icon512 = pngDimensions(readRepoBytes('public/icon-512.png'));
record(
  'original RV assets replace inherited framework branding',
  faviconSvg?.includes('<title>RV monogram</title>') === true &&
    ['#08080A', '#F4F1EA', '#E8A33D'].every((color) => faviconSvg.includes(color)) &&
    JSON.stringify(icon192) === JSON.stringify({ width: 192, height: 192 }) &&
    JSON.stringify(icon512) === JSON.stringify({ width: 512, height: 512 }) &&
    !existsSync(repoFile('public/favicon.ico')) &&
    !existsSync(repoFile('public/logo192.png')) &&
    !existsSync(repoFile('public/logo512.png')),
  JSON.stringify({ icon192, icon512 })
);

const manifest = JSON.parse(readRepoText('public/manifest.json') ?? '{}');
const indexHtml = readRepoText('index.html') ?? '';
record(
  'document and manifest reference only RV application icons',
  JSON.stringify(manifest.icons) === JSON.stringify([
    { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  ]) &&
    indexHtml.includes('<link rel="icon" type="image/svg+xml" href="/favicon.svg" />') &&
    indexHtml.includes('<link rel="apple-touch-icon" sizes="192x192" href="/icon-192.png" />') &&
    !/(favicon\.ico|logo192\.png|logo512\.png)/.test(indexHtml),
  JSON.stringify(manifest.icons)
);
```

- [ ] **Step 2: Run the verifier and confirm the two original-brand checks fail.**

Run:

```powershell
npm run verify -- http://127.0.0.1:5173/
```

Expected: both new brand checks fail against the CRA-era filenames.

- [ ] **Step 3: Create the canonical `public/favicon.svg`.**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="title">
  <title id="title">RV monogram</title>
  <rect width="512" height="512" rx="96" fill="#08080A" />
  <path fill="#F4F1EA" d="M72 96h142c73 0 116 38 116 101 0 43-22 76-62 91l72 128h-72l-62-116h-70v116H72V96Zm64 58v90h72c38 0 57-15 57-45 0-31-19-45-57-45h-72Z" />
  <path fill="#E8A33D" d="M292 96h67l43 229 43-229h67l-72 320h-76L292 96Z" />
</svg>
```

- [ ] **Step 4: Generate the two PNGs from the SVG in `scripts/capture.mjs`.**

Insert after browser launch and before OG capture:

```js
async function writeBrandIcon(size) {
  const page = await browser.newPage({
    viewport: { width: size, height: size },
    deviceScaleFactor: 1,
  });
  await page.goto(`${BASE}/favicon.svg`, { waitUntil: 'load', timeout: 30_000 });
  await page.addStyleTag({
    content:
      `html,body{margin:0;width:${size}px;height:${size}px;overflow:hidden}` +
      `svg{display:block;width:${size}px!important;height:${size}px!important}`,
  });
  await page.screenshot({ path: `public/icon-${size}.png`, omitBackground: true });
  console.log(`wrote public/icon-${size}.png (${size}x${size})`);
  await page.close();
}

for (const size of [192, 512]) await writeBrandIcon(size);
```

Run:

```powershell
npm run capture -- --site-only
```

Expected: logs confirm both exact sizes and the two PNG files are created.

- [ ] **Step 5: Replace every inherited icon reference.**

Use this exact `icons` array in `public/manifest.json`:

```json
"icons": [
  { "src": "/favicon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any" },
  { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
  { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" }
]
```

Replace the existing icon comments and links in `index.html` with:

```html
<!-- Original RV monogram; PNG sizes are generated from this SVG by `npm run capture`. -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="apple-touch-icon" sizes="192x192" href="/icon-192.png" />
<link rel="manifest" href="/manifest.json" />
```

Delete the inherited assets:

```powershell
git rm public/favicon.ico public/logo192.png public/logo512.png
```

- [ ] **Step 6: Run the green checks, inspect both PNGs, and commit Task 3.**

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
git add public/favicon.svg public/icon-192.png public/icon-512.png public/manifest.json index.html scripts/capture.mjs scripts/verify.mjs
git commit -m "feat: replace framework branding with RV icons"
```

Expected: every verifier check passes; both PNGs show the same RV paths as the SVG at their native sizes.

---

### Task 4: ReviewMind product-capture provenance and authored fallback

**Files:**
- Modify: `scripts/capture.mjs`
- Modify: `src/data/work.ts`
- Modify: `src/components/ui/ProjectVisual.tsx`
- Modify: `scripts/verify.mjs`
- Delete: `public/work/reviewmind.png`

**Interfaces:**
- Produces: optional review-only `.preview/reviewmind-product.png` only after a visible heading matching `/ReviewMind/i` and after the Render interstitial text is absent.
- Produces: `projects.find(({ slug }) => slug === 'reviewmind')?.image === null` for the shipped site.
- Produces: `data-project-visual-fallback="review-loop"` whenever no trusted image is rendered.
- Does not produce: a committed or automatically promoted external product screenshot.

- [ ] **Step 1: Add the failing source-provenance check and strengthen the existing visual check.**

Add this filesystem check:

```js
const captureSource = readRepoText('scripts/capture.mjs') ?? '';
record(
  'ReviewMind capture requires product readiness and cannot auto-publish',
  captureSource.includes("readyHeading: /ReviewMind/i") &&
    captureSource.includes("output: '.preview/reviewmind-product.png'") &&
    captureSource.includes('/SERVICE WAKING UP|APPLICATION LOADING/i') &&
    !captureSource.includes('waitForTimeout(4000)') &&
    !existsSync(repoFile('public/work/reviewmind.png')),
  'heading gate, interstitial rejection, preview-only output, no public loading capture'
);
```

Replace the existing ReviewMind error-dispatch portion of the project-visual block with:

```js
const reviewState = await page.evaluate(() => {
  const visual = document.querySelector('[data-project-visual="review-loop"]');
  return {
    images: visual?.querySelectorAll('img').length ?? 0,
    fallback: visual
      ?.querySelector('.project-visual-diagram')
      ?.getAttribute('data-project-visual-fallback'),
  };
});
record(
  'ReviewMind uses the authored loop when verified product media is unavailable',
  reviewState.images === 0 && reviewState.fallback === 'review-loop',
  JSON.stringify(reviewState)
);
```

This replaces one existing `record` call, so the verifier total increases by one, not two.

- [ ] **Step 2: Run the verifier and confirm the provenance checks fail.**

Run:

```powershell
npm run verify -- http://127.0.0.1:5173/
```

Expected: the committed loading-screen PNG, fixed four-second delay, and current image URL fail the new contracts.

- [ ] **Step 3: Set the ReviewMind production image to the explicit safe fallback and expose its state.**

In `src/data/work.ts`, replace the capture comment and image value with:

```ts
// External capture is review-only until a product-specific heading is confirmed.
image: null,
```

In `ProjectVisual.tsx`, add:

```ts
const showFallback = !useImage;
```

and change the diagram attribute to:

```tsx
data-project-visual-fallback={showFallback ? study.visual : undefined}
```

Delete the invalid artifact:

```powershell
git rm public/work/reviewmind.png
```

- [ ] **Step 4: Replace the fixed-delay demo capture with an exact readiness contract.**

Change the filesystem import to:

```js
import { existsSync, mkdirSync, rmSync } from 'node:fs';
```

Replace `DEMOS` and its loop with:

```js
const DEMOS = [
  {
    slug: 'reviewmind',
    url: 'https://reviewmind-cul5.onrender.com/',
    readyHeading: /ReviewMind/i,
    output: '.preview/reviewmind-product.png',
    timeout: 120_000,
  },
];

if (!siteOnly) {
  for (const demo of DEMOS) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
    rmSync(demo.output, { force: true });
    try {
      await page.goto(demo.url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
      await page
        .getByRole('heading', { name: demo.readyHeading })
        .first()
        .waitFor({ state: 'visible', timeout: demo.timeout });
      const visibleText = await page.locator('body').innerText();
      if (/SERVICE WAKING UP|APPLICATION LOADING/i.test(visibleText)) {
        throw new Error('Render interstitial still visible after product heading');
      }
      await page.screenshot({
        path: demo.output,
        clip: { x: 0, y: 0, width: 1440, height: 1080 },
      });
      console.log(`wrote review-only ${demo.output}`);
    } catch (error) {
      rmSync(demo.output, { force: true });
      console.log(`skipped ${demo.slug}: ${String(error).split('\n')[0]}`);
    } finally {
      await page.close();
    }
  }
}
```

- [ ] **Step 5: Run the green verifier, exercise both capture outcomes, and commit Task 4.**

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
npm run capture
```

Expected: every verifier check passes. Capture either writes `.preview/reviewmind-product.png` after the ReviewMind heading appears or logs `skipped reviewmind` and leaves no candidate. In both outcomes the shipped site renders the authored loop because `image` is `null`.

If the candidate exists, inspect it and confirm that it contains the ReviewMind product rather than `Render`, `SERVICE WAKING UP`, or `APPLICATION LOADING`. Do not copy it into `public/work/` in this task.

Commit:

```powershell
git add scripts/capture.mjs src/data/work.ts src/components/ui/ProjectVisual.tsx scripts/verify.mjs
git commit -m "fix: fail closed on ReviewMind capture provenance"
```

Expected: the removed `public/work/reviewmind.png` is included by `git add`'s tracked deletion; `AGENTS.md` is not staged.

---

### Task 5: Documentation, review captures, and completion gates

**Files:**
- Modify: `scripts/capture.mjs`
- Modify: `README.md`
- Modify: `CLAUDE.md`
- Verify: `.preview/theme-dark-footer.png` and `.preview/theme-light-footer.png` (gitignored)
- Generate: `.preview/coding-standards-light.png` (gitignored)
- Generate: `.preview/coding-standards-dark.png` (gitignored)
- Generate: `.preview/license.png` (gitignored)

**Interfaces:**
- Produces: three deterministic local-policy images and reuses the dual-theme footer captures.
- Documents: `npm run verify` as the complete count-independent licensing/capture gate.
- Preserves: `npm run capture -- --site-only` as a network-independent completion command.

- [ ] **Step 1: Add exact standalone policy captures.**

Before `await browser.close()`, add:

```js
async function capturePolicyPage(path, output, colorScheme) {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 900 },
    colorScheme,
  });
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.screenshot({ path: output, fullPage: true });
  await page.close();
}

await capturePolicyPage(
  '/coding-standards.html',
  '.preview/coding-standards-light.png',
  'light'
);
await capturePolicyPage(
  '/coding-standards.html',
  '.preview/coding-standards-dark.png',
  'dark'
);
await capturePolicyPage('/license.txt', '.preview/license.png', 'light');
```

- [ ] **Step 2: Update `README.md` with exact public contracts.**

Change the verifier line to avoid a manually maintained count:

```markdown
npm run verify    # real-browser and repository-contract checks
```

Replace the ReviewMind imagery paragraph with:

```markdown
`ProjectVisual` gives each flagship its own authored architecture: the AEM generation pipeline, ReviewMind's feedback loop, and WanderlustAI's grounded itinerary. ReviewMind intentionally uses the authored loop in production. The capture script writes only a review candidate after a visible ReviewMind heading replaces Render's cold-start interstitial; it never auto-publishes that external screenshot.
```

Add before `## Docs`:

```markdown
## License and engineering policy

Original portfolio source code is MIT-licensed; biography and case-study copy, resumes, certificates, personal branding, achievement media, screenshots, fonts, third-party libraries/assets, and third-party trademarks are outside that grant. See [`LICENSE`](LICENSE) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

The repository's change contracts live in [`CODING_STANDARDS.md`](CODING_STANDARDS.md). The same scope is available locally at `/coding-standards.html` and `/license.txt`, linked from the footer before any GitHub deployment exists.

Application branding is an original RV monogram. `public/favicon.svg` is the canonical artwork; `npm run capture -- --site-only` regenerates the committed 192px and 512px PNGs without adding a rasterizer dependency.
```

Add the current design spec and this plan to the Docs list:

```markdown
- `docs/superpowers/specs/2026-09-22-portfolio-theme-credentials-standards-design.md` — approved theme, credentials, resume, and standards design
- `docs/superpowers/plans/2026-09-22-standards-license-branding.md` — code-license, policy, branding, and capture-provenance implementation
```

- [ ] **Step 3: Update `CLAUDE.md` with exact maintenance invariants.**

Remove hardcoded verifier totals from command/documentation prose, then add before `## Deploy`:

```markdown
## License, standards and original branding

`LICENSE` applies MIT only to original portfolio source code. Personal copy/media, resumes, certificates, screenshots, fonts, third-party libraries/assets, and trademarks remain outside that grant; `public/license.txt` must stay byte-equivalent. `CODING_STANDARDS.md` is canonical, while `public/coding-standards.html` is the standalone system-light/dark local page. Footer URLs come from `policies` in `src/data/profile.ts`.

`public/favicon.svg` is the canonical original RV mark. `scripts/capture.mjs` renders `icon-192.png` and `icon-512.png`; do not restore `favicon.ico`, `logo192.png`, `logo512.png`, or framework branding.

ReviewMind production media remains `null` until a separately reviewed product capture is deliberately promoted. Capture must wait for a visible heading matching `/ReviewMind/i`, reject Render interstitial text, and write only `.preview/reviewmind-product.png`; the authored review-loop diagram is the shipping fallback.
```

Replace the ReviewMind portion of the Known gaps bullet with:

```markdown
- **The WanderlustAI demo returns HTTP 500.** `demo` is `null` for it until redeployed. ReviewMind cold-starts behind Render, so production uses the authored diagram and capture writes only a heading-verified review candidate.
```

- [ ] **Step 4: Run every completion gate from a clean server session.**

Run:

```powershell
npm run build
npm run lint
npm run verify -- http://127.0.0.1:5173/
npm run measure
npm run capture -- --site-only
```

Expected:

- TypeScript and Vite build successfully.
- ESLint reports zero warnings.
- Verifier reports zero failures across every accumulated check.
- Pixel measurement covers at least 25 regions including a heading and every region clears its threshold.
- Capture rewrites both RV PNGs, the dual-theme site matrix, and all three policy images without contacting ReviewMind.

- [ ] **Step 5: Inspect the generated artifacts.**

Open and verify:

- `public/icon-192.png` and `public/icon-512.png`: centered RV artwork, correct background, no clipping.
- `.preview/theme-dark-footer.png` and `.preview/theme-light-footer.png`: resume and both exact policy labels fit and remain readable.
- `.preview/coding-standards-light.png`: cool light page, all six sections, visible links.
- `.preview/coding-standards-dark.png`: ink page, all six sections, visible links.
- `.preview/license.png`: the complete unmodified MIT text is present.

- [ ] **Step 6: Verify the diff and commit final delivery documentation.**

Run:

```powershell
git diff --check
git status --short
git diff -- README.md CLAUDE.md scripts/capture.mjs
git add README.md CLAUDE.md scripts/capture.mjs public/icon-192.png public/icon-512.png
git commit -m "docs: record policy and branding release gates"
git status --short
```

Expected: no whitespace errors; only the user's untracked `AGENTS.md` remains outside commits; no dependency version changed; `.preview/` remains ignored.

## Final Self-Review

- [ ] Confirm the plan covers spec sections 11.1 through 11.5, footer policy discovery, ReviewMind provenance, relevant content/asset verification, and completion captures.
- [ ] Confirm theme-state implementation, credentials, achievements, ProofClock, PulseBLR, and resume generation are absent because they belong to separate plans.
- [ ] Confirm every step contains its final filenames, values, commands, code, and expected result.
- [ ] Confirm every later reference uses `policies.standards`, `policies.license`, `readyHeading`, `.preview/reviewmind-product.png`, and the exact three RV asset filenames consistently.
