/**
 * Reports the measured contrast of every text block that sits over the WebGL
 * scene, at several scroll depths. Use this when tuning `.scene-layer` strength.
 *
 * Usage: node scripts/measure-legibility.mjs [url]
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { decodePng, regionContrast, luminance, parseRgb } from './pixel-contrast.mjs';

const URL = process.argv[2] ?? 'http://localhost:5173/';
const exe = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);

const SELECTORS = [
  'h1',
  'h2',
  'h3',
  '#hero p',
  '#work p',
  '#work li',
  '#now p',
  '#now dd',
  '#capabilities li',
  '#recognition p',
  '#recognition li',
  '#contact label',
];

const browser = await chromium.launch({ executablePath: exe, args: ['--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForSelector('canvas', { timeout: 20000 });

// Settle every reveal so nothing is mid-transition when measured.
await page.evaluate(async () => {
  const step = window.innerHeight * 0.6;
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 200));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(2200);

const DEPTHS = [0, 0.25, 0.5, 0.75, 0.95];
const rows = [];

for (const depth of DEPTHS) {
  await page.evaluate((d) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, max * d);
  }, depth);
  await page.waitForTimeout(1500);

  // Collect on-screen text regions and their own colours first.
  const targets = await page.evaluate((selectors) => {
    const out = [];
    const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
    for (const selector of selectors) {
      for (const el of document.querySelectorAll(selector)) {
        const text = (el.textContent || '').trim();
        if (!text) continue;
        /*
         * Skip containers, but not elements whose children are inline — RevealText
         * wraps each word of the display headings in spans, so a naive
         * children.length check silently excluded every h1 and h2 from the
         * measurement.
         */
        const hasBlockChild = [...el.children].some((c) => {
          const d = getComputedStyle(c).display;
          return (
            (d === 'block' || d === 'flex' || d === 'grid' || d === 'list-item') &&
            (c.textContent || '').trim().length > 0
          );
        });
        if (hasBlockChild) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 6) continue;
        if (r.bottom < 0 || r.top > window.innerHeight) continue;
        const visibleTop = Math.max(headerBottom + 4, r.y + 2);
        const visibleBottom = Math.min(window.innerHeight - 4, r.bottom - 2);
        if (visibleBottom <= visibleTop) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || +cs.opacity < 0.5) continue;
        const size = parseFloat(cs.fontSize);
        out.push({
          selector,
          text: text.slice(0, 30),
          color: cs.color,
          size: Math.round(size),
          large: size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700),
          /*
           * Inset by 2px so an element's own 1px border is not sampled as though
           * it were background behind the glyphs. SC 1.4.3 compares text with its
           * background; the bordered tech tags would otherwise be judged against
           * their own border pixels.
           */
          rect: {
            x: r.x + 2,
            y: visibleTop,
            width: Math.max(1, r.width - 4),
            height: visibleBottom - visibleTop,
          },
        });
      }
    }
    return out;
  }, SELECTORS);

  if (targets.length === 0) continue;

  /*
   * Make text invisible while leaving EVERYTHING ELSE rendered.
   *
   * An earlier version hid `main` with visibility:hidden, which also hid the
   * `.readable` scrims — they are descendants of main — so the probe measured the
   * scene as if no scrim existed and reported failures that the real page did not
   * have. Setting the colour to transparent keeps layout, pseudo-elements and
   * scrims intact and removes only the glyphs.
   */
  await page.addStyleTag({
    content:
      '#__probe main *,#__probe header *,#__probe footer *{color:transparent!important;' +
      '-webkit-text-fill-color:transparent!important;text-shadow:none!important}',
  });
  await page.evaluate(() => document.documentElement.setAttribute('id', '__probe'));
  await page.waitForTimeout(400);

  const shot = await page.screenshot({ type: 'png' });
  const png = decodePng(shot);

  await page.evaluate(() => document.documentElement.removeAttribute('id'));

  for (const t of targets) {
    const textLum = luminance(...parseRgb(t.color));
    const stats = regionContrast(png, t.rect, textLum, 1);
    if (!stats) continue;
    rows.push({
      depth,
      selector: t.selector,
      text: t.text,
      size: t.size,
      need: t.large ? 3 : 4.5,
      typical: stats.median,
      worst995: stats.p005,
      worstMax: stats.min,
    });
  }
}

await browser.close();

const fails = rows.filter((r) => r.worst995 < r.need);
const marginal = rows.filter((r) => r.worst995 >= r.need && r.worstMax < r.need);

console.log(`measured ${rows.length} text regions across ${DEPTHS.length} scroll depths\n`);
console.log('depth  size  need  typical  p99.5   max    selector / text');
for (const r of rows.sort((a, b) => a.worst995 - b.worst995).slice(0, 14)) {
  const flag = r.worst995 < r.need ? 'FAIL' : r.worstMax < r.need ? 'thin' : '    ';
  console.log(
    `${String(r.depth).padEnd(6)} ${String(r.size).padEnd(5)} ${String(r.need).padEnd(5)} ` +
      `${r.typical.toFixed(2).padStart(7)} ${r.worst995.toFixed(2).padStart(6)} ` +
      `${r.worstMax.toFixed(2).padStart(6)}  ${flag} ${r.selector} "${r.text}"`
  );
}

const min = rows.reduce((m, r) => Math.min(m, r.worst995), Infinity);
console.log(`\nworst sustained (p99.5) contrast across the page: ${min.toFixed(2)}:1`);
console.log(`failing regions: ${fails.length}   thin-but-passing: ${marginal.length}`);
if (fails.length) process.exitCode = 1;
