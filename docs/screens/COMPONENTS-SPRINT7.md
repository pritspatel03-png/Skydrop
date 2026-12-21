# Sprint 7 components

Same tokens; only new parts. English only.

## Customer app
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `ChatBubble` | user: ink, radius 20/20/6/20, white 15/21; assistant: white + 1 px `#ECE8E1`, radius 20/20/20/6; max 82% width; padding 10/14 | S7x-01 |
| `Waveform` | 13 bars 3 px wide, 2 px gap, radius 1.5, marigold (live) / haldi `#FFC53D` (sent) | S7x-01 |
| `HoldToTalk` | 84 px circle marigold (idle) / rose (recording) with pulse ring; compact 56 px next to the text field | S7x-01 |
| `CartStrip` | chips h36 radius 18: added = leaf.tint + ✓, pending = `#EFEAE1` | S7x-01 |
| `PharmacistHandoff` | h48 radius 24 leaf fill, white 15/700, chat icon; sub-line 12 slate | S7x-01 |
| `BatteryWaitCard` | radius 20 violet.tint `#F3F1FE`, battery icon 28, title 15/700 + 14/20 text | S7x-02 |
| `ProgressStepper4` | 4 segments h6 radius 3 (done leaf, current marigold, next `#EFEAE1`) + labels 12 | S7x-02 |
| `KiteBanner` | like SafetyBanner with a kite icon | S7x-02 |

## Hub app
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `ExpiryRow` (tablet) | 2 px border radius 16, padding 12/16; name 18/700; meta 14 slate; days chip h32 (amber ≥15 days, rose < 15); action h52 outline | S7x-07 |
| `ExpiryCard` (phone) | radius 16, padding 12, action h48 full width | S7x-08 |
| `WasteAvoidedChip` | h36 (tablet) / h28 (phone) leaf.tint, leaf 700 | S7x-07, S7x-08 |
| `AddBatchSheet` | fields h56 radius 14; past date = rose border + 13 rose message; save disabled until valid | S7x-08 |

## Dashboard
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `ZoneLegend` | bottom-left card: red / yellow / hatched temporary / lock = seed | S7x-03 |
| `ZoneForm` | panel 360: name, starts/ends, note; affected-flights box `#13233D` | S7x-03 |
| `RouteCheck` | 2×2 stat tiles `#18263B` | S7x-03 |
| `CopilotPanel` | 500 wide right panel: question box with `#5B9BFF` border, suggestion chips h30, answer text, table, bars, SQL `<details>` mono 12 on `#0A1320`, blocked box rose | S7x-04 |
| `DailySummaryCard` | headline 18/700; 3–5 bullets 14/22; number chips | S7x-04 |
| `RiskChip` | High rose / Medium amber / Low green (dark tag style) | S7x-05 |
| `RiskDrawer` | 420 wide; SHAP bars (ShapBar); suggestion box amber; model note 12 | S7x-05 |
| `KiteModeCard` | switch pill, date fields, blocked hours, allowed drop points checklist, message, Preview / Save | S7x-06 |
