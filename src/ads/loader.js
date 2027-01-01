import { ADSENSE_CLIENT, adsEnabled } from './config';
import { setConsentDefaults } from './consent';
import { isLocalHost } from '../local';

const SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

// Sets consent defaults, then injects the AdSense script. Does nothing when no client ID is set,
// or on a development machine: test runs must not request ads with the live publisher ID.
export function loadAdSense(client = ADSENSE_CLIENT, win = window, doc = document, host = win.location.hostname) {
  if (!adsEnabled(client) || isLocalHost(host)) return false;
  // index.html already carries the tag (and consent-init.js before it); don't add a second copy.
  if (doc.querySelector('script[data-adsense-loader], script[src*="adsbygoogle.js"]')) return true;
  setConsentDefaults(win);
  const s = doc.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `${SRC}?client=${encodeURIComponent(client)}`;
  s.setAttribute('data-adsense-loader', '');
  doc.head.appendChild(s);
  return true;
}
