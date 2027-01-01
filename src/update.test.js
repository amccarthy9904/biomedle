import { checkForUpdate, liveVersion, MIN_GAP_MS, RETRY_MS, watchForUpdates } from './update';

const serving = (version) => vi.fn(async () => ({ ok: true, json: async () => ({ version }) }));

const memory = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
};

const setup = (version, extra = {}) => {
  const storage = memory();
  return { current: 'old', fetchImpl: serving(version), getStorage: () => storage, reload: vi.fn(), now: () => 1000, ...extra };
};

describe('checkForUpdate', () => {
  test('reloads when a newer version is live, bypassing the browser cache', async () => {
    const o = setup('new');
    expect(await checkForUpdate(o)).toBe(true);
    expect(o.reload).toHaveBeenCalledTimes(1);
    expect(o.fetchImpl).toHaveBeenCalledWith('/version.json', expect.objectContaining({ cache: 'no-store' }));
  });
  test('does nothing on the live version', async () => {
    const o = setup('old');
    expect(await checkForUpdate(o)).toBe(false);
    expect(o.reload).not.toHaveBeenCalled();
  });
  test('does nothing when the version cannot be read', async () => {
    for (const fetchImpl of [
      vi.fn(async () => { throw new Error('offline'); }),
      vi.fn(async () => ({ ok: false })),
      vi.fn(async () => ({ ok: true, json: async () => JSON.parse('<!doctype html>') })),
      serving(undefined),
    ]) {
      const o = setup('new', { fetchImpl });
      expect(await liveVersion(fetchImpl)).toBe(null);
      expect(await checkForUpdate(o)).toBe(false);
      expect(o.reload).not.toHaveBeenCalled();
    }
  });
  test('does not loop: one reload per version until the wait is over, but a newer one reloads at once', async () => {
    let t = 1000;
    const o = setup('new', { now: () => t });
    expect(await checkForUpdate(o)).toBe(true);
    expect(await checkForUpdate(o)).toBe(false);
    expect(await checkForUpdate({ ...o, fetchImpl: serving('newer') })).toBe(true);
    t += RETRY_MS;
    expect(await checkForUpdate({ ...o, fetchImpl: serving('newer') })).toBe(true);
    expect(o.reload).toHaveBeenCalledTimes(3);
  });
  test('does not reload when storage is blocked', async () => {
    const o = setup('new', { getStorage: () => { throw new Error('blocked'); } });
    expect(await checkForUpdate(o)).toBe(false);
    expect(o.reload).not.toHaveBeenCalled();
  });
  test('waits while the player has typed something', async () => {
    const input = document.body.appendChild(document.createElement('input'));
    input.value = 'Hun';
    input.focus();
    const o = setup('new');
    expect(await checkForUpdate(o)).toBe(false);
    input.value = '';
    expect(await checkForUpdate(o)).toBe(true);
    input.remove();
  });
});

describe('watchForUpdates', () => {
  test('checks on return to the tab, at most once per gap, until stopped', () => {
    let t = 0;
    const check = vi.fn();
    const visible = vi.spyOn(document, 'visibilityState', 'get');
    const change = (state) => { visible.mockReturnValue(state); document.dispatchEvent(new Event('visibilitychange')); };
    const stop = watchForUpdates({ check, now: () => t });
    change('hidden');
    expect(check).toHaveBeenCalledTimes(0);
    change('visible');
    change('visible');
    expect(check).toHaveBeenCalledTimes(1);
    t = MIN_GAP_MS;
    change('visible');
    expect(check).toHaveBeenCalledTimes(2);
    stop();
    t *= 3;
    change('visible');
    expect(check).toHaveBeenCalledTimes(2);
    visible.mockRestore();
  });
});
