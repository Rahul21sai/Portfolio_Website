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
