# Hilbert Stream

Live Hacker News comment stream, visualized on a [Hilbert curve](https://en.wikipedia.org/wiki/Hilbert_curve). Each new comment claims the next cell along the curve; cells are colored and re-sorted by recency, comment length, or a lightweight sentiment score, and fade in on arrival.

**Live:** https://gavmor.github.io/hilbert-stream/

## How it works

- Polls [`hnrss.org/newcomments`](https://hnrss.org/newcomments) every 15 seconds for new HN comments.
- Runs a tiny keyword-based sentiment pass on each comment body.
- Places up to 1024 comments along an order-5 Hilbert curve, sorted by the selected dimension (recency / length / sentiment).
- Renders to a `<canvas>` with a continuous `requestAnimationFrame` loop; hovering/touching a cell shows a detail card.

## Known constraint: CORS proxy dependency

`hnrss.org` does not send permissive CORS headers, so browser-side `fetch` calls are blocked by same-origin policy. This app routes requests through the public [`api.allorigins.win`](https://allorigins.win/) proxy to work around that. That proxy is a free third-party service with no uptime guarantee — if it's slow or down, the stream will show "Connection error, retrying..." and the canvas will stay empty (or stale) until it recovers. There's no first-party fix short of running a same-origin proxy server, which is out of scope for this static site.

## Development

```bash
pnpm install
pnpm dev       # dev server
pnpm build     # typecheck + production build to dist/
pnpm preview   # preview the production build
```

Deploys automatically to GitHub Pages on every push to `main` via `.github/workflows/deploy.yml`.
