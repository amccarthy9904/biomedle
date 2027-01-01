// Keeps long-open tabs current. The game moves on to each new daily puzzle without a page load, so a tab can
// run an old version for days. Each build has its own id, compiled in as __BUILD_ID__ and written to
// /version.json (vite.config.js); when the two differ, a newer version is live and the page reloads.
// Guesses, stats and settings are in localStorage, so a reload keeps them.

/* global __BUILD_ID__ */
export const BUILD_ID = typeof __BUILD_ID__ === 'undefined' ? 'dev' : __BUILD_ID__;

const RELOAD_KEY = 'biomedle:update-reload';
const TIMEOUT_MS = 5000;
export const MIN_GAP_MS = 60 * 1000; // between checks when returning to the tab
export const RETRY_MS = 10 * 60 * 1000; // before reloading again for the same version

/** The live site's build id, or null if it can't be read. */
export async function liveVersion(fetchImpl = window.fetch) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl('/version.json', { cache: 'no-store', signal: ctl.signal });
    if (!res.ok) return null;
    const { version } = await res.json();
    return typeof version === 'string' && version ? version : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

// During a deploy the CDN can serve the new version.json with the old page for a few seconds. Reloading once
// per version, then waiting, keeps that from becoming a reload loop. No reload if that can't be recorded.
function claimReload(version, storage, now) {
  try {
    const last = JSON.parse(storage.getItem(RELOAD_KEY) || 'null');
    if (last && last.version === version && now - last.at < RETRY_MS) return false;
    storage.setItem(RELOAD_KEY, JSON.stringify({ version, at: now }));
    return true;
  } catch {
    return false;
  }
}

/** True while the player has text in a field, which a reload would lose. */
const isTyping = () => {
  const el = document.activeElement;
  return Boolean(el && el.tagName === 'INPUT' && el.type !== 'checkbox' && el.type !== 'radio' && el.value);
};

/** Reload if a newer version is live. Resolves true if the page is reloading. */
export async function checkForUpdate({
  current = BUILD_ID,
  fetchImpl = window.fetch.bind(window),
  getStorage = () => window.sessionStorage,
  reload = () => window.location.reload(),
  now = Date.now,
} = {}) {
  const live = await liveVersion(fetchImpl);
  if (!live || live === current || isTyping()) return false;
  let storage;
  try { storage = getStorage(); } catch { return false; }
  if (!claimReload(live, storage, now())) return false;
  reload();
  return true;
}

/** Check whenever the player comes back to the tab. Returns a function that stops it. */
export function watchForUpdates({ check = checkForUpdate, now = Date.now } = {}) {
  let last = -Infinity;
  const onReturn = () => {
    if (document.visibilityState !== 'visible' || now() - last < MIN_GAP_MS) return;
    last = now();
    check();
  };
  const onPageShow = (e) => { if (e.persisted) onReturn(); }; // restored by the Back button
  document.addEventListener('visibilitychange', onReturn);
  window.addEventListener('pageshow', onPageShow);
  return () => {
    document.removeEventListener('visibilitychange', onReturn);
    window.removeEventListener('pageshow', onPageShow);
  };
}
