/**
 * Reports the measured contrast of every text block that sits over the WebGL
 * scene, at several scroll depths. Use this when tuning `.scene-layer` strength.
 *
 * Usage: node scripts/measure-legibility.mjs [url]
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { measureSceneContrast, settleSceneReveals } from './scene-contrast.mjs';

const URL = process.argv[2] ?? 'http://localhost:5173/';
const exe = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);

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
