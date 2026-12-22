# Sprint 7 components

New or replaced parts only. English only. "Line" always carries data (see TYPE_ADD).

## Shared
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `Art` | 13 drawings in `illustrations/`, viewBox about 200, 2 px ink outline at every size (`vector-effect: non-scaling-stroke`), light from top left. Sizes 40–48 (lite), 56–98, 150–420. Always beside a name and strength, never instead of it | all |
| `Line` | moving: 4 px solid, straight or true route; waiting: 3 px curve, sag about 17% of the chord; planned: 2.5–3 px round dots, gap 6–9; violet on cream has a 7 px white casing; bike on cream has a 7 px `#8A5300` edge under 4 px `#FFC53D` | all |

## Customer app
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `VoicePanel` | full-bleed ink panel 390×576 from y 268; Line at y 418, 4 px marigold, max 44 px, two echoes 2 px at 40% and 22%; status 20/600 with a 10 px `#FF6B6E` dot; mic 88 px marigold at y 594; "Tap instead of hold" and "Type instead" 48 px text buttons | S7x-01 |
| `VoiceStrip` | ink band 390×84; label 15/600; 4 px marigold Line ends at a 56 px cream mic with an ink icon | S7x-01 |
| `OrderTray` | white, from the strip to the bottom edge; rows 76–92 px: art 64, name 17/700, note 14/20 slate, price 17/700 tabular, Undo 14/600 sky under the newest price; items total Jakarta 26/32; button 56 | S7x-01 |
| `PharmacistHandoff` | question 17/600 right; title Jakarta 42/46; drawing 336×212 bleeding left; leaf Line 4 px from the question to a 7 px dot by the name; leaf button 56 high, radius 16; order folds to one 56 px row | S7x-01 |
| `ArrivalHero` | "Arrives" 17/400 slate; range Jakarta 56/60, −3.5%; reason 15/24 slate | S7x-02 |
| `WaitScene` | 390×304 full-bleed drawing: hub roof, drone on its pad, slack violet Line, home. The four steps stay as a screen-reader list | S7x-02 |
| `ChargeRail` | 350×12, radius 6, track `#E9E1D3`, fill violet, 3×28 ink tick at the needed %; title Jakarta 22/28; tick label 14/600 | S7x-02 |
| `DayRail` | 350×64 for 24 h (14.6 px an hour), radius 6; open hours `#E4E0FC` with a 4 px violet Line; closed hours amber hatch; now tick 3 px ink; 14 px drone diamond at the first slot | S7x-02 |
| `ModeRow` | 366×80–88; radio 22; art 78; label 16/600; range Jakarta 22/700; selected: 2 px ink, radius 16, white | S7x-02 |

## Hub app
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `ExpiryLane` | 2 px ink top rule, name Jakarta 20/28, rule 16 slate; order Return, Discount, Move | S7x-07 |
| `ExpiryRow` (tablet) | 80 px, hairline only: art 60, name 19/700, batch line 16; Line 6 px on a shared axis 5.2 px a day; days Jakarta 44/64 (rose under 15) + date 16; action 206×60, radius 16. First row's action is marigold, the rest 2 px ink outline | S7x-07 |
| `ExpiryAxis` | rules at today, 15, 30 and 60 days through all lanes; 0–15 `#F9E6E2`, 15–30 `#F6EAD3` | S7x-07 |
| `ExpiryHero` (phone) | days Jakarta 132/132 rose; "days left" 22/600; art 150; name 22/700; action 56 marigold | S7x-08 |
| `ExpiryRow` (phone) | 64 px on a 66 px pitch: art 42, name 16/600, Line 4 px at 4.1 px a day with days 22/700 at its end, underlined text action, 48 px target | S7x-08 |
| `AddBatchSheet` | 760 high, radius 28 top; month grid 4×3, cells 85×54, gap 6; past months struck and disabled, selected ink; year stepper 48 px targets; quantity stepper 56 px; batch field 196×56; save 64 marigold and says what it saves | S7x-08 |

## Dashboard
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `OpsRail` | 72 px, three groups (now, plan, learn) with hairlines; targets 48×46; active `#24344D` + 3 px light edge; label flyout on hover and focus; expands to 200 px labels | all dashboard |
| `ToolSwitch` | Look, Draw zone, Check route; 36 high, radius 12, active `#E8EEF7` with ink text. One tool, one inspector | S7x-03 |
| `ZoneInspector` | 328 px: before / now table, times, note, other zones, fixed zones with a lock icon | S7x-03 |
| `AirspaceDock` | 212 px: altitude strip (flight at `alt_m` against `max_alt_m`) above a 00–24 time bar (`active_at`) with zone spans | S7x-03 |
| `DayLine` | 904 px for 06:00–24:00, 4 px; holds are a break with rain strokes, label 13/600 | S7x-04 |
| `FleetRow` | 8 drawings, 114 px pitch; flying ones sit higher above their shadow and carry a box; charging ones 55% with a 60×5 bar | S7x-04 |
| `AskPanel` | 416 px; question 15/600 right; answer Jakarta 24/32; table with the bar inside the row; SQL closed; blocked = plain text + safe question; input 56 docked at the bottom | S7x-04 |
| `CheckList` | rows 56 (needs a check) and 44 (clear); selected `#24344D` + 3 px rose edge; clear rows have no status | S7x-05 |
| `PinGap` | 584×300 map, two pins, slack white Line 3 px, distance 17/700 | S7x-05 |
| `ReasonBars` | reason 14, bar 8 px at 760 px per 1.0, value +0.00; base value and score as the last two rows | S7x-05 |
| `SeasonBoard` | 8 days × 24 h, 816 px (34 px an hour), rows 36, today 60; hatch = blocked, violet = open, past days 45%; two 10×44 drag handles; "Type exact hours" for keyboard | S7x-06 |
| `RoutePadRow` | 46 px; Line length = route (130 px a km); allowed solid, bike only dotted; checkbox 20 | S7x-06 |
