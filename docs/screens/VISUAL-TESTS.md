# Visual tests: how "exact" is checked

Every screen state has a reference picture in `docs/screens/reference/`. Each one was taken from the design at 2× scale (390×844 phones → 780×1688 px; dashboard pages 1440×900 → 2880×1800 px). A screen is done only when its own screenshot matches the picture.

## How it works

1. **Gallery routes (dev only).** Each screen can be opened alone with fixed mock data:
   - Customer app (Expo web): `http://localhost:8081/dev/gallery/<id>?state=<state>`, an expo-router route under `app/(dev)/gallery/[id].tsx`. It only exists when `EXPO_PUBLIC_GALLERY=1`.
   - Dashboard (Vite): `http://localhost:5173/dev/gallery/<id>?state=<state>`, included only in dev builds.
   - Fixtures live in `src/fixtures/<id>.ts` and use the exact text and numbers from `docs/screens/spec/<id>.md`.
   - The clock is frozen (8 Dec 2026, 7:42 pm IST), animations are turned off (reduce motion), and fonts are loaded before the screenshot.
2. **`tools/visual/screens.json`** lists every case: id, state, app, route, viewport, reference path, masks and the allowed mismatch. It's already filled in; don't change the references.
3. **`npm run visual`** (Playwright + pixelmatch):
   - opens each route at the viewport with `deviceScaleFactor: 2` and `reducedMotion: 'reduce'`
   - paints masked areas (`[data-testid=map]`, `[data-testid=qr]`) solid grey in both pictures
   - compares with pixelmatch (threshold 0.1, anti-aliasing ignored)
   - writes `tools/visual/report/index.html`: reference | yours | diff, side by side, with the mismatch %
   - exits non-zero if any case is over its `maxDiffPercent` (2% customer, 3% dashboard)
   - `npm run visual -- --id C08` runs one screen
4. **CI:** a `visual` job runs on pull requests that touch `apps/` or `packages/ui-native`, and uploads the report as an artifact.

## Rules

- React Native Web is close to native, but not identical. After the web check passes, look at the screen once on a real Android phone (dev build). Fix anything that's clearly off: font loading, shadows, safe areas.
- Never "fix" a test by editing a reference picture or raising the limit. If the design itself is wrong, tell me. The designs are updated first, then the reference.
- Masks are only for the map and the QR code. Everything else must match.
- Gujarati and Hindi have no references. Check them by eye: no clipped or overlapping text at font scale 1.0 and 1.3.
- C09 (card checkout) is Sprint 5, kept as reference only.
