// Google Consent Mode v2 defaults, run before the AdSense tag in index.html loads.
// Mirrors setConsentDefaults in src/ads/consent.js and CONSENT_DENIED_REGIONS in src/ads/config.js;
// keep the three in step (src/ads/ads.test.jsx checks the region list).
(function () {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments); // gtag must push the arguments object
    };
  }
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    region: [
      'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE',
      'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
      'GB', 'CH',
    ],
    wait_for_update: 500,
  });
})();
