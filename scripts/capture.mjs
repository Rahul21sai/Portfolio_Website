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
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];
const executablePath = CANDIDATES.find((p) => existsSync(p));

for (const dir of ['public/work', '.preview']) mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });

// ---------------------------------------------------------------- OG image
{
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${BASE}/og.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800); // let the self-hosted fonts settle
  await page.locator('.card').screenshot({ path: 'public/og.png' });
  console.log('wrote public/og.png (1200x630)');
  await page.close();
}

// ------------------------------------------------- live demos for project art
const DEMOS = [
  { slug: 'reviewmind', url: 'https://reviewmind-cul5.onrender.com/', timeout: 90_000 },
];

for (const demo of DEMOS) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
  try {
    // Render free tier cold-starts slowly; be patient rather than failing.
    await page.goto(demo.url, { waitUntil: 'domcontentloaded', timeout: demo.timeout });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: `public/work/${demo.slug}.png`, clip: { x: 0, y: 0, width: 1440, height: 1080 } });
    console.log(`wrote public/work/${demo.slug}.png`);
  } catch (error) {
    console.log(`skipped ${demo.slug}: ${String(error).split('\n')[0]}`);
  }
  await page.close();
}

// ----------------------------------------------------- review screenshots
const SHOTS = [
  { name: 'desktop-hero', width: 1440, height: 900, full: false, wait: 2600 },
  { name: 'desktop-full', width: 1440, height: 900, full: true, wait: 2600 },
  { name: 'mobile-hero', width: 375, height: 812, full: false, wait: 1600 },
  { name: 'mobile-full', width: 375, height: 812, full: true, wait: 1600 },
];

for (const shot of SHOTS) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(shot.wait);
  /*
   * Scroll through in viewport-sized steps so every whileInView reveal fires.
   * Jumping straight to the bottom skips the IntersectionObserver for middle
   * sections, and because the variants are `once: true` they stay at opacity 0 —
   * which made earlier full-page captures render mostly black.
   */
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 220));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 900));
  });
  await page.screenshot({ path: `.preview/${shot.name}.png`, fullPage: shot.full });
  console.log(`wrote .preview/${shot.name}.png`);
  await page.close();
}

await browser.close();
