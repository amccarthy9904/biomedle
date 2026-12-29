// Cloudflare Web Analytics: cookie-free page-view counts. Inert while CF_BEACON_TOKEN is empty.
// Token: Cloudflare dashboard > Analytics & Logs > Web Analytics > site > Manage site (JS snippet).
// The token is public (it ends up in every page), so it is fine to keep it in the repo.
export const CF_BEACON_TOKEN = 'f37aa7d3cce34d159dd64f6c982171b4';

const SRC = 'https://static.cloudflareinsights.com/beacon.min.js';
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

// Injects the beacon once. spa:true makes it count react-router navigations as page views.
// Skips local dev hosts so test runs don't inflate the numbers.
export function loadCloudflareAnalytics(token = CF_BEACON_TOKEN, doc = document, host = window.location.hostname) {
  if (typeof token !== 'string' || token.length === 0) return false;
  if (LOCAL_HOSTS.includes(host)) return false;
  if (doc.querySelector('script[data-cf-beacon]')) return true;
  const s = doc.createElement('script');
  s.defer = true;
  s.src = SRC;
  s.setAttribute('data-cf-beacon', JSON.stringify({ token, spa: true }));
  doc.head.appendChild(s);
  return true;
}
