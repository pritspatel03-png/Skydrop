# Sprint 6 components

Same tokens as before; only new parts are listed. English only.

## Customer app

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `LabelChips` | h40 radius 20; selected 2 px `sky.strong` + `sky.tint`, text sky 15/600; else 1.5 px `#D9D3C8` | S6x-01 |
| `AddressField` | label 13/600 slate; box min-h76 radius 16, 2 px `sky.strong`, padding 12/14, 16/23 500, multi-line | S6x-01 |
| `PinMap` | 350 wide, radius 18; your pin (sky, or slate when a suggestion exists), suggested pin marigold with a pulse ring, dotted amber line 2.5 px, distance pill ink h24 radius 12 white 12/700; legend 13 slate with 10 px dots | S6x-01 |
| `PinMatchLine` | check icon 18 + 14/600 leaf "Pin matches your address" | S6x-01 |
| `DropPointCard` | standard card; locker tile 40 radius 12 leaf.tint; label 13 slate; name 15/700; walk distance 14/700 leaf | S6x-01 |
| `PinWarning` | radius 20, amber.tint, 1.5 px `#F4C46B`, padding 14; icon 20 amber; bold lead + question 15/21; 2 buttons h48: outline "My pin is right" / ink fill "Use suggested place" | S6x-01 |
| `AddressRow` | icon tile 40 radius 12 sky.tint; label 16/700 + optional "Default" chip; text 14/20 slate; drop-point line 13/600 leaf (amber when none) | S6x-01 |
| `PrivacyRow` | title 15/700 + text 14/20 slate, divided rows inside a card | S6x-02 |
| `DemoRibbon` | full width h32, violet `#7C6CF2`, white 13/700, 8 px white dot; only when DEMO_MODE; customer, hub and dashboard | S6x-02 |

## Dashboard

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `DemoNotice` | radius 12, `#1F1A4A`, 1 px violet, 13 `#D9D4FF` | S6x-03 |
| `ScenarioRow` | grid `1fr 110px 80px 92px`; name 14/700 + description 12 slate; duration 12 slate; group tag (Pitch blue / Sprint n muted); Play button h36 outline; running: row `#13233D`, marigold button "■ Running" | S6x-03 |
| `SpeedSegments` | 4 buttons h44 radius 10; selected 1 px `#5B9BFF` on `#13233D`; 16/700 | S6x-03 |
| `ResetSteps` | 18 px circles: green ✓ on `#0F2A20`; running = spinner; "Reset demo" outline rose | S6x-03 |
| `LiveLog` | rows 13 px: time 46 wide tabular slate + message; 1 px `#1B2A40` dividers | S6x-03 |
| `WeekBars` | 7 bars, max 120 px, radius 6/6/2/2, `#3A4A63`; highlighted days marigold; value 12 above, day 12 slate below | S6x-04 |
| `ReasonChip` | h28 radius 14, `#2B2210`, `#FFE3A3` 13/600 | S6x-04 |
| `ShapBar` | grid `150px 1fr 54px`; track h10 `#1B2A40`; positive marigold, negative `#5B9BFF`; value tabular | S6x-04 |
| `MetricTile` | as S5 `bigk`: label 12 slate, value 26/700 tabular, sub 12 green | S6x-05 |
| `MetricsTable` | metric / value bold / compared-with slate / source 12 slate | S6x-05 |
