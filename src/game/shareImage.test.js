import { mixOklab, barColor, shareImageLayout, COLORS } from './shareImage';
import { COUNTRIES } from './countries';

describe('mixOklab', () => {
  test('ends are the inputs', () => {
    expect(mixOklab('#a8f07c', '#4a5a4e', 1)).toBe('#a8f07c');
    expect(mixOklab('#a8f07c', '#4a5a4e', 0)).toBe('#4a5a4e');
  });
  test('midpoint is between', () => {
    const mid = parseInt(mixOklab('#ffffff', '#000000', 0.5).slice(1, 3), 16);
    expect(mid).toBeGreaterThan(80);
    expect(mid).toBeLessThan(180);
  });
});

describe('barColor', () => {
  test('green scale and correct', () => {
    expect(barColor(100, false)).toBe(COLORS.hot);
    expect(barColor(0, false)).toBe(COLORS.cold);
    expect(barColor(100, true)).toBe(COLORS.correct);
  });
});

describe('shareImageLayout', () => {
  const rows = [
    { score: 0, correct: false },
    { score: 50, correct: false },
    { score: 100, correct: true },
  ];
  test('header, one bar per guess, url', () => {
    const l = shareImageLayout({ date: '2024-01-02', status: 'won', rows });
    expect(l.subtitle).toBe('#2 · 3/10');
    expect(l.url).toBe('9904.io/biomedle');
    expect(l.bars).toHaveLength(3);
    expect(l.bars.map((b) => b.label)).toEqual(['0%', '50%', 'Correct ✓']);
    expect(l.bars[2].fillW).toBe(l.bars[2].w);
    expect(l.bars[1].fillW).toBeCloseTo(l.bars[1].w / 2);
    expect(l.bars[0].fillW).toBe(l.bars[0].h); // never thinner than a dot
    expect(l.bars[1].y).toBeGreaterThan(l.bars[0].y + l.bars[0].h);
    expect(l.height).toBeGreaterThan(l.bars[2].y + l.bars[2].h);
  });
  test('loss and archive', () => {
    const l = shareImageLayout({ date: '2024-01-02', status: 'lost', rows: rows.slice(0, 2), archive: true });
    expect(l.subtitle).toBe('#2 (archive) · X/10');
  });
  test('taller with more guesses', () => {
    const a = shareImageLayout({ date: '2024-01-02', status: 'won', rows: rows.slice(2) });
    const b = shareImageLayout({ date: '2024-01-02', status: 'won', rows });
    expect(b.height).toBeGreaterThan(a.height);
  });
  test('no country names', () => {
    const l = shareImageLayout({ date: '2024-01-02', status: 'won', rows });
    const all = JSON.stringify(l).toLowerCase();
    for (const c of COUNTRIES) {
      if (c.name.length > 3) expect(all).not.toContain(c.name.toLowerCase());
    }
  });
});
