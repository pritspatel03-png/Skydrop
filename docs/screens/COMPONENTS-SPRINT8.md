# Sprint 8 components

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `RaceChart` | 1308 px for 0–30 min (43.6 px a minute); drone Line 5 px straight, bike Line 5 px cornered, x is always true time; drone art 124, bike art 122; bracket 2 px from finish to finish with Jakarta 32/700 | S8x-01 |
| `PairedBars` | two 8 px bars on one scale, value 14/700, difference in slate | S8x-01 |
| `TripMap` | 784×364; drone violet 4 px, bike `#FFC53D` 4 px, both on a 9 px dark casing; labels beside the lines | S8x-01 |
| `AssumptionList` | 2 columns, 46 px rows, value buttons 64×32 `#18263B`; Save turns marigold only after an edit | S8x-01 |
| `CoverageMap` | cells 0.6 km; covered: pale blue 6–19%; not covered: 5 marigold steps `#3A2A11 #5F4214 #996319 #D4841E #FFAE3D`; range is one merged 2.5 px outline (mask over 5 px strokes), today's range dotted; existing hubs solid white, new ones sky outline with a plus and the area name | S8x-02 |
| `CoverageSteps` | hub count 1–8, stepped Line 4 px `#5B9BFF`; only solved counts carry a value, others are hollow | S8x-02 |
| `RefillScene` | title Jakarta 34/39, strip art 196 bleeding right, 30-day Line 4 px: last order, today (sky), soft run-out band from `runout_from` to `runout_to`; Reorder 236×52 marigold | S8x-03 |
| `ServiceTile` | 171×104, radius 14, tinted ground, art 88–98, no border | S8x-03 |
| `RhythmRow` | 124 px: name 18/700, note 15, switch 52×32; order dots 7 px radius on one shared time axis, hollow dot = expected, sky flag = reminder day. Irregular: grey dots, dashed empty switch, disabled | S8x-03 |
| `ContactSheet` | 260 px: review items 148×104, fine ones 68×60 at 55% | S8x-04 |
| `PhotoCompare` | 760×548, radius 8, 3 px handle line + 52 px handle; Slide, Side by side, Overlay | S8x-04 |
| `PackRow` | done 60 px and slate; open row 128 px with a 64 px checkbox, art 88 and shelf code Jakarta 44/72 | S8x-05 |
| `ColdBoxScene` | insulated box art about 330 px wide on `#E4EDFB`; two 160×72 slot buttons; sky outline and check when placed | S8x-05 |
| `ChanceDots` | 100 dots, 20×5, 9.2 px, pitch 13.4; marked first; rose for the bag, sky for the box | S8x-05 |
| `HandOverBar` | says what is missing above a disabled 268×68 button; one marigold action at a time | S8x-05 |
