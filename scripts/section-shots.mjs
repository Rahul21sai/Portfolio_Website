import { chromium } from 'playwright-core';
import { existsSync, mkdirSync } from 'node:fs';
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
mkdirSync('.preview', { recursive: true });
const b = await chromium.launch({ executablePath: exe, args: ['--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await p.evaluate(async () => { const s = innerHeight*0.6; for (let y=0;y<document.body.scrollHeight;y+=s){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,220));} window.scrollTo(0,0); });
await p.waitForTimeout(1200);
for (const id of ['work','now','capabilities','recognition','contact']) {
  await p.locator(`section#${id}`).screenshot({ path: `.preview/sec-${id}.png` });
  console.log(`wrote .preview/sec-${id}.png`);
}
await b.close();
