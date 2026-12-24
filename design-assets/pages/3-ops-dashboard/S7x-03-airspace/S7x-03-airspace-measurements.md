# S7x-03 Dashboard: airspace, temporary zone editor, route check

| | |
|---|---|
| App | Ops dashboard (React + Vite, dark Night Watch; fluid page measured at 1440×900) |
| Sprint / ticket | Sprint 7 · S7-FE-01 (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 1440 × 900 px |
| States | default |
| Design source | `docs/screens/html/S7x-03.html` |
| Reference picture | `docs/screens/reference/S7x-03.png` (2× scale) |
| Motion | S7-M7, S7-M8: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** State: a temporary zone was just saved and one live flight planned its own way round. Route 3.6 → 4.1 km (13.9% longer), 4.6 → 5.2 min. The drawn geometry has these lengths. The altitude strip uses `alt_m` 55 against `max_alt_m` 60. Nobody steers a drone. "Approximate – verify on Digital Sky" is always visible; MapLibre draws the real map.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| VIP movement, Ashram Road | 1136 | 20 | 270 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Airspace | 96 | 21 | 83 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Red, no flying | 1017 | 24 | 80 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Look | 218 | 26 | 31 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Draw zone | 279 | 26 | 67 | 16 | Inter | 13 | 600 | #0E1B2C |
| Check route | 375 | 26 | 76 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Saved at 12:39. Garud-1 planned its own way around. | 1136 | 53 | 246 | 34 | Inter | 13 | 400 | #9FB0C7 |
| Approximate – verify on Digital Sky | 122 | 63 | 219 | 16 | Inter | 13 | 600 | #FFE3A3 |
| Sabarmati river | 560 | 74 | 33 | 88 | Inter | 12 | 400 | #E8EEF7 |
| Today | 76 | 81 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Before | 1317 | 119 | 37 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Now | 1390 | 119 | 26 | 15 | Inter | 12 | 400 | #9FB0C7 |
| VIP movement, Ashram Road | 636 | 121 | 182 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Live map | 76 | 131 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 08:00 to 14:00, no flying | 636 | 140 | 138 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Navrangpura hub | 223 | 143 | 109 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Distance | 1136 | 148 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 3.6 km | 1312 | 148 | 42 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 4.1 km | 1373 | 148 | 43 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Flight time | 1136 | 180 | 64 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 4.6 min | 1308 | 180 | 46 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 5.2 min | 1369 | 180 | 47 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Orders | 76 | 181 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Longer than straight | 1136 | 212 | 124 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 0% | 1333 | 212 | 21 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 13.9% | 1374 | 212 | 42 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Fleet and safety | 76 | 231 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Old city | 714 | 233 | 43 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Garud-1 flies around it | 201 | 243 | 139 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Energy | 1136 | 244 | 43 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 33 Wh | 1313 | 244 | 41 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 38 Wh | 1374 | 244 | 42 | 16 | Inter | 13 | 600 | #E8EEF7 |
| +0.5 km, +0.6 min | 237 | 261 | 103 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Airspace | 76 | 281 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Starts | 1136 | 291 | 33 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Ends | 1282 | 291 | 28 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Yellow, permission needed | 941 | 318 | 155 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Today 08:00 | 1146 | 322 | 79 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Today 14:00 | 1292 | 322 | 79 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Demand | 76 | 346 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Note | 1136 | 362 | 27 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Police notice, ref 4471 | 1146 | 393 | 143 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Peak time | 76 | 396 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| Stock forecast | 76 | 446 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Done | 1258 | 448 | 36 | 17 | Inter | 14 | 700 | #0E1B2C |
| Ellisbridge | 314 | 454 | 59 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Raipur Gate locker | 773 | 459 | 115 | 16 | Inter | 13 | 600 | #E8EEF7 |
| arrives 12:44 | 773 | 477 | 73 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Hub planner | 76 | 496 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| Edit shape | 1136 | 499 | 66 | 16 | Inter | 13 | 600 | #8FBAFF |
| Remove zone | 1332 | 499 | 84 | 16 | Inter | 13 | 600 | #FF8F92 |
| Other temporary zones | 1136 | 553 | 156 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Drone vs bike | 76 | 561 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Festival ground, GMDC | 1136 | 592 | 142 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 19:00–23:59 | 1335 | 592 | 81 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Kankaria lake | 897 | 608 | 76 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Delivery time accuracy | 76 | 611 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| Hospital helipad works | 1136 | 632 | 140 | 16 | Inter | 13 | 400 | #E8EEF7 |
| until Fri | 1371 | 632 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Paldi | 395 | 636 | 28 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Khokhra | 1185 | 652 | 47 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Locker simulator | 76 | 661 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| Fixed zones | 1136 | 685 | 81 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Altitude | 96 | 705 | 49 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 60 m limit here, 8 to 12 km from the airport | 847 | 708 | 241 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Garud-1 | 96 | 724 | 45 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Airport, 3 bands | 1160 | 724 | 99 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Cannot be edited | 1311 | 724 | 105 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 55 m now | 364 | 743 | 56 | 15 | Inter | 12 | 600 | #E8EEF7 |
| 0 | 190 | 786 | 8 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 1 km | 396 | 786 | 25 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 2 km | 614 | 786 | 28 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 3 km | 833 | 786 | 28 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 4 km | 1052 | 786 | 28 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12:40 now | 676 | 821 | 60 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Time | 96 | 833 | 31 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Festival ground, GMDC | 909 | 841 | 131 | 15 | Inter | 12 | 400 | #E8EEF7 |
| You draw zones. Drones plan their own routes. | 1136 | 847 | 264 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Sat 20 Feb | 96 | 852 | 61 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Simulated data | 1136 | 865 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| 00 | 190 | 870 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 04 | 332 | 870 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 08 | 482 | 870 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16 | 783 | 870 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 20 | 931 | 870 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 24 | 1073 | 870 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TodayLive mapOrdersFleet and safetyAirsp | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px | 0/0/0/0 |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px | 0/0/0/0 |
| Temporary zone | 1112 | 0 | 328 | 900 | #111C2E | – | 0px | 20/24/20/24 |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px | 0/0/0/0 |
| LookDraw zoneCheck route | 204 | 16 | 262 | 36 | #111C2E | – | 12px | 0/0/0/0 |
| Draw zone | 265 | 16 | 95 | 36 | #E8EEF7 | – | 9px | 0/14/0/14 |
| What the colours mean | 504 | 16 | 36 | 36 | #111C2E | – | 10px | 0/0/0/0 |
| Today | 64 | 74 | 63 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| BeforeNow Distance3.6 km4.1 kmFlight tim | 1136 | 106 | 280 | 161 | – | 1px solid #24344D | 0px | 8/0/0/0 |
| Live map | 64 | 124 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Distance3.6 km4.1 km | 1136 | 139 | 280 | 32 | – | 1px solid #18263B | 0px | 0/0/0/0 |
| Flight time4.6 min5.2 min | 1136 | 171 | 280 | 32 | – | 1px solid #18263B | 0px | 0/0/0/0 |
| Orders | 64 | 174 | 67 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Longer than straight0%13.9% | 1136 | 203 | 280 | 32 | – | 1px solid #18263B | 0px | 0/0/0/0 |
| Fleet and safety | 64 | 224 | 125 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Energy33 Wh38 Wh | 1136 | 235 | 280 | 32 | – | 1px solid #18263B | 0px | 0/0/0/0 |
| Airspace | 12 | 268 | 48 | 46 | #24344D | – | 12px | 0/0/0/0 |
| Airspace | 64 | 274 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Today 08:00 | 1136 | 312 | 134 | 36 | #18263B | – | 8px | 0/10/0/10 |
| Today 14:00 | 1282 | 312 | 134 | 36 | #18263B | – | 8px | 0/10/0/10 |
| Demand | 64 | 339 | 76 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Police notice, ref 4471 | 1136 | 383 | 280 | 36 | #18263B | – | 8px | 0/10/0/10 |
| Peak time | 64 | 389 | 86 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Done | 1136 | 437 | 280 | 40 | #FF9F1C | – | 10px | 0/0/0/0 |
| Stock forecast | 64 | 439 | 115 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Hub planner | 64 | 489 | 101 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Drone vs bike | 64 | 554 | 109 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Festival ground, GMDC19:00–23:59 | 1136 | 579 | 280 | 40 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Delivery time accuracy | 64 | 604 | 168 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Hospital helipad worksuntil Fri | 1136 | 619 | 280 | 40 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Locker simulator | 64 | 654 | 129 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Airport, 3 bandsCannot be edited | 1136 | 711 | 280 | 40 | – | 1px solid #24344D | 0px | 0/0/0/0 |

## Done when

- `npm run visual -- --id S7x-03` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT7.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
