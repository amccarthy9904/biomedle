import React, { useCallback, useEffect, useRef, useState } from 'react';
import Modal from './Modal';
import { themeColor } from './SettingsContext';
import { countryImageUrl } from '../../game/api';
import { formatShare, needsRepaint } from '../../game/biomes';
import { biomeShort } from '../../game/biomeInfo';
import { recolorImageToCanvas } from '../../game/recolor';
import { sizeDiff, sizeDiffText } from '../../game/logic';
import { paletteFor, rowInterval, sampleBlocks, sharedSegments, sliceAngles, thinBlocks } from '../../game/sand';

// Scene, in CSS pixels; the canvas scales down with the card on narrow screens.
// The map sits centred on top; below it the guess donut (left, starts empty) and the mystery donut (right).
const W = 300;
const MAP_H = 150;
const BLOCK = 5;
const R = 62;
const R_IN = R * 0.58; // BiomeChart's cutout
const GAP = 22;
const CY = MAP_H + GAP + R;
const LEFT_X = W * 0.25;
const RIGHT_X = W * 0.75;
const LABEL_Y = CY + R + 18;
const H = LABEL_Y + 8;
const ROWS_MS = 1400; // all rows released within about this
const FALL_MS = [256, 416]; // 25% faster than the first cut's 320-520
const KEEP = 0.9; // 10% fewer blocks
const JITTER_MS = 40;
const LOAD_TIMEOUT_MS = 4000;
const DONE_HOLD_MS = 3500;
// Canvas colours come from the theme (CSS custom properties), read when the animation starts.
const sceneColors = () => ({
  ring: themeColor('--surface-2', '#1f2a22'),
  border: themeColor('--chart-line', '#172019'),
  edge: themeColor('--biome-edge', 'transparent'), // outline of pale biomes, light themes only
  text: themeColor('--text', '#e9f0ea'),
  muted: themeColor('--muted', '#9aab9e'),
});
let C = sceneColors();

const loadImage = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = url;
});

/** Fit the map into the W×MAP_H box, centred. */
const fitMap = (img) => {
  const s = Math.min(W / img.naturalWidth, MAP_H / img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * s));
  const h = Math.max(1, Math.round(img.naturalHeight * s));
  return { x: Math.round((W - w) / 2), y: Math.round((MAP_H - h) / 2), w, h };
};

/** Reads the map's pixels; throws if the browser refuses (no CORS header). */
const readPixels = (img, box) => {
  const c = document.createElement('canvas');
  c.width = box.w;
  c.height = box.h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, box.w, box.h);
  return ctx.getImageData(0, 0, box.w, box.h).data;
};

const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

/** Annulus sector around (cx, CY) from radius rOut in to rIn, angles a0..a1. */
const sector = (ctx, cx, a0, a1, rOut, rIn) => {
  ctx.beginPath();
  ctx.arc(cx, CY, rOut, a0, a1);
  ctx.arc(cx, CY, rIn, a1, a0, true);
  ctx.closePath();
};

/** A donut whose slice i is filled from the rim inward by fill[i] (0..1). */
const drawDonut = (ctx, cx, slices, fill) => {
  sector(ctx, cx, 0, Math.PI * 2, R, R_IN);
  ctx.fillStyle = C.ring;
  ctx.fill();
  slices.forEach((s, i) => {
    const f = fill[i];
    if (f <= 0) return;
    sector(ctx, cx, s.a0, s.a1, R, R - (R - R_IN) * Math.min(1, f));
    ctx.fillStyle = s.color;
    ctx.fill();
  });
  if (slices.length > 1) {
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 2;
    slices.forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(cx + R_IN * Math.cos(s.a0), CY + R_IN * Math.sin(s.a0));
      ctx.lineTo(cx + R * Math.cos(s.a0), CY + R * Math.sin(s.a0));
      ctx.stroke();
    });
  }
  ctx.strokeStyle = C.edge;
  ctx.lineWidth = 1;
  [R, R_IN].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, CY, r, 0, Math.PI * 2);
    ctx.stroke();
  });
};

/** The picture with a 1px outline round its shape in the edge colour (canvas filters don't work in Safari). */
const outlined = (pic, w, h, dpr) => {
  if (C.edge === 'transparent') return pic;
  const layer = () => Object.assign(document.createElement('canvas'), { width: Math.round(w * dpr), height: Math.round(h * dpr) });
  const shape = layer();
  const sctx = shape.getContext('2d');
  sctx.drawImage(pic, 0, 0, shape.width, shape.height);
  sctx.globalCompositeOperation = 'source-in';
  sctx.fillStyle = C.edge;
  sctx.fillRect(0, 0, shape.width, shape.height);
  const out = layer();
  const octx = out.getContext('2d');
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, y]) => octx.drawImage(shape, x * dpr, y * dpr));
  octx.drawImage(pic, 0, 0, out.width, out.height);
  return out;
};

const fitText = (ctx, text, maxW) => {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t}…`;
};

/** The fixed parts: mystery donut with its "?", and both labels. */
const drawStatic = (ctx, mysterySlices, guessName) => {
  drawDonut(ctx, RIGHT_X, mysterySlices, mysterySlices.map(() => 1));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.muted;
  ctx.font = "800 26px Inter, system-ui, sans-serif";
  ctx.fillText('?', RIGHT_X, CY + 1);
  ctx.fillStyle = C.text;
  ctx.font = "600 13px Inter, system-ui, sans-serif";
  ctx.fillText(fitText(ctx, guessName, W / 2 - 8), LEFT_X, LABEL_Y);
  ctx.fillText('Mystery country', RIGHT_X, LABEL_Y);
};

/**
 * Plays the sand animation on the canvas. Calls onDone when every block has landed, or at once
 * if the map can't be read. Returns { stop, finish }: finish() jumps to the end state.
 */
function runSand(canvas, { guessKey, guessName, guessBiomes, answerBiomes }, onDone) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  C = sceneColors();
  const slices = sliceAngles(guessBiomes);
  const mysterySlices = sliceAngles(answerBiomes);
  const sliceIndex = new Map(slices.map((s, i) => [s.name, i]));
  let raf = 0;
  let stopped = false;

  const frame = (draw) => {
    ctx.clearRect(0, 0, W, H);
    drawStatic(ctx, mysterySlices, guessName);
    draw();
  };
  const finish = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timeout);
    cancelAnimationFrame(raf);
    frame(() => drawDonut(ctx, LEFT_X, slices, slices.map(() => 1)));
    onDone();
  };
  frame(() => drawDonut(ctx, LEFT_X, slices, slices.map(() => 0)));

  const timeout = setTimeout(finish, LOAD_TIMEOUT_MS);

  loadImage(countryImageUrl(guessKey))
    .then((img) => {
      if (stopped) return;
      clearTimeout(timeout);
      const box = fitMap(img);
      const { blocks, rows } = sampleBlocks(readPixels(img, box), box.w, box.h, BLOCK, paletteFor(guessBiomes));
      // Where the palette differs from the map file (dark theme, colourblind mode), repaint the map to match the donut.
      const pic = outlined(needsRepaint(guessBiomes)
        ? recolorImageToCanvas(img, Math.round(box.w * dpr), Math.round(box.h * dpr), guessBiomes)
        : img, box.w, box.h, dpr);
      const interval = rowInterval(rows, { total: ROWS_MS, min: 18, max: 60 });
      // Bottom row goes first; each block gets a little jitter so the row crumbles like sand.
      const items = thinBlocks(blocks, KEEP).map((b) => ({
        ...b,
        x0: box.x + b.col * BLOCK,
        y0: box.y + b.row * BLOCK,
        launch: (rows - 1 - b.row) * interval + Math.random() * JITTER_MS,
        dur: FALL_MS[0] + Math.random() * (FALL_MS[1] - FALL_MS[0]),
        slice: sliceIndex.get(b.name),
        target: null,
        landed: false,
      })).sort((a, b) => a.launch - b.launch);
      const total = slices.map(() => 0);
      items.forEach((it) => { total[it.slice] += 1; });
      const launched = slices.map(() => 0);
      const landed = slices.map(() => 0);
      const end = items.reduce((m, it) => Math.max(m, it.launch + it.dur), rows * interval);
      const t0 = performance.now();

      const tick = (now) => {
        if (stopped) return;
        const t = now - t0;
        if (t >= end) {
          finish();
          return;
        }
        const released = Math.min(rows, Math.floor(t / interval) + 1);
        frame(() => {
          // The part of the map that hasn't crumbled yet.
          const keepH = Math.max(0, (rows - released) * BLOCK);
          if (keepH > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(box.x, box.y, box.w, Math.min(box.h, keepH));
            ctx.clip();
            ctx.drawImage(pic, box.x, box.y, box.w, box.h);
            ctx.restore();
          }
          // Blocks in flight; each aims at its slice's current sand level in the left donut.
          for (const it of items) {
            if (it.launch > t) break;
            if (it.landed) continue;
            if (!it.target) {
              const s = slices[it.slice];
              const level = launched[it.slice] / (total[it.slice] || 1);
              launched[it.slice] += 1;
              const pad = Math.min(0.04, (s.a1 - s.a0) / 4);
              const a = s.a0 + pad + Math.random() * (s.a1 - s.a0 - 2 * pad);
              const r = R - (R - R_IN) * level - BLOCK / 2;
              it.target = [LEFT_X + r * Math.cos(a), CY + r * Math.sin(a)];
            }
            const p = (t - it.launch) / it.dur;
            if (p >= 1) {
              it.landed = true;
              landed[it.slice] += 1;
              continue;
            }
            const x = it.x0 + (it.target[0] - BLOCK / 2 - it.x0) * easeInOut(p);
            const y = it.y0 + (it.target[1] - BLOCK / 2 - it.y0) * p * p;
            const size = BLOCK * (1 - 0.3 * p);
            ctx.fillStyle = it.color;
            ctx.fillRect(x, y, size, size);
          }
          // Slices with no blocks (shares too small to show on the map) fill with overall progress.
          const progress = Math.min(1, t / end);
          drawDonut(ctx, LEFT_X, slices, slices.map((_, i) => (total[i] ? landed[i] / total[i] : progress)));
        });
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    })
    .catch(() => finish());

  return {
    stop: () => {
      stopped = true;
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
    },
    finish,
  };
}

const CountUp = ({ to, ms = 800 }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <>{n}</>;
};

/** "Mystery country is 45% smaller", with the percentage counting up like the score. */
const SizeLine = ({ diff }) => (
  <p className={`sand__size sand__size--${diff.dir}`}>
    Mystery country is{' '}
    {diff.dir === 'same' || diff.times
      ? <strong>{sizeDiffText(diff)}</strong>
      : <><strong><CountUp to={diff.pct} />%</strong> {diff.dir}</>}
  </p>
);

/** Score, size difference and shared-biome bar, shown where the map was once the left donut is full. */
const Result = ({ guessBiomes, answerBiomes, score, diff }) => {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(t);
  }, []);
  return (
    <div className="sand__result">
      <p className="sand__score">
        <strong><CountUp to={score} />%</strong> biome match
      </p>
      {diff && <SizeLine diff={diff} />}
      <div className="sand__bar" aria-hidden="true">
        {sharedSegments(guessBiomes, answerBiomes).map((s) => (
          <span
            key={s.name}
            title={`${biomeShort(s.name)} ${formatShare(s.share)}`}
            style={{ width: grown ? `${s.share * 100}%` : 0, background: s.color }}
          />
        ))}
      </div>
      <p className="sand__note">Coloured: land the two share, biome by biome</p>
    </div>
  );
};

/**
 * After a guess: the guessed country's map, centred above two donuts, falls into the empty left donut
 * (the guess); the right donut is the mystery country. Then the match score and how much bigger or smaller
 * the mystery country is count up where the map was.
 * Tap or Escape skips to the end, then closes.
 */
const SandOverlay = ({ guessKey, guessName, guessBiomes, answerBiomes, guessArea, answerArea, score, onClose }) => {
  const canvasRef = useRef(null);
  const runRef = useRef(null);
  const [done, setDone] = useState(false);
  const markDone = useCallback(() => setDone(true), []);
  const diff = guessArea && answerArea ? sizeDiff(guessArea, answerArea) : null;

  useEffect(() => {
    if (!canvasRef.current) return undefined;
    runRef.current = runSand(canvasRef.current, { guessKey, guessName, guessBiomes, answerBiomes }, markDone);
    return () => runRef.current?.stop();
  }, [guessKey, guessName, guessBiomes, answerBiomes, markDone]);

  useEffect(() => {
    if (!done) return undefined;
    const t = setTimeout(onClose, DONE_HOLD_MS);
    return () => clearTimeout(t);
  }, [done, onClose]);

  const skip = useCallback(() => (done ? onClose() : runRef.current?.finish()), [done, onClose]);

  // Space skips to the end, then closes, like a tap.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== ' ' && e.code !== 'Space') return;
      e.preventDefault();
      skip();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [skip]);

  return (
    <Modal title={guessName} onClose={skip} className="modal--sand">
      <div className="sand" onClick={skip} role="presentation">
        <div className="sand__stage" style={{ '--map-h': `${(MAP_H / H) * 100}%` }}>
          <canvas
            ref={canvasRef}
            className="sand__canvas"
            style={{ aspectRatio: `${W} / ${H}` }}
            aria-label={`Biome map of ${guessName} falling into its biome chart, next to the mystery country's chart`}
            role="img"
          />
          {done && <Result guessBiomes={guessBiomes} answerBiomes={answerBiomes} score={score} diff={diff} />}
        </div>
        <p className="sand__hint">{done ? 'Tap or press Space to close' : 'Tap or press Space to skip'}</p>
        <p className="visually-hidden" aria-live="polite">
          {done ? `${guessName}: ${score}% biome match with the mystery country${diff ? `, which is ${sizeDiffText(diff)}` : ''}` : ''}
        </p>
      </div>
    </Modal>
  );
};

export default SandOverlay;
