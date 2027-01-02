# Biomedle

Biomedle is a daily geography puzzle. A pie chart shows the biome makeup of a mystery country, and you have ten guesses to name it. Everyone gets the same country each day, and each wrong guess shows how close you are.

**Play it at https://www.9904.io/biomedle**

Country data and maps are built in [amccarthy9904/biomedle_data](https://github.com/amccarthy9904/biomedle_data).

## Run locally

Use Node 22 (`nvm use`).

```
npm install
npm run dev
```

The app is built with Vite. Open http://localhost:3000/biomedle. Local play uses the same data as the live site: biome shares and areas are bundled from `src/game/countryData.json`, and map images load from CloudFront.

## Test

```
npm test
```

Tests run with Vitest (jsdom). Use `npx vitest` for watch mode.

## Review lab

```
npm run review       # http://localhost:5173/biomedle/demo
npm run test:e2e     # Playwright, phone and desktop
```

The review lab is a page on the development server that lists scenarios from `src/review/scenarios.js` by category (click one to expand it): a first visit, a game in progress, won and lost games, the archive, every appearance setting, hard mode, achievements, and the info pages. **Open** replaces the browser's saved Biomedle data with the scenario's and loads its page, so any state can be checked without playing to it. It also shows today's answers. `/biomedle/demo?scenario=<id>` opens a scenario directly.

`npm run test:e2e` runs the Playwright tests in `e2e/` against the review lab; each test opens a scenario. It starts the review server, or reuses one already running on port 5173 (set `REVIEW_PORT` to use another port, for example for a second copy of the repo). Run `npx playwright install chromium` once on a new machine.

The review server loads map images through a same-origin proxy (`/__img` in `vite.config.js`, set by `.env.review`), so the guess animation works locally.

The lab only exists under `import.meta.env.DEV`; production builds leave out `src/review/`, and the lab never ships.

**Each new feature adds at least one scenario to `src/review/scenarios.js` and a test to `e2e/` that opens it**, in the same change as the feature.

## Build

```
npm run build
npm run preview   # serve the production build locally
```

The output goes to `build/` (Vite `build.outDir`, kept so the Amplify artifact path is unchanged). The Amplify app `biomedle.orig` (us-west-2) builds and deploys `main` automatically to https://www.9904.io/biomedle.

Amplify's build steps are in `amplify.yml`. It runs `npm test` before the build, so a failing unit test stops the deploy and the version already live stays up. GitHub Actions (`.github/workflows/tests.yml`) runs the unit tests, the build and the browser tests on every push; it reports problems but doesn't stop a deploy. Its browser tests load map images from the live site, so upload new maps before pushing tests that need them.

`hosting/github-ruleset.json` is the GitHub rule that blocks force-pushes to `main`. GitHub doesn't read the file; to rewrite history on purpose, turn the rule off in the repo's Settings → Rules, then on again.

`npm run build` also pre-renders every page in `src/routes.js`. It builds `src/prerender.jsx` for Node, and `scripts/prerender.mjs` writes `build/<page>/index.html` with that page's title, description, canonical link and static markup (the game and archive pages get a short introduction instead of a puzzle). It also writes `build/sitemap.xml`. In the browser the app replaces the static markup. Any other page address shows `build/404.html`, which is marked `noindex`. Its status is 200, because Amplify can't send a custom page with status 404: a `404` rule redirects (302) to the page, and with no rule the 404 has an empty body. Missing files (`.js`, `.json` and so on) do get that empty 404.

Amplify's rewrite rules are in `hosting/amplify-rules.json`: a 200 rewrite per page (`/about` → `/about/index.html`, with and without a trailing slash), the old `/game` addresses, then the “Page not found” page for everything that isn't a file. Add a page's rules there when you add it to `src/routes.js` (a test checks). Amplify doesn't read that file: after the deploy, apply it with `aws amplify update-app --app-id <id> --custom-rules file://hosting/amplify-rules.json`. `npm run preview` follows the same rules.

The build also writes `build/version.json` with an id that is compiled into the bundle (`vite.config.js`). `src/update.js` compares the two when a player returns to the tab, when a new day's puzzle starts, and when a map fails to load twice, and reloads the page if a newer version is live.

The puzzle changes at midnight US Eastern time for everyone (`todayKey` in `src/game/logic.js`), daylight saving included.

Saved data goes through `store` (`src/game/storage.js`), which falls back to memory when the browser blocks or fills `localStorage`. There is one saved daily game per mode, and every open tab follows it (`src/game/live.js`). A game with guesses carries over midnight for one day and counts for its own date; if it is skipped or left longer, it moves to the archive as in progress.

Ads and analytics never load on localhost or a bare IP address, so test runs don't use the live publisher ID: the dev server drops the AdSense tag from the page, and `npm run preview` blocks other sites' scripts.

## Environment

`VITE_IMAGE_BASE` is optional. It overrides the base URL of the map images and biome photos (default: the CloudFront distribution in front of the `biomedle-images` S3 bucket).

The after-guess sand animation reads map pixels, so the images need a CORS header. CloudFront sends one only to `https://www.9904.io`; with `npm run dev` on localhost the animation falls back to the comparison view. `npm run review` routes images through a local proxy, so the animation works there.

## Data

`src/game/countryData.json` holds every country's area (m²) and biome shares. It is written by `regen_countries.py export-json` in the [biomedle_data](https://github.com/amccarthy9904/biomedle_data) repo; map images are uploaded to S3 by `regen_countries.py upload`. Commit the new JSON after regenerating data.

## Biome photos

`photos/biomes/` holds the biome photos in four widths: 640 (`<name>.webp`), 960, 1280 and 1600 px (`<name>-<width>.webp`). The site doesn't ship them: it loads them from the `biomedle-images` S3 bucket through CloudFront, like the maps. After adding or changing one, upload it before pushing:

    aws s3 cp photos/biomes/ s3://biomedle-images/biomes/ --recursive --content-type image/webp --cache-control "public, max-age=86400"

A changed photo under an old name can stay cached for a day.

## Project layout

- `src/game/`: game logic, country data and image URLs, and country lists.
- `src/components/biomedle/`: UI components.
- `src/review/`: review lab scenarios and page (development server only).
- `e2e/`: Playwright tests that run against the review lab.
