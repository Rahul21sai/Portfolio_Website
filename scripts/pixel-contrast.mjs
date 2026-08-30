/**
 * Measures the REAL contrast of text drawn over the WebGL scene.
 *
 * The contrast check in verify.mjs reads computed CSS, which cannot see a canvas:
 * it walks up for the first opaque background colour and finds `ink`, missing the
 * graph rendering behind the text entirely. So the scene's effect on legibility
 * was previously eyeballed.
 *
 * This measures it instead:
 *   1. hide every text layer so only the scene and the page background remain,
 *   2. screenshot the viewport and decode the PNG to raw pixels,
 *   3. for each text region, take a high percentile of background luminance,
 *   4. compute the contrast ratio against the element's own computed colour.
 *
 * Gating uses the 99.5th percentile rather than the absolute maximum: a single
 * pixel from a moving amber pulse should not fail a whole paragraph, but a
 * sustained bright field should. Both numbers are reported.
 *
 * PNG decoding is hand-rolled on node:zlib — no image dependency, and Playwright
 * emits non-interlaced 8-bit RGBA, which is the simple case.
 */
import { inflateSync } from 'node:zlib';

export function decodePng(buffer) {
  if (buffer.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      if (data[12] !== 0) throw new Error('interlaced PNG unsupported');
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }

    offset += 12 + length;
  }

  if (bitDepth !== 8) throw new Error(`bit depth ${bitDepth} unsupported`);
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  if (!channels) throw new Error(`colour type ${colorType} unsupported`);

  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const out = Buffer.alloc(height * stride);

  // Undo per-scanline filtering (PNG spec 9.2).
  for (let row = 0; row < height; row += 1) {
    const filter = raw[row * (stride + 1)];
    const src = row * (stride + 1) + 1;
    const dst = row * stride;
    const prev = dst - stride;

    for (let i = 0; i < stride; i += 1) {
      const x = raw[src + i];
      const a = i >= channels ? out[dst + i - channels] : 0;
      const b = row > 0 ? out[prev + i] : 0;
      const c = row > 0 && i >= channels ? out[prev + i - channels] : 0;
      let value;

      switch (filter) {
        case 0: value = x; break;
        case 1: value = x + a; break;
        case 2: value = x + b; break;
        case 3: value = x + ((a + b) >> 1); break;
        case 4: {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          value = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
          break;
        }
        default: throw new Error(`filter ${filter} unsupported`);
      }
      out[dst + i] = value & 0xff;
    }
  }

  return { width, height, channels, data: out };
}

const srgb = (v) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};

export const luminance = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

export const contrast = (l1, l2) => {
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
};

/**
 * Contrast stats for a text region against what is actually rendered behind it.
 *
 * Percentiles are taken over CONTRAST, not over luminance. Contrast is not
 * monotonic in background luminance — it bottoms out where the background matches
 * the text and rises again past it — so a luminance percentile can report a
 * healthy number while the true worst case sits in the middle of the range.
 */
export function regionContrast(png, rect, textLum, scale = 1) {
  const x0 = Math.max(0, Math.floor(rect.x * scale));
  const y0 = Math.max(0, Math.floor(rect.y * scale));
  const x1 = Math.min(png.width, Math.ceil((rect.x + rect.width) * scale));
  const y1 = Math.min(png.height, Math.ceil((rect.y + rect.height) * scale));

  const ratios = [];
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const i = y * png.width * png.channels + x * png.channels;
      const l = luminance(png.data[i], png.data[i + 1], png.data[i + 2]);
      ratios.push(contrast(textLum, l));
    }
  }
  if (ratios.length === 0) return null;

  ratios.sort((a, b) => a - b);
  const at = (q) => ratios[Math.min(ratios.length - 1, Math.floor(ratios.length * q))];
  return {
    samples: ratios.length,
    min: ratios[0],
    /** Worst sustained: 0.5% of pixels may be worse (a single moving pulse). */
    p005: at(0.005),
    p02: at(0.02),
    median: at(0.5),
  };
}

export const parseRgb = (css) => (css.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
