# MOTION-00: Audit & root-cause fixes

Date: 2026-12-13. Scope: why do the motions in `docs/motion.md` / `docs/motion/registry.json` not play.

## TL;DR

Two separate things were going on:

1. **The few animations that exist did not play on the customer phone** because the
   customer app was **missing `newArchEnabled`**. Reanimated 4 *requires* the New
   Architecture (Fabric); without it, worklets/animations silently no-op. The hub app
   had the flag; the customer app did not. **Fixed** in `apps/customer_app/app.config.ts`.
   → This needs a **new development build** to take effect (native change).
2. **Most of the 36 registry motions were never implemented.** Only 3 of 19 customer
   screens use any animation at all. So "nothing animates" is mostly "nothing was built
   yet", not "built but broken". Building them is MOTION-01 … MOTION-05.

## Setup check

| Item | Customer | Hub | Verdict |
| --- | --- | --- | --- |
| `react-native-reanimated` | 4.7.1 | 4.7.1 | OK |
| `react-native-worklets` | 0.13.0 | 0.13.0 | OK |
| Babel plugin | `react-native-worklets/plugin` (last) | same | **OK** — correct for Reanimated 4 (NOT `react-native-reanimated/plugin`, that's v3) |
| `newArchEnabled` | **missing → FIXED (true)** | true | was the blocker for the customer app |
| `react-native-gesture-handler` | not installed | not installed | OK — nothing uses it; `Sheet` is a plain view, not `@gorhom/bottom-sheet`. Install only when a gesture/bottom-sheet motion (M2) needs it. |
| expo-router Stack `animation` | set (`slide_from_right`, fade when reduced) | not set (defaults) | OK |
| Jest reanimated mock in app code | none imported | none | OK |
| Custom `useMotion()` hook | does not exist yet | — | build in MOTION-01 |

## Dashboard check

`apps/dashboard/src/index.css`: motion is correctly gated behind
`@media (prefers-reduced-motion: no-preference)` — **not** inverted, no global
`* { transition: none }`. Durations are in ms. deck.gl transitions: not configured yet
(MOTION-05). No dashboard blocker found.

## Device settings (check on the phone — these override everything)

Reanimated auto-disables `entering`/`exiting`/`layout` animations when the OS reports
reduce-motion. On Android, any of these makes the app look static:
- Settings › Accessibility › **Remove animations**
- Developer options › **Animator duration scale = Animation off**
- **Battery saver** on

MOTION-01 will add an in-app "Motion: System / Always on / Reduced" override so demos
play even with these on.

## Coverage (36 registry ids)

Only these screens contain any animation today:
- `app/orders/[id]/track.tsx` — step bar, drone puck glide, ETA swap, reduced-aware (S2-M1/M2/M3 partial)
- `app/(tabs)/orders.tsx` — list item `FadeInDown` (S2-M7 partial)
- `app/(tabs)/_layout.tsx` — tab layout transitions
- `app/_layout.tsx` — screen transition (M1)

The other ~32 registry ids (add-to-cart pop, stepper roll, cart warnings shake, offline
banner, code reveal, rating pop, reconnecting, hub new-order ding/slide/scan/launch/wrong-box,
dashboard row flash / KPI count-up / hotspot play / chart draw / refresh, etc.) are **not
implemented**. They are built in MOTION-01 (primitives) and wired in MOTION-03/04/05.

## Fixes applied in this step

- `apps/customer_app/app.config.ts`: added `newArchEnabled: true`.

Nothing else was changed — Babel, plugin order, and the dashboard media query were already correct.

## Required next action: rebuild the customer dev build

The New-Arch flag is native, so the running dev build is stale for it. Rebuild, then start with a cleared cache:

```bash
# EAS (cloud) build:
eas build --profile development --platform android

# then, after installing the new build on the phone:
cd apps/customer_app && npx expo start -c --dev-client
```

(If you build locally instead: `npx expo run:android` from `apps/customer_app`.)

After the rebuild, the existing track/orders animations should play (with device
reduce-motion OFF). Then proceed to MOTION-01.
