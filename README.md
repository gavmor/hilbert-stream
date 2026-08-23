# Hilbert Stream

Live Hacker News comment stream, visualized on a [Hilbert curve](https://en.wikipedia.org/wiki/Hilbert_curve). Each new comment claims the next cell along the curve; cells are colored and re-sorted by recency, comment length, or a lightweight sentiment score, and fade in on arrival.

**Live:** https://www.gavmor.com/hilbert-stream/

## How it works

- Polls the [HN Algolia Search API](https://hn.algolia.com/api/v1/search_by_date?tags=comment) every 15 seconds for new HN comments.
- Runs a tiny keyword-based sentiment pass on each comment body.
- Places up to 1024 comments along an order-5 Hilbert curve, sorted by the selected dimension (recency / length / sentiment).
- Renders to a `<canvas>` with a continuous `requestAnimationFrame` loop; hovering/touching a cell shows a detail card.

## API notes

The HN Algolia Search API sends permissive `access-control-allow-origin: *` headers natively, so this app fetches it directly from the browser with no CORS proxy involved.

## Development

```bash
pnpm install
pnpm dev       # dev server
pnpm build     # typecheck + production build to dist/
pnpm preview   # preview the production build
```

Deploys automatically to GitHub Pages on every push to `main` via `.github/workflows/deploy.yml`.
