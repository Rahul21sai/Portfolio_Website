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
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { measureSceneContrast, settleSceneReveals } from './scene-contrast.mjs';

const URL = process.argv[2] ?? 'http://localhost:5173/';
const THEME_STORAGE_KEY = 'rahul-portfolio-theme';
const THEMES = ['dark', 'light'];
const THEME_COLORS = { dark: '#08080A', light: '#F4F7F9' };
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
      ({ key, value }) => {
        if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
      },
      { key: THEME_STORAGE_KEY, value: storedTheme }
    );
  }
  return page;
}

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

const repoFile = (path) => new globalThis.URL(`../${path}`, import.meta.url);
const normalizeText = (value) => value.replace(/\r\n/g, '\n');
function readRepoText(path) {
  try {
    return normalizeText(readFileSync(repoFile(path), 'utf8'));
  } catch {
    return null;
  }
}
function readRepoBytes(path) {
  try {
    return readFileSync(repoFile(path));
  } catch {
    return null;
  }
}

function listRepoTextFiles(root) {
  const files = [];
  const visit = (relative) => {
    for (const entry of readdirSync(repoFile(relative), { withFileTypes: true })) {
      const path = `${relative}/${entry.name}`;
      if (entry.isDirectory()) visit(path);
      else if (/\.(?:html|md|ts|tsx)$/i.test(entry.name)) files.push(path);
    }
  };
  visit(root);
  return files;
}

async function scrollSignalDiagnostics(page) {
  return page.evaluate(async () => {
    const module = await import('/src/design/scrollSignal.ts');
    return typeof module.getScrollSignalDiagnostics === 'function'
      ? module.getScrollSignalDiagnostics()
      : null;
  });
}
function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}
function packageNameFromLockPath(path) {
  const installedPath = path.split('node_modules/').at(-1);
  const parts = installedPath?.split('/') ?? [];
  return parts[0]?.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}
function extractUpstreamLicense(text, source) {
  const startMarker = `BEGIN LICENSE TEXT: ${source}\n`;
  const endMarker = `\nEND LICENSE TEXT: ${source}`;
  const start = text?.indexOf(startMarker) ?? -1;
  if (start < 0) return null;
  const bodyStart = start + startMarker.length;
  const end = text.indexOf(endMarker, bodyStart);
  return end < 0 ? null : text.slice(bodyStart, end).trimEnd();
}
function pngDimensions(bytes) {
  if (!bytes || bytes.length < 24 || bytes.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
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
const thirdPartyLicenses = {
  canonical: readRepoText('THIRD_PARTY_LICENSES.txt'),
  public: readRepoText('public/third-party-licenses.txt'),
};

const faviconSvg = readRepoText('public/favicon.svg');
const icon192 = pngDimensions(readRepoBytes('public/icon-192.png'));
const icon512 = pngDimensions(readRepoBytes('public/icon-512.png'));
record(
  'original RV assets replace inherited framework branding',
  faviconSvg?.includes('<title id="title">RV monogram</title>') === true &&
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

const packageJson = JSON.parse(readRepoText('package.json') ?? '{}');
const packageLock = JSON.parse(readRepoText('package-lock.json') ?? '{}');
const productionPackages = Object.entries(packageLock.packages ?? {})
  .filter(([path, metadata]) => path.startsWith('node_modules/') && metadata.dev !== true)
  .map(([path, metadata]) => ({
    path,
    marker: `${packageNameFromLockPath(path)}@${metadata.version}`,
  }));
const missingPackageMarkers = productionPackages
  .filter(({ marker }) => !thirdPartyLicenses.canonical?.includes(marker))
  .map(({ marker }) => marker);
record(
  'third-party license inventory covers every production lockfile package',
  productionPackages.length > 0 && missingPackageMarkers.length === 0,
  `${productionPackages.length} packages; missing: ${missingPackageMarkers.join(', ') || 'none'}`
);

const installedLicenseBodies = productionPackages.flatMap(({ path, marker }) => {
  try {
    const licenseFile = readdirSync(repoFile(path)).find((file) =>
      /^(license|licence|copying|notice)(\..*)?$/i.test(file)
    );
    if (!licenseFile) return [];
    return [{ marker, body: readRepoText(`${path}/${licenseFile}`)?.trimEnd() }];
  } catch {
    return [];
  }
});
const missingInstalledLicenseBodies = installedLicenseBodies
  .filter(({ body }) => !body || !thirdPartyLicenses.canonical?.includes(body))
  .map(({ marker }) => marker);
record(
  'third-party artifact includes every installed production license text',
  installedLicenseBodies.length === 26 && missingInstalledLicenseBodies.length === 0,
  `${installedLicenseBodies.length} installed texts; missing: ${missingInstalledLicenseBodies.join(', ') || 'none'}`
);

const upstreamLicenses = [
  {
    name: 'Geist LICENSE.txt',
    source: 'https://raw.githubusercontent.com/vercel/geist-font/main/LICENSE.txt',
    sha256: '05d27e17d7bda00d002bb5477750a3004f07ebb5fd4e3fdcdd2d53483250fd22',
  },
  {
    name: 'Geist OFL.txt',
    source: 'https://raw.githubusercontent.com/vercel/geist-font/main/OFL.txt',
    sha256: 'e5e56b793839774266243b8dd89c618f2962f098a2076757a5f2839c27eaaabd',
  },
  {
    name: '@react-three/fiber@8.18.0',
    source: 'https://raw.githubusercontent.com/pmndrs/react-three-fiber/v8.18.0/LICENSE',
    sha256: '3be49993ceed3833bcba9ea89abeffa273e86a758c6d865a4500ee864cfa1996',
  },
  {
    name: '@studio-freight/lenis@1.0.42',
    source: 'https://raw.githubusercontent.com/darkroomengineering/lenis/main/LICENSE',
    sha256: '7d1896b31f2eed9f286b05faca067c4e35b2f109ae7c4ed5105220e2d2820228',
  },
];
const invalidUpstreamLicenses = upstreamLicenses.filter(({ source, sha256: expected }) => {
  const body = extractUpstreamLicense(thirdPartyLicenses.canonical, source);
  return !body || sha256(body) !== expected;
});
record(
  'Geist and unbundled runtime licenses match complete first-party texts',
  invalidUpstreamLicenses.length === 0 &&
    thirdPartyLicenses.canonical?.includes('Copyright (c) 2023 Vercel, in collaboration with basement.studio') &&
    thirdPartyLicenses.canonical?.includes('Copyright 2024 The Geist Project Authors'),
  invalidUpstreamLicenses.map(({ name }) => name).join(', ') || 'four exact upstream texts'
);

const representativeLicenseBodies = [
  readRepoText('node_modules/react/LICENSE')?.trimEnd(),
  readRepoText('node_modules/ieee754/LICENSE')?.trimEnd(),
  readRepoText('node_modules/tslib/LICENSE.txt')?.trimEnd(),
];
record(
  'complete MIT BSD-3-Clause and 0BSD license bodies are published',
  representativeLicenseBodies.every(
    (body) => body && thirdPartyLicenses.canonical?.includes(body)
  ),
  'React MIT, ieee754 BSD-3-Clause, tslib 0BSD'
);

const canonicalThirdPartyBytes = readRepoBytes('THIRD_PARTY_LICENSES.txt');
const publicThirdPartyBytes = readRepoBytes('public/third-party-licenses.txt');
record(
  'canonical and public third-party artifacts are LF byte-equivalent',
  canonicalThirdPartyBytes !== null &&
    publicThirdPartyBytes !== null &&
    canonicalThirdPartyBytes.equals(publicThirdPartyBytes) &&
    !canonicalThirdPartyBytes.includes(13),
  `${canonicalThirdPartyBytes?.length ?? 0}/${publicThirdPartyBytes?.length ?? 0} bytes`
);

record(
  'third-party notices directly discover the public complete license route',
  policyDocs.notices?.includes(
    '[Complete third-party license texts](/third-party-licenses.txt)'
  ) === true,
  '/third-party-licenses.txt'
);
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

const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });

{
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  await page.goto(new globalThis.URL('/favicon.svg', URL).href, { waitUntil: 'domcontentloaded' });
  const mark = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll('path')].map((path) => {
      const { x, y, width, height } = path.getBBox();
      return { x, y, width, height, right: x + width, bottom: y + height };
    });
    const union = {
      x: Math.min(...boxes.map((box) => box.x)),
      y: Math.min(...boxes.map((box) => box.y)),
      right: Math.max(...boxes.map((box) => box.right)),
      bottom: Math.max(...boxes.map((box) => box.bottom)),
    };
    return {
      boxes,
      union: {
        ...union,
        centerX: (union.x + union.right) / 2,
        centerY: (union.y + union.bottom) / 2,
      },
    };
  });
  const safe = 48;
  record(
    'RV foreground paths keep a centered safe area',
    mark.boxes.length === 2 &&
      mark.union.x >= safe &&
      mark.union.y >= safe &&
      mark.union.right <= 512 - safe &&
      mark.union.bottom <= 512 - safe &&
      Math.abs(mark.union.centerX - 256) <= 4 &&
      Math.abs(mark.union.centerY - 256) <= 4,
    JSON.stringify(mark)
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const licenseResponse = await page.request.get(
    new globalThis.URL('/license.txt', URL).href
  );
  const publicLicense = normalizeText(await licenseResponse.text());
  const thirdPartyResponse = await page.request.get(
    new globalThis.URL('/third-party-licenses.txt', URL).href
  );
  const publicThirdPartyLicenses = normalizeText(await thirdPartyResponse.text());
  const standardsResponse = await page.goto(
    new globalThis.URL('/coding-standards.html', URL).href,
    { waitUntil: 'domcontentloaded' }
  );
  const policyPage = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector('h1')?.textContent?.trim(),
    favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href'),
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
      policyPage.favicon === '/favicon.svg' &&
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
  record(
    'public third-party license route serves the canonical artifact',
    thirdPartyResponse.ok() && publicThirdPartyLicenses === thirdPartyLicenses.canonical,
    `${thirdPartyResponse.status()} ${publicThirdPartyLicenses.length} characters`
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

async function policyFooterPalette(colorScheme) {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    colorScheme,
  });
  await page.goto(new globalThis.URL('/coding-standards.html', URL).href, {
    waitUntil: 'domcontentloaded',
  });
  const footer = await page.evaluate(() => ({
    links: [...document.querySelectorAll('footer a')].map((link) => ({
      text: link.textContent?.trim(),
      href: link.getAttribute('href'),
      color: getComputedStyle(link).color,
    })),
  }));
  await page.close();
  return footer;
}
const policyFooterLight = await policyFooterPalette('light');
const policyFooterDark = await policyFooterPalette('dark');
record(
  'standalone standards footer reserves one signal link per system theme',
  JSON.stringify(policyFooterLight.links) === JSON.stringify([
    { text: 'Back to portfolio', href: '/', color: 'rgb(75, 89, 104)' },
    { text: 'Read the code license', href: '/license.txt', color: 'rgb(75, 89, 104)' },
    {
      text: 'Read third-party licenses',
      href: '/third-party-licenses.txt',
      color: 'rgb(139, 82, 0)',
    },
  ]) &&
    JSON.stringify(policyFooterDark.links) === JSON.stringify([
      { text: 'Back to portfolio', href: '/', color: 'rgb(138, 134, 129)' },
      { text: 'Read the code license', href: '/license.txt', color: 'rgb(138, 134, 129)' },
      {
        text: 'Read third-party licenses',
        href: '/third-party-licenses.txt',
        color: 'rgb(232, 163, 61)',
      },
    ]),
  JSON.stringify({ light: policyFooterLight, dark: policyFooterDark })
);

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

// ---------------------------------------------------------------- layout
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
  const opener = page.locator('[data-open-case-study="aem-orchestrator"]');
  await opener.scrollIntoViewIfNeeded();
  await opener.focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('dialog[data-case-study-panel][open]');
  await page.waitForFunction(
    () => document.activeElement?.matches('dialog[open] h2[tabindex="-1"]') === true
  );
  const contrastFailures = await collectCssContrastFailures(page);
  await page.keyboard.press('Tab');
  await page.waitForFunction(
    () => document.activeElement?.matches('[data-close-case-study]') === true
  );
  const dialog = await page.evaluate(() => {
    const shell = document.querySelector('.case-study-shell');
    const close = document.querySelector('.case-study-close');
    const focus = getComputedStyle(document.activeElement);
    return {
      shell: shell ? getComputedStyle(shell).backgroundColor : null,
      close: close ? getComputedStyle(close).backgroundColor : null,
      focused: document.activeElement === close,
      focusVisible: document.activeElement?.matches(':focus-visible') ?? false,
      outlineWidth: parseFloat(focus.outlineWidth),
      outlineStyle: focus.outlineStyle,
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
      dialog.focused &&
      dialog.focusVisible &&
      dialog.outlineStyle !== 'none' &&
      dialog.outlineWidth > 0 &&
      contrastFailures.length === 0,
    JSON.stringify({ dialog, contrastFailures: contrastFailures.slice(0, 3) })
  );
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

  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(120);
  const movingSignal = await scrollSignalDiagnostics(page);
  await page.waitForTimeout(2200);
  const settledSignal = await scrollSignalDiagnostics(page);
  record(
    'live scroll signal decay stops scheduling after velocity settles',
    movingSignal?.started === true &&
      movingSignal.decayScheduled === true &&
      settledSignal?.started === true &&
      settledSignal.velocity === 0 &&
      settledSignal.decayScheduled === false,
    JSON.stringify({ movingSignal, settledSignal })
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
  const signal = await scrollSignalDiagnostics(page);
  record(
    'reduced motion does not start the shared scroll signal',
    signal?.started === false && signal.decayScheduled === false,
    JSON.stringify(signal)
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

// --------------------------------------- contrast, headings, focus, targets
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });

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

// Public artifacts must not disclose IBM operational identifiers. Generic,
// truthful IBM/AEM engineering and release-verification language remains valid.
{
  const forbiddenOperationalDetails = [
    { label: 'internal squad label', pattern: /Squad_Sitewide/i },
    { label: 'ADCMS ticket', pattern: /\bADCMS-\d+\b/i },
    { label: 'numbered Sprint', pattern: /\bSprints?\s+\d+(?:\s*[-–]\s*\d+)?\b/i },
    {
      label: 'author instance',
      pattern: /\bauthor(?:[-\s]+instance|[-.](?:dev|qa|stage|prod|p\d+|e\d+)\b)/i,
    },
    {
      label: 'release-QA workflow',
      pattern: /\b(?:release|component)[-\s]+QA\b|\bQA\s+(?:work|workflow)\b|\bQA(?:['’]?d|ed)\b/i,
    },
  ];
  const publicSourceFiles = [
    'README.md',
    'CLAUDE.md',
    'CODING_STANDARDS.md',
    ...listRepoTextFiles('src'),
    ...listRepoTextFiles('public'),
    ...listRepoTextFiles('resume'),
    ...listRepoTextFiles('docs/superpowers'),
  ];
  const sourceFailures = [];
  for (const path of publicSourceFiles) {
    const text = readRepoText(path);
    if (text === null) continue;
    for (const { label, pattern } of forbiddenOperationalDetails) {
      const match = text.match(pattern);
      if (!match) continue;
      const line = text.slice(0, match.index).split('\n').length;
      sourceFailures.push(`${path}:${line} ${label}`);
    }
  }
  record(
    'public source and design docs omit IBM operational identifiers',
    sourceFailures.length === 0,
    sourceFailures.slice(0, 6).join(' | ') || 'none'
  );

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const renderedText = await page.locator('body').innerText();
  const renderedFailures = forbiddenOperationalDetails
    .filter(({ pattern }) => pattern.test(renderedText))
    .map(({ label }) => label);
  record(
    'rendered portfolio omits IBM operational identifiers',
    renderedFailures.length === 0,
    renderedFailures.join(', ') || 'none'
  );
  await page.close();
}

{
  const html = readRepoText('public/404.html');
  const page = await browser.newPage();
  await page.setContent(html ?? '');
  const recoveryLinks = await page
    .locator('nav a')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  record(
    '404 recovery keeps direct Selected work and Contact hashes',
    recoveryLinks.includes('/#work') && recoveryLinks.includes('/#contact'),
    JSON.stringify(recoveryLinks)
  );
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

// Changing the OS motion preference destroys/recreates Lenis. The open menu's
// desired lock must survive both transitions and release only when the menu closes.
{
  const page = await browser.newPage({
    viewport: { width: 375, height: 812 },
    reducedMotion: 'no-preference',
  });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.click('[aria-controls="mobile-menu"]');
  await page.waitForTimeout(250);

  const snapshot = () =>
    page.evaluate(() => ({
      open:
        document.querySelector('[aria-controls="mobile-menu"]')?.getAttribute('aria-expanded') ===
        'true',
      stopped: document.documentElement.classList.contains('lenis-stopped'),
      overflow: document.documentElement.style.overflow,
    }));

  const before = await snapshot();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(400);
  const reduced = await snapshot();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForTimeout(400);
  const restored = await snapshot();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.waitForTimeout(400);
  const closed = await snapshot();

  record(
    'mobile menu lock survives reduced-motion changes and releases on close',
    before.open &&
      before.stopped &&
      reduced.open &&
      !reduced.stopped &&
      reduced.overflow === 'hidden' &&
      restored.open &&
      restored.stopped &&
      restored.overflow !== 'hidden' &&
      !closed.open &&
      !closed.stopped &&
      closed.overflow !== 'hidden',
    JSON.stringify({ before, reduced, restored, closed })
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
  const signal = await scrollSignalDiagnostics(page);
  record(
    'mobile fallback does not start the shared scroll signal',
    signal?.started === false && signal.decayScheduled === false,
    JSON.stringify(signal)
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
  const signal = await scrollSignalDiagnostics(page);
  record(
    'WebGL failure does not start the shared scroll signal',
    signal?.started === false && signal.decayScheduled === false,
    JSON.stringify(signal)
  );
  await page.close();
}

// ----------------------------------------------------- project information architecture
// The redesigned work narrative has three deep flagship studies and four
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
    'work is split into three flagship studies and four lab projects',
    JSON.stringify(hierarchy.flagships) ===
      JSON.stringify(['aem-orchestrator', 'reviewmind', 'wanderlust-ai']) &&
      JSON.stringify(hierarchy.lab) ===
        JSON.stringify(['pulseblr', 'proofclock', 'gitguard', 'offline-rag']),
    JSON.stringify(hierarchy)
  );
  record(
    'work and lab have accessible headings',
    hierarchy.workHeading === 'Selected work' && hierarchy.labHeading === 'Project lab',
    `${hierarchy.workHeading ?? 'missing'} / ${hierarchy.labHeading ?? 'missing'}`
  );

  const publicProjects = await page.evaluate(() =>
    ['proofclock', 'pulseblr'].map((slug) => {
      const article = document.querySelector(`[data-lab-project="${slug}"]`);
      return {
        slug,
        status: article?.getAttribute('data-project-status'),
        title: article?.querySelector('[data-project-title]')?.textContent?.trim(),
        meta: article?.querySelector('[data-project-meta]')?.textContent?.replace(/\s+/g, ' ').trim(),
        summary: article?.querySelector('[data-project-summary]')?.textContent?.replace(/\s+/g, ' ').trim(),
        outcome: article?.querySelector('[data-project-outcome]')?.textContent?.replace(/\s+/g, ' ').trim(),
        links: Object.fromEntries(
          [...(article?.querySelectorAll('a') ?? [])].map((anchor) => [
            anchor.textContent?.trim(),
            anchor.getAttribute('href'),
          ])
        ),
      };
    })
  );
  record(
    'ProofClock and PulseBLR expose exact healthy public links',
    JSON.stringify(publicProjects) ===
      JSON.stringify([
        {
          slug: 'proofclock',
          status: 'shipped',
          title: 'ProofClock',
          meta: 'legal deadline engine · Shipped',
          summary:
            'A human-bound statutory-clock engine that separates deterministic deadlines from optional AI extraction.',
          outcome: '110 tests · verified',
          links: {
            Source: 'https://github.com/Rahul21sai/AI-Legal',
            Live: 'https://proofclock-legal.vercel.app/',
          },
        },
        {
          slug: 'pulseblr',
          status: 'shipped',
          title: 'PulseBLR',
          meta: 'Events aggregator · Shipped',
          summary:
            'Every tech event in Bangalore, scraped, de-duplicated, auto-tagged by an LLM and pushed to you before it sells out.',
          outcome: '800+ · events tracked',
          links: {
            Source: 'https://github.com/Rahul21sai/PULSEBLR',
            Live: 'https://pulseblr-u9f1.vercel.app/',
          },
        },
      ]),
    JSON.stringify(publicProjects)
  );

  await page.close();
}

// --------------------------------------------------- ordinary hash navigation
for (const id of ['work', 'contact', 'recognition']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${URL}#${id}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const landing = await page.evaluate((targetId) => {
    const target = document.getElementById(targetId);
    return {
      hash: location.hash,
      y: Math.round(window.scrollY),
      top: target ? Math.round(target.getBoundingClientRect().top) : null,
      headerBottom: Math.round(document.querySelector('header')?.getBoundingClientRect().bottom ?? 0),
      viewport: window.innerHeight,
    };
  }, id);
  record(
    `direct #${id} hash lands below the fixed header`,
    landing.hash === `#${id}` &&
      landing.y > 0 &&
      landing.top !== null &&
      landing.top >= landing.headerBottom - 1 &&
      landing.top < landing.viewport,
    JSON.stringify(landing)
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    history.pushState(null, '', '#work');
    history.pushState(null, '', '#recognition');
  });
  await page.goBack();
  await page.waitForTimeout(250);
  const back = await page.evaluate(() => ({
    hash: location.hash,
    y: Math.round(window.scrollY),
    top: Math.round(document.querySelector('#work')?.getBoundingClientRect().top ?? -1),
    headerBottom: Math.round(document.querySelector('header')?.getBoundingClientRect().bottom ?? 0),
  }));
  await page.goForward();
  await page.waitForTimeout(250);
  const forward = await page.evaluate(() => ({
    hash: location.hash,
    y: Math.round(window.scrollY),
    top: Math.round(document.querySelector('#recognition')?.getBoundingClientRect().top ?? -1),
    headerBottom: Math.round(document.querySelector('header')?.getBoundingClientRect().bottom ?? 0),
  }));
  record(
    'browser history lands ordinary hashes below the fixed header',
    back.hash === '#work' &&
      back.y > 0 &&
      back.top >= back.headerBottom - 1 &&
      forward.hash === '#recognition' &&
      forward.y > 0 &&
      forward.top >= forward.headerBottom - 1,
    JSON.stringify({ back, forward })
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
  await page.click('[data-close-case-study]');
  await page.waitForTimeout(900);
  const closed = await page.evaluate(() => {
    const work = document.querySelector('#work');
    return {
      hash: location.hash,
      open: document.querySelector('dialog[data-case-study-panel]')?.open === true,
      y: Math.round(window.scrollY),
      top: work ? Math.round(work.getBoundingClientRect().top) : null,
      headerBottom: Math.round(document.querySelector('header')?.getBoundingClientRect().bottom ?? 0),
      focus: document.activeElement?.textContent?.trim(),
      focusIsWorkHeading: document.activeElement === document.querySelector('#work h2'),
    };
  });
  record(
    'closing a direct case-study route lands at and focuses Work',
    closed.hash === '#work' &&
      !closed.open &&
      closed.y > 0 &&
      closed.top !== null &&
      closed.top >= closed.headerBottom - 1 &&
      closed.focusIsWorkHeading,
    JSON.stringify(closed)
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
    y: Math.round(window.scrollY),
    top: Math.round(document.querySelector('#work')?.getBoundingClientRect().top ?? -1),
    headerBottom: Math.round(document.querySelector('header')?.getBoundingClientRect().bottom ?? 0),
    focusIsWorkHeading: document.activeElement === document.querySelector('#work h2'),
  }));
  record(
    'invalid case-study hashes fail closed',
    invalid.hash === '#work' && !invalid.open,
    JSON.stringify(invalid)
  );
  record(
    'invalid case-study hashes land at and focus Work',
    invalid.hash === '#work' &&
      !invalid.open &&
      invalid.y > 0 &&
      invalid.top >= invalid.headerBottom - 1 &&
      invalid.focusIsWorkHeading,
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

// ------------------------------------- verified achievement and credentials
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.locator('#recognition').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);

  const content = await page.evaluate(() => {
    const featured = document.querySelector('[data-featured-achievement]');
    return {
      proof: [...document.querySelectorAll('#proof dl > div')].map((node) => ({
        value: node.querySelector('dt .sr-only')?.textContent?.trim(),
        label: node.querySelector('dd:nth-of-type(1)')?.textContent?.trim(),
        detail: node.querySelector('dd:nth-of-type(2)')?.textContent?.trim(),
      })),
      result: featured?.querySelector('[data-achievement-result]')?.textContent?.trim(),
      event: featured?.querySelector('[data-achievement-event]')?.textContent?.trim(),
      project: featured?.querySelector('[data-achievement-project]')?.textContent?.trim(),
      detail: featured?.querySelector('[data-achievement-detail]')?.textContent?.replace(/\s+/g, ' ').trim(),
      links: featured?.querySelectorAll('a').length ?? -1,
      imageAlt: featured?.querySelector('img')?.getAttribute('alt'),
      imageSrc: featured?.querySelector('img')?.getAttribute('src'),
      placements: [...document.querySelectorAll('[data-placement-result]')].map((node) =>
        node.textContent?.trim()
      ),
      credentialHeading: document.querySelector('[data-credentials-heading]')?.textContent?.trim(),
      credentials: [...document.querySelectorAll('[data-credential]')].map((node) => ({
        name: node.getAttribute('data-credential'),
        visible: node.querySelector(':scope > span:last-child')?.textContent?.replace(/\s+/g, ' ').trim(),
        text: node.textContent?.replace(/\s+/g, ' ').trim(),
      })),
      body: document.body.textContent?.replace(/\s+/g, ' ') ?? '',
    };
  });

  record(
    'September HackerRank proof and featured architecture are exact',
    content.proof.some((item) =>
      JSON.stringify(item) ===
        JSON.stringify({
          value: '#17',
          label: 'of 3,062 · HackerRank Orchestrate',
          detail: 'September 2026 · top 1%',
        })
    ) &&
      content.result === '#17 / 3,062' &&
      content.event === 'HackerRank Orchestrate · September 2026' &&
      content.project === 'Buy or Wait?' &&
      content.detail ===
        'A bounded LLM router selected evidence and explanations while a deterministic Python core owned every financial calculation across 250 expense scenarios, backed by 987 tests. Improved from #62 / 1,983 in August.' &&
      content.links === 0 &&
      content.imageAlt ===
        'HackerRank Orchestrate September 2026 certificate showing final rank 17 of 3,062.' &&
      content.imageSrc === '/achievements/hackerrank-orchestrate-september-2026.webp',
    JSON.stringify(content)
  );

  const requiredCredentials = [
    'AEM Sites Developer (ADO-E128)',
    'Cloud Practitioner',
    'Generative & Agentic AI Foundation',
    'Garage Essentials',
    'Enterprise Design Thinking Practitioner',
    '2026 IBMer watsonx Challenge',
    'Claude Certified Architect — Professional',
    'Claude Certified Architect — Foundations',
    'Claude Certified Developer — Foundations',
    'Claude Certified Associate — Foundations',
  ];
  const expectedCredentials = [
    { name: 'AEM Sites Developer (ADO-E128)', visible: '90%' },
    { name: 'Cloud Practitioner', visible: 'Held' },
    { name: 'Generative & Agentic AI Foundation', visible: 'Valid through Dec 15 2026' },
    { name: 'Garage Essentials', visible: 'Issued Jan 11 2026' },
    { name: 'Enterprise Design Thinking Practitioner', visible: 'Issued Jan 11 2026' },
    { name: '2026 IBMer watsonx Challenge', visible: 'Issued Jul 28 2026' },
    { name: 'Claude Certified Architect — Professional', visible: 'Valid through Sep 6 2027' },
    { name: 'Claude Certified Architect — Foundations', visible: 'Valid through Sep 20 2027' },
    { name: 'Claude Certified Developer — Foundations', visible: 'Valid through Aug 15 2027' },
    { name: 'Claude Certified Associate — Foundations', visible: 'Valid through Aug 16 2027' },
  ];
  record(
    'Recognition renders ten held credentials with verified dates',
    content.credentialHeading === 'Credentials' &&
      JSON.stringify(content.credentials.map((item) => item.name)) ===
        JSON.stringify(requiredCredentials) &&
      JSON.stringify(content.credentials.map(({ name, visible }) => ({ name, visible }))) ===
        JSON.stringify(expectedCredentials) &&
      content.credentials.every((item) => !item.text?.includes('In progress')) &&
      content.credentials.some((item) => item.text?.includes('Valid through Sep 6 2027')) &&
      content.credentials.some((item) => item.text?.includes('Issued Jul 28 2026')),
    JSON.stringify(content.credentials)
  );

  record(
    'remaining placements exclude a standalone August row and stale rank claims',
    JSON.stringify(content.placements) ===
      JSON.stringify(['6th place', 'Top 1,000', '96.69 / 100']) &&
      !content.body.includes('#62 / 15,000+') &&
      !content.body.includes('#62 / 1,983 HackerRank Orchestrate'),
    JSON.stringify(content.placements)
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route('**/achievements/hackerrank-orchestrate-september-2026.webp', (route) =>
    route.abort()
  );
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.locator('[data-featured-achievement]').scrollIntoViewIfNeeded();
  const fallback = await page
    .locator('[data-achievement-fallback]')
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => 1)
    .catch(() => 0);
  record('failed achievement media renders its authored certificate frame', fallback === 1, `${fallback} fallbacks`);
  await page.close();
}

// ------------------------------------------------ public resume delivery
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const controls = await page.evaluate(() => ({
    nav: document.querySelectorAll('header a[href="/resume.pdf"][download]').length,
    contact: document.querySelectorAll('#contact a[href="/resume.pdf"][download]').length,
    footer: document.querySelectorAll('footer a[href="/resume.pdf"][download]').length,
  }));
  const pdf = await page.request.get(new globalThis.URL('/resume.pdf', URL).href);
  const body = await pdf.body();
  record(
    'desktop Nav, Contact, and Footer expose the verified resume',
    JSON.stringify(controls) === JSON.stringify({ nav: 1, contact: 1, footer: 1 }) &&
      pdf.ok() &&
      pdf.headers()['content-type']?.startsWith('application/pdf') &&
      body.subarray(0, 5).toString() === '%PDF-',
    JSON.stringify({ controls, status: pdf.status(), type: pdf.headers()['content-type'] })
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('[aria-controls="mobile-menu"]');
  const mobileResume = await page.locator('#mobile-menu a[href="/resume.pdf"][download]').count();
  record('mobile menu exposes one verified resume control', mobileResume === 1, `${mobileResume} controls`);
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
