# Components to build before the screens

Build each one once, with all its variants and states, then compose screens from them. Exact values are in `TOKENS.md`. The "Seen in" column points to the screens to compare with (`docs/screens/spec/<id>.md` and `reference/`).

## Customer app: `packages/ui-native`

| Component | Variants / states | Exact spec | Seen in |
| --- | --- | --- | --- |
| `Screen` | with / without bottom bar, scroll / fixed | bg `bg.screen`, padding 16–20 / 20 / 28, safe-area aware | all |
| `BackButton` | – | 44 circle, white, 1 px `line.card`, chevron 20, `accessibilityLabel="Back"`, hitSlop to 48 | most |
| `Button` | primary · secondary · disabled · destructive · destructive-outline · loading | h52, radius 26, 16/600. Primary: marigold + ink text. Secondary: white + 1.5 `line.strong`. Disabled: sand + slate text. Destructive: rose + white. Destructive-outline: white + 1.5 rose + rose text. Loading: spinner replaces the label, width unchanged | C03, S1x-05, S2x-03 |
| `TextField` | default · focused · error · disabled | label 14/600 above, gap 6; field h56, radius 14, sand fill; focused 2 px `sky.strong`; error 2 px rose + message 14 rose with icon | S1x-01 |
| `PhoneField` | + country picker when `/config` allows more than one prefix | h56 sand radius 14; "+91" white pill 32 tall radius 16, 16/600; number 20/600; `keyboardType="phone-pad"`; helper "We never share your number." 14 slate | C03 |
| `OtpInput` | empty · focused · filled · error · expired | 6 boxes 50×60, radius 14, gap 8, white, 1 px `line.input`; focused 2 px `sky.strong`; error rose.tint fill + rose border; SMS autofill | C04, C04b |
| `SearchBar` | empty · typing · with clear | h52 radius 14 sand, search icon 20, input 17, clear button 44 | S1x-03, S1x-09 |
| `Card` | default · selected · tinted | white, 1 px `line.card`, radius 20, padding 12/14; selected 2 px `sky.strong` (drone violet for modes) | many |
| `AlertCard` | info · warning · error · success · neutral | radius 20 (16 inside sheets), padding 12/14, icon 18 + text 14/20; colours from TOKENS; role status/alert | C08, S1x-05, S1x-08 |
| `Chip` | filter (sand) · selected (ink fill, white text) · outline (white + 1.5 line.strong) · tinted (sky tint + sky border) · toggle (aria-pressed) | h36 radius 18 or h40–44 radius 20–22, 14/600 | C07, S1x-03, S2x-02 |
| `Tag` | generic · rx · out-of-stock · delivered · cancelled · packing · in-flight | h22–24, radius 11–12, 12/600–700, optional icon 12 | S1x-03, S2x-03 |
| `ProductRow` | default · in-cart (stepper) · rx · out-of-stock (55% opacity, no button) | white card, radius 20, padding 12, tile 56 radius 14 | S1x-03 |
| `ProductTile` | grid card | see C07 | C07, C06 |
| `AddButton` | filled (product grid, C07: marigold, 40 h, radius 20) · soft (list rows, S1x-03: 44 h, marigold.tint fill, 1.5 marigold border) | 15/700 ink | C07, S1x-03 |
| `QuantityStepper` | compact 32 (C07) · regular 44 · large 48 | marigold pill, − / + with labels "Remove one" / "Add one", tabular count | C07, S1x-03, S1x-04 |
| `CartBar` | – | h56 radius 28 ink, white text, "n items · ₹x" left, "View cart ›" right | C07, S1x-03 |
| `PayloadMeter` | fits (violet) · over (haldi + limit marker) | bar h14 radius 7; label row; message with mode shape | C08, S1x-05 |
| `ModeCard` / `ModeChip` | drone · bike · walk; selected | card 170×70 radius 20; chip h44 radius 22, white 86% | C08, S2x-01 |
| `RadioCard` | selected · unselected · disabled | radius 20; selected 2 px `sky.strong` + sky.tint fill; radio 22 | S1x-10, S2x-03 |
| `BottomSheet` | modal (scrim) · persistent (tracking) | radius 28 top, handle 40×5 `line.input`, padding 10/20/28, shadow; spring per motion #2 | S1x-08, S2x-01, S2x-03 |
| `Toast` | info with action | ink, radius 16, padding 12/14, 14 white + action 14/700 `#FFC53D` | S2x-03 |
| `TopBanner` | offline · reconnecting (pulsing dots) · back-online (leaf) | h56 ink, 14/600 white | S2x-01, S1x-06 |
| `Skeleton` | rect · circle · text line | sand + shimmer 1200 ms; no shimmer with reduce motion | S1x-07 |
| `EmptyState` | search · cart · offline · lock | 120 circle illustration, h2, body 16/24 slate, optional chips, CTA at the bottom | S1x-06, S2x-02 |
| `StatusStepper` | 5 steps: Placed, Packed, In flight, Arriving, Delivered | 5 bars h6 radius 3 gap 5; done leaf + "✓ label", current mode colour + bold, next sand; label 11/600 | S2x-01 |
| `Timeline` | done · now · next | rows h36, dot 20, line 2 px `line.card` | S2x-03 |
| `StarRating` | 0–5, read-only | buttons 48, stars 36, filled marigold with `#C77700` stroke | S2x-02 |
| `BottomTabBar` | 4 tabs | h72, white, top 1 px line, active sky | C06 |
| `MapView` | hub (ink hexagon) · drop point (sky pin) · drone (violet kite with pulse) · bike (haldi circle) · route (dashed violet) | MapLibre; `testID="map"` (masked in visual tests) | C05, C11, C12, S2x-01 |
| `CodeDisplay` + `QrCode` | 4-digit code, QR | `testID="qr"` on the QR | C13 |

The number keypad and "From Messages" strip drawn in C03 and C04 are the phone's own keyboard: don't build them.

## Dashboard: `apps/dashboard/src/components`

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `NavRail` | 72 wide, `d.panel`, right 1 px `d.line`; logo tile 40 violet; items 48 radius 12, active `d.raised` + 1 px `d.link` | S2x-05, S2x-06, O01 |
| `TopBar` | padding 14/20, bottom 1 px line, title 20/700, KPI cards, user block + Log out | S2x-05 |
| `KpiCard` | h56, padding 0/14, radius 12, label 12 muted, value 20/700 tabular, optional delta in leaf | S2x-05, O01 |
| `StatusTag` | h24 radius 12, 12/700, colours per TOKENS | S2x-05 |
| `FilterChip` | h36 radius 18, 13/600, count muted, selected `#13233D` + `d.link` border + ✓ | S2x-05 |
| `SearchPill` | h40 w240 radius 20 | S2x-05 |
| `DataTable` | header 12/600 muted; rows h48, 14 px, row line `d.rowLine`; selected `d.raised` + inset 3 px `d.link`; scrolls sideways under 980 px | S2x-05 |
| `Drawer` | 380 wide (min 300), `d.panel`, left border; slides 24 px + fade 250 ms | S2x-05 |
| `Panel` | `d.panel`, 1 px line, radius 20, padding 24–28 | S2x-04, S2x-06 |
| `DarkInput` / `DarkSelect` | h52 radius 12, `d.raised`, 1 px line, 16 text | S2x-04, S2x-06 |
| `DarkAlert` | error / warning / success / dev-note | S2x-04, S2x-06 |
| `CodeBoxes` | 48×56 radius 12 | S2x-04 |
| `Keypad` | 3×4, keys 72 tall radius 16, 26/700 | S2x-06 |
| `LockerGrid` | 4×3 cells 64 tall radius 10; open cell leaf border + fill | S2x-06 |
