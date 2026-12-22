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

## Sprint 4 motions (stock, drones off, riders, zones)

| # | Moment | Where | Spec | How to build |
| --- | --- | --- | --- | --- |
| S4-M1 | Low-stock alert | Hub stock (S4x-01, S4x-04) | When an item turns low or stock-out risk: toast slides up 24 px + fade (250 ms, stays 4 s), the Stock nav badge pops (scale 1 → 1.25 → 1, 300 ms), the row's risk tag cross-fades to the new colour (250 ms). One warning haptic per alert, max one per 10 s | Toast = S2-M7; badge = Pop; tag = keyed cross-fade |
| S4-M2 | Select for restock | Hub stock list (S4x-01) | Row tint fades in 150 ms on select; the dark action bar slides up 24 px + fade (250 ms) when the first item is selected and slides away at 0; the "3 selected · 135 units" numbers roll (S1-M2) | SlideBanner bottom + RollingNumber |
| S4-M3 | Update stock | Edit dialog (S4x-02) → list | Dialog fade + scale 0.96 → 1 (250 ms); quantity rolls on +/−; "Change" counts. Save: dialog closes, the row's Available counts to the new value (400 ms) and the row flashes leaf tint once (1.2 s). BELOW_RESERVED: the quantity field shakes (M4) + error haptic | CountUp + flash; Shake |
| S4-M4 | Request sent / status | Review (S4x-03) → Requests (S4x-04) | Send: success banner slides down (250 ms), the new request card inserts at the top (height + fade 250 ms). Status change: chip cross-fades (250 ms). Mark received: "+20 added to stock" pops (M7 small) and the stock badge count updates | Layout insert; keyed chip; Pop |
| S4-M5 | Stock forecast table | Dashboard stock (S4x-05) | On load: KPI count-up (400 ms); top-10 bars grow from 0 (600 ms, 30 ms stagger). Sort or filter change: rows move to their new place (FLIP, 250 ms); chips toggle 150 ms | Web Animations API FLIP; bar width transition |
| S4-M6 | Drones OFF (big moment) | Live map (S4x-06, S4x-07) | Confirm dialog (fade + scale 250 ms). On confirm: switch knob slides (200 ms) and the chip turns amber; drone routes fade to 25% (600 ms); bike routes draw in (stroke-dashoffset, 1.2 s); moved order cards get an amber border that pulses twice and their mode label cross-fades to Bike; banner slides down; donut segments and comparison numbers animate to new values (600 ms). Turning drones ON reverses it. Extends motion #8 | SVG/deck.gl transitions + WAAPI |
| S4-M7 | Riders and re-plan | Live map, riders tab | Rider markers glide between position updates (1 s linear, like #5) along the road. When a new plan arrives (plan_version changes) the affected route lines flash once (opacity 1 → 0.4 → 1, 600 ms) and new stop numbers pop (Pop, 150 ms each) | deck.gl transitions; marker interpolation |
| S4-M8 | No-fly zone and route | Customer drop point (S4x-08), tracking (C12) | Zone fades in (250 ms) when the map loads; the drone route draws around it (600 ms). Tapping a grey (unavailable) drop point opens the sheet (#2) and the reason card fades in; the "nearest available" rows stagger in (S1-M3) | Reanimated + MapLibre layer opacity |
| S4-M9 | Mode changes to bike | Customer tracking (S4x-09) | If the order switches drone → bike (drones turned off before loading): the mode chip flips (rotateY 90° out/in, 300 ms) from violet diamond to haldi circle; a toast says "Your order will come by bike – drones are paused"; the ETA rolls (S2-M1); the marker cross-fades to the rider icon | keyed chip flip; Toast; RollingNumber |

Reduce motion: no slides, flips, route drawing, bar growth, row moves or pulses; values change instantly or with a 150 ms fade. Haptics, sounds and the toast text stay.

Per ticket:
- S4-FE-01 hub inventory → 1, 3, 9, S4-M1, S4-M2, S4-M3, S4-M4
- S4-FE-02 stock forecast → 9, 10, S4-M5
- S4-FE-03 customer zones → 2, S4-M8, S4-M9, S1-M4 (cart blocked card)
- S4-FE-04 drones off + dispatch → 5, 8, 10, S4-M6, S4-M7

## Sprint 5 motions (payments, prescriptions, safety, time ranges, supervision)

| # | Moment | Where | Spec | How to build |
| --- | --- | --- | --- | --- |
| S5-M1 | Payment confirming → paid | Customer checkout (S5x-01) | Pay tap: button shows a spinner (150 ms cross-fade). While waiting for the webhook: ring spins (1 s linear loop), copy fades in. On paid: ring turns into a leaf check (stroke draw 400 ms) + success haptic, then the screen slides to tracking (#1). Declined: the error card slides down 16 px + fade (250 ms) + error haptic; "Try again" pulses once | Reanimated spinner + SVG stroke draw; haptics |
| S5-M2 | Prescription scan | Customer upload (S5x-02) | After upload: thumbnail scales in (0.9 → 1, 250 ms); a blue scan line sweeps top ↔ bottom (1.4 s ease-in-out, alternate) while status=parsing; progress bar fills to the real upload % (linear) | Reanimated loop; progress from upload events |
| S5-M3 | Medicines appear | Customer read list (S5x-02 right) | When the parse result arrives: rows stagger in (fade + 8 px up, 40 ms stagger, max 8); "Pharmacist will check" chips fade in after the rows (150 ms) | S1-M3 stagger helper |
| S5-M4 | Approved + generic offer | Customer cart (S5x-03) | Approval: green banner slides down (250 ms) + success haptic; new cart lines insert (height + fade). Generic card rises 24 px + fade (320 ms spring); "Save 78%" counts from 0 (400 ms). Switching: the brand line cross-fades to the generic and the total rolls (S2-M1) | Layout insert; CountUp; RollingNumber |
| S5-M5 | Drones paused banner | Customer home (S5x-04) | Banner slides down from under the header (250 ms) and the delivery card cross-fades from drone to bike (250 ms). When flying is allowed again: banner collapses (height 250 ms) | Layout animation |
| S5-M6 | Time range live | Customer tracking (S5x-05), cart | The big minutes roll (S2-M1). The range bar: the shaded band and the "most likely" marker glide to new positions (400 ms standard). On a change of ≥2 min an "Updated" pill drops in (250 ms, stays 4 s). Why? sheet = #2 | RollingNumber; Reanimated width/translate |
| S5-M7 | Pharmacist review | Hub Rx (S5x-06, S5x-07) | Queue: new prescription card inserts at its sorted place (250 ms) and the Rx badge pops (S4-M1). Review: low-confidence lines pulse their amber border twice on open (2 × 600 ms). Approve: a leaf "Approved" stamp scales 1.2 → 1 (200 ms) over the card, then the card collapses out of the queue (250 ms) + success haptic | Pop; layout remove |
| S5-M8 | Holds and weather | Dashboard fleet (S5x-08), live map | New hold: card inserts (250 ms); the held hub/drone markers on the map get an amber ring that pulses twice. Weather value over the limit cross-fades to rose (250 ms). Hold cleared: card collapses, rings fade | WAAPI + map layer opacity |
| S5-M9 | Supervisor override | Dashboard (S5x-09, S5x-11) | Override buttons press 0.98. Emergency land dialog fade + scale (250 ms); "Land now" stays disabled until a reason is typed; empty submit shakes the field (M4). After a command: the drone marker turns (Return to hub = route re-draws back to the hub, 600 ms) and a toast confirms. Reassign: the chosen drone row highlights, drawer closes, the order row flashes once | WAAPI; SVG route draw |
| S5-M10 | Accuracy charts | Dashboard ETA accuracy (S5x-10) | KPIs count up (400 ms). Lines draw left → right (stroke-dashoffset 800 ms); step bars grow (600 ms, 40 ms stagger). Filter change: lines morph to new points (300 ms) | SVG path transition; bar width |

Reduce motion: no scan line, sweeps, stamps, pulses or line drawing; values change instantly or with a 150 ms fade. Haptics stay.

Per ticket:
- S5-FE-01 Stripe checkout → 1, S5-M1, M4 (decline)
- S5-FE-03 safety banner + drone vs bike → S5-M5
- S5-FE-04 / S5-FE-11 prescription → 2, S5-M2, S5-M3, S5-M4
- S5-FE-05 fleet & safety → 9, S5-M8
- S5-FE-06 supervisor actions → S5-M9
- S5-FE-07 mode in tracking → 5, S4-M9
- S5-FE-08 time range → S2-M1, S5-M6
- S5-FE-09 ETA accuracy → S5-M10
- S5-FE-10 pharmacist review → S5-M7

## Sprint 6 motions (addresses, demo mode, forecast reasons, pitch metrics)

| # | Moment | Where | Spec | How to build |
| --- | --- | --- | --- | --- |
| S6-M1 | Pin check | Customer add address (S6x-01) | While typing (debounced 500 ms) a small "Checking…" spinner shows under the field. Match: green "Pin matches" line fades in (150 ms) and the drop-point card rises 12 px + fade (250 ms) | Reanimated entering |
| S6-M2 | Wrong pin | Customer add address (S6x-01 middle) | Suggested pin drops from 24 px above with a 1-bounce spring (damping 14); the dotted line draws from your pin to it (stroke-dashoffset 400 ms); the distance pill pops (Pop); the warning card slides up 16 px + fade (250 ms) + warning haptic. "Use suggested place": your pin glides to the suggested point along the line (500 ms standard), the line shrinks away, the card collapses, the save button wakes up (grey → marigold) | react-native-svg animated props + Reanimated |
| S6-M3 | Address saved | Saved addresses (S6x-01 right) | New row inserts at the top (height + fade 250 ms) and flashes `sky.tint` once (1.2 s). Delete: row swipes out left (200 ms) with Undo toast 4 s | Layout animation |
| S6-M4 | Demo ribbon | Every app while DEMO_MODE (S6x-02 right) | Ribbon slides down from the status bar (200 ms) when demo mode turns on; the speed text rolls when the speed changes (S2-M1). It never animates again after that (no looping) | Reanimated |
| S6-M5 | Demo reset | Dashboard demo control (S6x-03) | Reset asks to confirm (danger dialog). While running, each step's circle turns from a spinner into a ✓ in order (Pop, 150 ms); when done, the "Last reset" line flashes `#13233D` (1.5 s) | WAAPI |
| S6-M6 | Scenario running | Dashboard demo control | The started row tints `#13233D` (150 ms) and its button cross-fades to "■ Running"; new log lines insert at the top (fade + 8 px down, 200 ms). Speed segment: the selected border slides to the new option (200 ms) | WAAPI / FLIP |
| S6-M7 | Reasons appear | Dashboard forecast reasons (S6x-04) | Bars grow from 0 (600 ms, 40 ms stagger); the two highlighted days fill marigold after the others (150 ms later); reason chips fade in one by one (60 ms stagger); SHAP bars grow left → right (500 ms) | CSS transitions |
| S6-M8 | Metrics refresh | Dashboard pitch metrics (S6x-05) | KPI numbers count up (400 ms); export button shows a spinner, then a toast "docs/metrics.md updated · data version 2027.02.1" (250 ms in, 4 s) | CountUp + toast |

Reduce motion: no drops, glides, line drawing or growth; instant final state or a 150 ms fade. Haptics stay.

Per ticket:
- S6-FE-01 add address → M1, M2, S6-M1, S6-M2, S6-M3
- S6-FE-02 demo control + ribbon → S6-M4, S6-M5, S6-M6
- S6-FE-03 forecast reasons → S6-M7
- S6-PM-03 pitch metrics page → S6-M8
- S6-DO-02 privacy page → M1 only

## Sprint 7 motions (voice ordering, battery, kite mode, airspace, copilot, risk, expiry)

| # | Moment | Where | Spec | How to build |
| --- | --- | --- | --- | --- |
| S7-M1 | Hold to talk | Customer talk to order (S7x-01) | Press: mic scales 1 → 1.12 (spring, damping 12) and turns rose; two rings pulse outward, **their size follows the live mic level** (metering every 50 ms, smoothed); the live transcript appears word by word. Release: the transcript bubble lifts from the mic into the chat (shared-element move, 300 ms ease-out) + light haptic. Over 25 s the timer turns amber; at 30 s it stops with a soft haptic | expo-audio metering → Reanimated shared value; Layout transitions |
| S7-M2 | Assistant replies | Customer talk to order | Typing dots (3-dot wave, 900 ms loop) for up to 1.5 s, then the reply bubble grows from its corner (scale 0.92 → 1 + fade, 220 ms). While reply audio plays, the speaker icon turns into a 3-bar equaliser (bars animate with audio level) | Reanimated; expo-audio status |
| S7-M3 | Item lands in cart | Customer talk to order | A chip pops into the cart strip (Pop 0.6 → 1.1 → 1, 300 ms), its ✓ draws in (stroke 200 ms), the strip auto-scrolls to it, and the "View cart" total rolls (S2-M1) + light haptic | Pop + RollingNumber |
| S7-M4 | Polite refusal | Customer talk to order (right) | Reply as S7-M2, then the "Ask a pharmacist" button rises 12 px + fade (250 ms) and glows once (leaf ring 0 → 6 px → 0, 800 ms). Calm, never alarming: no shake, no rose | Reanimated |
| S7-M5 | Waiting for a charged drone | Customer order (S7x-02 left) | The battery fill animates to the live % with a tick at the needed %; when it reaches the tick the battery flashes leaf, the stepper advances (check Pop) and the screen cross-fades to tracking with the drone marker lifting off (S1-M4) | Reanimated; socket updates |
| S7-M6 | Kite season | Customer cart (S7x-02 right) | The kite icon sways ±6° (2 s ease-in-out loop) and its tail waves; the bike option moves to the top with a FLIP reorder (300 ms) | SVG transform; Layout |
| S7-M7 | Draw a no-fly zone | Dashboard airspace (S7x-03) | Each click drops a vertex (Pop 150 ms) and the edge draws to it; closing the shape fills the hatch (fade 200 ms). Affected flights: the old route fades to dashed (200 ms) and the new route **morphs** from the old path (path interpolation, 600 ms ease-in-out); the "1 flight affected" card slides in from the right (250 ms) | terra-draw events + flubber/d3-interpolate-path |
| S7-M8 | Route check | Dashboard airspace | The planned line draws from A to B (stroke-dashoffset 500 ms), then the 4 stats count up (400 ms, 60 ms stagger) | SVG + CountUp |
| S7-M9 | Ask your data | Dashboard copilot (S7x-04) | Panel slides in from the right (280 ms spring, backdrop none). On answer: explanation fades in, table rows stagger (40 ms), bars grow (500 ms), SQL section opens with a height animation. Blocked: the box shakes (M4) and turns rose | WAAPI / Framer Motion |
| S7-M10 | Daily summary | Dashboard home | Skeleton shimmer (M9) cross-fades to the card (200 ms); the number chips count up (400 ms) | CountUp |
| S7-M11 | Risk | Dashboard orders (S7x-05) | A new high-risk order's chip pulses once (rose ring, 600 ms). Drawer: SHAP bars grow (500 ms, stagger 60 ms). "Mark confirmed": chip morphs to leaf "Confirmed" (colour 200 ms + check Pop) | WAAPI |
| S7-M12 | Expiry actions | Hub expiry (S7x-07, S7x-08) | Action tap: Move → the row slides right and out with a ✓ (250 ms) and the section count rolls; Discount → a price tag flips in (rotateY 300 ms). "Waste avoided" counts up to the new value (600 ms) + success haptic. Add batch past-date error: field shakes (M4) | Reanimated layout + Pop |

## Sprint 8 motions (drone vs bike, hub planner, refill, photo checks, cold box)

| # | Moment | Where | Spec | How to build |
| --- | --- | --- | --- | --- |
| S8-M1 | The race | Dashboard drone vs bike (S8x-01) | On load the drone line draws straight (600 ms) while the bike line draws along the roads (1,400 ms): a small "race" that shows the difference without words. Stat pairs count up after the drone line ends. Recalculate: changed numbers roll and flash `#13233D` once | SVG stroke-dashoffset + CountUp |
| S8-M2 | Plan hubs | Dashboard hub planner (S8x-02) | Run: button spinner; hexes fade in by demand (low → high, 400 ms); suggested hubs drop in (24 px, 1-bounce spring) and their range circles expand from 0 (500 ms); Today vs Plan numbers roll; the uncovered list reorders (FLIP) | WAAPI / FLIP |
| S8-M3 | Refill card | Customer home (S8x-03) | Card slides down from the header (250 ms) at most once a day. Reorder: the card shrinks and flies to the cart tab (400 ms arc) + light haptic. Not now: collapses (height 250 ms). Toggles: spring thumb | Reanimated |
| S8-M4 | Photo check | Dashboard photo checks (S8x-04) | Next photo: 0 ms by keyboard, 120 ms fade by mouse. Overlay: the earlier photo slides over this one (300 ms `ease.move`), then goes to 50% (150 ms). The compare handle follows the pointer 1:1. No scan line; results do not tick in | CSS transform and opacity; clip-path for the handle |
| S8-M5 | Cold box | Hub pack (S8x-05) | The two risk tiles count from 0 (400 ms); choosing the insulated option fills a thermometer from 18% to 3% (500 ms) and the snowflake twinkles once. Confirm: success Pop + haptic, then the hand-over button wakes (grey → marigold) | Reanimated |

Reduce motion for Sprints 7–8: no sways, pulses, morphs, races or flights; final states or 150 ms fades. Audio-level visuals become a static "Listening" label. Haptics stay.

Live preview of every Sprint 7–8 motion: open `docs/motion/preview-sprint7-8.html` in a browser (toggle "Reduce motion" at the top).

## Reduce motion

- **App:** `useReducedMotion()` from `react-native-reanimated` (or `AccessibilityInfo.isReduceMotionEnabled()`). Put it in one hook, `useMotion()`, in `packages/ui-native` that returns the durations, or zero and fade-only when reduce motion is on.
- **Web:** wrap animations in `@media (prefers-reduced-motion: no-preference)`, and in JS check `window.matchMedia('(prefers-reduced-motion: reduce)')`.
- **Test:** turn on Settings › Accessibility › Remove animations (Android) and check every item above.

## How to build and check all of this

Use the Motion Kit prompts (docs/motion/README.md). Every motion above has an entry in `docs/motion/registry.json`, a replay button in the Motion Lab, and a test.
