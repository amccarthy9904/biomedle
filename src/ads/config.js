// Ads configuration. Everything is inert while ADSENSE_CLIENT is empty:
// no ad script loads, no consent calls are made, and <AdSlot> renders nothing.
// See ADS_TODO.md for the owner steps to turn ads on.

// AdSense publisher ID, e.g. 'ca-pub-0000000000000000'. Leave '' until AdSense approves the site.
export const ADSENSE_CLIENT = 'ca-pub-6131329410084498';

// Ad unit (slot) IDs created in the AdSense console (Ads > By ad unit > Display ads).
// A slot with an empty ID renders nothing.
// Game: one ad below the guess list, while playing and after the game ends (owner's choice, 2026-12-30).
// Biome guide pages: one at the bottom, plus a vertical one in a side rail on desktop (owner's choice, 2026-12-30).
export const AD_SLOTS = {
  game: '6756826367', // biomedle-horizontal
  biomeBottom: '6756826367', // biomedle-horizontal
  biomeSide: '9804148762', // biomedle-vertical
};

// Shown on /contact. Leave '' to show "contact form coming soon" instead.
export const CONTACT_EMAIL = 'contact@9904.io';

// Regions where consent is denied by default (Consent Mode v2): EEA + UK + Switzerland.
export const CONSENT_DENIED_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE',
  'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'GB', 'CH',
];

export const adsEnabled = (client = ADSENSE_CLIENT) => typeof client === 'string' && client.length > 0;
