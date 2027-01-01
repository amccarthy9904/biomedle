import React from 'react';
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import AdSlot from './AdSlot';
import { loadAdSense } from './loader';
import { setConsentDefaults } from './consent';
import { ADSENSE_CLIENT, AD_SLOTS, CONTACT_EMAIL, CONSENT_DENIED_REGIONS } from './config';

beforeEach(() => {
  document.head.innerHTML = '';
  delete window.dataLayer;
  delete window.gtag;
  delete window.adsbygoogle;
});

test('shipped config: publisher ID, the game ad and the two biome page ads', () => {
  expect(ADSENSE_CLIENT).toMatch(/^ca-pub-\d{16}$/);
  expect(AD_SLOTS).toEqual({ game: '6756826367', biomeBottom: '6756826367', biomeSide: '9804148762' });
  expect(CONTACT_EMAIL).toBe('contact@9904.io');
});

test('disabled: no script injected and no consent calls', () => {
  expect(loadAdSense('')).toBe(false);
  expect(document.querySelector('script')).toBeNull();
  expect(window.dataLayer).toBeUndefined();
});

test('AdSlot renders nothing when disabled', () => {
  const { container } = render(<AdSlot name="game" client="" />);
  expect(container).toBeEmptyDOMElement();
  const withSlotNoClient = render(<AdSlot name="game" client="" slots={{ game: '123' }} />);
  expect(withSlotNoClient.container).toBeEmptyDOMElement();
  const clientNoSlot = render(<AdSlot name="game" client="ca-pub-1" slots={{ game: '' }} />);
  expect(clientNoSlot.container).toBeEmptyDOMElement();
});

test('AdSlot reserves space when enabled', () => {
  const { getByTestId, container } = render(<AdSlot name="game" client="ca-pub-1" slots={{ game: '123' }} />);
  expect(getByTestId('ad-game')).toBeInTheDocument();
  const ins = container.querySelector('ins.adsbygoogle');
  expect(ins.style.minHeight).toBe('250px');
  expect(ins.getAttribute('data-ad-slot')).toBe('123');
  expect(window.adsbygoogle.length).toBe(1);
});

test('consent defaults are denied for EEA/UK/CH and pushed before the loader script', () => {
  const order = [];
  const origAppend = document.head.appendChild.bind(document.head);
  document.head.appendChild = (el) => {
    order.push('script');
    return origAppend(el);
  };
  window.gtag = (...a) => order.push(a[0] + ':' + a[1]);
  loadAdSense('ca-pub-test', window, document, 'www.9904.io');
  expect(order).toEqual(['consent:default', 'script']);
  const s = document.querySelector('script[data-adsense-loader]');
  expect(s.src).toContain('adsbygoogle.js?client=ca-pub-test');
  // idempotent
  loadAdSense('ca-pub-test', window, document, 'www.9904.io');
  expect(document.querySelectorAll('script').length).toBe(1);
});

test('setConsentDefaults pushes a v2 default with region and denied signals', () => {
  setConsentDefaults(window);
  const call = Array.from(window.dataLayer[0]);
  expect(call[0]).toBe('consent');
  expect(call[1]).toBe('default');
  expect(call[2]).toMatchObject({
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  expect(call[2].region).toEqual(expect.arrayContaining(['DE', 'FR', 'GB', 'CH']));
  expect(call[2].region).not.toContain('US');
});

test('index.html carries the AdSense tag after consent-init.js, with the shipped publisher ID', () => {
  const html = readFileSync('index.html', 'utf8');
  const consent = html.indexOf('<script src="/consent-init.js"></script>');
  const tag = html.indexOf(`adsbygoogle.js?client=${ADSENSE_CLIENT}`);
  expect(consent).toBeGreaterThan(-1);
  expect(tag).toBeGreaterThan(consent);
});

test('consent-init.js denies the same regions as config.js', () => {
  const js = readFileSync('public/consent-init.js', 'utf8');
  const list = js.match(/region: \[([^\]]+)\]/)[1].match(/'([A-Z]{2})'/g).map((r) => r.slice(1, 3));
  expect(list).toEqual(CONSENT_DENIED_REGIONS);
});

test('loader adds no second tag when index.html already has one', () => {
  const s = document.createElement('script');
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-test';
  document.head.appendChild(s);
  expect(loadAdSense('ca-pub-test', window, document, 'www.9904.io')).toBe(true);
  expect(document.querySelectorAll('script').length).toBe(1);
  expect(window.dataLayer).toBeUndefined();
});

test('no ad script on development machines', () => {
  for (const host of ['localhost', '127.0.0.1', '[::1]', '192.168.1.20']) {
    expect(loadAdSense('ca-pub-test', window, document, host)).toBe(false);
  }
  expect(document.querySelector('script')).toBeNull();
});
