# Ads: owner TODO and what was built

Everything is **inert by default**: with `ADSENSE_CLIENT = ''` in `src/ads/config.js`, no ad script loads, no consent calls are made, and ad slots render nothing.

## Owner steps
1. Apply to Google AdSense for `www.9904.io` (site must be live with /privacy, /about, /contact, /how-to-play, which are built).
2. Done 2026-12-29: `ADSENSE_CLIENT` is set and the tag is in index.html. One ad unit only, `biomedle-horizontal` (6756826367) in `AD_SLOTS.game`; it stays below the guess list after the game ends too (owner's choice, 2026-12-30). Biome guide pages (`/biomes/<slug>`, added 2026-12-30) have `biomeBottom` (the horizontal unit, below the article) and `biomeSide` (`biomedle-vertical`, 9804148762, in a right-hand rail rendered only on screens 1100px or wider).
3. **ads.txt**: `public/ads.txt` is comment-only (valid per the IAB ads.txt spec, which allows `#` comments; it also stops Amplify's rewrite rule from returning index.html for /ads.txt). After approval, add the line `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` with your own pub ID (no `ca-` prefix).
4. **Consent message (EEA/UK)**: AdSense console > Privacy & messaging > create a GDPR message (Google-certified CMP, Funding Choices) for www.9904.io and publish it. The message loads with the AdSense tag; the code only sets Consent Mode v2 defaults (denied for EEA+UK+CH).
5. Set `CONTACT_EMAIL` in `src/ads/config.js` (shown on /contact and /privacy). While empty the pages say "contact form coming soon".
6. **Review the policy text** in `src/components/pages/Privacy.jsx`. It is a template, not legal advice. Review `About.jsx` as well.
7. **Security headers**: `customHttp.yml` at the repo root sets headers on Amplify (verify in Console > Hosting > Custom headers after the first deploy). A short CSP is enforced (`object-src`, `base-uri`, `frame-ancestors`: nothing ads use). The full one, with the allowed hosts, is **Report-Only**: it blocks nothing and has no `report-uri`, so violations only show in the browser devtools console. To enforce it too: open the site (with ads enabled) with devtools open, extend the policy for any violation, then move it into `Content-Security-Policy`. Notes for enforcing: `style-src 'unsafe-inline'` is kept for React inline `style` props and Chart.js (it sets styles via CSSOM, which is allowed anyway); AdSense injects scripts and iframes from many Google hosts, and Google's own guide recommends a nonce + `strict-dynamic` policy, which a static host like Amplify cannot provide (no per-request nonce). An allowlist-only enforcing policy may break ad rendering; test carefully or leave it report-only.

## What was built
- `src/ads/config.js`: client ID, slot IDs, contact email, consent regions.
- `src/ads/consent.js`: Consent Mode v2 defaults (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage` = denied, `region` = EEA+UK+CH, `wait_for_update` 500). Elsewhere nothing is set, so consent is granted.
- `src/ads/loader.js`: sets consent defaults, then injects the AdSense script. Called from `src/index.jsx`. No-op when disabled.
- `src/ads/AdSlot.jsx`: responsive display unit, 250px min-height reserved only when enabled. Placed below the guess list (`game`), while playing and after the game ends. Never near the input.
- Pages `/privacy`, `/about`, `/contact`, `/how-to-play` (`src/components/pages/`), per-route `document.title`, footer links on game and home pages.
- `customHttp.yml`, `public/ads.txt`, unit tests in `src/ads/ads.test.js`.
