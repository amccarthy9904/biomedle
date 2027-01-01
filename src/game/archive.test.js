import {
  archiveDates, archiveStatuses, formatCountdown, isArchiveDate, isValidDateKey, lastArchiveDate,
  loadArchiveGame, randomArchiveDate, resolvePuzzleParam, saveArchiveGame,
} from './archive';
import {
  EPOCH, puzzleNumber, applyGuess, emptyStats, loadGame, loadStats, msUntilNextPuzzle, newGame, recordResult,
  saveGame, saveStats, shareText,
} from './logic';

const memory = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};

describe('isValidDateKey', () => {
  test.each(['2024-01-01', '2024-02-29', '2026-12-28'])('accepts %s', (k) => expect(isValidDateKey(k)).toBe(true));
  test.each(['', 'abc', '2024-1-1', '2024-02-30', '2023-02-29', '2024-13-01', '2024-01-01T00:00', null, undefined, 20240101])(
    'rejects %s', (k) => expect(isValidDateKey(k)).toBe(false));
});

describe('archive range', () => {
  test('last archive date is the day before today', () => {
    expect(lastArchiveDate('2026-12-28')).toBe('2026-12-27');
    expect(lastArchiveDate('2025-01-01')).toBe('2024-12-31');
  });
  test('inclusive of first puzzle and yesterday, excludes today, future, pre-epoch', () => {
    expect(isArchiveDate(EPOCH, '2026-12-28')).toBe(true);
    expect(isArchiveDate('2026-12-27', '2026-12-28')).toBe(true);
    expect(isArchiveDate('2026-12-28', '2026-12-28')).toBe(false);
    expect(isArchiveDate('2026-12-29', '2026-12-28')).toBe(false);
    expect(isArchiveDate('2023-12-31', '2026-12-28')).toBe(false);
  });
  test('archiveDates is newest first, contiguous, count = puzzle number - 1', () => {
    const d = archiveDates('2024-01-04');
    expect(d).toEqual(['2024-01-03', '2024-01-02', '2024-01-01']);
    expect(archiveDates(EPOCH)).toEqual([]);
    expect(archiveDates('2026-12-28')).toHaveLength(puzzleNumber('2026-12-28') - 1);
  });
  test('randomArchiveDate stays in range and honours exclude', () => {
    expect(randomArchiveDate('2024-01-04', () => 0)).toBe('2024-01-03');
    expect(randomArchiveDate('2024-01-04', () => 0.999)).toBe('2024-01-01');
    expect(randomArchiveDate('2024-01-04', () => 0, '2024-01-03')).toBe('2024-01-02');
    expect(randomArchiveDate(EPOCH)).toBeNull();
  });
});

describe('resolvePuzzleParam', () => {
  const today = '2026-12-28';
  test('no param / today -> live', () => {
    expect(resolvePuzzleParam(null, today)).toEqual({ date: today, archive: false, message: null });
    expect(resolvePuzzleParam(today, today).archive).toBe(false);
  });
  test('past date -> archive', () => {
    expect(resolvePuzzleParam('2026-12-01', today)).toEqual({ date: '2026-12-01', archive: true, message: null });
  });
  test.each(['nope', '2026-02-30', '2026-12-29', '2099-01-01', '2023-12-31'])('%s falls back with a message', (p) => {
    const r = resolvePuzzleParam(p, today);
    expect(r.archive).toBe(false);
    expect(r.date).toBe(today);
    expect(r.message).toBeTruthy();
  });
});

describe('countdown', () => {
  test('formatCountdown', () => {
    expect(formatCountdown(0)).toBe('00:00:00');
    expect(formatCountdown(-5000)).toBe('00:00:00');
    expect(formatCountdown(999)).toBe('00:00:00');
    expect(formatCountdown(3661000)).toBe('01:01:01');
    expect(formatCountdown(86399000)).toBe('23:59:59');
  });
  test('matches the next midnight Eastern', () => {
    expect(formatCountdown(msUntilNextPuzzle(new Date('2026-12-29T04:59:30Z')))).toBe('00:00:30');
    expect(formatCountdown(msUntilNextPuzzle(new Date('2026-12-28T05:00:00Z')))).toBe('24:00:00');
  });
});

describe('archive persistence and stats isolation', () => {
  const won = (date) => applyGuess({ ...newGame(date, 'france'), guesses: [] }, 'france', 'france');

  test('archive saves per date and does not touch daily game or stats', () => {
    const s = memory();
    saveGame(s, newGame('2026-12-28', 'peru'));
    saveStats(s, recordResult(emptyStats(), { ...won('2026-12-27'), date: '2026-12-27' }));
    const statsBefore = s.getItem('biomedle:v2:stats');
    const gameBefore = s.getItem('biomedle:v2:game');

    saveArchiveGame(s, won('2026-06-01'));
    saveArchiveGame(s, { ...newGame('2026-06-02', 'chad'), status: 'lost', guesses: ['a'] });

    expect(s.getItem('biomedle:v2:stats')).toBe(statsBefore);
    expect(s.getItem('biomedle:v2:game')).toBe(gameBefore);
    expect(loadStats(s).played).toBe(1);
    expect(loadGame(s, '2026-12-28', 'peru').answer).toBe('peru');
    expect(archiveStatuses(s)).toEqual({ '2026-06-01': 'won', '2026-06-02': 'lost' });
    expect(loadArchiveGame(s, '2026-06-01', 'france').status).toBe('won');
  });
  test('archive game with a different answer starts fresh; unstarted games are not listed', () => {
    const s = memory();
    saveArchiveGame(s, won('2026-06-01'));
    expect(loadArchiveGame(s, '2026-06-01', 'peru').status).toBe('playing');
    saveArchiveGame(s, newGame('2026-06-03', 'peru'));
    expect(archiveStatuses(s)['2026-06-03']).toBeUndefined();
  });
  test('corrupt archive storage is tolerated', () => {
    const s = memory();
    s.setItem('biomedle:v2:archive', '{oops');
    expect(loadArchiveGame(s, '2026-06-01', 'peru').status).toBe('playing');
    expect(archiveStatuses(s)).toEqual({});
  });
});

describe('shareText archive', () => {
  const rows = [{ score: 100, correct: true }];
  test('marks archive plays and keeps daily format otherwise', () => {
    expect(shareText({ date: '2024-02-19', status: 'won', rows, archive: true })).toContain('Biomedle #50 (archive) 1/10');
    expect(shareText({ date: '2024-02-19', status: 'won', rows })).toContain('Biomedle #50 1/10');
  });
});
