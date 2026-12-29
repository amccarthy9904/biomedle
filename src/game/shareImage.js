// Spoiler-free result image for the Share button: logo, puzzle number, one bar per guess
// (length = match %, colour on the same green scale as the guess list), and the URL.
import { puzzleNumber, GUESS_LIMIT } from './logic';

export const COLORS = {
  bg: '#0f1412',
  surface: '#172019',
  border: '#2c3a30',
  text: '#e9f0ea',
  muted: '#9aab9e',
  hot: '#a8f07c',
  cold: '#4a5a4e',
  correct: '#3fa64e',
};

// Logo ring slices (brand/make_svgs.py): share of the ring, clockwise from 12 o'clock.
const RING = [
  ['#FA647F', 0.37],
  ['#F6FC38', 0.22],
  ['#5cc46a', 0.21],
  ['#4C82B6', 0.2],
];

// ---- colour: CSS color-mix(in oklab, a t, b) ----

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function hexToOklab(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToHex([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${rgb
    .map((c) => Math.round(Math.min(1, Math.max(0, toSrgb(c))) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Mix like color-mix(in oklab, a t, b): t = 0 gives b, t = 1 gives a. */
export function mixOklab(a, b, t) {
  const p = hexToOklab(a);
  const q = hexToOklab(b);
  return oklabToHex(p.map((v, i) => v * t + q[i] * (1 - t)));
}

/** Colour of a guess bar: the guess list's green scale, or the correct green. */
export function barColor(score, correct) {
  if (correct) return COLORS.correct;
  return mixOklab(COLORS.hot, COLORS.cold, Math.max(0, Math.min(100, score)) / 100);
}

// ---- layout (pure, testable) ----

const W = 1080;
const PAD = 72;
const HEADER = 230;
const ROW_H = 60;
const ROW_GAP = 14;
const FOOTER = 120;

/** Everything the image shows, with positions. rows: [{ score, correct }] in guess order. */
export function shareImageLayout({ date, status, rows, limit = GUESS_LIMIT, archive = false }) {
  const tally = status === 'won' ? rows.length : 'X';
  const n = Math.max(rows.length, 1);
  const height = HEADER + n * ROW_H + (n - 1) * ROW_GAP + FOOTER;
  const barW = W - PAD * 2;
  return {
    width: W,
    height,
    title: 'Biomedle',
    subtitle: `#${puzzleNumber(date)}${archive ? ' (archive)' : ''} · ${tally}/${limit}`,
    url: '9904.io/biomedle',
    bars: rows.map((r, i) => {
      const pct = r.correct ? 100 : Math.max(0, Math.min(100, r.score));
      return {
        x: PAD,
        y: HEADER + i * (ROW_H + ROW_GAP),
        w: barW,
        h: ROW_H,
        fillW: Math.max(ROW_H, (barW * pct) / 100),
        color: barColor(r.score, r.correct),
        label: r.correct ? 'Correct ✓' : `${pct}%`,
        correct: !!r.correct,
      };
    }),
  };
}

// ---- drawing ----

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawRing(ctx, cx, cy, r) {
  const inner = r * 0.49;
  let a = -Math.PI / 2;
  for (const [color, share] of RING) {
    const b = a + share * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a, b);
    ctx.arc(cx, cy, inner, b, a, true);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    a = b;
  }
}

export function drawShareImage(ctx, layout) {
  const { width, height, bars } = layout;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, width, height);

  // Header: ring + "Biomedle" (dle in accent) + "#N · 4/10"
  drawRing(ctx, PAD + 56, 112, 56);
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 64px ${FONT}`;
  ctx.fillStyle = COLORS.text;
  const tx = PAD + 140;
  ctx.fillText('Biome', tx, 110);
  ctx.fillStyle = COLORS.hot;
  ctx.fillText('dle', tx + ctx.measureText('Biome').width, 110);
  ctx.font = `600 40px ${FONT}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(layout.subtitle, tx, 164);

  // One bar per guess
  ctx.textBaseline = 'middle';
  for (const bar of bars) {
    const r = bar.h / 2;
    roundRect(ctx, bar.x, bar.y, bar.w, bar.h, r);
    ctx.fillStyle = COLORS.surface;
    ctx.fill();
    roundRect(ctx, bar.x, bar.y, bar.fillW, bar.h, r);
    ctx.fillStyle = bar.color;
    ctx.fill();
    ctx.font = `700 30px ${FONT}`;
    const lw = ctx.measureText(bar.label).width;
    // Label sits inside the fill when it fits, else just after it.
    const inside = bar.fillW >= lw + 52;
    if (bar.correct) ctx.fillStyle = '#ffffff';
    else ctx.fillStyle = inside ? labelColor(bar.color) : COLORS.text;
    ctx.fillText(bar.label, inside ? bar.x + bar.fillW - 24 - lw : bar.x + bar.fillW + 18, bar.y + r + 1);
  }

  // Footer URL
  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 34px ${FONT}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(layout.url, PAD, height - 52);
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => toLinear(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Dark or light text, whichever has more contrast on the bar colour. */
export function labelColor(fill) {
  const L = luminance(fill);
  const contrast = (c) => {
    const M = luminance(c);
    return (Math.max(L, M) + 0.05) / (Math.min(L, M) + 0.05);
  };
  return contrast(COLORS.bg) >= contrast(COLORS.text) ? COLORS.bg : COLORS.text;
}

/** PNG Blob of the result image, or null where canvas is unavailable. */
export function makeShareImage(opts) {
  const layout = shareImageLayout(opts);
  const canvas = document.createElement('canvas');
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  drawShareImage(ctx, layout);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}
