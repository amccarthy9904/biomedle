import { safeStorage } from './storage';

const native = (init = {}) => {
  const data = { ...init };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
};

test('passes through when storage works', () => {
  const n = native({ a: '1' });
  const s = safeStorage(() => n);
  expect(s.getItem('a')).toBe('1');
  s.setItem('b', 2);
  expect(n.data.b).toBe('2');
  s.removeItem('a');
  expect(s.getItem('a')).toBeNull();
});

test('blocked: values last for the visit', () => {
  const s = safeStorage(() => { throw new Error('SecurityError'); });
  expect(s.getItem('a')).toBeNull();
  s.setItem('a', 1);
  expect(s.getItem('a')).toBe('1');
  s.removeItem('a');
  expect(s.getItem('a')).toBeNull();
});

test('full: the refused value wins over the old one until a save works', () => {
  const n = native({ a: 'old' });
  const save = n.setItem;
  const s = safeStorage(() => n);
  n.setItem = () => { throw new Error('QuotaExceededError'); };
  s.setItem('a', 'new');
  expect(s.getItem('a')).toBe('new');
  expect(n.data.a).toBe('old');
  n.setItem = save;
  s.setItem('a', 'newer');
  expect(n.data.a).toBe('newer');
  n.data.a = 'from another tab';
  expect(s.getItem('a')).toBe('from another tab');
});
