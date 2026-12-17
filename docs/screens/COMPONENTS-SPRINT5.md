# Sprint 5 components

Same tokens as before. Reuse first; only new or changed parts are listed here. **All copy is English only** (see `docs/ENGLISH-ONLY.md`).

## Customer app

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `PaymentOption` | radius 20, padding 14; selected: 2 px `sky.strong` + `sky.tint`; radio 22; title 16/700; help 14 slate; card icon 40×28 ink with a marigold bar | S5x-01 |
| `TestModeChip` | h24 radius 12, amber on amber.tint, 12/700 "Test mode · no real money" | S5x-01 |
| `PaymentWaiting` | ring 96 (track `sky.tint` 8 px, arc `sky.strong`); title Jakarta 24/700; body 15/22 slate, max 290 wide | S5x-01 |
| `ErrorCard` | radius 20, rose.tint, padding 14, error icon 18, bold lead + text 15/22 rose | S5x-01, S5x-03 |
| `PrescriptionDrop` | 2 px dashed `sky.strong`, radius 20, sky.tint, padding 16; icon tile 44 white; two outline buttons h48 radius 24 (camera / file) | S5x-02 |
| `RxChip` | h22 radius 11, amber.tint, amber 12/700 "Rx" | S5x-02, S5x-03 |
| `ScanThumb` | image 240×320 radius 12, `object-fit: cover`; scan line 3 px `sky.strong` with glow (S5-M2) | S5x-02 |
| `ReadMedicineRow` | name 15/700, dose 13 slate; status chip h24: Found (leaf) / Pharmacist will check (amber) | S5x-02 |
| `NoAdviceNote` | radius 16, `#EFEAE1`, 13/19 | S5x-02 |
| `ApprovedBanner` | radius 16, leaf.tint, check icon 18, 14/20 | S5x-03 |
| `GenericOffer` | 2 px leaf border radius 20, padding 14; "Save 78%" chip h26 leaf; two compare tiles radius 12 (brand cream / generic leaf.tint); buttons h44: outline "Keep brand", leaf fill "Switch · save ₹145" | S5x-03 |
| `SafetyBanner` | radius 20, amber.tint, 1.5 px `#F4C46B`, wind icon 22 amber, title 15/700 + text 14/20 | S5x-04 |
| `ModeCompare` | two options flex 1, radius 18; selected = mode colour 2 px + tint; mode label 15/700 + marker; time 18/700 tabular; sub 12 slate ("Autonomous drone" / "Rider") | S5x-04 |
| `EtaRangeBar` | track h10 radius 5 `#EFEAE1`; band `#DCD6FB`; marker 4×18 violet; labels 12 slate (now · most likely · latest) | S5x-05 |
| `UpdatedPill` | h44 radius 14 ink, haldi dot, 14 white | S5x-05 |
| `WhySheet` | standard sheet; title Jakarta 22; rows: icon tile 36 radius 10 + title 15/700 + sub 13 + time 14/700 | S5x-05 |
| `ModeChip` (drone) | now reads "Drone Garud-3 · autonomous" | S5x-05 |

## Hub app (pharmacist)

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `HubNavRail` | adds a 5th item "Rx" with badge (pending count) | S5x-06, S5x-07 |
| `RxQueueCard` | 2 px border radius 16 (selected 3 px `sky.strong`), padding 14/16; thumb 56×72 radius 12; id 19/700, meta 15 slate; `ConfidenceChip`; chevron | S5x-06 |
| `ConfidenceChip` | h28 radius 14, 14/800 tabular. ≥85% leaf, 60–84% amber, <60% rose | S5x-06, S5x-07 |
| `BlockedChip` | h32 radius 16, rose.tint, rose 14/700 "⛔ Schedule X – blocked" | S5x-06 |
| `RxPhotoViewer` | 430 wide, radius 16, pinch zoom + rotate; buttons 52 square radius 14, ink 85% | S5x-07 |
| `ExtractedLine` | 2 px border radius 16, padding 12/14; "Read: “…”" 14 italic slate; medicine search field h52 radius 14; qty box 96×52; low confidence (<0.6): 3 px `#E0A33A` border + `#FFF8EB` fill + amber field border | S5x-07 |
| `GenericToggle` | switch 44×26 leaf + 15 px text, saving in leaf 700 | S5x-07 |
| `ReviewActions` | reg. no. input 120×52 (remembered per user); Need info / Reject (rose outline) / Approve (marigold) h56, no wrapping | S5x-07 |

## Dashboard

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `StatusTag` (dark) | h24 radius 12, 12/700. Autonomous (violet on `#1F1A4A`), Held (amber), Charging (slate on `#18263B`), Maintenance (rose), Healthy (green) | S5x-08 |
| `BatteryBar` | 48×10 radius 5 on `d.line`; ≥50 green, ≥25 amber, else rose + % tabular | S5x-08 |
| `WeatherCard` | rows: label slate / value 700 tabular (rose when over limit) / "limit X" 12 | S5x-08 |
| `HoldCard` | `d.raised` radius 12, padding 12; auto holds: amber border + "Auto" tag; manual: "Remove" outline button | S5x-08 |
| `KiteModeSwitch` | h40 radius 20 pill with a 44×26 switch | S5x-08 |
| `DronePanel` | 340 wide, radius 16, 2×2 stat tiles, autonomy note `#13233D`, 4 override buttons h56 radius 12 (Emergency land rose) | S5x-09 |
| `DangerDialog` | like ConfirmDialogDark but with a 1 px rose border; required reason textarea; disabled confirm until valid | S5x-09 |
| `ReassignDrawer` | 420 wide right drawer; tabs Reassign / Hold / Release; drone options radius 12 (unavailable at 55% with an amber reason) | S5x-11 |
| `AccuracyChart` | SVG line chart, AI solid `#5B9BFF` 3 px vs baseline dashed `#9FB0C7`; grid `#1B2A40` | S5x-10 |
| `LegBars` | paired bars: AI `#5B9BFF` over baseline `#3A4A63`, h10 radius 5 | S5x-10 |
