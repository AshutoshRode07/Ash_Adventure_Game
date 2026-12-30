# Ash's Adventure: The Road to Kong

2D side-scrolling action-platformer by Team Batmobile, with the landing site and both playable editions served out of `public/`.

- `/` — Landing page (`public/index.html`)
- `/standard/` — Standard Edition (`public/standard/index.html`)
- `/se-edition/` — SE Edition (`public/se-edition/index.html`)
- `/404.html` — Custom 404 page for unknown routes

## Run locally

Install dependencies and start the Express server (uses `PORT` or `3000` by default):

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. Both game editions require a physical keyboard (`A`, `D`, `Space`, `E`, `H`).

For production Node hosting:

```bash
npm start
```

## Test

Run the Node test suite (`tests/` checks protected game file SHA-256 checksums, server routes/404s, and world math):

```bash
npm test
```

Validate `server.js` syntax:

```bash
npm run lint
npm run build
```

## Deploy

### Vercel (static output)

`vercel.json` is configured with `outputDirectory: "public"`, `framework: null`, and empty `buildCommand` so Vercel serves `public/` directly (including `/`, `/standard/`, `/se-edition/`, `/404.html`, and security headers).

```bash
vercel --prod
```

### Node server

Any Node host can install dependencies and run `npm start` (`node server.js`), which respects `process.env.PORT`.

