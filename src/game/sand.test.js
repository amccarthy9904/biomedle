import { hexToRgb, nearestBiome, paletteFor, rowInterval, sampleBlocks, sharedSegments, sliceAngles, thinBlocks } from './sand';
import { similarity } from './logic';

const DESERT = 'Deserts & Xeric Shrublands'; // #FA647F
const TUNDRA = 'Tundra'; // #4C82B6

describe('hexToRgb', () => {
  test('parses #RRGGBB', () => {
    expect(hexToRgb('#FA647F')).toEqual([250, 100, 127]);
  });
});

describe('nearestBiome', () => {
  test("snaps a lossy colour to the closest of the country's biomes", () => {
    const palette = paletteFor({ [DESERT]: 0.7, [TUNDRA]: 0.3 });
    expect(nearestBiome([240, 110, 120], palette).name).toBe(DESERT);
    expect(nearestBiome([80, 120, 190], palette).name).toBe(TUNDRA);
  });
});

describe('sliceAngles', () => {
  test('largest first, clockwise from 12 o\'clock, covering the full circle', () => {
    const s = sliceAngles({ [TUNDRA]: 0.25, [DESERT]: 0.75 });
    expect(s.map((x) => x.name)).toEqual([DESERT, TUNDRA]);
    expect(s[0].a0).toBeCloseTo(-Math.PI / 2);
    expect(s[0].a1).toBeCloseTo(-Math.PI / 2 + 1.5 * Math.PI);
    expect(s[1].a1).toBeCloseTo(1.5 * Math.PI);
  });
  test('normalises shares that do not sum to 1', () => {
    const s = sliceAngles({ [DESERT]: 0.2, [TUNDRA]: 0.2 });
    expect(s[0].a1 - s[0].a0).toBeCloseTo(Math.PI);
  });
});

describe('sampleBlocks', () => {
  // 10×5 image: left 5×5 desert pink, right 5×5 transparent.
  const width = 10;
  const height = 5;
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < 5; x += 1) pixels.set([250, 100, 127, 255], (y * width + x) * 4);
  }
  const palette = paletteFor({ [DESERT]: 0.5, [TUNDRA]: 0.5 });

  test('keeps opaque blocks with their biome and drops transparent ones', () => {
    const { blocks, cols, rows } = sampleBlocks(pixels, width, height, 5, palette);
    expect(cols).toBe(2);
    expect(rows).toBe(1);
    expect(blocks).toEqual([{ col: 0, row: 0, name: DESERT, color: '#FA647F' }]);
  });
  test('drops a block that is mostly transparent', () => {
    const sparse = new Uint8ClampedArray(25 * 4);
    sparse.set([250, 100, 127, 255], 0); // 1 of 25 opaque
    expect(sampleBlocks(sparse, 5, 5, 5, palette).blocks).toEqual([]);
  });
});

describe('rowInterval', () => {
  test('fits all rows in about 2.2 s, clamped', () => {
    expect(rowInterval(40)).toBe(55);
    expect(rowInterval(200)).toBe(25);
    expect(rowInterval(5)).toBe(80);
  });
});

describe('sharedSegments', () => {
  test('takes the smaller share per biome and adds up to the similarity score', () => {
    const a = { [DESERT]: 0.6, [TUNDRA]: 0.4 };
    const b = { [DESERT]: 0.2, [TUNDRA]: 0.5, Mangroves: 0.3 };
    const segs = sharedSegments(a, b);
    expect(segs.map((s) => s.name)).toEqual([TUNDRA, DESERT]);
    const sum = segs.reduce((s, x) => s + x.share, 0);
    expect(Math.round(sum * 100)).toBe(similarity(a, b));
  });
});

describe('thinBlocks', () => {
  test('drops 10% of the blocks and keeps the rest in order', () => {
    const blocks = Array.from({ length: 100 }, (_, i) => ({ i }));
    const kept = thinBlocks(blocks, 0.9);
    expect(kept).toHaveLength(90);
    expect(kept.map((b) => b.i)).toEqual([...kept.map((b) => b.i)].sort((a, b) => a - b));
  });
  test('leaves a handful alone when 10% rounds to zero', () => {
    const blocks = [{}, {}, {}, {}];
    expect(thinBlocks(blocks, 0.9)).toBe(blocks);
  });
});
