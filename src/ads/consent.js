import { CONSENT_DENIED_REGIONS } from './config';

// Google Consent Mode v2 defaults. Must run before the AdSense / gtag script loads.
// Pattern from https://developers.google.com/tag-platform/security/guides/consent :
// default 'denied' for the listed regions; elsewhere nothing is set, so consent is granted.
// Google's CMP (AdSense "Privacy & messaging") updates the state once the user chooses.
export function setConsentDefaults(win = window) {
  win.dataLayer = win.dataLayer || [];
  if (typeof win.gtag !== 'function') {
    // gtag must push the `arguments` object (not an array) onto dataLayer.
    win.gtag = function gtag() {
      win.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
    };
  }
  win.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    region: CONSENT_DENIED_REGIONS,
    wait_for_update: 500,
  });
}
