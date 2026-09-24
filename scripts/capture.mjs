/**
 * Asset capture. Produces:
 *   public/og.png            — the 1200x630 share card, screenshotted from og.html
 *   .preview/reviewmind-product.png — optional heading-verified product review
 *   .preview/*.png           — review screenshots of the site itself (gitignored)
 *
 * Usage: node scripts/capture.mjs   (dev server must be running on :5173)
 */
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, rmSync } from 'node:fs';

const BASE = 'http://localhost:5173';
const CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];
const executablePath = CANDIDATES.find((p) => existsSync(p));
if (!executablePath) throw new Error('No supported Edge/Chrome executable found');
const siteOnly = process.argv.includes('--site-only');

for (const dir of ['public/work', '.preview']) mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });

async function writeBrandIcon(size) {
  const page = await browser.newPage({
    viewport: { width: size, height: size },
    deviceScaleFactor: 1,
  });
  await page.goto(`${BASE}/favicon.svg`, { waitUntil: 'load', timeout: 30_000 });
  await page.screenshot({ path: `public/icon-${size}.png`, omitBackground: true });
  console.log(`wrote public/icon-${size}.png (${size}x${size})`);
  await page.close();
}

for (const size of [192, 512]) await writeBrandIcon(size);

// ---------------------------------------------------------------- OG image
{
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${BASE}/og.html`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.waitForSelector('.card');
  await page.waitForTimeout(800); // let the self-hosted fonts settle
  await page.locator('.card').screenshot({ path: 'public/og.png' });
  console.log('wrote public/og.png (1200x630)');
  await page.close();
}

// ------------------------------------------------- live demos for project art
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

// ----------------------------------------------------- review screenshots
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

for (const theme of THEMES) {
  const desktop = await openPage(theme, 1440, 900);
  await desktop.screenshot({ path: `.preview/theme-${theme}-hero.png` });

  await desktop.locator('[data-case-study-slug="aem-orchestrator"]').scrollIntoViewIfNeeded();
  await desktop.waitForTimeout(800);
  await desktop.screenshot({ path: `.preview/theme-${theme}-work.png` });

  for (const [selector, name] of [
    ['#lab', 'project-lab'],
    ['[data-featured-achievement]', 'achievement-spotlight'],
  ]) {
    const target = desktop.locator(selector);
    await target.scrollIntoViewIfNeeded();
    await desktop.waitForTimeout(800);
    await target.screenshot({ path: `.preview/theme-${theme}-${name}.png` });
  }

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
  await mobile.waitForFunction(() => {
    const panel = document.querySelector('#mobile-menu');
    if (!panel) return false;
    const style = getComputedStyle(panel);
    return (
      style.visibility !== 'hidden' &&
      Number(style.opacity) >= 0.99 &&
      panel.getBoundingClientRect().height >= window.innerHeight &&
      !panel.getAnimations().some((animation) => animation.playState === 'running')
    );
  });
  await mobile.screenshot({ path: `.preview/theme-${theme}-mobile-menu.png` });
  await mobile.close();
}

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

await browser.close();
