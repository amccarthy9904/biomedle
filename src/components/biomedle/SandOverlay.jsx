import React, { useCallback, useEffect, useRef, useState } from 'react';
import Modal from './Modal';
import BiomeChart from './BiomeChart';
import { countryImageUrl } from '../../game/api';
import { biomeLabel, formatShare } from '../../game/biomes';
import { paletteFor, rowInterval, sampleBlocks, sharedSegments, sliceAngles } from '../../game/sand';

// Scene, in CSS pixels; the canvas scales down with the card on narrow screens.
const W = 300;
const MAP_H = 200;
const BLOCK = 5;
const R = 80;
const R_IN = R * 0.58; // BiomeChart's cutout
const CX = W / 2;
const CY = MAP_H + 30 + R;
const H = CY + R + 4;
const FALL_MS = [450, 700];
const JITTER_MS = 60;
const LOAD_TIMEOUT_MS = 4000;
const COMPARE_HOLD_MS = 3500;
const RING_BG = '#1f2a22';
const SLICE_BORDER = '#141b16';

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

/** Annulus sector from radius rOut in to rIn, angles a0..a1. */
const sector = (ctx, a0, a1, rOut, rIn) => {
  ctx.beginPath();
  ctx.arc(CX, CY, rOut, a0, a1);
  ctx.arc(CX, CY, rIn, a1, a0, true);
  ctx.closePath();
};

const drawDonut = (ctx, slices, fill) => {
  sector(ctx, 0, Math.PI * 2, R, R_IN);
  ctx.fillStyle = RING_BG;
  ctx.fill();
  slices.forEach((s, i) => {
    const f = fill[i];
    if (f <= 0) return;
    sector(ctx, s.a0, s.a1, R, R - (R - R_IN) * Math.min(1, f));
    ctx.fillStyle = s.color;
    ctx.fill();
  });
  if (slices.length > 1) {
    ctx.strokeStyle = SLICE_BORDER;
    ctx.lineWidth = 2;
    slices.forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(CX + R_IN * Math.cos(s.a0), CY + R_IN * Math.sin(s.a0));
      ctx.lineTo(CX + R * Math.cos(s.a0), CY + R * Math.sin(s.a0));
      ctx.stroke();
    });
  }
};

/**
 * Plays the sand animation on the canvas. Calls onDone when every block has landed, or at once
 * if the map can't be read. Returns a cleanup function.
 */
function runSand(canvas, guessKey, biomes, onDone) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const slices = sliceAngles(biomes);
  const sliceIndex = new Map(slices.map((s, i) => [s.name, i]));
  let raf = 0;
  let stopped = false;

  const frame = (draw) => {
    ctx.clearRect(0, 0, W, H);
    draw();
  };
  frame(() => drawDonut(ctx, slices, slices.map(() => 0)));

  const timeout = setTimeout(() => { stopped = true; onDone(); }, LOAD_TIMEOUT_MS);

  loadImage(countryImageUrl(guessKey))
    .then((img) => {
      if (stopped) return;
      clearTimeout(timeout);
      const box = fitMap(img);
      const { blocks, rows } = sampleBlocks(readPixels(img, box), box.w, box.h, BLOCK, paletteFor(biomes));
      const interval = rowInterval(rows);
      // Bottom row goes first; each block gets a little jitter so the row crumbles like sand.
      const items = blocks.map((b) => ({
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
      const releaseEnd = rows * interval;
      const end = items.reduce((m, it) => Math.max(m, it.launch + it.dur), releaseEnd);
      const t0 = performance.now();

      const tick = (now) => {
        if (stopped) return;
        const t = now - t0;
        const released = Math.min(rows, Math.floor(t / interval) + 1);
        frame(() => {
          // The part of the map that hasn't crumbled yet.
          const keepH = Math.max(0, (rows - released) * BLOCK);
          if (keepH > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(box.x, box.y, box.w, Math.min(box.h, keepH));
            ctx.clip();
            ctx.drawImage(img, box.x, box.y, box.w, box.h);
            ctx.restore();
          }
          // Blocks in flight; each aims at its slice's current sand level.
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
              it.target = [CX + r * Math.cos(a), CY + r * Math.sin(a)];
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
          drawDonut(ctx, slices, slices.map((_, i) => (total[i] ? landed[i] / total[i] : progress)));
        });
        if (t >= end) {
          frame(() => drawDonut(ctx, slices, slices.map(() => 1)));
          onDone();
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    })
    .catch(() => {
      if (stopped) return;
      clearTimeout(timeout);
      stopped = true;
      onDone();
    });

  return () => {
    stopped = true;
    clearTimeout(timeout);
    cancelAnimationFrame(raf);
  };
}

const CountUp = ({ to, ms = 900 }) => {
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

const Compare = ({ guessName, guessBiomes, answerBiomes, score }) => {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(t);
  }, []);
  const segments = sharedSegments(guessBiomes, answerBiomes);
  return (
    <div className="sand-compare">
      <div className="sand-compare__donuts">
        <figure>
          <BiomeChart biomes={guessBiomes} size="small" />
          <figcaption>{guessName}</figcaption>
        </figure>
        <figure>
          <BiomeChart biomes={answerBiomes} size="small" centerLabel="?" />
          <figcaption>Mystery country</figcaption>
        </figure>
      </div>
      <p className="sand-compare__score">
        <strong><CountUp to={score} />%</strong> biome match
      </p>
      <div className="sand-compare__bar" aria-hidden="true">
        {segments.map((s) => (
          <span
            key={s.name}
            title={`${biomeLabel(s.name)} ${formatShare(s.share)}`}
            style={{ width: grown ? `${s.share * 100}%` : 0, background: s.color }}
          />
        ))}
      </div>
      <p className="sand-compare__note">
        The coloured bar is the land the two countries have in common: for each biome, the smaller of their two shares.
      </p>
    </div>
  );
};

/**
 * After a guess: the guessed country's map falls into its donut, then the donut is compared with the
 * mystery country's and the match score counts up. Tap or Escape skips ahead, then closes.
 */
const SandOverlay = ({ guessKey, guessName, guessBiomes, answerBiomes, score, onClose }) => {
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState('sand');
  const toCompare = useCallback(() => setPhase('compare'), []);

  useEffect(() => {
    if (phase !== 'sand' || !canvasRef.current) return undefined;
    return runSand(canvasRef.current, guessKey, guessBiomes, toCompare);
  }, [phase, guessKey, guessBiomes, toCompare]);

  useEffect(() => {
    if (phase !== 'compare') return undefined;
    const t = setTimeout(onClose, COMPARE_HOLD_MS);
    return () => clearTimeout(t);
  }, [phase, onClose]);

  const skip = useCallback(() => (phase === 'sand' ? toCompare() : onClose()), [phase, toCompare, onClose]);

  return (
    <Modal title={guessName} onClose={skip} className="modal--sand">
      <div className="sand" onClick={skip} role="presentation">
        {phase === 'sand' ? (
          <canvas
            ref={canvasRef}
            className="sand__canvas"
            style={{ aspectRatio: `${W} / ${H}` }}
            aria-label={`Biome map of ${guessName} turning into its biome chart`}
            role="img"
          />
        ) : (
          <Compare guessName={guessName} guessBiomes={guessBiomes} answerBiomes={answerBiomes} score={score} />
        )}
        <p className="sand__hint">{phase === 'sand' ? 'Tap to skip' : 'Tap to close'}</p>
        <p className="visually-hidden" aria-live="polite">
          {phase === 'compare' ? `${guessName}: ${score}% biome match with the mystery country` : ''}
        </p>
      </div>
    </Modal>
  );
};

export default SandOverlay;
