# Biomedle front end

- Every new or changed feature gets a review-lab scenario in `src/review/scenarios.js` and a Playwright test in `e2e/` that opens it (`/biomedle/demo?scenario=<id>`), in the same change. See README "Review lab".
- Before handing work over for review: `npm test`, `npm run test:e2e`, and `npm run build`. Then start `npm run review` and give the reviewer the http://localhost:5173/biomedle/demo link.
- Never let a test or a live check request ads with the live publisher ID. Local servers and Playwright already block them; in a script that opens www.9904.io, block `*.googlesyndication.com` and `*.doubleclick.net`.
- Read and write saved data through `store` (`src/game/storage.js`), never `localStorage` directly: it can be blocked or full.
- Hard mode is a second daily puzzle (own answer, saves and stats). The Hard mode setting also picks which set the archive serves; don't describe that anywhere on the site. Hard mode settings stay hidden while hard mode is off and aren't mentioned in How to play.
