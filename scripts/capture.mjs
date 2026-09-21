/**
 * Asset capture. Produces:
 *   public/og.png            — the 1200x630 share card, screenshotted from og.html
 *   public/work/<slug>.png   — project covers from reachable live demos
 *   .preview/*.png           — review screenshots of the site itself (gitignored)
 *
 * Usage: node scripts/capture.mjs   (dev server must be running on :5173)
 */
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync } from 'node:fs';

const BASE = 'http://localhost:5173';
const CANDIDATES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const executablePath = CANDIDATES.find((p) => existsSync(p));
if (!executablePath) throw new Error('No supported Edge/Chrome executable found');
const siteOnly = process.argv.includes('--site-only');

for (const dir of ['public/work', '.preview']) mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });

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
  { slug: 'reviewmind', url: 'https://reviewmind-cul5.onrender.com/', timeout: 90_000 },
];

if (!siteOnly) {
  for (const demo of DEMOS) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
    try {
      await page.goto(demo.url, { waitUntil: 'domcontentloaded', timeout: demo.timeout });
      await page.waitForTimeout(4000);
      await page.screenshot({
        path: `public/work/${demo.slug}.png`,
        clip: { x: 0, y: 0, width: 1440, height: 1080 },
      });
      console.log(`wrote public/work/${demo.slug}.png`);
    } catch (error) {
      console.log(`skipped ${demo.slug}: ${String(error).split('\n')[0]}`);
    } finally {
      await page.close();
    }
  }
}

// ----------------------------------------------------- review screenshots
async function openPage(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.waitForSelector('#hero h1');
  await page.waitForTimeout(900);
  return page;
}

const desktop = await openPage(1440, 900);
await desktop.screenshot({ path: '.preview/build-engine-hero.png' });
for (const slug of ['aem-orchestrator', 'reviewmind', 'wanderlust-ai']) {
  const chapter = desktop.locator(`[data-case-study-slug="${slug}"]`);
  await chapter.scrollIntoViewIfNeeded();
  await desktop.waitForTimeout(800);
  await chapter.screenshot({ path: `.preview/build-engine-${slug}.png` });
}
await desktop.click('[data-open-case-study="aem-orchestrator"]');
await desktop.locator('dialog[data-case-study-panel][open]').screenshot({
  path: '.preview/build-engine-panel.png',
});
await desktop.click('[data-close-case-study]');
await desktop.evaluate(() => {
  const contact = document.querySelector('#contact');
  if (contact) window.scrollTo(0, contact.getBoundingClientRect().top + window.scrollY - 80);
});
await desktop.waitForTimeout(800);
await desktop.screenshot({ path: '.preview/build-engine-contact.png' });
await desktop.close();

const mobile = await openPage(375, 812);
await mobile.screenshot({ path: '.preview/build-engine-mobile-hero.png' });
await mobile.locator('#work').scrollIntoViewIfNeeded();
await mobile.waitForTimeout(600);
await mobile.screenshot({ path: '.preview/build-engine-mobile-work.png' });
await mobile.click('[data-open-case-study="aem-orchestrator"]');
await mobile.waitForSelector('dialog[data-case-study-panel][open]');
await mobile.screenshot({ path: '.preview/build-engine-mobile-panel.png' });
await mobile.close();

await browser.close();
