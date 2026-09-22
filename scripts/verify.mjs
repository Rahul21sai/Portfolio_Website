/**
 * End-to-end verification against a running dev server.
 *
 * There is no unit-test runner in this project, so this script is the gate for
 * the behavioural findings the redesign claims to have fixed:
 *   - no horizontal overflow at any breakpoint (the contact form used to force a
 *     386px track into a 375px viewport)
 *   - the hero clears the fixed navbar instead of starting underneath it
 *   - the WebGL scene actually animates (frameloop="demand" with no invalidate()
 *     previously froze every scene after ~1 frame)
 *   - the scene still paints a static frame under prefers-reduced-motion
 *   - form inputs are programmatically labelled and status is announced
 *   - borders are not Tailwind's #e5e7eb preflight default
 *
 * Usage: node scripts/verify.mjs [url]
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { decodePng, regionContrast, luminance, parseRgb } from './pixel-contrast.mjs';

const URL = process.argv[2] ?? 'http://localhost:5173/';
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

const CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];
const executablePath = CANDIDATES.find((p) => existsSync(p));
if (!executablePath) {
  console.error('No system Chrome/Edge found.');
  process.exit(1);
}

const VIEWPORTS = [
  { name: '320  (small phone)', width: 320, height: 640 },
  { name: '375  (iPhone)', width: 375, height: 667 },
  { name: '768  (tablet)', width: 768, height: 1024 },
  { name: '1024 (small laptop)', width: 1024, height: 768 },
  { name: '1440 (desktop)', width: 1440, height: 900 },
];

const results = [];
function record(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });

// ---------------------------------------------------------- theme bootstrap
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

// ---------------------------------------------------------------- layout
for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  const m = await page.evaluate(() => {
    const de = document.documentElement;
    const h1 = document.querySelector('h1');
    const widest = [...document.querySelectorAll('body *')]
      .map((el) => ({
        sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').slice(0, 2).join('.') : ''),
        right: el.getBoundingClientRect().right,
      }))
      .sort((a, b) => b.right - a.right)[0];
    return {
      scrollWidth: de.scrollWidth,
      innerWidth: window.innerWidth,
      heroTop: h1 ? Math.round(h1.getBoundingClientRect().top) : null,
      sections: document.querySelectorAll('section[id]').length,
      widest,
    };
  });

  const overflow = m.scrollWidth - m.innerWidth;
  record(
    `${vp.name}  no horizontal overflow`,
    overflow <= 1,
    `scrollWidth ${m.scrollWidth} vs viewport ${m.innerWidth}${overflow > 1 ? ` (widest: ${m.widest?.sel} right=${Math.round(m.widest?.right)})` : ''}`
  );

  record(
    `${vp.name}  hero clears the 80px navbar`,
    m.heroTop !== null && m.heroTop >= 80,
    `h1 top at ${m.heroTop}px`
  );

  record(`${vp.name}  all 8 sections present`, m.sections === 8, `${m.sections} found`);
  record(`${vp.name}  no console errors`, errors.length === 0, errors.slice(0, 2).join(' | ') || 'clean');

  await page.close();
}

/*
 * ------------------------------------------------------------- WebGL frameloop
 * Measured by counting WebGL draw calls, not by comparing screenshots.
 *
 * Pixel comparison is the wrong instrument in both directions: two captures of a
 * provably static canvas (3 draw calls total, 0/sec steady state) still differ
 * byte-wise, and two captures of a healthy animating canvas can come back
 * identical. Draw counts are exact and deterministic.
 */
function instrumentDrawCalls(page) {
  return page.addInitScript(() => {
    window.__draws = 0;
    const patch = (proto) => {
      for (const m of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
        if (!proto || !proto[m]) continue;
        const original = proto[m];
        proto[m] = function (...args) {
          window.__draws += 1;
          return original.apply(this, args);
        };
      }
    };
    patch(WebGLRenderingContext.prototype);
    patch(window.WebGL2RenderingContext && WebGL2RenderingContext.prototype);
  });
}

async function drawRate(page, ms = 1200) {
  const before = await page.evaluate(() => window.__draws);
  await page.waitForTimeout(ms);
  return (await page.evaluate(() => window.__draws)) - before;
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await instrumentDrawCalls(page);
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(1500);

  const total = await page.evaluate(() => window.__draws);
  record('WebGL scene draws geometry', total > 0, `${total} draw calls after load`);

  const rate = await drawRate(page);
  record(
    'WebGL scene animates (frameloop fix)',
    rate > 5,
    `${rate} draw calls/1.2s — a frozen scene reports 0`
  );

  const shot = await page.locator('canvas').first().screenshot();
  record(
    'WebGL scene renders visible content',
    shot.length > 20_000,
    `canvas screenshot ${(shot.length / 1024).toFixed(0)}KB (blank would be ~1-2KB)`
  );

  await page.close();
}

// -------------------------------------- reduced motion: authored static fallback
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  await instrumentDrawCalls(page);
  const heavyRequests = [];
  page.on('request', (request) => {
    if (/(@react-three|three\.module|\/three\.js|OrchestrationGraph\.tsx|\/BuildEngine\.tsx)/i.test(request.url())) {
      heavyRequests.push(request.url());
    }
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const state = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    fallbacks: document.querySelectorAll('[data-build-fallback]').length,
  }));
  record(
    'reduced motion uses the authored static Build Engine',
    state.canvases === 0 && state.fallbacks === 1,
    `${state.canvases} canvases, ${state.fallbacks} fallbacks`
  );

  const rate = await drawRate(page, 1500);
  record(
    'prefers-reduced-motion holds the scene still',
    rate === 0,
    `${rate} draw calls/1.5s after settling`
  );
  record(
    'reduced motion does not fetch the Three.js scene',
    heavyRequests.length === 0,
    heavyRequests.slice(0, 2).join(' | ') || 'no heavy scene requests'
  );

  const contentVisible = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    return !!h1 && h1.getBoundingClientRect().height > 0 && getComputedStyle(h1).opacity === '1';
  });
  record('reduced motion still reveals content', contentVisible, 'h1 visible and opaque');

  await page.close();
}

// ------------------------------------------------------------ accessibility
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });

  const a11y = await page.evaluate(() => {
    const fields = [...document.querySelectorAll('#contact input:not([aria-hidden]), #contact textarea')];
    const labelled = fields.filter((f) => f.id && document.querySelector(`label[for="${f.id}"]`));
    const input = document.querySelector('#contact input');
    const style = input ? getComputedStyle(input) : null;
    const headings = [...document.querySelectorAll('h1,h2,h3')].map((h) => +h.tagName[1]);

    let order = true;
    for (let i = 1; i < headings.length; i += 1) if (headings[i] - headings[i - 1] > 1) order = false;

    return {
      fields: fields.length,
      labelled: labelled.length,
      ariaLive: !!document.querySelector('#contact [aria-live]'),
      skipLink: !!document.querySelector('a[href="#work"].sr-only, a.sr-only'),
      menuExpanded: document.querySelector('[aria-controls="mobile-menu"]')?.hasAttribute('aria-expanded'),
      borderColor: style?.borderBottomColor ?? null,
      canvasHidden: [...document.querySelectorAll('canvas')].every(
        (c) => c.closest('[aria-hidden="true"]') !== null
      ),
      headingOrder: order,
      cursorNone: getComputedStyle(document.body).cursor === 'none',
    };
  });

  record('contact fields programmatically labelled', a11y.fields > 0 && a11y.fields === a11y.labelled, `${a11y.labelled}/${a11y.fields}`);
  record('form status is an aria-live region', a11y.ariaLive);
  record('skip link present', a11y.skipLink);
  record('menu toggle exposes aria-expanded', !!a11y.menuExpanded);
  record('canvas hidden from assistive tech', a11y.canvasHidden);
  record('heading order has no skips', a11y.headingOrder);
  record('body cursor is not hidden', !a11y.cursorNone, `cursor: ${a11y.cursorNone ? 'none' : 'visible'}`);
  record(
    'borders are not Tailwind preflight #e5e7eb',
    a11y.borderColor !== 'rgb(229, 231, 235)',
    `input border-bottom: ${a11y.borderColor}`
  );

  await page.close();
}

// ------------------------------------- every section reveals when scrolled to
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });

  // Scroll in steps so each whileInView observer fires, as a real reader would.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 260));
    }
  });
  // Reveal transitions run 720ms; a 900ms settle caught late rows mid-fade and
  // reported them as transparent about one run in three.
  await page.waitForTimeout(2200);

  /*
   * Check the text that must be readable, not every element: several elements are
   * deliberately translucent (the hero canvas at 90%, project-cover grid overlays
   * at 18%, the contact honeypot at 0) and flagging those produced false failures.
   */
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll('section[id]')]
      .map((section) => {
        const copy = [...section.querySelectorAll('h1, h2, h3, p, dt, dd, li, label')];
        const invisible = copy.filter((el) => {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') return false;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return false;
          return +style.opacity < 0.95;
        });
        return { id: section.id, invisible: invisible.length, total: copy.length };
      })
      .filter((s) => s.invisible > 0)
  );

  record(
    'all sections reveal their content on scroll',
    hidden.length === 0,
    hidden.length ? hidden.map((h) => `${h.id}:${h.invisible} still transparent`).join(', ') : 'every section fully opaque'
  );

  await page.close();
}

// --------------------------------------- contrast, headings, focus, targets
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 220));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1600);

  // Every rendered text node must clear WCAG AA for its size. text-ash/80 was
  // 3.88:1 and shipped on the densest copy on the page.
  const contrast = await page.evaluate(() => {
    const lum = (c) => {
      const [r, g, b] = c.map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const parse = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    const flatten = (el) => {
      // Walk up for the first opaque background.
      let node = el;
      while (node) {
        const bg = getComputedStyle(node).backgroundColor;
        const p = parse(bg);
        const alpha = bg.startsWith('rgba') ? Number((bg.match(/[\d.]+/g) || [])[3] ?? 1) : 1;
        if (p.length === 3 && alpha > 0.9) return p;
        node = node.parentElement;
      }
      return [8, 8, 10];
    };
    const ratio = (a, b) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };

    const bad = [];
    for (const el of document.querySelectorAll('p, li, dd, dt, span, a, label, h1, h2, h3')) {
      const text = (el.textContent || '').trim();
      if (!text || el.children.length > 0) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.1) continue;

      // Decorative text is exempt from SC 1.4.3: the generated project covers set
      // huge index numerals in transparent fill with a stroke, inside aria-hidden
      // containers. They are picture, not copy.
      if (el.closest('[aria-hidden="true"]')) continue;
      const colorAlpha = cs.color.startsWith('rgba')
        ? Number((cs.color.match(/[\d.]+/g) || [])[3] ?? 1)
        : 1;
      if (colorAlpha < 0.1) continue;
      const size = parseFloat(cs.fontSize);
      const weight = Number(cs.fontWeight) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      const r = ratio(parse(cs.color), flatten(el));
      if (r < need - 0.05) {
        bad.push({ text: text.slice(0, 34), size: Math.round(size), ratio: r.toFixed(2), need });
      }
    }
    return bad;
  });

  record(
    'all text meets WCAG AA contrast',
    contrast.length === 0,
    contrast.length
      ? contrast.slice(0, 3).map((c) => `"${c.text}" ${c.size}px ${c.ratio}:1 (needs ${c.need})`).join(' | ')
      : 'every text node clears its threshold'
  );

  // Each section needs an accessible name; Now and Capabilities had h3s nested
  // under no h2 at all.
  const sections = await page.evaluate(() =>
    [...document.querySelectorAll('main > section[id]')].map((s) => ({
      id: s.id,
      hasHeading: !!s.querySelector('h1, h2'),
    }))
  );
  const unnamed = sections.filter((s) => !s.hasHeading).map((s) => s.id);
  record('every section has an h1/h2', unnamed.length === 0, unnamed.join(', ') || 'all named');

  // outline-none on the inputs suppressed the global amber focus ring.
  await page.focus('#contact input');
  const focusRing = await page.evaluate(() => {
    const cs = getComputedStyle(document.activeElement);
    return { width: cs.outlineWidth, style: cs.outlineStyle, tag: document.activeElement.tagName };
  });
  record(
    'focused input shows a visible outline',
    focusRing.style !== 'none' && parseFloat(focusRing.width) > 0,
    `${focusRing.tag}: ${focusRing.width} ${focusRing.style}`
  );

  // Anchor targets and focusables must clear the fixed 80px header (SC 2.4.11).
  const smAll = await page.evaluate(() => {
    const secs = [...document.querySelectorAll('main > section[id]')].map(
      (s) => parseFloat(getComputedStyle(s).scrollMarginTop) || 0
    );
    const focusable = document.querySelector('#work a, #work button');
    return {
      minSection: Math.min(...secs),
      link: focusable ? parseFloat(getComputedStyle(focusable).scrollMarginTop) || 0 : 0,
    };
  });
  record(
    'anchor targets clear the fixed header',
    smAll.minSection >= 64 && smAll.link >= 64,
    `sections ${smAll.minSection}px, links ${smAll.link}px`
  );

  await page.close();
}

// Primary mobile controls need a real tap target.
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const box = await page.locator('[aria-controls="mobile-menu"]').boundingBox();
  record(
    'mobile menu toggle is a usable tap target',
    !!box && box.height >= 36 && box.width >= 36,
    box ? `${Math.round(box.width)}x${Math.round(box.height)}px` : 'not found'
  );
  await page.close();
}

/*
 * ------------------------------------------------------- the dynamic behaviours
 * A fixed full-viewport WebGL layer is exactly the kind of thing that silently
 * swallows every click, and a counter that never reaches its target silently
 * misreports the data. Both are exercised, not just inspected.
 */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600);

  // The scene layer must be inert and behind the content.
  const layer = await page.evaluate(() => {
    const el = document.querySelector('.scene-layer');
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { pointerEvents: cs.pointerEvents, zIndex: cs.zIndex, position: cs.position };
  });
  record(
    'scene layer is inert and behind content',
    !!layer && layer.pointerEvents === 'none' && Number(layer.zIndex) <= 0,
    layer ? `pointer-events:${layer.pointerEvents} z-index:${layer.zIndex}` : 'layer absent'
  );

  // Clicking through the layer must still reach the hero CTA.
  await page.click('#hero a[href="#work"]');
  await page.waitForTimeout(2200);
  const afterCta = await page.evaluate(() => window.scrollY);
  record('hero CTA is clickable through the scene layer', afterCta > 200, `scrollY ${afterCta}`);

  // Reading-progress rule tracks scroll.
  const progressAt = async () =>
    page.evaluate(() => {
      const bar = document.querySelector('header .bg-amber');
      if (!bar) return null;
      const m = new DOMMatrixReadOnly(getComputedStyle(bar).transform);
      return m.a; // scaleX
    });
  const midProgress = await progressAt();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1600);
  const endProgress = await progressAt();
  record(
    'reading-progress rule tracks scroll',
    midProgress !== null && endProgress !== null && endProgress > midProgress && endProgress > 0.8,
    `scaleX ${midProgress?.toFixed(2)} → ${endProgress?.toFixed(2)}`
  );

  await page.close();
}

// Metrics must actually reach their authored values, not stall part-way.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  const metrics = await page.evaluate(() =>
    [...document.querySelectorAll('#proof dt')].map((dt) => ({
      // The sr-only span holds the authored value; the aria-hidden span animates.
      authored: dt.querySelector('.sr-only')?.textContent?.trim() ?? null,
      shown: dt.querySelector('[aria-hidden="true"]')?.textContent?.trim() ?? null,
    }))
  );
  const mismatched = metrics.filter((m) => m.authored !== m.shown);
  record(
    'metric counters settle on their authored values',
    metrics.length > 0 && mismatched.length === 0,
    mismatched.length
      ? mismatched.map((m) => `${m.authored} showing ${m.shown}`).join(', ')
      : `${metrics.length} metrics matched`
  );

  // Word-split reveal must not corrupt the heading text.
  const heading = await page.evaluate(() => {
    const h1 = document.querySelector('#hero h1');
    return {
      text: h1?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
      srOnly: h1?.querySelector('.sr-only')?.textContent?.trim() ?? null,
    };
  });
  record(
    'display heading reveal preserves its text',
    !!heading.srOnly &&
      heading.srOnly === 'I build AI systems that turn specifications into shipped software.',
    heading.srOnly ?? 'missing'
  );

  await page.close();
}

/*
 * ------------------------------- measured contrast of text over the WebGL scene
 * The CSS-based contrast check above walks up for the first opaque background and
 * finds `ink`, so it is blind to the canvas rendering behind the text. This one
 * samples real pixels: hide the glyphs, screenshot what is actually behind them,
 * decode the PNG, and take a low percentile of per-pixel contrast.
 *
 * This is the gate on `.scene-layer` strength. Without it, tuning the scene is
 * guesswork — the first version of the persistent layer measured 1.47:1 on body
 * copy while looking fine to the eye.
 */
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { timeout: 20000 });

  await page.evaluate(async () => {
    const step = window.innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 200));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1400);

  const SELECTORS = ['h1', 'h2', 'h3', 'p', 'li', 'dd', 'dt', 'label'];
  const measured = [];

  for (const depth of [0, 0.3, 0.6]) {
    await page.evaluate((d) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, max * d);
    }, depth);
    await page.waitForTimeout(1000);

    const targets = await page.evaluate((selectors) => {
      const out = [];
      const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
      for (const el of document.querySelectorAll(selectors.join(','))) {
        const text = (el.textContent || '').trim();
        if (!text) continue;
        if (el.closest('[aria-hidden="true"]')) continue;

        // Skip containers, but keep elements whose children are inline — the
        // display headings wrap every word in a span.
        const hasBlockChild = [...el.children].some((c) => {
          const d = getComputedStyle(c).display;
          return (
            (d === 'block' || d === 'flex' || d === 'grid' || d === 'list-item') &&
            (c.textContent || '').trim().length > 0
          );
        });
        if (hasBlockChild) continue;

        const r = el.getBoundingClientRect();
        if (r.width < 10 || r.height < 8) continue;
        if (r.bottom < 4 || r.top > window.innerHeight - 4) continue;
        const visibleTop = Math.max(headerBottom + 4, r.y + 2);
        const visibleBottom = Math.min(window.innerHeight - 4, r.bottom - 2);
        if (visibleBottom <= visibleTop) continue;

        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || +cs.opacity < 0.5) continue;
        const alpha = cs.color.startsWith('rgba')
          ? Number((cs.color.match(/[\d.]+/g) || [])[3] ?? 1)
          : 1;
        if (alpha < 0.1) continue;

        const size = parseFloat(cs.fontSize);
        out.push({
          tag: el.tagName.toLowerCase(),
          text: text.slice(0, 28),
          color: cs.color,
          size: Math.round(size),
          large: size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700),
          // Inset so an element's own 1px border is not sampled as background.
          rect: {
            x: r.x + 2,
            y: visibleTop,
            width: Math.max(1, r.width - 4),
            height: visibleBottom - visibleTop,
          },
        });
      }
      return out;
    }, SELECTORS);

    if (targets.length === 0) continue;

    // Remove only the glyphs. Hiding containers would also hide the `.readable`
    // scrims, which are their descendants, and report failures the page does not
    // actually have.
    await page.addStyleTag({
      content:
        '#__probe main *,#__probe header *,#__probe footer *{color:transparent!important;' +
        '-webkit-text-fill-color:transparent!important;text-shadow:none!important}',
    });
    await page.evaluate(() => document.documentElement.setAttribute('id', '__probe'));
    await page.waitForTimeout(250);
    const shot = await page.screenshot({ type: 'png' });
    await page.evaluate(() => document.documentElement.removeAttribute('id'));

    const png = decodePng(shot);
    for (const t of targets) {
      const textLum = luminance(...parseRgb(t.color));
      const stats = regionContrast(png, t.rect, textLum, 1);
      if (!stats) continue;
      measured.push({
        tag: t.tag,
        text: t.text,
        size: t.size,
        need: t.large ? 3 : 4.5,
        worst: stats.p005,
      });
    }
  }

  await page.close();

  const failing = measured.filter((m) => m.worst < m.need);
  const worst = measured.reduce((acc, m) => Math.min(acc, m.worst), Infinity);

  // Coverage guard: if the selectors or filters ever stop matching display type,
  // this check would pass vacuously.
  const headings = measured.filter((m) => m.tag === 'h1' || m.tag === 'h2').length;
  record(
    'pixel-contrast probe covers body copy and headings',
    measured.length >= 25 && headings > 0,
    `${measured.length} regions, ${headings} headings`
  );

  record(
    'text over the WebGL scene meets AA (measured in pixels)',
    failing.length === 0,
    failing.length
      ? failing
          .slice(0, 3)
          .map((f) => `${f.tag} "${f.text}" ${f.size}px ${f.worst.toFixed(2)}:1 needs ${f.need}`)
          .join(' | ')
      : `worst sustained ${Number.isFinite(worst) ? worst.toFixed(2) : 'n/a'}:1`
  );
}

// ------------------------------------------------------- no dead links in DOM
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const bad = await page.evaluate(() =>
    [...document.querySelectorAll('a[href]')]
      .map((a) => a.getAttribute('href'))
      .filter((h) => h === '#' || h === '' || h === 'null' || h === 'undefined')
  );
  record('no placeholder href="#" links', bad.length === 0, bad.length ? bad.join(', ') : 'none');
  await page.close();
}

/*
 * ---------------------------------------------------------------- interaction
 * These four exist because the suite was passing 34/34 while mobile navigation
 * was completely dead. Structural checks that never open a menu, never click a
 * link and never resize a live page cannot see behavioural regressions.
 */

// Mobile nav links must actually scroll. Lenis ignores scrollTo() while stopped,
// so releasing the scroll lock has to happen before the scroll, not in the
// effect cleanup that runs after the handler returns.
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  await page.click('[aria-controls="mobile-menu"]');
  await page.waitForTimeout(350);
  const opened = await page.evaluate(
    () => document.querySelector('[aria-controls="mobile-menu"]')?.getAttribute('aria-expanded') === 'true'
  );
  record('mobile menu opens', opened);

  await page.click('#mobile-menu button:has-text("Recognition")');
  await page.waitForTimeout(2400);
  const y = await page.evaluate(() => window.scrollY);
  record('mobile nav link scrolls the page', y > 200, `scrollY ${y}`);

  await page.close();
}

// Widening past the mobile breakpoint while the menu is open must not leave the
// page scroll-locked with no visible control to unlock it.
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await page.click('[aria-controls="mobile-menu"]');
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(800);

  const state = await page.evaluate(() => ({
    stopped: document.documentElement.classList.contains('lenis-stopped'),
    overflow: document.documentElement.style.overflow,
  }));
  record(
    'resizing past mobile releases the scroll lock',
    !state.stopped && state.overflow !== 'hidden',
    `lenis-stopped=${state.stopped} overflow="${state.overflow}"`
  );

  await page.close();
}

// The canvas must UNMOUNT below lg, not be CSS-hidden. A display:none canvas
// measures 0x0, which makes R3F skip configure(), so a frameloop change never
// reaches the store and the loop renders forever into an invisible element.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await instrumentDrawCalls(page);
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(1400);

  const desktopRate = await drawRate(page);
  record('canvas renders on desktop', desktopRate > 5, `${desktopRate} draw calls/1.2s`);

  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(1200);
  const belowRate = await drawRate(page);
  const below = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    fallbacks: document.querySelectorAll('[data-build-fallback]').length,
  }));

  record(
    'canvas unmounts and falls back below lg',
    belowRate < 5 && below.canvases === 0 && below.fallbacks === 1,
    `${belowRate} draws/s, ${below.canvases} canvases, ${below.fallbacks} fallbacks`
  );

  await page.close();
}

// Loading at a mobile width must never request the lazy Three/R3F module.
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const heavyRequests = [];
  page.on('request', (request) => {
    if (/(@react-three|three\.module|\/three\.js|OrchestrationGraph\.tsx|\/BuildEngine\.tsx)/i.test(request.url())) {
      heavyRequests.push(request.url());
    }
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const state = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    fallbacks: document.querySelectorAll('[data-build-fallback]').length,
  }));
  record(
    'mobile uses the static engine without fetching Three.js',
    state.canvases === 0 && state.fallbacks === 1 && heavyRequests.length === 0,
    `${state.canvases} canvases, ${state.fallbacks} fallbacks, ${heavyRequests.length} heavy requests`
  );
  await page.close();
}

// The hero must not consume the whole viewport on a common laptop.
for (const vp of [
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1440x900', width: 1440, height: 900 },
]) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const m = await page.evaluate(() => {
    const cta = document.querySelector('#hero a[href="#work"]');
    const h1 = document.querySelector('#hero h1');
    return {
      ctaBottom: cta ? Math.round(cta.getBoundingClientRect().bottom) : null,
      fontSize: h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : null,
      vh: window.innerHeight,
    };
  });

  record(
    `hero CTA above the fold at ${vp.name}`,
    m.ctaBottom !== null && m.ctaBottom <= m.vh,
    `CTA bottom ${m.ctaBottom} / viewport ${m.vh}, h1 ${m.fontSize}px`
  );

  await page.close();
}

// The live engine exposes the same semantic phase map used by the visible state
// label and the deterministic geometry interpolation.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const engineCount = await page.locator('[data-build-engine]').count();
  record('desktop renders the semantic Build Engine', engineCount === 1, `${engineCount} found`);

  if (engineCount === 1) {
    const samples = [];
    for (const [progress, expected] of [
      [0.05, 'specify'],
      [0.3, 'reason'],
      [0.6, 'build'],
      [0.9, 'ship'],
    ]) {
      await page.evaluate((value) => {
        const max = document.documentElement.scrollHeight - innerHeight;
        scrollTo(0, max * value);
      }, progress);
      await page.waitForTimeout(900);
      samples.push({
        expected,
        actual: await page.locator('[data-build-engine]').getAttribute('data-build-phase'),
      });
    }
    record(
      'Build Engine follows the approved four-phase map',
      samples.every((sample) => sample.actual === sample.expected),
      JSON.stringify(samples)
    );
  } else {
    record('Build Engine follows the approved four-phase map', false, 'engine missing');
  }
  await page.close();
}

// A failed WebGL capability check must never leave an empty or crashing hero.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (String(type).startsWith('webgl')) return null;
      return original.call(this, type, ...args);
    };
  });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const state = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    fallbacks: document.querySelectorAll('[data-build-fallback]').length,
  }));
  record(
    'WebGL failure renders the authored static Build Engine',
    state.canvases === 0 && state.fallbacks === 1,
    `${state.canvases} canvases, ${state.fallbacks} fallbacks`
  );
  await page.close();
}

// ----------------------------------------------------- project information architecture
// The redesigned work narrative has three deep flagship studies and three
// deliberately secondary Lab entries. This is a behavioral content contract,
// not a count derived from the underlying data array.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });

  const hierarchy = await page.evaluate(() => ({
    flagships: [...document.querySelectorAll('[data-case-study-slug]')].map((el) =>
      el.getAttribute('data-case-study-slug')
    ),
    lab: [...document.querySelectorAll('[data-lab-project]')].map((el) =>
      el.getAttribute('data-lab-project')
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
    `${hierarchy.workHeading ?? 'missing'} / ${hierarchy.labHeading ?? 'missing'}`
  );

  await page.close();
}

// -------------------------------------------------------- approved page composition
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const composition = await page.evaluate(() => ({
    order: [...document.querySelectorAll('main > section[id]')].map((element) => element.id),
    h1:
      document.querySelector('#hero h1 .sr-only')?.textContent?.trim() ??
      document.querySelector('#hero h1')?.textContent?.replace(/\s+/g, ' ').trim(),
    availability: document.querySelector('[data-availability]')?.textContent?.trim(),
    proofCount: document.querySelectorAll('#proof dt').length,
    heroMetrics: document.querySelectorAll('#hero dt').length,
    storyHeading: document.querySelector('#story h2')?.textContent?.trim(),
  }));

  record(
    'page follows the approved Build Engine information architecture',
    JSON.stringify(composition.order) ===
      JSON.stringify([
        'hero',
        'proof',
        'work',
        'lab',
        'story',
        'capabilities',
        'recognition',
        'contact',
      ]),
    JSON.stringify(composition.order)
  );
  record(
    'hero uses the approved positioning and proof is separate',
    composition.h1 ===
      'I build AI systems that turn specifications into shipped software.' &&
      composition.availability === 'Open to SDE and AI engineering roles.' &&
      composition.proofCount === 4 &&
      composition.heroMetrics === 0 &&
      composition.storyHeading === 'Engineering story',
    JSON.stringify(composition)
  );

  await page.close();
}

// ---------------------------------------------------- case-study route and modal
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const opener = page.locator('[data-open-case-study="aem-orchestrator"]');
  const openerCount = await opener.count();
  record('flagship exposes a case-study opener', openerCount === 1, `${openerCount} found`);

  if (openerCount === 1) {
    await opener.scrollIntoViewIfNeeded();
    const beforeY = await page.evaluate(() => window.scrollY);
    await opener.click();
    await page.waitForFunction(
      () => document.querySelector('dialog[data-case-study-panel]')?.open === true
    );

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

    await page.locator('dialog[open] [data-close-case-study]').focus();
    await page.keyboard.press('Shift+Tab');
    const wrapped = await page.evaluate(() => !!document.activeElement?.closest('dialog[open]'));
    record('case-study panel traps keyboard focus', wrapped);

    await page.keyboard.press('Escape');
    await page.waitForFunction(
      () => document.querySelector('dialog[data-case-study-panel]')?.open !== true
    );
    const closed = await page.evaluate(() => ({
      hash: location.hash,
      stopped: document.documentElement.classList.contains('lenis-stopped'),
      focus: document.activeElement?.getAttribute('data-open-case-study'),
      y: window.scrollY,
    }));
    record(
      'Escape closes the panel, unlocks scroll and restores context',
      closed.hash !== '#case-study/aem-orchestrator' &&
        !closed.stopped &&
        closed.focus === 'aem-orchestrator' &&
        Math.abs(closed.y - beforeY) < 4,
      JSON.stringify(closed)
    );

    await page.click('[data-open-case-study="reviewmind"]');
    await page.waitForFunction(() => location.hash === '#case-study/reviewmind');
    await page.goBack();
    await page.waitForFunction(
      () => document.querySelector('dialog[data-case-study-panel]')?.open !== true
    );
    await page.goForward();
    await page.waitForFunction(
      () =>
        location.hash === '#case-study/reviewmind' &&
        document.querySelector('dialog[data-case-study-panel]')?.open === true
    );
    record(
      'browser Back and Forward close and reopen the case study',
      (await page.locator('dialog[open] h2').textContent())?.trim() === 'ReviewMind'
    );
  } else {
    record('case-study opener updates the hash, opens a modal and locks scroll', false, 'opener missing');
    record('case-study panel traps keyboard focus', false, 'opener missing');
    record('Escape closes the panel, unlocks scroll and restores context', false, 'opener missing');
    record('browser Back and Forward close and reopen the case study', false, 'opener missing');
  }

  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${URL}#case-study/reviewmind`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const direct = await page.evaluate(() => ({
    title: document.querySelector('dialog[open] h2')?.textContent?.trim(),
    open: document.querySelector('dialog[data-case-study-panel]')?.open === true,
  }));
  record(
    'direct case-study hashes open the requested study',
    direct.open && direct.title === 'ReviewMind',
    JSON.stringify(direct)
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${URL}#case-study/not-real`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const invalid = await page.evaluate(() => ({
    hash: location.hash,
    open: document.querySelector('dialog[data-case-study-panel]')?.open === true,
  }));
  record(
    'invalid case-study hashes fail closed',
    invalid.hash === '#work' && !invalid.open,
    JSON.stringify(invalid)
  );
  await page.close();
}

// ----------------------------------------------------- project-specific visuals
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const visuals = await page.evaluate(() =>
    [...document.querySelectorAll('[data-project-visual]')].map((element) =>
      element.getAttribute('data-project-visual')
    )
  );
  record(
    'each flagship has distinct authored art direction',
    JSON.stringify(visuals.slice(0, 3)) ===
      JSON.stringify(['pipeline', 'review-loop', 'itinerary']),
    JSON.stringify(visuals)
  );

  const reviewImage = page.locator('[data-project-visual="review-loop"] img');
  if ((await reviewImage.count()) === 1) {
    await reviewImage.evaluate((image) =>
      image.dispatchEvent(new Event('error', { bubbles: true }))
    );
    await page.waitForTimeout(100);
  }
  const fallbackCount = await page.locator(
    '[data-project-visual-fallback="review-loop"]'
  ).count();
  record(
    'failed project media switches to an authored fallback',
    fallbackCount === 1,
    `${fallbackCount} fallbacks`
  );
  await page.close();
}

// ----------------------------------------------------------- contact behavior
// Every Formspree request in these checks is intercepted locally. No test data
// leaves the machine or reaches Rahul's public endpoint.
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
    [...document.querySelectorAll('[data-field-error]')].map((element) => ({
      field: element.getAttribute('data-field-error'),
      text: element.textContent?.trim(),
    }))
  );
  record(
    'contact validation identifies every required field without transmitting',
    JSON.stringify(errors) ===
      JSON.stringify([
        { field: 'name', text: 'Enter your name.' },
        { field: 'email', text: 'Enter your email.' },
        { field: 'subject', text: 'Enter a subject.' },
        { field: 'message', text: 'Enter a message.' },
      ]) && requests === 0,
    JSON.stringify({ errors, requests })
  );
  await page.close();
}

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
  const sent = await page
    .waitForSelector('[data-contact-status="sent"]', { timeout: 2000 })
    .then(() => true)
    .catch(() => false);
  const values = await page.evaluate(() => ({
    name: document.querySelector('input[name="name"]')?.value,
    email: document.querySelector('input[name="email"]')?.value,
    subject: document.querySelector('input[name="subject"]')?.value,
    message: document.querySelector('textarea[name="message"]')?.value,
  }));
  record(
    'contact success resets fields and prevents duplicate POSTs',
    sent && calls === 1 && Object.values(values).every((value) => value === ''),
    JSON.stringify({ sent, calls, values })
  );
  await page.close();
}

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
  const failed = await page
    .waitForSelector('[data-contact-status="error"]', { timeout: 1500 })
    .then(() => true)
    .catch(() => false);
  const preserved = await page.inputValue('#contact textarea[name="message"]');
  const directEmail = await page.locator('#contact a[href^="mailto:"]').count();
  await page.click('#contact button[type="submit"]');
  const retried = await page
    .waitForSelector('[data-contact-status="sent"]', { timeout: 1500 })
    .then(() => true)
    .catch(() => false);
  record(
    'contact failure preserves input and permits retry',
    failed &&
      retried &&
      preserved === 'Keep this after failure.' &&
      directEmail === 1 &&
      calls === 2,
    JSON.stringify({ failed, retried, preserved, directEmail, calls })
  );
  await page.close();
}

// ------------------------------------------------------------ metadata contract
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
  const expectedTitle = 'Naga Sai Rahul Vudumula — AI Systems & Software Engineering';
  const expectedDescription =
    'Application Developer in Bengaluru building LLM-powered developer tooling, Java/AEM platforms and agent workflows. Explore selected AI and SDE case studies.';
  record(
    'metadata matches the approved Build Engine positioning',
    metadata.title === expectedTitle &&
      metadata.ogTitle === expectedTitle &&
      metadata.description === expectedDescription &&
      metadata.ogAlt ===
        'Naga Sai Rahul Vudumula — I build AI systems that turn specifications into shipped software.' &&
      metadata.h1 === 'I build AI systems that turn specifications into shipped software.',
    JSON.stringify(metadata)
  );
  await page.close();
}

await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.log('\nFailures:');
  failed.forEach((f) => console.log(`  - ${f.name}: ${f.detail}`));
  process.exit(1);
}
