import { afterEach, expect, test } from 'vitest';
import { loadCloudflareAnalytics } from './cloudflare';

afterEach(() => {
  document.head.innerHTML = '';
});

test('does nothing without a token', () => {
  expect(loadCloudflareAnalytics('', document, 'www.9904.io')).toBe(false);
  expect(document.querySelector('script')).toBeNull();
});

test('does nothing on local dev hosts', () => {
  for (const host of ['localhost', '127.0.0.1', '[::1]']) {
    expect(loadCloudflareAnalytics('tok', document, host)).toBe(false);
  }
  expect(document.querySelector('script')).toBeNull();
});

test('injects the beacon once with token and spa mode', () => {
  expect(loadCloudflareAnalytics('tok123', document, 'www.9904.io')).toBe(true);
  const s = document.querySelector('script[data-cf-beacon]');
  expect(s.src).toBe('https://static.cloudflareinsights.com/beacon.min.js');
  expect(s.defer).toBe(true);
  expect(JSON.parse(s.getAttribute('data-cf-beacon'))).toEqual({ token: 'tok123', spa: true });
  loadCloudflareAnalytics('tok123', document, 'www.9904.io');
  expect(document.querySelectorAll('script').length).toBe(1);
});
