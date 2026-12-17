# Sprint 4 components

Same tokens and Counter style as Sprint 3. Reuse the existing components first; this lists only what's new or changed.

## Hub app (stock)

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `HubNavRail` + `NavBadge` | Adds a 4th item "Stock". Badge 20×20 radius 10, rose fill, white 11/800, top 8 / right 18; pops when the count changes (S4-M1) | S4x-01–04 |
| `InventoryTable` | 2 px `line.strong` border, radius 16, white. Header row cream, 14/700 slate, h44. Rows h68, 17 px, no wrapping; product name 700 + "Shelf A3" 14 slate under it; numbers tabular; selected row `sky.tint` | S4x-01 |
| `RiskTag` | h28 (32 in dialogs), radius 14, 13–14/700, icon 12. OK = leaf on leaf.tint + check. Low = amber on amber.tint + triangle. Stock-out risk = rose on rose.tint + circle-! | S4x-01, S4x-02 |
| `AiSuggestion` | Violet 15/600 "AI: restock 60 by today" with a 14 px sparkle icon `#7C6CF2` | S4x-01 |
| `SelectCheckbox` | 28 px, accent `sky.strong`; only on rows with a suggestion | S4x-01 |
| `SelectionBar` | h72, radius 16, ink; text 18/600 white; Clear = outline white h48; main = marigold h56 (S4-M2) | S4x-01 |
| `HubToggle` | h56, radius 16, 2 px border (ink when on); switch 44×26 sky when on | S4x-01 |
| `StockStepper` | h72, radius 18, 2 px border; − / + 80 wide on cream; value Jakarta 36/800 | S4x-02 |
| `ReasonOption` | min h64, radius 16, title 18/700 + help 14 slate; selected 3 px `sky.strong` + sky.tint | S4x-02 |
| `StatTiles` | 3 tiles radius 14 cream, label 14 slate, value 22/700; a positive change in leaf | S4x-02 |
| `RestockRow` | 2 px border radius 16, padding 14/16; name 19/700, why-line 15 slate; "by today" 15 slate; stepper h56 (± in packs of 5) | S4x-03 |
| `AiExplainCard` | radius 16, `#F3F1FE`, sparkle 22 + 16/24 text | S4x-03 |
| `RequestCard` + `RequestStatus` | 2 px border radius 16, padding 16; id 20/700; status chip h30 radius 15: Submitted sky / Approved violet / Received leaf / Cancelled slate | S4x-04 |
| `HubToast` (warning) | Same as Sprint 3 toast, triangle icon in haldi, "View" link in haldi | S4x-04 |

## Dashboard

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `DronesSwitch` | h52 radius 26. ON: violet border, `#1F1A4A` fill, track `#7C6CF2`. OFF: amber border `#FFC24D`, `#2B2210` fill, track `d.line`. Label 16/700 "Drones ON/OFF"; knob 24 | O01, S4x-06, S4x-07 |
| `ConfirmDialogDark` | width 480, radius 20, `d.panel`, padding 24; title Jakarta 22; impact box `d.raised` radius 12; reason select h44; buttons h48 (outline / marigold) | S4x-07 |
| `ModeBanner` | h48 radius 24, `#2B2210` + 1 px amber, text `#FFE3A3`, bold amber lead | S4x-06 |
| `DispatchPanel` | width 340, `d.panel`, radius 16, padding 14; tabs h34 on `d.bg` (selected `d.raised`); donut 120 (stroke 16; Drone `#9D90FF`, Bike `#FFC53D`, Walk `#34D3A0`), total 22/800; comparison table (SkyDrop AI bold vs Nearest rider muted) | S4x-06, S4x-07 |
| `RiderList` | rows: avatar 32 haldi tint, name 14/700, status (On route leaf / At hub / Break muted), orders 12 muted, deliveries today right | S4x-07 |
| `RiderRoute` + `StopBadge` | haldi 4 px route; stop badge 30 circle, `d.bg` fill, 3 px haldi stroke, number 14/800; rider marker 26 haldi circle with dark stroke | S4x-06 |
| `ZoneLayer` | red fill 16% + 2 px dashed `#FF6B6E` outline + label 13/700; app version rose 12% + dashed rose | S4x-06, S4x-08, C12 |
| `MovedOrderCard` | the live-order card with a 1 px amber border while "Moved from drone" | S4x-06 |
| `StockTable` | header 12/600 muted; rows h46, 14 px; "Lasts" bold (rose when at risk); risk tags dark; sortable headers show ↑/↓ | S4x-05 |
| `BarList` | rows h26: label 13 (ellipsis) · bar track `d.raised` h12 radius 6 with fill `d.link` · value 13 tabular | S4x-05 |
| `MetricChip` / `ExportButton` | as Sprint 3; Export = outline `d.link` h40 | S4x-05 |

## Customer app

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `UnavailablePin` | 26–32 circle, `line.strong` fill, white 3 px stroke, slate ×; label chip "Not available" slate fill white 13/600 | S4x-08 |
| `NeutralAlert` | sand fill radius 16, ban icon 18 slate, text 14/20 ink with bold lead | S4x-08 |
| `AlternativeRow` | 1.5 px `line.card` radius 20, padding 12/14, locker tile 36 walk-mint, distance right 13 slate | S4x-08 |
| `ModeChip` (bike) | as the drone chip, with a haldi circle and `#8A5300` stroke | S4x-09 |
| `BikeRoute` + stop numbers | haldi 5 px route, round joins; stops 12–14 circles: the customer's stop is sky-filled with a white number, others white with an `#8A5300` number | S4x-09 |
| `ModeReasonCard` | `#FFF6DB` radius 16, haldi circle 18, 14/20 text with bold lead | S4x-09 |
| `StatusStepper` (bike labels) | same component; for bike the 3rd step reads "On the way" instead of "In flight" | S4x-09 |
