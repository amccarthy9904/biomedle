// The one way the app reads and writes saved data. localStorage can be blocked (the property itself throws) or
// full (setItem throws); then values are kept in memory, so the game works for this visit instead of crashing.

export function safeStorage(getNative = () => window.localStorage) {
  const memory = new Map(); // values the browser refused to save; newer than anything in localStorage
  const native = (fn) => {
    try { return { ok: true, value: fn(getNative()) }; } catch { return { ok: false, value: null }; }
  };
  return {
    getItem: (key) => (memory.has(key) ? memory.get(key) : native((s) => s.getItem(key)).value),
    setItem: (key, value) => {
      if (native((s) => s.setItem(key, value)).ok) memory.delete(key);
      else memory.set(key, String(value));
    },
    removeItem: (key) => {
      memory.delete(key);
      native((s) => s.removeItem(key));
    },
  };
}

export const store = safeStorage();
