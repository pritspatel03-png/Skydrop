# SkyDrop ops dashboard

Vite + React + TypeScript. React Router, TanStack Query, Zustand, Tailwind (reads the shared `tokens.json`), MapLibre GL JS.

## Run

```bash
npm run dev -w apps/dashboard   # http://localhost:5173
```

Set `VITE_API_BASE_URL` (default `http://localhost:8000`) to point at the API. The top-bar health badge polls `/api/v1/health`.

## Map tiles

The Live map uses free OpenStreetMap raster tiles — no API key. For production, swap in a MapTiler vector style: set `VITE_MAPTILER_KEY` and replace `OSM_STYLE` in `src/pages/LiveMap.tsx` with `https://api.maptiler.com/maps/streets/style.json?key=<key>`.

## API types

`npm run gen:api -w apps/dashboard` regenerates `src/api/types.ts` from the running API's OpenAPI spec.
