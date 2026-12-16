# SkyDrop motion guide

Design reference: the **Motion** page of the "SkyDrop Sprint 0 Screens (Patang)" design canvas.

## Rules

1. Every animation explains something: where you went, what changed, what is live. No decoration loops.
2. Fast: most motion is 150–320 ms. Only "big moments" (Drones OFF, order placed) take 600 ms.
3. **Reduce motion is respected everywhere.** When the phone or browser asks for less motion: no pulse, no shake, no slide. Use an instant change or a short 150 ms fade instead.
4. Never block the user: they can tap during any animation.
5. Haptics go with key moments on mobile (light tap on press, success on order placed, error on wrong code).

## Tokens (add to `packages/shared/src/theme/tokens.json`)

```json
"motion": {
  "duration": { "fast": 150, "base": 250, "sheet": 320, "big": 600, "pulse": 2000, "shimmer": 1200 },
  "easing": {
    "standard":   [0.2, 0, 0, 1],
    "decelerate": [0, 0, 0, 1],
    "accelerate": [0.3, 0, 1, 1]
  },
  "spring": { "sheet": { "damping": 18, "stiffness": 220, "mass": 1 } }
}
```

## What moves, and how to build it

| # | Moment | Where | Spec | React Native (apps) | Web (dashboard) |
| --- | --- | --- | --- | --- | --- |
| 1 | Screen change | All app screens | Slide 24 px + fade, 250 ms, standard ease; back reverses | expo-router Stack `animation: "slide_from_right"` (`"fade"` when reduce motion is on) | React Router + CSS `transition: opacity, transform 250ms` |
| 2 | Bottom sheet | Drop point, tracking, reasons | Rise with spring (damping 18, stiffness 220); drag down to close | `@gorhom/bottom-sheet` with `animationConfigs` from `useBottomSheetSpringConfigs` | Side panels slide in 250 ms |
| 3 | Button press | All buttons | Scale to 0.96 while held, 120 ms in / 150 ms out, light haptic | Reanimated `useSharedValue` + `withTiming` on `onPressIn/Out` in `ui-native/Button`; `expo-haptics` `impactAsync(Light)` | `:active { transform: scale(.97) }` |
| 4 | Wrong OTP | Login | Shake ±8 px three times, 400 ms, once; error haptic | Reanimated `withSequence(withTiming(-8), withTiming(8), ...)`; `notificationAsync(Error)` | – |
| 5 | Live vehicle | Tracking, live map | Ring every 2 s; marker glides between updates over 1 s linear | Reanimated loop on ring opacity/scale; interpolate lat/lng with `withTiming(…, {duration: 1000, easing: Easing.linear})` | MapLibre: update GeoJSON every 100 ms with interpolated position; CSS pulse on marker element |
| 6 | Payload meter | Cart | Bar width animates to new weight, 300 ms decelerate; colour changes violet → haldi over 2.5 kg | Reanimated `withTiming` on width + `interpolateColor` | – |
| 7 | Success | Order placed, collected | Check pops (scale 0.5 → 1.1 → 1), 600 ms, once; success haptic | Reanimated `withSequence` + `withSpring`; `notificationAsync(Success)` | – |
| 8 | Drones OFF | Ops live map | Drone routes fade to 25%, bike routes draw in (stroke-dashoffset), banner "7 orders moved to bikes", 600 ms | – | MapLibre `line-opacity` transition (`transition: {duration: 600}`) + deck.gl `PathLayer` with `transitions`; banner slides down 250 ms |
| 9 | Loading | Any list or card | Skeleton shimmer 1.2 s until data arrives | `moti/skeleton` or a Reanimated gradient sweep | CSS `background-position` shimmer |
| 10 | Status change | Tracking stepper, KPIs | New step fills over 250 ms; numbers count up over 400 ms | Reanimated layout animations `FadeIn`, `LinearTransition` | CSS transition; number tween with `requestAnimationFrame` |

## Sprint 1 motions (customer app)

Design board: `docs/design/M02-Sprint1-motions.html` (canvas page "Motion"). Same tokens as above. Each plays once in the app.

| # | Moment | Screens | Spec | React Native |
| --- | --- | --- | --- | --- |
| S1-M1 | Add to cart | Search, product list, product detail | Cart badge pops 1 → 1.25 → 1 in 300 ms; "View cart" bar slides up 24 px + fades in 250 ms the first time an item is added; light haptic | `withSequence(withTiming(1.25,{duration:120}), withSpring(1))`; bar `FadeInDown.duration(250)` |
| S1-M2 | Quantity stepper | Product detail, cart | Old number rolls up + fades, new one comes from below, 150 ms; totals count to the new value over 250 ms | Keyed `Animated.Text` with `exiting={SlideOutUp.duration(150)}` and `entering={SlideInDown.duration(150)}` |
| S1-M3 | Results appear | Search results, product list | First 6 rows fade in + rise 8 px, 150 ms each, 40 ms apart; when the user types again rows just update (no stagger) | `entering={FadeInDown.duration(150).delay(index*40)}` for index < 6; `itemLayoutAnimation={LinearTransition}` |
| S1-M4 | Cart warnings | Cart with problems | Amber/red card slides in from -10 px with fade, 250 ms, when the quote changes; cards below move with it; error haptic only for red | `FadeInUp.duration(250)` + `LinearTransition` |
| S1-M5 | Offline banner | All customer screens | Ink banner slides down 250 ms when offline and stays; back online it turns leaf green "Back online" and leaves after 2 s | `@react-native-community/netinfo` listener; `SlideInUp/SlideOutUp.duration(250)` in a top overlay |
| S1-M6 | Splash to welcome | Splash → language | Logo eases up and shrinks to 70%, then welcome content fades in + rises 8 px; 600 ms total | Shared value 0→1 `withTiming(600, {easing: Easing.out(Easing.cubic)})`; `SplashScreen.hideAsync()` after first frame |

Reduce motion: S1-M1..M5 become a plain 150 ms fade (no movement, no scale); S1-M6 is a straight cut. Haptics stay.

Per ticket: S1-FE-01 → 1, 2, 3, 4, 7, S1-M6 · S1-FE-02 → 1, 2, 3, 9 · S1-FE-03 → 1, 3, 9, S1-M5 · S1-FE-04 → 1, 3, 9, S1-M1, S1-M2, S1-M3, S1-M5 · S1-FE-05 → 1, 3, 6, S1-M2, S1-M4, S1-M5 · S1-FE-06 → 1, 3, 7.

## Sprint 2 motions (tracking, collect, orders, dashboard, locker)

No new tokens. App = React Native (Reanimated, expo-haptics). Dashboard = React + Vite: use CSS transitions/keyframes and the Web Animations API (`element.animate`), no new animation library. Each plays once unless it says "loop".

| # | Moment | Screens | Spec | How to build |
| --- | --- | --- | --- | --- |
| S2-M1 | ETA countdown | Tracking (C11, C12, S2x-01) | Big ETA number changes once a minute: old rolls up, new comes from below, 150 ms. When the range changes ("9–14") it cross-fades 250 ms | Keyed `Animated.Text` with `SlideOutUp/SlideInDown.duration(150)` (same as S1-M2) |
| S2-M2 | Status step | Tracking stepper (5 steps) | New step bar fills left to right over 250 ms, its label turns bold; done steps turn leaf with a ✓. Light haptic on each step, success haptic on "Arriving" | Width `withTiming(1, {duration: 250})` on a scaleX bar (transformOrigin left); `Haptics.impactAsync(Light)` |
| S2-M3 | Drone on the map | Tracking map | Marker glides between telemetry points over 1 s linear (motion #5) and rotates to `heading_deg` over 300 ms (shortest way round). Camera eases to keep drone + drop point in view every 5 s, 800 ms. Ring pulse loops every 2 s | Interpolate lat/lng in a shared value; rotation via `withTiming`; MapLibre `camera.fitBounds(…, {animationDuration: 800})` |
| S2-M4 | Code reveal | "Code will appear" → collect (S2x-02a → C13) | Lock card cross-fades out; QR and 4-digit code fade in and scale 0.96 → 1, 250 ms; screen brightness ramps up over 400 ms. Last 60 s of validity: countdown chip turns amber | `FadeIn` + `withTiming(scale)`; `expo-brightness` stepped 0.1 every 40 ms; `expo-keep-awake` |
| S2-M5 | Delivered + rating | S2x-02b | Check pops 0.5 → 1.1 → 1 in 600 ms with success haptic (motion #7). Stars fill one after another up to the tapped one, 60 ms apart, each scale 1.2 → 1. Chips toggle background 150 ms. After sending, the rating card collapses (height + fade 250 ms) to "Thanks for rating" | Reanimated `withDelay(i*60, withSequence(...))`; card `Layout`/`FadeOut` |
| S2-M6 | Reconnecting | S2x-01c | Ink banner slides down 250 ms, three dots pulse (loop, 1.2 s, 0.2 s apart); map dims to 45% over 250 ms; ETA turns slate. On reconnect: refetch, marker glides to the latest point over 600 ms, map un-dims, banner slides up | Banner `SlideInUp/SlideOutUp`; map overlay opacity `withTiming`; marker uses S2-M3 with 600 ms |
| S2-M7 | Orders list actions | S2x-03 | Active order card's mode chip pulses once on open. Reorder: button shows a spinner, then a toast slides up 24 px + fades in 250 ms, stays 4 s, slides away. Cancel: sheet springs up (motion #2); after cancel, the status tag cross-fades to "Cancelled" 250 ms and the Cancel button collapses | Toast `FadeInDown/FadeOutDown.duration(250)`; tag cross-fade with keyed `Animated.View` |
| S2-M8 | Live dashboard | Orders table S2x-05, KPI bar, live map O01 | Changed row flashes `#13233D` → transparent over 1.5 s; new row inserts with height 0 → 48 px + fade, 250 ms. Drawer slides in from the right 24 px + fade, 250 ms (Esc / close reverses). KPI numbers count to the new value over 400 ms. Filter chips: background/border 150 ms. "Live · updated 3 s ago" dot pulses every 2 s | `row.animate([{background:'#13233D'},{background:'transparent'}], 1500)`; drawer CSS `transform/opacity 250ms`; number tween with `requestAnimationFrame` |
| S2-M9 | Locker simulator | S2x-06 | Each typed digit pops in (scale 0.8 → 1, 120 ms). Open press = motion #3. Success: green panel fades in 250 ms, slot B3 glows (box-shadow pulse twice, 600 ms each) and the check pops (motion #7). Wrong code: digit row shakes ±8 px three times, 400 ms (motion #4), attempts text turns rose | CSS keyframes `pop`, `glow`, `shake` classes added for one run |

Reduce motion: S2-M1/M2/M5/M7/M9 become plain fades (no slide, scale, shake); S2-M3 marker jumps to each point with no glide or camera animation; S2-M6 and S2-M8 keep colour changes but no movement or flashing (use a static "Updated" tag instead of the flash). Haptics and brightness stay.

Per ticket (general motions 1-10 above + these):
- S2-FE-01 dashboard login → 1, 3 (web versions); the "no access" error card fades in 150 ms
- S2-FE-02 live tracking → 1, 2, 5, 10, S2-M1, S2-M2, S2-M3, S2-M6
- S2-FE-03 collect → 1, 3, 7, S2-M4, S2-M5
- S2-FE-04 order history → 1, 2, 3, 9, S1-M3, S2-M7
- S2-FE-05 dashboard live map → 5, 10, S2-M3 (web version), S2-M8
- S2-FE-06 orders table → 2 (web), 9, S2-M8
- S2-FE-07 KPI cards → 10, S2-M8
- S2-FE-08 locker simulator → 3, 4, 7, S2-M9

## Sprint 3 motions (hub app, demand and peak-time screens)

Hub app = React Native tablet (Reanimated, expo-haptics, expo-av for the alert sound). Dashboard = CSS / Web Animations API (deck.gl transitions for the map). Same tokens. Hub staff wear gloves and are busy: motions are short and never block a tap.

| # | Moment | Screens | Spec | How to build |
| --- | --- | --- | --- | --- |
| S3-M1 | New order arrives | Order board (S3x-03) | Card slides in from the top of the New column (−24 px + fade, 250 ms); its marigold border pulses twice (opacity 1 → 0.4 → 1, 600 ms each) then stays; "New" counter bumps (scale 1 → 1.15 → 1, 300 ms). Toast slides up from the bottom 24 px, stays 4 s. Sound "ding" + heavy haptic once (not repeated within 3 s) | `entering={SlideInUp.duration(250)}`; border opacity `withRepeat(withTiming(..),4,true)`; `expo-av` short sound; `Haptics.notificationAsync(Success)` |
| S3-M2 | Card moves column | Accept → Packing, Packed → Ready, Loaded → In flight | Card fades out of its column (150 ms) while the target column's counter bumps; it appears at the top of the target column with a slide (250 ms). Other cards close the gap with a layout animation | `exiting={FadeOut.duration(150)}`, `entering={FadeInDown.duration(250)}`, `itemLayoutAnimation={LinearTransition}` |
| S3-M3 | Cancelled live | Order board | Cancelled card shows a rose "Cancelled" tag for 2 s, then collapses (height → 0 + fade, 250 ms) | keyed tag + `Layout` collapse |
| S3-M4 | Pick tick | Pack (H02, S3x-05) | Row fill turns sand → leaf tint (150 ms), check box pops (scale 0.8 → 1, 150 ms), light haptic; when the last item is ticked the "Packed" button wakes up (disabled → marigold cross-fade 250 ms) | `withTiming` on background; `Haptics.impactAsync(Light)` |
| S3-M5 | Weight result | Pack | Entered weight in range: green "Weight OK" chip pops in (motion #7 small, 300 ms). Out of range: field shakes ±8 px 3× (motion #4, 400 ms) + error haptic, error card slides down 250 ms | reuse `useShake`, `FadeInDown` |
| S3-M6 | Scan box | Load (S3x-06) | Scan line moves up and down inside the frame (1.6 s loop, ease-in-out); on a read the frame corners snap inward 8 px and turn leaf (150 ms) before the result | Reanimated loop; stop the loop when a code is read; no loop with reduce motion (static line) |
| S3-M7 | Launch | Load success (S3x-07) | Check pops (motion #7), success haptic; the drone icon in the side panel lifts 12 px and fades (600 ms) to suggest take-off | `withSequence` translateY + opacity |
| S3-M8 | Wrong box | Load error (S3x-08) | Error panel fades in 150 ms; the X pops; error haptic; "Scan again" button gets focus | `FadeIn` + motion #7 with rose |
| S3-M9 | Hotspot hour play | Demand (O02) | Play button steps the hour every 1 s; hexagon colours cross-fade between hours (deck.gl `transitions: {getFillColor: 300}`); slider thumb glides. Pause on any user input. Prefetch all 24 hours so each step is under 500 ms | deck.gl H3HexagonLayer `transitions`; `setInterval` 1000 ms with cleanup |
| S3-M10 | Forecast chart draw | Peak time (S3x-10) | On load / scope change: band fades in (250 ms), forecast line draws left to right (600 ms, `stroke-dashoffset`), actual dots pop in one by one (20 ms apart); heatmap cells fade in by row (40 ms apart); hovered cell gets a 2 px outline at once (no animation) | SVG `stroke-dasharray/offset` transition; CSS `animation-delay` per row |
| S3-M11 | Data refreshed | Peak time, Demand | When `generated_at` changes (job ran) the "Updated" chip flashes `#13233D` → transparent (1.5 s, same as S2-M8) and KPI numbers count to the new values (400 ms) | Web Animations API |

Reduce motion: no slides, pulses, line drawing, scan-line movement or hour cross-fades; changes are instant or a 150 ms fade; the alert SOUND and haptics stay (they are information, not decoration), and the scan line stays visible but still.

Per ticket:
- S3-FE-01 hub login + order board → 1, 3, S3-M1, S3-M2, S3-M3, S2-M7 toast, sheet (#2 as centred dialog: fade + scale 0.96 → 1, 250 ms)
- S3-FE-02 pick and pack → 1, 3, S3-M4, S3-M5
- S3-FE-03 scan and load → 1, 3, S3-M6, S3-M7, S3-M8
- S3-FE-04 demand map → S3-M9, S3-M11, 9 (loading skeleton)
- S3-FE-05 peak time → 10, S3-M10, S3-M11, 9

## Reduce motion

- **App:** `useReducedMotion()` from `react-native-reanimated` (or `AccessibilityInfo.isReduceMotionEnabled()`). Put it in one hook, `useMotion()`, in `packages/ui-native` that returns the durations, or zero and fade-only when reduce motion is on.
- **Web:** wrap animations in `@media (prefers-reduced-motion: no-preference)`, and in JS check `window.matchMedia('(prefers-reduced-motion: reduce)')`.
- **Test:** turn on Settings › Accessibility › Remove animations (Android) and check every item above.

## Prompt for Claude Code

Paste this after Sprint 0 is set up. Run it again for each sprint's screens.

```
Read docs/motion.md and CLAUDE.md first.

Add motion to SkyDrop following docs/motion.md exactly:
1. Add the "motion" tokens to packages/shared/src/theme/tokens.json.
2. In packages/ui-native create a useMotion() hook that reads useReducedMotion() from react-native-reanimated and returns durations/easings from the tokens (instant or 150 ms fade-only when reduce motion is on).
3. Update packages/ui-native Button with the press animation (#3) and a light haptic via expo-haptics.
4. Configure expo-router stacks in both apps with the screen transition (#1); fade when reduce motion is on.
5. Build reusable pieces in packages/ui-native: PulseMarker (#5), ShakeView (#4), SuccessCheck (#7), Skeleton (#9), AnimatedBar (#6). Each must respect useMotion().
6. In apps/dashboard add the CSS/JS helpers for #8, #9 and #10 behind prefers-reduced-motion.
7. Only use the pieces on screens that already exist; do not build new screens.
8. Add a Jest test that each component renders with reduce motion on and off.
Commit with the Jira ref of the ticket you are working on (S0-FE-03 for the shared pieces). When done, list each row of the table in docs/motion.md as done / not done.
```

## Brand motions (BRAND-01)

See `docs/motion-brand.md` for the full spec. Status:

| Id | Name | Status |
|---|---|---|
| B-M1 | Rotor-spin loader (`<DroneLoader>`, all 3 surfaces) | ✅ built (RN + web), reduced-motion aware |
| B-M2 | Splash lift-off | ⏳ planned (needs `expo-splash-screen`) |
| B-M3 | Pull-to-refresh drone | ⏳ planned |
| B-M4 | Order delivered drop | ⏳ planned |
