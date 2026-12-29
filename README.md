# Biomedle

Biomedle is a daily geography puzzle. A pie chart shows the biome makeup of a mystery country, and you have ten guesses to name it. Everyone gets the same country each day, and each wrong guess shows how close you are.

## Run locally

Use Node 22 (`nvm use`).

```
npm install
npm start
```

Open http://localhost:3000/game. The dev server proxies `/api` to the live API with the allowed Origin header, so local play uses real data.

## Test

```
npm test
```

## Build

```
npm run build
```

The output goes to `build/`. It is deployed to S3 and CloudFront at https://www.9904.io/game.

## Environment

`REACT_APP_API_BASE` is optional. It overrides the API base URL.

## Project layout

- `src/game/`: game logic, API client and country lists.
- `src/components/biomedle/`: UI components.
- `src/setupProxy.js`: dev-only proxy for `/api`.
