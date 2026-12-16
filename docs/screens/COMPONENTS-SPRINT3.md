# Sprint 3 components: hub app (`apps/hub`) and new dashboard parts

Same tokens as `TOKENS.md`. The hub app uses the **Counter** style: everything is bigger because staff are standing, busy and sometimes wearing gloves. Minimum tap target is **56 px**, and important buttons are 64. Put shared pieces in `packages/ui-native` with a `size="hub"` variant where that makes sense, and hub-only pieces in `apps/hub/src/components`.

## Hub app

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `HubShell` | Landscape tablet: left `HubNavRail` + main area, padding 20/24, gap 16, bg `bg.screen`. Phone: nav becomes a bottom bar and columns become tabs | all |
| `HubNavRail` | 104 wide, ink `#0E1B2C`, padding 20/10, gap 8. Items 72 tall, radius 16, icon 24 + label 13; active: marigold fill, ink text/icon, 700; inactive: `#E8EEF7`, 600 | S3x-03, S3x-05, S3x-06 |
| `HubHeader` | Title Jakarta 28/34 700 + right side: status pill (h44 radius 22, Open = leaf on leaf.tint, Offline = slate on sand), clock 18/600 tabular, avatar 44 sky.tint | S3x-03, S3x-09 |
| `StatusCounter` | 4 in a grid, gap 12. Border 2 `line.strong`, radius 16, white, padding 12/16; number 32/800 tabular + label 18/600; selected: border ink | S3x-03 |
| `OrderCard` | Border 2 `line.strong`, radius 16, white, padding 14, gap 10. Order id 20/700; meta right 15 slate; line 17. New: marigold border + `#FFF6E8` fill + "NEW · now" tag (marigold, 13/800). Priority: rose border + white-on-rose "PRIORITY" tag (H01) | S3x-03, H01 |
| `ModeTag` | h32 radius 16, 14/700; drone violet text on `#F3F1FE` + diamond; bike `#8A5300` on `#FFF6DB` + circle | S3x-03 |
| `WaitingChip` | min h32, radius 12, sand, slate 14/600 + clock icon | S3x-03 |
| `HubButton` | primary h56 radius 16 marigold 18/700 ink · outline h56 2 px ink · destructive rose + white · disabled sand + slate · XL variant h64 19/700 | all hub |
| `PackProgress` | bar h10 radius 5 sand, fill `sky` + "3 of 4 picked" 15 slate | S3x-03 |
| `PickRow` | h64 radius 14, 18 px text, checkbox 28 (leaf), shelf tag 700 radius 10 white; ticked = leaf.tint fill; current = cream + 2 px `sky.strong` border (H02) | S3x-05, H02 |
| `WeightField` | label 16/600; field h76 radius 16; value Jakarta 48/800 + "kg" 24/700; error: rose.tint fill + 3 px rose border | S3x-05 |
| `NumPad` | 3×4 grid gap 8; keys h56 radius 14, 2 px `line.strong`, 22/700; keys "." and "⌫" | S3x-05 |
| `WeightOkChip` + `PayloadBar` | chip h44 radius 22 leaf on leaf.tint + check; bar h16 radius 8, violet fill | H02 |
| `HubAlert` | radius 14–16, padding 12/14, icon 22 + 16–17/24 text; error / warning / info | S3x-01, S3x-05 |
| `CenterDialog` | width 560, radius 28, padding 28, shadow `0 24 60 rgba(14,27,44,.3)`, scrim 45%; title Jakarta 26/32 | S3x-04 |
| `ReasonRadio` | h60 radius 16, 2 px `line.strong`; selected 3 px `sky.strong` + sky.tint; radio 26 | S3x-04 |
| `HubToast` | ink, h64 radius 16, shadow, bell icon in haldi, 18/700 + 16 muted; bottom centre | S3x-03 |
| `OfflineBanner` | ink h56 radius 16, 17/600 white, wifi-off icon | S3x-09 |
| `HubEmptyState` | 140 circle illustration, Jakarta 26/32, 18/26 slate, outline button | S3x-09 |
| `CameraScanner` | dark panel radius 16; frame 300×300 with 4 marigold corners (56 px, 6 px stroke, radius 14); scan line 3 px marigold; bottom bar ink 70% with hint + "Type code instead"; `testID="camera"` | S3x-06 |
| `DroneCard` | 64 tile + name Jakarta 26 + "Bay 2 · battery 96% · idle" 16 slate; two info tiles radius 14 cream | S3x-06 |
| `StepList` | circles 32 (done leaf.tint + ✓, now marigold + number, next sand), text 17 | S3x-06–08 |
| `ResultPanel` | success: leaf.tint + 2 px leaf; error: rose.tint + 2 px rose; icon 120, title Jakarta 30–34, body 19/28 | S3x-07, S3x-08 |
| `HubLoginLayout` | left brand panel 420 ink (logo 48 marigold tile, Jakarta 30/38 slogan, 16/24 muted), right form padding 64/72; inputs h64 radius 16; code boxes 64×76 radius 16 | S3x-01, S3x-02 |

## Dashboard additions

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `HexDemandMap` | deck.gl `H3HexagonLayer` in a `MapboxOverlay` on MapLibre; fill by intensity on the O02 legend scale; tooltip (area, orders/h); `data-testid="map"` | O02 |
| `HourSlider` | Play button 44 marigold circle; hour label Jakarta 20/700; track marigold fill; legend chip "0 … 40 orders/h" | O02 |
| `TopAreasList` | rank, name, value/h right; bar h4 below each in scale colour | O02 |
| `SimulatedBadge` | h28 radius 8, `d.raised`, muted 12/700 "Simulated data" + "About this data" link to the model card | O02, S3x-10 |
| `KpiTile` | radius 12, `d.panel`, 1 px line, padding 14; label 12 muted; value 26/700 tabular | S3x-10 |
| `ForecastChart` | SVG: grid `d.line`; band sky 14% opacity; forecast dashed muted 2 px; actual dots sky r4; now line dashed; peak band marigold 8%; axis 11 muted | S3x-10 |
| `HeatGrid` | 7×24 grid, gap 3, cells h22 radius 4, colour scale = O02 legend; weekday labels 12 muted; hour labels every 3 h; hovered/selected cell 2 px `d.text` outline; text readout under it | S3x-10 |
| `StaffingCard` | radius 12, `d.raised`, padding 12; block label 12/600; "6 drones · 2 ops" 18/700; "~118 orders" 12 muted; peak block amber border + `#2B2210` | S3x-10 |
| `MetricChip` | h32 radius 16, label muted + value leaf (good) or text | S3x-10 |
| `ScopeSwitch` | segmented, h38, radius 10, selected `d.raised` | S3x-10 |
| `JobWarningBanner` | radius 12, `#2B2210` + 1 px `#FFC24D`, text `#FFE3A3`, "Run now" outline button (admins only) | S3x-11 |
| `DarkEmptyState` | 120 circle `d.raised`, Jakarta 22, 15/22 muted, primary button | S3x-11 |
