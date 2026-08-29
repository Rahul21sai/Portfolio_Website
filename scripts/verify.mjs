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

const URL = process.argv[2] ?? 'http://localhost:5173/';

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

  record(`${vp.name}  all 6 sections present`, m.sections === 6, `${m.sections} found`);
  record(`${vp.name}  no console errors`, errors.length === 0, errors.slice(0, 2).join(' | ') || 'clean');

  await page.close();
}

// ------------------------------------------------- WebGL actually animates
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(1500); // let the scene settle

  /*
   * Sample several frames rather than two: an individual pair can come back
   * byte-identical even on a healthy scene (slow software GL, or the compositor
   * serving a cached frame), which made a 2-frame comparison flaky. A genuinely
   * frozen scene yields zero differing pairs, so requiring at least one keeps the
   * assertion meaningful.
   */
  const canvas = page.locator('canvas').first();
  const frames = [];
  for (let i = 0; i < 4; i += 1) {
    frames.push(await canvas.screenshot());
    if (i < 3) await page.waitForTimeout(800);
  }
  const changes = frames.slice(1).filter((f, i) => Buffer.compare(f, frames[i]) !== 0).length;
  const a = frames[0];

  record(
    'WebGL scene animates (frameloop fix)',
    changes > 0,
    changes > 0
      ? `${changes}/3 consecutive frame pairs differ`
      : 'all 4 frames identical — scene is frozen'
  );

  /*
   * Assert the canvas is drawing real geometry via screenshot weight rather than
   * gl.readPixels: the context is created without preserveDrawingBuffer, so
   * readPixels after a completed frame always reads empty and would fail even on
   * a perfectly healthy scene.
   *
   * An empty transparent canvas of this size compresses to a couple of KB; a
   * populated one is orders of magnitude larger.
   */
  record(
    'WebGL scene draws visible geometry',
    a.length > 20_000,
    `canvas screenshot ${(a.length / 1024).toFixed(0)}KB (blank would be ~1-2KB)`
  );

  await page.close();
}

// --------------------------------------------- reduced motion: static frame
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(1200);

  const canvas = page.locator('canvas').first();
  const a = await canvas.screenshot();
  await page.waitForTimeout(1000);
  const b = await canvas.screenshot();

  record(
    'prefers-reduced-motion holds the scene still',
    Buffer.compare(a, b) === 0,
    Buffer.compare(a, b) === 0 ? 'frames identical, as required' : 'scene still animating under reduce'
  );

  const contentVisible = await page.evaluate(
    () => (document.querySelector('h1')?.getBoundingClientRect().height ?? 0) > 0 &&
          getComputedStyle(document.querySelector('h1')).opacity === '1'
  );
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
      await new Promise((r) => setTimeout(r, 200));
    }
  });
  await page.waitForTimeout(900);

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

await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.log('\nFailures:');
  failed.forEach((f) => console.log(`  - ${f.name}: ${f.detail}`));
  process.exit(1);
}
