// Repaint a biome map image in the current (colourblind) palette. Needs the image loaded with
// crossOrigin="anonymous" from a host that sends a CORS header, or getImageData throws.
import { paletteFor, recolorPixels } from './sand';

/** A canvas w×h holding the image recoloured to the biomes' current-palette colours. */
export function recolorImageToCanvas(img, w, h, biomes) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  recolorPixels(data.data, paletteFor(biomes));
  ctx.putImageData(data, 0, 0);
  return c;
}

export const loadCorsImage = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = url;
});

/**
 * Object URL of the map at `url` recoloured for `biomes`, at most maxSide pixels on its long side.
 * Rejects if the image can't be loaded or read.
 */
export async function recoloredMapUrl(url, biomes, maxSide = 1200) {
  const img = await loadCorsImage(url);
  const s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = recolorImageToCanvas(img, Math.round(img.naturalWidth * s), Math.round(img.naturalHeight * s), biomes);
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) throw new Error('could not encode recoloured map');
  return URL.createObjectURL(blob);
}
