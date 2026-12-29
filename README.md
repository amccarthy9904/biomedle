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

## Build

```
npm run build
npm run preview   # serve the production build locally
```

The output goes to `build/` (Vite `build.outDir`, kept so the Amplify artifact path is unchanged). The Amplify app `biomedle.orig` (us-west-2) builds and deploys `main` automatically to https://www.9904.io/biomedle.

`npm run build` also pre-renders every page in `src/routes.js`. It builds `src/prerender.jsx` for Node, and `scripts/prerender.mjs` writes `build/<page>/index.html` with that page's title, description, canonical link and static markup (the game and archive pages get a short introduction instead of a puzzle). It also writes `build/sitemap.xml`. In the browser the app replaces the static markup. Amplify has a 200 rewrite per page (`/about` → `/about/index.html`, and so on) placed before the single-page-app catch-all rule; add one when you add a page to `src/routes.js`. `npm run preview` doesn't apply those rewrites, so it serves the generic `index.html` for page paths.

## Environment

`VITE_IMAGE_BASE` is optional. It overrides the map image base URL (default: the CloudFront distribution in front of the `biomedle-images` S3 bucket).

The after-guess sand animation reads map pixels, so the images need a CORS header. CloudFront sends one only to `https://www.9904.io`; on localhost the animation falls back to the comparison view. To see it locally, serve a copy of the maps with `Access-Control-Allow-Origin: *` and point `VITE_IMAGE_BASE` at it.

## Data

`src/game/countryData.json` holds every country's area (m²) and biome shares. It is written by `regen_countries.py export-json` in the [biomedle_data](https://github.com/amccarthy9904/biomedle_data) repo; map images are uploaded to S3 by `regen_countries.py upload`. Commit the new JSON after regenerating data.

## Project layout

- `src/game/`: game logic, country data and image URLs, and country lists.
- `src/components/biomedle/`: UI components.
