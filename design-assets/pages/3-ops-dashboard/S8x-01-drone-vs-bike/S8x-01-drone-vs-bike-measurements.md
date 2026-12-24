# S8x-01 Dashboard: drone vs bike

| | |
|---|---|
| App | Ops dashboard (React + Vite, dark Night Watch; fluid page measured at 1440×900) |
| Sprint / ticket | Sprint 8 · S8-FE-01 (S8-BE-01) (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 1440 × 900 px |
| States | default |
| Design source | `docs/screens/html/S8x-01.html` |
| Reference picture | `docs/screens/reference/S8x-01.png` (2× scale) |
| Motion | S8-M1: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** One clock for both: 10.8 against 29.4 min. Costs use the S8-BE-01 formula: averages ₹36.95 and ₹54.75, CO₂ 11.1 and 206.5 g for 3.7 and 5.9 km. Sample trip 4.1 km / 9.2 min / ₹37.02 against 6.3 km / 27.0 min / ₹55.75. If an edit makes the bike cheaper the page must say so just as loudly. No marigold until an assumption is edited.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Drone vs bike | 96 | 19 | 125 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| November 2026 | 1200 | 24 | 102 | 16 | Inter | 13 | 600 | #E8EEF7 |
| All hubs | 1343 | 24 | 51 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Simulated data | 244 | 25 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| The drone gets there while the bike is still in traffic | 96 | 62 | 899 | 51 | Jakarta | 40 | 600 | #E8EEF7 |
| Today | 76 | 81 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Faster on 94.2% of 3,120 delivered orders. The averages below are drawn on one clock. | 96 | 117 | 623 | 19 | Inter | 15 | 400 | #9FB0C7 |
| Replay | 1375 | 124 | 41 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Live map | 76 | 131 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 18.6 min sooner | 856 | 162 | 232 | 40 | Jakarta | 32 | 700 | #E8EEF7 |
| Orders | 76 | 181 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Drone, 10.8 min | 96 | 213 | 112 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Fleet and safety | 76 | 231 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Airspace | 76 | 281 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Bike, 29.4 min | 96 | 297 | 103 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Demand | 76 | 346 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Order leaves | 96 | 390 | 72 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 5 min | 298 | 390 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10 min | 514 | 390 | 36 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 15 min | 732 | 390 | 36 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 20 min | 949 | 390 | 39 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 25 min | 1167 | 390 | 38 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 30 min | 1365 | 390 | 39 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Peak time | 76 | 396 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| Cost of one delivery | 96 | 429 | 136 | 17 | Inter | 14 | 600 | #E8EEF7 |
| CO₂ of one delivery | 796 | 429 | 132 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Stock forecast | 76 | 446 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Drone | 96 | 451 | 40 | 17 | Inter | 14 | 400 | #9FB0C7 |
| ₹36.95 | 367 | 451 | 48 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Drone | 796 | 451 | 40 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 11.1 g | 881 | 451 | 44 | 17 | Inter | 14 | 700 | #E8EEF7 |
| ₹17.80 less by drone | 566 | 461 | 124 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 195.4 g less by drone | 1266 | 461 | 131 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 96 | 475 | 28 | 17 | Inter | 14 | 400 | #9FB0C7 |
| ₹54.75 | 465 | 475 | 48 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Bike | 796 | 475 | 28 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 206.5 g | 1174 | 475 | 53 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Hub planner | 76 | 496 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| What we assumed | 888 | 541 | 169 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Sample trip at 19:00. Drone ₹37.02, bike ₹55.75 | 96 | 545 | 288 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Version 4, tap a value to change it | 1224 | 546 | 192 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Drone vs bike | 76 | 561 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Sabarmati river | 427 | 563 | 30 | 88 | Inter | 12 | 400 | #E8EEF7 |
| Navrangpura hub | 179 | 577 | 109 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Drone, each flight | 888 | 596 | 109 | 16 | Inter | 13 | 400 | #E8EEF7 |
| ₹15 | 1098 | 596 | 24 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Bike, each delivery | 1172 | 596 | 116 | 16 | Inter | 13 | 400 | #E8EEF7 |
| ₹40 | 1382 | 596 | 24 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Delivery time accuracy | 76 | 611 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| Drone, each km | 888 | 642 | 97 | 16 | Inter | 13 | 400 | #E8EEF7 |
| ₹3.50 | 1086 | 642 | 36 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Bike, each km | 1172 | 642 | 86 | 16 | Inter | 13 | 400 | #E8EEF7 |
| ₹2.50 | 1370 | 642 | 36 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Old city | 520 | 651 | 43 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Locker simulator | 76 | 661 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| 4.1 km, 9.2 min | 432 | 673 | 100 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Operator, each hour | 888 | 688 | 123 | 16 | Inter | 13 | 400 | #E8EEF7 |
| ₹250 | 1089 | 688 | 33 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Drone CO₂, each km | 1172 | 688 | 125 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 3 g | 1386 | 688 | 20 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Drones for one operator | 888 | 734 | 147 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 5 | 1114 | 734 | 8 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Bike CO₂, each km | 1172 | 734 | 114 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 35 g | 1378 | 734 | 28 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 6.3 km, 27.0 min | 142 | 766 | 110 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Average trip: drone 3.7 km, bike 5.9 km. Drone time adds 2 min for takeoff and landing and 0.5 min to lower the box. | 888 | 781 | 480 | 36 | Inter | 13 | 400 | #9FB0C7 |
| Bike route from OpenRouteService, times the traffic factor (1.6 at 19:00), plus 3 min to park. All costs are team estimates. | 888 | 829 | 524 | 36 | Inter | 13 | 400 | #9FB0C7 |
| Kankaria Gate locker | 580 | 837 | 130 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Kankaria | 689 | 862 | 50 | 15 | Inter | 12 | 400 | #E8EEF7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TodayLive mapOrdersFleet and safetyAirsp | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px | 0/0/0/0 |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px | 0/0/0/0 |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px | 0/0/0/0 |
| Today | 64 | 74 | 63 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Live map | 64 | 124 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Orders | 64 | 174 | 67 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Fleet and safety | 64 | 224 | 125 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Airspace | 64 | 274 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Demand | 64 | 339 | 76 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Peak time | 64 | 389 | 86 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Stock forecast | 64 | 439 | 115 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| – | 152 | 456 | 203 | 8 | #A99DFF | – | 0px 4px 4px 0px | 0/0/0/0 |
| – | 852 | 456 | 17 | 8 | #A99DFF | – | 0px 4px 4px 0px | 0/0/0/0 |
| – | 152 | 480 | 301 | 8 | #FFC53D | – | 0px 4px 4px 0px | 0/0/0/0 |
| – | 852 | 480 | 310 | 8 | #FFC53D | – | 0px 4px 4px 0px | 0/0/0/0 |
| Hub planner | 64 | 489 | 101 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Sample trip at 19:00. Drone ₹37.02, bike | 72 | 536 | 326 | 34 | #0A1320 | – | 0px | 8/14/8/24 |
| Drone vs bike | 12 | 548 | 48 | 46 | #24344D | – | 12px | 0/0/0/0 |
| Drone vs bike | 64 | 554 | 109 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Drone, each flight₹15 | 888 | 580 | 244 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Bike, each delivery₹40 | 1172 | 580 | 244 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Change Drone, each flight | 1068 | 588 | 64 | 32 | #18263B | – | 8px | 0/10/0/10 |
| Change Bike, each delivery | 1352 | 588 | 64 | 32 | #18263B | – | 8px | 0/10/0/10 |
| Delivery time accuracy | 64 | 604 | 168 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Drone, each km₹3.50 | 888 | 626 | 244 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Bike, each km₹2.50 | 1172 | 626 | 244 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Change Drone, each km | 1068 | 634 | 64 | 32 | #18263B | – | 8px | 0/10/0/10 |
| Change Bike, each km | 1352 | 634 | 64 | 32 | #18263B | – | 8px | 0/10/0/10 |
| Locker simulator | 64 | 654 | 129 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Operator, each hour₹250 | 888 | 672 | 244 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Drone CO₂, each km3 g | 1172 | 672 | 244 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Change Operator, each hour | 1068 | 680 | 64 | 32 | #18263B | – | 8px | 0/10/0/10 |
| Change Drone CO₂, each km | 1352 | 680 | 64 | 32 | #18263B | – | 8px | 0/10/0/10 |
| Drones for one operator5 | 888 | 718 | 244 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Bike CO₂, each km35 g | 1172 | 718 | 244 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Change Drones for one operator | 1068 | 726 | 64 | 32 | #18263B | – | 8px | 0/10/0/10 |
| Change Bike CO₂, each km | 1352 | 726 | 64 | 32 | #18263B | – | 8px | 0/10/0/10 |
| Average trip: drone 3.7 km, bike 5.9 km. | 888 | 764 | 528 | 103 | – | 1px solid #24344D | 0px | 14/0/0/0 |

## Done when

- `npm run visual -- --id S8x-01` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT8.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
