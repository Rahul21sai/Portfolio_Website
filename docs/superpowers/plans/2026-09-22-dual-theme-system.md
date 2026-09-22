# Dual Theme System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a flash-free, persistent dark/light theme system whose DOM, navigation, single Build Engine canvas, metadata, automated contrast gates, and review captures all use the approved palettes.

**Architecture:** A synchronous head bootstrap owns first paint, then `ThemeProvider` adopts that resolved value and coordinates storage, operating-system changes, browser chrome, and React consumers. RGB-channel CSS variables preserve the existing Tailwind aliases and theme every DOM/SVG surface, while a typed palette prop updates the existing Three.js materials in place without changing the one-canvas lifecycle.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS 3, React Three Fiber/Three.js, Playwright Core, CSS custom properties

**Spec:** `docs/superpowers/specs/2026-09-22-portfolio-theme-credentials-standards-design.md`

## Global Constraints

- Execute this plan first; the achievements/resume plan and standards/license plan extend its theme-aware verifier and capture matrix.
- Storage key is exactly `rahul-portfolio-theme`; only `light` and `dark` are valid persisted values, and no valid persisted value means system-controlled.
- First paint must resolve the stored value or `prefers-color-scheme` in a head script inside `try/catch`, then set both `documentElement.dataset.theme` and `documentElement.style.colorScheme` before React/CSS paints.
- Dark RGB channels are page `8 8 10`, surface `18 18 21`, primary `244 241 234`, secondary `138 134 129`, and signal `232 163 61`.
- Light RGB channels are page `244 247 249`, surface `232 237 241`, primary `17 24 32`, secondary `75 89 104`, and signal `139 82 0`.
- Dark line alpha is 8%/16%; light line alpha is 12%/22%.
- Keep the existing Tailwind names `ink`, `raise`, `bone`, `ash`, `amber`, `line`, and `line-strong`; their definitions must support opacity modifiers such as `bg-ink/85`.
- The toggle action label is exactly `Use light theme` or `Use dark theme`; `aria-pressed="true"` means dark is active, and the rendered target is at least 44 by 44 CSS pixels.
- Render one usable toggle in desktop navigation and the same component once inside the open mobile menu; do not add a third location or an icon package.
- Theme changes use the existing 180ms micro duration for DOM colors, do not cross-fade the canvas or whole page, and collapse under `prefers-reduced-motion`.
- Preserve one desktop-only lazy `Canvas`; mobile, reduced-motion, loading, and WebGL-failure paths remain the authored static engine and must not fetch Three/R3F.
- Live Build Engine dark colors are structure `#F4F1EA` and signal `#E8A33D`; light colors are structure `#111820` and signal `#8B5200`.
- Theme switching must update existing Three.js material colors without a second canvas, a React `key`, recreated geometry, or another frame loop.
- Both themes must pass at 320, 375, 768, 1024, and 1440 widths, including CSS contrast at every width and pixel-level scene contrast on desktop.
- Do not add dependencies, change dependency versions, alter copy/data, redesign layout, add a third theme, or touch credentials, projects, resume, licensing, or policy pages in this plan.

---

## File Map

- Create `src/theme/themePalette.ts`: shared `Theme` type, validation, metadata colors, and typed live-canvas palettes.
- Create `src/theme/themeContext.ts`: context value contract and guarded consumer hook, separated so the zero-warning React Refresh rule remains green.
- Create `src/theme/ThemeProvider.tsx`: runtime state, persistence, system listener, root attributes, and `theme-color` synchronization.
- Create `src/components/ui/ThemeToggle.tsx`: reusable accessible action control.
- Modify `index.html`: pre-paint resolver and neutral color-scheme metadata.
- Modify `tailwind.config.js`: RGB-channel compatibility aliases and variable-based shadows.
- Modify `src/design/tokens.css`: dark/light channels, semantic derived colors, theme transitions, grain, scrims, forms, dialogs, diagrams, and static engine.
- Modify `src/components/ui/ProjectFigure.tsx`: remove fixed dark SVG/grid colors so generated covers inherit the active theme.
- Modify `src/main.tsx`: mount the provider above `App`.
- Modify `src/components/layout/Nav.tsx`: place the shared toggle in desktop and mobile navigation.
- Modify `src/App.tsx`: consume the resolved theme and pass it only to the lazy live engine.
- Modify `src/components/canvas/BuildEngine.tsx`: update existing material colors from the typed palette.
- Modify `scripts/verify.mjs`: first-paint, runtime, navigation, canvas identity, viewport, CSS contrast, and pixel-contrast contracts for both themes.
- Create `scripts/scene-contrast.mjs`: one shared pixel-probe implementation for the browser gate and standalone report.
- Modify `scripts/measure-legibility.mjs`: report and fail independently for dark and light desktop scenes.
- Modify `scripts/capture.mjs`: generate the required dark/light desktop and mobile review set.

---

### Task 1: First-paint theme contract and runtime provider

**Files:**
- Create: `src/theme/themePalette.ts`
- Create: `src/theme/themeContext.ts`
- Create: `src/theme/ThemeProvider.tsx`
- Modify: `index.html:13-16`
- Modify: `src/main.tsx:1-10`
- Modify: `scripts/verify.mjs:21-48`
- Modify: `scripts/verify.mjs` (add theme bootstrap cases before the layout loop)

**Interfaces:**
- Produces: `export type Theme = 'light' | 'dark'`.
- Produces: `export function isTheme(value: unknown): value is Theme`.
- Produces: `export const THEME_STORAGE_KEY = 'rahul-portfolio-theme'`.
- Produces: `export const THEME_COLORS: Readonly<Record<Theme, string>>`.
- Produces: `export interface BuildEnginePalette { structure: string; signal: string }` and `BUILD_ENGINE_PALETTES`, consumed by Task 4.
- Produces: `export interface ThemeContextValue { resolvedTheme: Theme; hasManualOverride: boolean; toggleTheme(): void }`.
- Produces: `useTheme(): ThemeContextValue`, `ThemeContext`, and `ThemeProvider({ children }: PropsWithChildren)` without mixing a context export into the component-only Fast Refresh module.
- Test helper: `createThemePage({ systemTheme, storedTheme, viewport, reducedMotion })` returns an un-navigated Playwright page so callers can install routes/instrumentation before `goto`.

- [ ] **Step 1: Add the failing first-paint and resolution checks**

Add these constants and helper immediately after `URL` in `scripts/verify.mjs`:

```javascript
const THEME_STORAGE_KEY = 'rahul-portfolio-theme';
const THEMES = ['dark', 'light'];
const THEME_COLORS = { dark: '#08080A', light: '#F4F7F9' };

async function createThemePage({
  systemTheme = 'dark',
  storedTheme,
  viewport = { width: 1440, height: 900 },
  reducedMotion = 'no-preference',
} = {}) {
  const page = await browser.newPage({
    viewport,
    colorScheme: systemTheme,
    reducedMotion,
  });
  if (storedTheme !== undefined) {
    await page.addInitScript(
      ({ key, value }) => localStorage.setItem(key, value),
      { key: THEME_STORAGE_KEY, value: storedTheme }
    );
  }
  return page;
}
```

Insert these cases before the existing layout loop. Delaying `main.tsx` proves the head script has resolved the theme while `#root` is still empty:

```javascript
for (const theme of THEMES) {
  const page = await createThemePage({ systemTheme: theme });
  await page.route('**/src/main.tsx*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });
  const navigation = page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(
    (expected) =>
      document.documentElement.dataset.theme === expected &&
      document.querySelector('#root')?.childElementCount === 0,
    theme
  );
  const beforeReact = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    colorScheme: document.documentElement.style.colorScheme,
    themeColor: document.querySelector('meta[name="theme-color"]')?.content,
    rootChildren: document.querySelector('#root')?.childElementCount,
  }));
  record(
    `${theme} system preference resolves before React`,
    beforeReact.theme === theme &&
      beforeReact.colorScheme === theme &&
      beforeReact.themeColor?.toUpperCase() === THEME_COLORS[theme] &&
      beforeReact.rootChildren === 0,
    JSON.stringify(beforeReact)
  );
  await navigation;
  await page.close();
}

{
  const page = await createThemePage({ systemTheme: 'light', storedTheme: 'dark' });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  const resolved = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    colorScheme: document.documentElement.style.colorScheme,
  }));
  record(
    'valid stored theme overrides the operating-system preference',
    resolved.theme === 'dark' && resolved.colorScheme === 'dark',
    JSON.stringify(resolved)
  );
  await page.close();
}

{
  const page = await createThemePage({ systemTheme: 'light', storedTheme: 'sepia' });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  const resolved = await page.evaluate(() => document.documentElement.dataset.theme);
  record('invalid stored theme is ignored', resolved === 'light', `resolved ${resolved}`);
  await page.close();
}

```

- [ ] **Step 2: Run the browser gate and verify the new checks are red**

Run with the existing development server active:

```bash
npm run verify
```

Expected: the new checks fail because `data-theme` is absent, `colorScheme` is fixed to dark metadata, and an invalid/stored value is never resolved.

- [ ] **Step 3: Add the typed theme and palette contract**

Create `src/theme/themePalette.ts` exactly as follows:

```typescript
export type Theme = 'light' | 'dark';

export interface BuildEnginePalette {
  structure: string;
  signal: string;
}

export const THEME_STORAGE_KEY = 'rahul-portfolio-theme';

export const THEME_COLORS = {
  dark: '#08080A',
  light: '#F4F7F9',
} as const satisfies Readonly<Record<Theme, string>>;

export const BUILD_ENGINE_PALETTES = {
  dark: { structure: '#F4F1EA', signal: '#E8A33D' },
  light: { structure: '#111820', signal: '#8B5200' },
} as const satisfies Readonly<Record<Theme, BuildEnginePalette>>;

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}
```

- [ ] **Step 4: Implement the synchronous head bootstrap**

Replace the fixed theme metadata in `index.html` with this order. The inline script intentionally duplicates the storage key and two browser-chrome colors because it cannot import the application bundle before first paint:

```html
<meta name="theme-color" content="#08080A" />
<meta name="color-scheme" content="dark light" />
<script>
  (() => {
    const key = 'rahul-portfolio-theme';
    let stored = null;
    try {
      const value = localStorage.getItem(key);
      stored = value === 'light' || value === 'dark' ? value : null;
    } catch {
      stored = null;
    }
    const theme =
      stored ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#08080A' : '#F4F7F9');
  })();
</script>
```

- [ ] **Step 5: Implement the provider state machine**

Create `src/theme/themeContext.ts`:

```typescript
import { createContext, useContext } from 'react';
import type { Theme } from './themePalette';

export interface ThemeContextValue {
  resolvedTheme: Theme;
  hasManualOverride: boolean;
  toggleTheme(): void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be called inside ThemeProvider');
  return value;
}
```

Create `src/theme/ThemeProvider.tsx`:

```tsx
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import {
  isTheme,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  type Theme,
} from './themePalette';
import { ThemeContext, type ThemeContextValue } from './themeContext';

interface ThemeState {
  resolvedTheme: Theme;
  hasManualOverride: boolean;
}

function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

function readDocumentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[theme]);
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<ThemeState>(() => {
    const stored = readStoredTheme();
    return {
      resolvedTheme: stored ?? readDocumentTheme(),
      hasManualOverride: stored !== null,
    };
  });
  const manualOverrideRef = useRef(state.hasManualOverride);

  useEffect(() => applyTheme(state.resolvedTheme), [state.resolvedTheme]);

  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      if (manualOverrideRef.current) return;
      setState({
        resolvedTheme: event.matches ? 'dark' : 'light',
        hasManualOverride: false,
      });
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme = state.resolvedTheme === 'dark' ? 'light' : 'dark';
    manualOverrideRef.current = true;
    setState({ resolvedTheme: nextTheme, hasManualOverride: true });
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // The in-memory override remains active for this session.
    }
  }, [state.resolvedTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ ...state, toggleTheme }),
    [state, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
```

- [ ] **Step 6: Mount the provider above the application**

Change `src/main.tsx` to:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './theme/ThemeProvider';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
```

- [ ] **Step 7: Run the focused gates and make the first-paint checks green**

```bash
npm run build
npm run lint
npm run verify
```

Expected: strict TypeScript and zero-warning lint pass; both system preferences resolve before React; valid storage wins; invalid storage is ignored; all pre-existing checks remain green.

- [ ] **Step 8: Commit the theme contract**

```bash
git add index.html src/main.tsx src/theme/themePalette.ts src/theme/themeContext.ts src/theme/ThemeProvider.tsx scripts/verify.mjs
git commit -m "feat: bootstrap persistent portfolio themes"
```

---

### Task 2: RGB-channel tokens and every DOM/SVG theme surface

**Files:**
- Modify: `tailwind.config.js:5-44`
- Modify: `src/design/tokens.css:25-543`
- Modify: `src/components/ui/ProjectFigure.tsx:88-143`
- Modify: `index.html:115-132`
- Modify: `scripts/verify.mjs` (replace the layout/contrast setup with themed helpers and add token contracts)

**Interfaces:**
- Produces CSS channels: `--ink-rgb`, `--raise-rgb`, `--bone-rgb`, `--ash-rgb`, `--amber-rgb`.
- Preserves CSS color conveniences: `--ink`, `--raise`, `--bone`, `--ash`, `--amber`, `--line`, `--line-strong`.
- Produces effect variables: `--line-alpha`, `--line-strong-alpha`, `--backdrop-rgb`, `--backdrop-alpha`, `--shadow-rgb`, `--shadow-lift-alpha`, `--shadow-deep-alpha`, `--grain-opacity`.
- Preserves every existing Tailwind call site, including opacity utilities.
- Produces generated-cover classes: `.project-cover-grid`, `.project-cover-edge`, `.project-cover-node`, `.project-cover-node--signal`, and `.project-cover-index`.

- [ ] **Step 1: Add failing RGB-token and both-theme viewport contracts**

Add the exact expectations:

```javascript
const THEME_TOKEN_EXPECTATIONS = {
  dark: {
    ink: '8 8 10',
    raise: '18 18 21',
    bone: '244 241 234',
    ash: '138 134 129',
    amber: '232 163 61',
    line: '0.08',
    lineStrong: '0.16',
    grain: 0.035,
    bodyBackground: 'rgb(8, 8, 10)',
    bodyColor: 'rgb(138, 134, 129)',
    opacityUtility: 'rgba(8, 8, 10, 0.85)',
    strongLine: 'rgba(244, 241, 234, 0.16)',
    readable: 'rgba(8, 8, 10, 0.98)',
    projectNode: 'rgba(18, 18, 21, 0.9)',
  },
  light: {
    ink: '244 247 249',
    raise: '232 237 241',
    bone: '17 24 32',
    ash: '75 89 104',
    amber: '139 82 0',
    line: '0.12',
    lineStrong: '0.22',
    grain: 0.018,
    bodyBackground: 'rgb(244, 247, 249)',
    bodyColor: 'rgb(75, 89, 104)',
    opacityUtility: 'rgba(244, 247, 249, 0.85)',
    strongLine: 'rgba(17, 24, 32, 0.22)',
    readable: 'rgba(244, 247, 249, 0.98)',
    projectNode: 'rgba(232, 237, 241, 0.9)',
  },
};

for (const theme of THEMES) {
  const page = await createThemePage({ systemTheme: theme, storedTheme: theme });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const actual = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const probe = document.createElement('div');
    probe.className = 'bg-ink/85 border border-line-strong text-bone';
    document.body.append(probe);
    const probeStyle = getComputedStyle(probe);
    const readable = document.querySelector('.readable');
    const projectNode = document.querySelector('.project-node');
    const values = {
      ink: root.getPropertyValue('--ink-rgb').trim(),
      raise: root.getPropertyValue('--raise-rgb').trim(),
      bone: root.getPropertyValue('--bone-rgb').trim(),
      ash: root.getPropertyValue('--ash-rgb').trim(),
      amber: root.getPropertyValue('--amber-rgb').trim(),
      line: root.getPropertyValue('--line-alpha').trim(),
      lineStrong: root.getPropertyValue('--line-strong-alpha').trim(),
      bodyBackground: getComputedStyle(document.body).backgroundColor,
      bodyColor: getComputedStyle(document.body).color,
      opacityUtility: probeStyle.backgroundColor,
      strongLine: probeStyle.borderTopColor,
      readable: readable ? getComputedStyle(readable, '::before').backgroundColor : null,
      projectNode: projectNode ? getComputedStyle(projectNode).fill : null,
      grain: Number(getComputedStyle(document.querySelector('.grain')).opacity),
    };
    probe.remove();
    return values;
  });
  const expected = THEME_TOKEN_EXPECTATIONS[theme];
  record(
    `${theme} RGB channels and derived surfaces match the approved palette`,
    actual.ink === expected.ink &&
      actual.raise === expected.raise &&
      actual.bone === expected.bone &&
      actual.ash === expected.ash &&
      actual.amber === expected.amber &&
      actual.line === expected.line &&
      actual.lineStrong === expected.lineStrong &&
      Math.abs(actual.grain - expected.grain) < 0.001 &&
      actual.bodyBackground === expected.bodyBackground &&
      actual.bodyColor === expected.bodyColor &&
      actual.opacityUtility === expected.opacityUtility &&
      actual.strongLine === expected.strongLine &&
      actual.readable === expected.readable &&
      actual.projectNode === expected.projectNode,
    JSON.stringify(actual)
  );
  await page.close();
}

const legacyRenderedColors = [
  'rgb(8 8 10 /',
  'rgb(18 18 21 /',
  'rgb(244 241 234 /',
  'rgb(232 163 61 /',
  'rgba(244,241,234',
  'rgba(232,163,61',
];
const themedSources = [
  'src/design/tokens.css',
  'src/components/ui/ProjectFigure.tsx',
].map((path) => ({ path, source: readFileSync(path, 'utf8') }));
const fixedColors = themedSources.flatMap(({ path, source }) =>
  legacyRenderedColors
    .filter((value) => source.includes(value))
    .map((value) => `${path}: ${value}`)
);
record(
  'DOM and static SVG surfaces contain no fixed dark rendered colors',
  fixedColors.length === 0,
  fixedColors.join(' | ') || 'all semantic'
);
```

Change the existing filesystem import to `import { existsSync, readFileSync } from 'node:fs';` for this source contract.

Extract the current CSS contrast evaluator into this callable shape, keeping its existing luminance math and thresholds but replacing the hard-coded dark fallback:

```javascript
async function collectCssContrastFailures(page) {
  return page.evaluate(() => {
    const lum = (color) => {
      const [r, g, b] = color.map((value) => {
        const channel = value / 255;
        return channel <= 0.03928
          ? channel / 12.92
          : Math.pow((channel + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const parse = (value) =>
      (value.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    const flatten = (element) => {
      let node = element;
      while (node) {
        const background = getComputedStyle(node).backgroundColor;
        const channels = parse(background);
        const alpha = background.startsWith('rgba')
          ? Number((background.match(/[\d.]+/g) || [])[3] ?? 1)
          : 1;
        if (channels.length === 3 && alpha > 0.9) return channels;
        node = node.parentElement;
      }
      return parse(getComputedStyle(document.body).backgroundColor);
    };
    const ratio = (first, second) => {
      const [high, low] = [lum(first), lum(second)].sort((a, b) => b - a);
      return (high + 0.05) / (low + 0.05);
    };
    const failures = [];
    for (const element of document.querySelectorAll(
      'p, li, dd, dt, span, a, button, label, h1, h2, h3'
    )) {
      const text = (element.textContent || '').trim();
      if (!text || element.children.length > 0) continue;
      const style = getComputedStyle(element);
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        Number(style.opacity) < 0.1 ||
        element.closest('[aria-hidden="true"]')
      ) continue;
      const alpha = style.color.startsWith('rgba')
        ? Number((style.color.match(/[\d.]+/g) || [])[3] ?? 1)
        : 1;
      if (alpha < 0.1) continue;
      const size = parseFloat(style.fontSize);
      const weight = Number(style.fontWeight) || 400;
      const required = size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5;
      const measured = ratio(parse(style.color), flatten(element));
      if (measured < required - 0.05) {
        failures.push({
          text: text.slice(0, 34),
          size: Math.round(size),
          ratio: measured.toFixed(2),
          required,
        });
      }
    }
    return failures;
  });
}
```

Replace the current one-theme layout loop and the later standalone CSS-contrast block with this matrix:

```javascript
for (const theme of THEMES) {
  for (const viewport of VIEWPORTS) {
    const page = await createThemePage({
      systemTheme: theme,
      storedTheme: theme,
      viewport: { width: viewport.width, height: viewport.height },
    });
    const errors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(700);

    const metrics = await page.evaluate(() => {
      const root = document.documentElement;
      const heading = document.querySelector('h1');
      const widest = [...document.querySelectorAll('body *')]
        .map((element) => ({
          selector:
            element.tagName.toLowerCase() +
            (element.className && typeof element.className === 'string'
              ? `.${element.className.split(' ').slice(0, 2).join('.')}`
              : ''),
          right: element.getBoundingClientRect().right,
        }))
        .sort((a, b) => b.right - a.right)[0];
      return {
        scrollWidth: root.scrollWidth,
        innerWidth,
        heroTop: heading ? Math.round(heading.getBoundingClientRect().top) : null,
        sections: document.querySelectorAll('section[id]').length,
        widest,
      };
    });

    await page.evaluate(async () => {
      const step = innerHeight * 0.6;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 220));
      }
    });
    await page.waitForTimeout(2200);

    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('section[id]')]
        .map((section) => ({
          id: section.id,
          invisible: [...section.querySelectorAll('h1, h2, h3, p, dt, dd, li, label')]
            .filter((element) => {
              const style = getComputedStyle(element);
              const rect = element.getBoundingClientRect();
              if (style.display === 'none' || style.visibility === 'hidden') return false;
              if (rect.width === 0 && rect.height === 0) return false;
              return Number(style.opacity) < 0.95;
            }).length,
        }))
        .filter((section) => section.invisible > 0)
    );
    const contrastFailures = await collectCssContrastFailures(page);
    const overflow = metrics.scrollWidth - metrics.innerWidth;
    const prefix = `${theme} ${viewport.name}`;

    record(
      `${prefix} no horizontal overflow`,
      overflow <= 1,
      `scrollWidth ${metrics.scrollWidth} vs ${metrics.innerWidth}; ` +
        `widest ${metrics.widest?.selector} at ${Math.round(metrics.widest?.right ?? 0)}`
    );
    record(
      `${prefix} hero clears the 80px navbar`,
      metrics.heroTop !== null && metrics.heroTop >= 80,
      `h1 top ${metrics.heroTop}px`
    );
    record(`${prefix} all 8 sections present`, metrics.sections === 8, `${metrics.sections}`);
    record(
      `${prefix} all section copy reveals`,
      hidden.length === 0,
      hidden.length ? JSON.stringify(hidden) : 'all visible'
    );
    record(
      `${prefix} CSS text meets WCAG AA`,
      contrastFailures.length === 0,
      contrastFailures.length ? JSON.stringify(contrastFailures.slice(0, 3)) : 'all pass'
    );
    record(
      `${prefix} no console errors`,
      errors.length === 0,
      errors.slice(0, 2).join(' | ') || 'clean'
    );
    await page.close();
  }
}

for (const theme of THEMES) {
  const page = await createThemePage({ systemTheme: theme, storedTheme: theme });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('[data-open-case-study="aem-orchestrator"]');
  await page.waitForSelector('dialog[data-case-study-panel][open]');
  const contrastFailures = await collectCssContrastFailures(page);
  await page.locator('[data-close-case-study]').focus();
  const dialog = await page.evaluate(() => {
    const shell = document.querySelector('.case-study-shell');
    const close = document.querySelector('.case-study-close');
    const focus = getComputedStyle(document.activeElement);
    return {
      shell: shell ? getComputedStyle(shell).backgroundColor : null,
      close: close ? getComputedStyle(close).backgroundColor : null,
      outline: `${focus.outlineWidth} ${focus.outlineStyle}`,
    };
  });
  const expectedPage = theme === 'dark' ? 'rgb(8, 8, 10)' : 'rgb(244, 247, 249)';
  const expectedClose = theme === 'dark'
    ? 'rgba(8, 8, 10, 0.92)'
    : 'rgba(244, 247, 249, 0.92)';
  record(
    `${theme} dialog, focus and dialog copy remain readable`,
    dialog.shell === expectedPage &&
      dialog.close === expectedClose &&
      dialog.outline !== '0px none' &&
      contrastFailures.length === 0,
    JSON.stringify({ dialog, contrastFailures: contrastFailures.slice(0, 3) })
  );
  await page.close();
}
```

- [ ] **Step 2: Run the gate and verify the token contract is red**

```bash
npm run verify
```

Expected: light channel variables are missing, the light readable scrim is still dark, generated/static diagrams retain fixed dark values, and the new light surface contract fails.

- [ ] **Step 3: Convert Tailwind aliases to opacity-safe RGB channels**

Replace only the color and shadow portions of `tailwind.config.js` with:

```javascript
colors: {
  ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
  raise: 'rgb(var(--raise-rgb) / <alpha-value>)',
  bone: 'rgb(var(--bone-rgb) / <alpha-value>)',
  ash: 'rgb(var(--ash-rgb) / <alpha-value>)',
  amber: 'rgb(var(--amber-rgb) / <alpha-value>)',
  line: {
    DEFAULT: 'rgb(var(--bone-rgb) / var(--line-alpha))',
    strong: 'rgb(var(--bone-rgb) / var(--line-strong-alpha))',
  },
},
boxShadow: {
  lift: '0 24px 48px -24px rgb(var(--shadow-rgb) / var(--shadow-lift-alpha))',
  hairline: 'inset 0 1px 0 0 rgb(var(--bone-rgb) / 0.06)',
},
```

- [ ] **Step 4: Define the complete dark/light variable sets**

Replace the current color declarations at the top of `tokens.css` with:

```css
:root,
:root[data-theme='dark'] {
  --ink-rgb: 8 8 10;
  --raise-rgb: 18 18 21;
  --bone-rgb: 244 241 234;
  --ash-rgb: 138 134 129;
  --amber-rgb: 232 163 61;
  --line-alpha: 0.08;
  --line-strong-alpha: 0.16;
  --backdrop-rgb: 8 8 10;
  --backdrop-alpha: 0.86;
  --shadow-rgb: 0 0 0;
  --shadow-lift-alpha: 0.6;
  --shadow-deep-alpha: 0.9;
  --grain-opacity: 0.035;
  color-scheme: dark;
}

:root[data-theme='light'] {
  --ink-rgb: 244 247 249;
  --raise-rgb: 232 237 241;
  --bone-rgb: 17 24 32;
  --ash-rgb: 75 89 104;
  --amber-rgb: 139 82 0;
  --line-alpha: 0.12;
  --line-strong-alpha: 0.22;
  --backdrop-rgb: 17 24 32;
  --backdrop-alpha: 0.22;
  --shadow-rgb: 75 89 104;
  --shadow-lift-alpha: 0.18;
  --shadow-deep-alpha: 0.22;
  --grain-opacity: 0.018;
  color-scheme: light;
}

:root {
  --ink: rgb(var(--ink-rgb));
  --raise: rgb(var(--raise-rgb));
  --bone: rgb(var(--bone-rgb));
  --ash: rgb(var(--ash-rgb));
  --amber: rgb(var(--amber-rgb));
  --line: rgb(var(--bone-rgb) / var(--line-alpha));
  --line-strong: rgb(var(--bone-rgb) / var(--line-strong-alpha));

  --expo-out: cubic-bezier(0.16, 1, 0.3, 1);
  --quart-io: cubic-bezier(0.76, 0, 0.24, 1);
  --quad-out: cubic-bezier(0.25, 1, 0.5, 1);
  --d-micro: 180ms;
  --d-element: 420ms;
  --d-section: 720ms;
  --d-signature: 1200ms;
}

@media (prefers-color-scheme: light) {
  :root:not([data-theme]) {
    --ink-rgb: 244 247 249;
    --raise-rgb: 232 237 241;
    --bone-rgb: 17 24 32;
    --ash-rgb: 75 89 104;
    --amber-rgb: 139 82 0;
    --line-alpha: 0.12;
    --line-strong-alpha: 0.22;
    --backdrop-rgb: 17 24 32;
    --backdrop-alpha: 0.22;
    --shadow-rgb: 75 89 104;
    --shadow-lift-alpha: 0.18;
    --shadow-deep-alpha: 0.22;
    --grain-opacity: 0.018;
    color-scheme: light;
  }
}
```

- [ ] **Step 5: Replace fixed rendered colors with semantic variables**

Apply these exact replacements throughout `tokens.css`; leave `#000` inside mask images unchanged because those values are alpha-mask operators, not rendered palette colors:

| Surface | Exact declaration |
|---|---|
| Scroll thumb | `background: rgb(var(--bone-rgb) / 0.14)` and hover `0.24` |
| Dialog backdrop | `background: rgb(var(--backdrop-rgb) / var(--backdrop-alpha))` |
| Dialog close | `border: 1px solid var(--line-strong); background: rgb(var(--ink-rgb) / 0.92)` |
| Project shadow | `box-shadow: inset 0 1px 0 rgb(var(--bone-rgb) / 0.04), 0 32px 72px -48px rgb(var(--shadow-rgb) / var(--shadow-deep-alpha))` |
| Project inset border | `border: 1px solid rgb(var(--bone-rgb) / 0.07)` |
| Project image overlay | `background: rgb(var(--ink-rgb) / 0.48)` |
| Project grid/route | `stroke: rgb(var(--bone-rgb) / 0.055)` and `stroke: rgb(var(--bone-rgb) / 0.42)` |
| Quiet route | `stroke: var(--line-strong)` |
| Project node | `fill: rgb(var(--raise-rgb) / 0.9); stroke: rgb(var(--bone-rgb) / 0.24)` |
| Core node | `stroke: rgb(var(--amber-rgb) / 0.72)` |
| Project ports | `stroke: rgb(var(--bone-rgb) / 0.72)` |
| Engine status | `color: rgb(var(--bone-rgb) / 0.52)` |
| Static engine line | `stroke: rgb(var(--bone-rgb) / 0.36)` |
| Static engine node | `fill: rgb(var(--raise-rgb) / 0.78); stroke: rgb(var(--bone-rgb) / 0.48)` |
| Readable scrim | `background: rgb(var(--ink-rgb) / 0.98)` |
| Grain | `opacity: var(--grain-opacity)` |

Add a bounded micro-duration color transition rather than a page opacity transition:

```css
body,
header,
#mobile-menu,
.case-study-shell,
.case-study-close,
.project-visual,
.case-study-diagram,
.project-grid path,
.project-route,
.project-node,
.project-port,
.project-map-point,
.engine-line,
.engine-node,
.engine-signal,
.engine-label,
input,
textarea {
  transition-property: color, background-color, border-color, box-shadow, fill, stroke;
  transition-duration: var(--d-micro);
  transition-timing-function: var(--quad-out);
}
```

The existing reduced-motion rule reduces these transitions to `0.01ms`; do not add an exception.

- [ ] **Step 6: Make generated project covers inherit the variables**

Add these component classes to `tokens.css`:

```css
.project-cover-grid {
  background-image:
    linear-gradient(rgb(var(--bone-rgb) / 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgb(var(--bone-rgb) / 0.12) 1px, transparent 1px);
  background-size: 28px 28px;
}

.project-cover-edge {
  stroke: rgb(var(--bone-rgb) / 0.22);
}

.project-cover-node {
  fill: rgb(var(--bone-rgb) / 0.05);
  stroke: rgb(var(--bone-rgb) / 0.26);
}

.project-cover-node--signal {
  fill: rgb(var(--amber-rgb) / 0.16);
  stroke: rgb(var(--amber-rgb) / 0.75);
}

.project-cover-index {
  -webkit-text-stroke: 1px rgb(var(--bone-rgb) / 0.22);
}
```

Then replace the inline colors in `ProjectFigure.tsx` with these exact class assignments:

```tsx
<div className="project-cover-grid absolute inset-0 opacity-[0.22]" />

<line
  key={i}
  x1={a.x + a.w}
  y1={a.y + a.h / 2}
  x2={b.x}
  y2={b.y + b.h / 2}
  className="project-cover-edge"
  strokeWidth="1"
/>

<rect
  key={i}
  x={n.x}
  y={n.y}
  width={n.w}
  height={n.h}
  rx="2"
  className={i === accent ? 'project-cover-node--signal' : 'project-cover-node'}
  strokeWidth="1"
/>

<span className="project-cover-index absolute bottom-4 left-5 font-mono text-[5.5rem] leading-none text-transparent sm:text-[7rem]">
  {project.index}
</span>
```

Change the noscript foreground/background/link inline styles in `index.html` to `rgb(var(--bone-rgb))`, `rgb(var(--ink-rgb))`, and `rgb(var(--amber-rgb))` respectively.

- [ ] **Step 7: Run all DOM theme gates**

```bash
npm run build
npm run lint
npm run verify
```

Expected: all ten theme/viewport combinations have no overflow, clear the header, reveal all eight sections, emit no console error, and have no CSS contrast failures; light scrims and generated diagrams use light variables; Tailwind opacity utilities compute real colors.

- [ ] **Step 8: Commit the token migration**

```bash
git add tailwind.config.js src/design/tokens.css src/components/ui/ProjectFigure.tsx index.html scripts/verify.mjs
git commit -m "feat: migrate portfolio surfaces to dual-theme tokens"
```

---

### Task 3: Accessible theme toggle in desktop and mobile navigation

**Files:**
- Create: `src/components/ui/ThemeToggle.tsx`
- Modify: `src/components/layout/Nav.tsx:1-204`
- Modify: `scripts/verify.mjs` (add runtime, persistence, storage-failure, and visible-control cases)

**Interfaces:**
- Consumes: `useTheme(): ThemeContextValue` from Task 1.
- Produces: `ThemeToggle({ className?: string }): JSX.Element`.
- Produces DOM contract: `[data-theme-toggle]`, action `aria-label`, dark-state `aria-pressed`, and a visible target at least 44px high and wide.
- Preserves: the current menu focus trap, synchronous scroll unlock, responsive close behavior, and optional resume control.

- [ ] **Step 1: Add the failing desktop/mobile toggle behavior checks**

Insert these cases after the existing mobile tap-target check:

```javascript
{
  const page = await createThemePage({ systemTheme: 'dark', storedTheme: 'dark' });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const toggle = page.locator('[data-theme-toggle]:visible');
  const before = await toggle.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      count: document.querySelectorAll('[data-theme-toggle]').length,
      label: element.getAttribute('aria-label'),
      pressed: element.getAttribute('aria-pressed'),
      width: rect.width,
      height: rect.height,
    };
  });
  await toggle.click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
  const after = await page.evaluate((key) => ({
    theme: document.documentElement.dataset.theme,
    colorScheme: document.documentElement.style.colorScheme,
    themeColor: document.querySelector('meta[name="theme-color"]')?.content,
    label: document.querySelector('[data-theme-toggle]')?.getAttribute('aria-label'),
    pressed: document.querySelector('[data-theme-toggle]')?.getAttribute('aria-pressed'),
    stored: localStorage.getItem(key),
  }), THEME_STORAGE_KEY);
  record(
    'desktop toggle changes DOM, browser chrome, label and persistence',
    before.count === 1 &&
      before.label === 'Use light theme' &&
      before.pressed === 'true' &&
      before.width >= 44 &&
      before.height >= 44 &&
      after.theme === 'light' &&
      after.colorScheme === 'light' &&
      after.themeColor?.toUpperCase() === '#F4F7F9' &&
      after.label === 'Use dark theme' &&
      after.pressed === 'false' &&
      after.stored === 'light',
    JSON.stringify({ before, after })
  );
  await page.reload({ waitUntil: 'networkidle' });
  record(
    'manual theme survives reload',
    (await page.evaluate(() => document.documentElement.dataset.theme)) === 'light'
  );
  await page.close();
}

{
  const page = await createThemePage({ systemTheme: 'light' });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  record(
    'system-controlled session follows operating-system changes',
    (await page.evaluate(() => document.documentElement.style.colorScheme)) === 'dark'
  );
  await page.getByRole('button', { name: 'Use light theme' }).click();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.waitForTimeout(250);
  record(
    'manual choice ignores later operating-system changes',
    (await page.evaluate(() => document.documentElement.dataset.theme)) === 'light'
  );
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(250);
  record(
    'manual choice remains stable across another operating-system change',
    (await page.evaluate(() => document.documentElement.dataset.theme)) === 'light'
  );
  await page.close();
}

{
  const page = await createThemePage({ systemTheme: 'light' });
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException('storage disabled', 'SecurityError');
    };
    Storage.prototype.setItem = () => {
      throw new DOMException('storage disabled', 'SecurityError');
    };
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Use dark theme' }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  const currentSession = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.reload({ waitUntil: 'networkidle' });
  const reloaded = await page.evaluate(() => document.documentElement.dataset.theme);
  record(
    'storage exceptions keep the current-session toggle usable and reload to system',
    currentSession === 'dark' && reloaded === 'light',
    JSON.stringify({ currentSession, reloaded })
  );
  await page.close();
}

{
  const page = await createThemePage({
    systemTheme: 'dark',
    storedTheme: 'dark',
    viewport: { width: 375, height: 812 },
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('[aria-controls="mobile-menu"]');
  const toggles = page.locator('[data-theme-toggle]:visible');
  const box = await toggles.first().boundingBox();
  record(
    'mobile menu exposes exactly one usable theme toggle',
    (await toggles.count()) === 1 &&
      !!box && box.width >= 44 && box.height >= 44 &&
      (await toggles.first().getAttribute('aria-label')) === 'Use light theme',
    box ? `${await toggles.count()} visible, ${Math.round(box.width)}x${Math.round(box.height)}` : 'missing'
  );
  await page.close();
}
```

- [ ] **Step 2: Run the browser gate and verify the controls are red**

```bash
npm run verify
```

Expected: no `[data-theme-toggle]` exists and the runtime, persistence, and mobile-control cases fail.

- [ ] **Step 3: Implement the shared accessible control**

Create `src/components/ui/ThemeToggle.tsx`:

```tsx
import { useTheme } from '../../theme/themeContext';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const theme = useTheme();

  const nextTheme = theme.resolvedTheme === 'dark' ? 'light' : 'dark';
  const actionLabel = `Use ${nextTheme} theme`;

  return (
    <button
      type="button"
      data-theme-toggle
      aria-label={actionLabel}
      aria-pressed={theme.resolvedTheme === 'dark'}
      onClick={theme.toggleTheme}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center border border-line-strong px-3 font-mono text-label uppercase text-bone transition-[color,background-color,border-color] duration-micro ease-quad-out hover:border-amber hover:text-amber ${className}`}
    >
      <span>{nextTheme}</span>
    </button>
  );
}
```

- [ ] **Step 4: Place the same component once in each responsive navigation state**

Add `import { ThemeToggle } from '../ui/ThemeToggle';` to `Nav.tsx`. Replace the desktop navigation block with:

```tsx
<nav aria-label="Sections" className="hidden items-center gap-5 md:flex lg:gap-8">
  {LINKS.map((link) => (
    <button
      key={link.hash}
      onClick={() => go(link.hash)}
      aria-current={active === link.hash ? 'true' : undefined}
      className={`-my-2 py-2 font-mono text-label uppercase transition-colors duration-micro ${
        active === link.hash ? 'text-amber' : 'text-ash hover:text-bone'
      }`}
    >
      {link.label}
    </button>
  ))}

  <ThemeToggle />

  {contact.resume && (
    <a
      href={contact.resume}
      download
      className="border border-line-strong px-4 py-2 font-mono text-label uppercase text-bone transition-colors duration-micro hover:border-amber hover:text-amber"
    >
      Résumé
    </a>
  )}
</nav>
```

Inside `#mobile-menu`, render the same component after the optional resume control and before Close:

```tsx
<ThemeToggle className="mt-8 w-fit" />

<button
  onClick={close}
  className="mt-10 w-fit font-mono text-label uppercase text-ash hover:text-bone"
>
  Close
</button>
```

Do not render a mobile toggle outside the conditional menu: when closed, the menu button is the only mobile navigation control; when open, the desktop control is CSS-hidden and exactly one theme control is visible.

- [ ] **Step 5: Run interaction, layout, and accessibility gates**

```bash
npm run build
npm run lint
npm run verify
```

Expected: desktop and open mobile menu each expose one visible action-labelled toggle; all four storage/system behaviors pass; 768px remains overflow-free; the existing mobile scroll-lock, link click, focus trap, Escape, and resize checks remain green.

- [ ] **Step 6: Commit the navigation control**

```bash
git add src/components/ui/ThemeToggle.tsx src/components/layout/Nav.tsx scripts/verify.mjs
git commit -m "feat: add accessible theme controls"
```

---

### Task 4: Update the existing Build Engine materials in place

**Files:**
- Modify: `src/App.tsx:1-76`
- Modify: `src/components/canvas/BuildEngine.tsx:1-344`
- Create: `scripts/scene-contrast.mjs`
- Modify: `scripts/verify.mjs` (add palette/identity case and run pixel probe for both themes)
- Modify: `scripts/measure-legibility.mjs:1-173`

**Interfaces:**
- Consumes: `useTheme()` and `Theme`/`BuildEnginePalette`/`BUILD_ENGINE_PALETTES` from Task 1.
- Produces: `export interface BuildEngineProps { theme: Theme }`.
- Produces DOM diagnostics on the existing wrapper: `data-build-theme`, `data-build-structure`, and `data-build-signal`.
- `Scene` consumes a stable `BuildEnginePalette`; its geometry/pulse arrays remain memoized exactly as today.
- Static fallback remains prop-free and inherits Task 2 CSS variables.

- [ ] **Step 1: Add the failing canvas palette and identity contract**

Add this case after the current semantic phase-map test:

```javascript
{
  const page = await createThemePage({ systemTheme: 'dark', storedTheme: 'dark' });
  await instrumentDrawCalls(page);
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-build-engine] canvas', { timeout: 15000 });
  await page.waitForTimeout(900);
  const originalCanvas = await page.locator('[data-build-engine] canvas').elementHandle();
  const before = await page.locator('[data-build-engine]').evaluate((element) => ({
    theme: element.getAttribute('data-build-theme'),
    structure: element.getAttribute('data-build-structure'),
    signal: element.getAttribute('data-build-signal'),
  }));
  await page.getByRole('button', { name: 'Use light theme' }).click();
  await page.waitForFunction(
    () => document.querySelector('[data-build-engine]')?.getAttribute('data-build-theme') === 'light'
  );
  const after = await page.locator('[data-build-engine]').evaluate((element) => ({
    theme: element.getAttribute('data-build-theme'),
    structure: element.getAttribute('data-build-structure'),
    signal: element.getAttribute('data-build-signal'),
    canvases: document.querySelectorAll('canvas').length,
  }));
  const sameCanvas = await page.evaluate(
    (canvas) => document.querySelector('[data-build-engine] canvas') === canvas,
    originalCanvas
  );
  const rate = await drawRate(page);
  record(
    'theme switch updates Build Engine palette without replacing its canvas',
    before.theme === 'dark' &&
      before.structure === '#F4F1EA' &&
      before.signal === '#E8A33D' &&
      after.theme === 'light' &&
      after.structure === '#111820' &&
      after.signal === '#8B5200' &&
      after.canvases === 1 &&
      sameCanvas &&
      rate > 5,
    JSON.stringify({ before, after, sameCanvas, rate })
  );
  await originalCanvas?.dispose();
  await page.close();
}
```

Create `scripts/scene-contrast.mjs` so `verify` and `measure` use one exact probe implementation:

```javascript
import { decodePng, regionContrast, luminance, parseRgb } from './pixel-contrast.mjs';

const SELECTORS = ['h1', 'h2', 'h3', 'p', 'li', 'dd', 'dt', 'label'];

export async function settleSceneReveals(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(1600);
}

export async function measureSceneContrast(
  page,
  { depths = [0, 0.3, 0.6], waitMs = 1000 } = {}
) {
  const measured = [];
  await page.addStyleTag({
    content:
      '#__probe main *,#__probe header *,#__probe footer *{' +
      'color:transparent!important;-webkit-text-fill-color:transparent!important;' +
      'text-shadow:none!important}',
  });

  for (const depth of depths) {
    await page.evaluate((value) => {
      const maximum = document.documentElement.scrollHeight - innerHeight;
      scrollTo(0, maximum * value);
    }, depth);
    await page.waitForTimeout(waitMs);

    const targets = await page.evaluate((selectors) => {
      const output = [];
      const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
      for (const element of document.querySelectorAll(selectors.join(','))) {
        const text = (element.textContent || '').trim();
        if (!text || element.closest('[aria-hidden="true"]')) continue;
        const hasBlockChild = [...element.children].some((child) => {
          const display = getComputedStyle(child).display;
          return (
            ['block', 'flex', 'grid', 'list-item'].includes(display) &&
            (child.textContent || '').trim().length > 0
          );
        });
        if (hasBlockChild) continue;
        const rect = element.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 8) continue;
        if (rect.bottom < 4 || rect.top > innerHeight - 4) continue;
        const visibleTop = Math.max(headerBottom + 4, rect.y + 2);
        const visibleBottom = Math.min(innerHeight - 4, rect.bottom - 2);
        if (visibleBottom <= visibleTop) continue;
        const style = getComputedStyle(element);
        if (style.visibility === 'hidden' || Number(style.opacity) < 0.5) continue;
        const colorAlpha = style.color.startsWith('rgba')
          ? Number((style.color.match(/[\d.]+/g) || [])[3] ?? 1)
          : 1;
        if (colorAlpha < 0.1) continue;
        const size = parseFloat(style.fontSize);
        output.push({
          tag: element.tagName.toLowerCase(),
          text: text.slice(0, 28),
          color: style.color,
          size: Math.round(size),
          large: size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700),
          rect: {
            x: rect.x + 2,
            y: visibleTop,
            width: Math.max(1, rect.width - 4),
            height: visibleBottom - visibleTop,
          },
        });
      }
      return output;
    }, SELECTORS);
    if (targets.length === 0) continue;

    await page.evaluate(() => document.documentElement.setAttribute('id', '__probe'));
    await page.waitForTimeout(250);
    const screenshot = await page.screenshot({ type: 'png' });
    await page.evaluate(() => document.documentElement.removeAttribute('id'));
    const png = decodePng(screenshot);

    for (const target of targets) {
      const textLuminance = luminance(...parseRgb(target.color));
      const stats = regionContrast(png, target.rect, textLuminance, 1);
      if (!stats) continue;
      measured.push({
        depth,
        tag: target.tag,
        text: target.text,
        size: target.size,
        need: target.large ? 3 : 4.5,
        typical: stats.median,
        worst: stats.p005,
        absoluteWorst: stats.min,
      });
    }
  }
  return measured;
}
```

In `scripts/verify.mjs`, replace the low-level pixel import with:

```javascript
import { measureSceneContrast, settleSceneReveals } from './scene-contrast.mjs';
```

Replace the current single-theme pixel block with:

```javascript
for (const theme of THEMES) {
  const page = await createThemePage({ systemTheme: theme, storedTheme: theme });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { timeout: 20000 });
  await settleSceneReveals(page);
  const measured = await measureSceneContrast(page);
  const failing = measured.filter((result) => result.worst < result.need);
  const headings = measured.filter(
    (result) => result.tag === 'h1' || result.tag === 'h2'
  ).length;
  const worst = measured.reduce(
    (current, result) => Math.min(current, result.worst),
    Infinity
  );
  record(
    `${theme} pixel-contrast probe covers body copy and headings`,
    measured.length >= 25 && headings > 0,
    `${measured.length} regions, ${headings} headings`
  );
  record(
    `${theme} text over the WebGL scene meets AA`,
    failing.length === 0,
    failing.length
      ? failing.slice(0, 3).map((failure) =>
          `${failure.tag} "${failure.text}" ${failure.worst.toFixed(2)}:1 needs ${failure.need}`
        ).join(' | ')
      : `worst sustained ${worst.toFixed(2)}:1`
  );
  await page.close();
}
```

- [ ] **Step 2: Run verify and confirm the live palette contract is red**

```bash
npm run verify
```

Expected: `data-build-theme`/palette attributes are absent and the live engine remains the dark material palette after the DOM becomes light.

- [ ] **Step 3: Pass only the resolved theme into the lazy live engine**

In `App.tsx`, import `useTheme` from `./theme/themeContext`, then read it at the top of `App`:

```tsx
const theme = useTheme();
```

Change only the live lazy child:

```tsx
<BuildEngine theme={theme.resolvedTheme} />
```

Keep `StaticBuildEngine` prop-free in the Suspense, WebGL-failure, mobile, and reduced-motion paths.

- [ ] **Step 4: Bind the approved palette to existing material instances**

In `BuildEngine.tsx`, add:

```tsx
import {
  BUILD_ENGINE_PALETTES,
  type BuildEnginePalette,
  type Theme,
} from '../../theme/themePalette';

export interface BuildEngineProps {
  theme: Theme;
}
```

Replace the current `Scene` destructuring and inline prop type with this header:

```tsx
function Scene({
  pointer,
  animate,
  wrapperRef,
  statusRef,
  palette,
}: {
  pointer: MutableRefObject<{ x: number; y: number }>;
  animate: boolean;
  wrapperRef: MutableRefObject<HTMLDivElement | null>;
  statusRef: MutableRefObject<HTMLSpanElement | null>;
  palette: BuildEnginePalette;
}) {
```

Immediately after `const dummy = useMemo(() => new THREE.Object3D(), []);`, add:

```tsx
const latticeMaterialRef = useRef<THREE.PointsMaterial>(null);
const edgeMaterialRef = useRef<THREE.LineBasicMaterial>(null);
const nodeMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
const pulseMaterialRef = useRef<THREE.PointsMaterial>(null);

useEffect(() => {
  latticeMaterialRef.current?.color.set(palette.structure);
  edgeMaterialRef.current?.color.set(palette.structure);
  nodeMaterialRef.current?.color.set(palette.structure);
  pulseMaterialRef.current?.color.set(palette.signal);
}, [palette]);
```

Replace the four fixed material colors without adding keys or new geometry:

```tsx
<pointsMaterial
  ref={latticeMaterialRef}
  color={palette.structure}
  size={0.035}
  sizeAttenuation
  transparent
  opacity={0.34}
  depthWrite={false}
/>

<lineBasicMaterial
  ref={edgeMaterialRef}
  color={palette.structure}
  transparent
  opacity={0.24}
  depthWrite={false}
/>

<meshBasicMaterial
  ref={nodeMaterialRef}
  color={palette.structure}
  transparent
  opacity={0.78}
/>

<pointsMaterial
  ref={pulseMaterialRef}
  color={palette.signal}
  size={0.13}
  sizeAttenuation
  transparent
  opacity={0.95}
  blending={THREE.AdditiveBlending}
  depthWrite={false}
/>
```

Replace the exported `BuildEngine` function with this complete implementation:

```tsx
export function BuildEngine({ theme }: BuildEngineProps) {
  const palette = BUILD_ENGINE_PALETTES[theme];
  const { ref: wrapperRef, inView } = useInView<HTMLDivElement>({
    rootMargin: '0px',
    threshold: 0,
  });
  const statusRef = useRef<HTMLSpanElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const animate = inView && pageVisible;

  useEffect(() => {
    if (!animate) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [animate]);

  return (
    <div
      ref={wrapperRef}
      data-build-engine
      data-build-phase="specify"
      data-build-theme={theme}
      data-build-structure={palette.structure}
      data-build-signal={palette.signal}
      className="build-engine"
      aria-hidden="true"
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
          pointer={pointer}
          animate={animate}
          wrapperRef={wrapperRef}
          statusRef={statusRef}
          palette={palette}
        />
      </Canvas>
    </div>
  );
}
```

- [ ] **Step 5: Make the standalone pixel report run both palettes**

Replace the low-level pixel import in `scripts/measure-legibility.mjs` with:

```javascript
import { measureSceneContrast, settleSceneReveals } from './scene-contrast.mjs';
```

Keep the current URL and browser-executable discovery, delete the duplicated selectors/probe body, and replace everything from browser launch onward with:

```javascript
const THEMES = ['dark', 'light'];
const THEME_STORAGE_KEY = 'rahul-portfolio-theme';
const DEPTHS = [0, 0.25, 0.5, 0.75, 0.95];
const browser = await chromium.launch({
  executablePath: exe,
  args: ['--enable-unsafe-swiftshader'],
});
let failed = false;

for (const theme of THEMES) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: theme,
  });
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: THEME_STORAGE_KEY, value: theme }
  );
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { timeout: 20000 });
  await settleSceneReveals(page);
  const rows = await measureSceneContrast(page, { depths: DEPTHS, waitMs: 1500 });
  const failures = rows.filter((row) => row.worst < row.need);
  const marginal = rows.filter(
    (row) => row.worst >= row.need && row.absoluteWorst < row.need
  );
  const headings = rows.filter(
    (row) => row.tag === 'h1' || row.tag === 'h2'
  ).length;
  const minimum = rows.reduce(
    (current, row) => Math.min(current, row.worst),
    Infinity
  );

  console.log(`\n${theme}: measured ${rows.length} regions across ${DEPTHS.length} depths`);
  console.log('depth  size  need  typical  p99.5   max    element / text');
  for (const row of [...rows].sort((a, b) => a.worst - b.worst).slice(0, 14)) {
    const flag = row.worst < row.need
      ? 'FAIL'
      : row.absoluteWorst < row.need
        ? 'thin'
        : '    ';
    console.log(
      `${String(row.depth).padEnd(6)} ${String(row.size).padEnd(5)} ` +
        `${String(row.need).padEnd(5)} ${row.typical.toFixed(2).padStart(7)} ` +
        `${row.worst.toFixed(2).padStart(6)} ${row.absoluteWorst.toFixed(2).padStart(6)} ` +
        `${flag} ${row.tag} "${row.text}"`
    );
  }
  console.log(
    `${theme}: worst sustained ${minimum.toFixed(2)}:1; ` +
      `${failures.length} failing; ${marginal.length} thin-but-passing`
  );
  if (rows.length < 25 || headings === 0 || failures.length > 0) failed = true;
  await page.close();
}
await browser.close();
if (failed) process.exitCode = 1;
```

- [ ] **Step 6: Run canvas, fallback, and both-palette contrast gates**

```bash
npm run build
npm run lint
npm run verify
npm run measure
```

Expected: the same canvas element survives a theme change; exactly one canvas keeps drawing; palette attributes match all four approved hex values; dark and light pixel probes each cover at least 25 regions including a heading and have zero AA failures; reduced/mobile/WebGL-failure paths remain static, themed, and Three-free.

- [ ] **Step 7: Commit live and static engine theming**

```bash
git add src/App.tsx src/components/canvas/BuildEngine.tsx scripts/scene-contrast.mjs scripts/verify.mjs scripts/measure-legibility.mjs
git commit -m "feat: theme the Build Engine palette"
```

---

### Task 5: Deterministic dark/light captures and completion gate

**Files:**
- Modify: `scripts/capture.mjs:58-100`
- Verify: `index.html`
- Verify: `tailwind.config.js`
- Verify: `src/theme/themePalette.ts`
- Verify: `src/theme/themeContext.ts`
- Verify: `src/theme/ThemeProvider.tsx`
- Verify: `src/components/ui/ThemeToggle.tsx`
- Verify: `src/components/layout/Nav.tsx`
- Verify: `src/App.tsx`
- Verify: `src/components/canvas/BuildEngine.tsx`
- Verify: `src/design/tokens.css`
- Verify: `scripts/verify.mjs`
- Verify: `scripts/measure-legibility.mjs`

**Interfaces:**
- Consumes: storage key and theme labels from Tasks 1-4.
- Produces review artifacts: `.preview/theme-{dark|light}-{hero|work|panel|recognition|contact|footer|mobile-menu}.png`.
- Preserves: `public/og.png`, optional external demo capture, and `--site-only` behavior.

- [ ] **Step 1: Replace the site-review capture helper with an explicit theme input**

Use this helper in `scripts/capture.mjs`:

```javascript
const THEME_STORAGE_KEY = 'rahul-portfolio-theme';
const THEMES = ['dark', 'light'];

async function openPage(theme, width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme: theme,
  });
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: THEME_STORAGE_KEY, value: theme }
  );
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.waitForSelector('#hero h1');
  await page.waitForFunction(
    (expected) => document.documentElement.dataset.theme === expected,
    theme
  );
  await page.waitForTimeout(900);
  return page;
}
```

- [ ] **Step 2: Capture the exact desktop and mobile review matrix**

Replace the current single-theme review screenshot block with:

```javascript
for (const theme of THEMES) {
  const desktop = await openPage(theme, 1440, 900);
  await desktop.screenshot({ path: `.preview/theme-${theme}-hero.png` });

  await desktop.locator('[data-case-study-slug="aem-orchestrator"]').scrollIntoViewIfNeeded();
  await desktop.waitForTimeout(800);
  await desktop.screenshot({ path: `.preview/theme-${theme}-work.png` });

  await desktop.click('[data-open-case-study="aem-orchestrator"]');
  await desktop.locator('dialog[data-case-study-panel][open]').screenshot({
    path: `.preview/theme-${theme}-panel.png`,
  });
  await desktop.click('[data-close-case-study]');

  await desktop.locator('#recognition').scrollIntoViewIfNeeded();
  await desktop.waitForTimeout(800);
  await desktop.screenshot({ path: `.preview/theme-${theme}-recognition.png` });

  await desktop.locator('#contact').scrollIntoViewIfNeeded();
  await desktop.waitForTimeout(800);
  await desktop.locator('#contact').screenshot({
    path: `.preview/theme-${theme}-contact.png`,
  });
  await desktop.locator('footer').screenshot({
    path: `.preview/theme-${theme}-footer.png`,
  });
  await desktop.close();

  const mobile = await openPage(theme, 375, 812);
  await mobile.click('[aria-controls="mobile-menu"]');
  await mobile.waitForSelector('#mobile-menu [data-theme-toggle]');
  await mobile.screenshot({ path: `.preview/theme-${theme}-mobile-menu.png` });
  await mobile.close();
}
```

- [ ] **Step 3: Generate site-only captures and inspect every paired state**

```bash
npm run capture -- --site-only
```

Expected: fourteen current artifacts exist—seven dark and seven light—and every pair has identical geometry/typography with only semantic color, shadow, grain, and engine palette changes. Confirm the light readable fields are light, the copper signal is legible, the mobile action label targets the opposite theme, no fixed canvas disappears on desktop, and no canvas appears on mobile.

- [ ] **Step 4: Run the complete theme gate from a fresh development server**

Run these commands against a freshly started `npm run dev` process:

```bash
npm run build
npm run lint
npm run verify
npm run measure
npm run capture -- --site-only
git diff --check
git status --short
```

Expected:

- strict TypeScript build exits 0;
- ESLint exits 0 with zero warnings;
- every original check plus both-theme first-paint, storage, navigation, 10 viewport, CSS contrast, canvas identity, fallback, and pixel-contrast checks passes;
- `measure` reports zero failures and at least 25 regions plus a heading for each theme;
- captures show no layout shift, overflow, dark box in light mode, dark-theme shadow in light mode, unreadable focus/control/form/dialog text, or mobile Three.js request;
- `git diff --check` emits nothing;
- only the theme files named in this plan and `.preview` review artifacts are changed; do not stage the existing untracked `AGENTS.md`.

- [ ] **Step 5: Commit capture tooling only after visual review**

```bash
git add scripts/capture.mjs
git commit -m "test: capture both portfolio themes"
```

- [ ] **Step 6: Leave deployment as an explicit handoff**

Report the verified branch, commits, gate counts, worst dark/light sustained contrast, and the `.preview/theme-*.png` paths. Do not push, merge to `main`, or deploy to Vercel without an explicit follow-up request.
