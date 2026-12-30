// Pure helpers for the "sand" animation: a guessed country's biome map breaks into 5×5 blocks
// that fall, one row at a time, into that country's biome donut.
import { biomeColor, mapColor, sortedBiomes } from './biomes';

export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * [{ name, color, rgb }] for the biomes a country has, largest share first. rgb is the biome's colour
 * in the map images (to match pixels against); color is how to draw it in the current palette.
 */
export const paletteFor = (biomes) => sortedBiomes(biomes).map(([name]) => ({
  name,
  color: biomeColor(name),
  rgb: hexToRgb(mapColor(name)),
}));

/**
 * Repaint RGBA pixels in place: each opaque pixel takes the current-palette colour of the nearest
 * biome in the palette (matched on the map colours); alpha is kept, so edges stay smooth.
 */
export function recolorPixels(pixels, palette) {
  if (!palette.length) return pixels;
  const out = palette.map((p) => hexToRgb(p.color));
  const cache = new Map();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    const key = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
    let k = cache.get(key);
    if (k === undefined) {
      k = palette.indexOf(nearestBiome([pixels[i], pixels[i + 1], pixels[i + 2]], palette));
      cache.set(key, k);
    }
    [pixels[i], pixels[i + 1], pixels[i + 2]] = out[k];
  }
  return pixels;
}

/** The palette entry closest to an [r, g, b] colour (squared RGB distance). */
export function nearestBiome(rgb, palette) {
  let best = null;
  let bestD = Infinity;
  for (const p of palette) {
    const d = (rgb[0] - p.rgb[0]) ** 2 + (rgb[1] - p.rgb[1]) ** 2 + (rgb[2] - p.rgb[2]) ** 2;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

/**
 * Donut slices laid out as Chart.js draws them: largest share first, clockwise from 12 o'clock.
 * Angles in radians. Shares are normalised, so they need not sum to 1.
 */
export function sliceAngles(biomes, start = -Math.PI / 2) {
  const entries = sortedBiomes(biomes);
  const total = entries.reduce((s, [, share]) => s + share, 0) || 1;
  let a = start;
  return entries.map(([name, share]) => {
    const a0 = a;
    a += (share / total) * Math.PI * 2;
    return { name, color: biomeColor(name), a0, a1: a };
  });
}

/**
 * Cut RGBA pixels (as from getImageData) into size×size blocks. A block is kept when at least
 * minCover of its pixels are opaque; its colour is the average of those pixels, snapped to the
 * nearest biome in the palette. Returns [{ col, row, name, color }], plus the grid size.
 */
export function sampleBlocks(pixels, width, height, size, palette, minCover = 0.2) {
  const cols = Math.ceil(width / size);
  const rows = Math.ceil(height / size);
  const blocks = [];
  if (!palette.length) return { blocks, cols, rows };
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      let n = 0;
      let cells = 0;
      let r = 0;
      let g = 0;
      let b = 0;
      for (let y = row * size; y < Math.min(height, (row + 1) * size); y += 1) {
        for (let x = col * size; x < Math.min(width, (col + 1) * size); x += 1) {
          cells += 1;
          const i = (y * width + x) * 4;
          if (pixels[i + 3] >= 128) {
            n += 1;
            r += pixels[i];
            g += pixels[i + 1];
            b += pixels[i + 2];
          }
        }
      }
      if (n && n >= cells * minCover) {
        const p = nearestBiome([r / n, g / n, b / n], palette);
        blocks.push({ col, row, name: p.name, color: p.color });
      }
    }
  }
  return { blocks, cols, rows };
}

/**
 * Keep about `keep` of the blocks (0..1), dropping the rest at random, so the sand is less dense.
 * `rand` is injectable for tests.
 */
export function thinBlocks(blocks, keep = 0.9, rand = Math.random) {
  const drop = Math.round(blocks.length * (1 - keep));
  if (drop <= 0) return blocks;
  const idx = blocks.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const gone = new Set(idx.slice(0, drop));
  return blocks.filter((_, i) => !gone.has(i));
}

/** Milliseconds between row releases, so all rows go in about `total` ms, within [min, max]. */
export function rowInterval(rows, { total = 2200, min = 25, max = 80 } = {}) {
  if (rows <= 1) return max;
  return Math.max(min, Math.min(max, total / rows));
}

/**
 * What the two mixes have in common: for each biome, the smaller of the two shares, largest first.
 * The shares add up to the similarity score (before rounding).
 */
export function sharedSegments(a, b) {
  return Object.keys(a)
    .map((name) => ({ name, color: biomeColor(name), share: Math.min(a[name], b[name] || 0) }))
    .filter((s) => s.share > 0)
    .sort((x, y) => y.share - x.share);
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
