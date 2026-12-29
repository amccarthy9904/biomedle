# Biomedle

Biomedle is a daily geography puzzle. A pie chart shows the biome makeup of a mystery country, and you have ten guesses to name it. Everyone gets the same country each day, and each wrong guess shows how close you are.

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

## Environment

`VITE_IMAGE_BASE` is optional. It overrides the map image base URL (default: the CloudFront distribution in front of the `biomedle-images` S3 bucket).

## Data

`src/game/countryData.json` holds every country's area (m²) and biome shares. It is written by `regen_countries.py export-json` in the biomedle_data repo; map images are uploaded to S3 by `regen_countries.py upload`. Commit the new JSON after regenerating data.

## Project layout

- `src/game/`: game logic, country data and image URLs, and country lists.
- `src/components/biomedle/`: UI components.
