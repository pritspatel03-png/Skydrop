# S7x-04 Dashboard: ask your data + daily summary

| | |
|---|---|
| App | Ops dashboard (React + Vite, dark Night Watch; fluid page measured at 1440×900) |
| Sprint / ticket | Sprint 7 · S7-FE-03 (S7-ML-03, S7-ML-04) (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 1440 × 900 px |
| States | default |
| Design source | `docs/screens/html/S7x-04.html` |
| Reference picture | `docs/screens/reference/S7x-04.png` (2× scale) |
| Motion | S7-M9, S7-M10: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** Yesterday in one sentence, one line with the rain hold as a break, then the fleet as it is now. 142 orders, 10 late = 93% on time; hubs 58 + 56 + 28 = 142. No hourly order ticks because the API has none. The answer returns only the two hubs above 10% and points at the hold. SQL is closed and always available. A blocked question gets a safe rewrite.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Today | 96 | 19 | 57 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Ask your data | 1048 | 19 | 127 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Sat 20 Feb, 14:10 | 164 | 24 | 104 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Reads only | 1354 | 24 | 62 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Simulated data | 915 | 25 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| 93% | 96 | 60 | 185 | 111 | Jakarta | 88 | 600 | #E8EEF7 |
| on time yesterday. A rain hold at 18:10 caused 9 of the 10 late orders. | 324 | 77 | 486 | 78 | Jakarta | 30 | 600 | #E8EEF7 |
| Today | 76 | 81 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Which hubs had more than 10% late orders yesterday when it rained? | 1157 | 85 | 259 | 41 | Inter | 15 | 600 | #E8EEF7 |
| Live map | 76 | 131 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Two hubs: Navrangpura and Maninagar. Satellite had none. | 1048 | 171 | 332 | 62 | Jakarta | 24 | 600 | #E8EEF7 |
| Orders | 76 | 181 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Fri 19 Feb, 142 orders | 96 | 207 | 121 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Rain hold, 18:10 to 18:40 | 542 | 223 | 151 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Fleet and safety | 76 | 231 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| 9 orders late | 622 | 241 | 71 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Airspace | 76 | 281 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Hub | 1049 | 291 | 23 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Orders | 1171 | 291 | 39 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Late | 1219 | 291 | 24 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Late share | 1262 | 291 | 59 | 15 | Inter | 12 | 400 | #9FB0C7 |
| 06:00 | 96 | 300 | 34 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 09:00 | 230 | 300 | 34 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12:00 | 382 | 300 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 15:00 | 533 | 300 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:00 | 683 | 300 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 21:00 | 834 | 300 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 24:00 | 967 | 300 | 33 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Navrangpura | 1049 | 327 | 86 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 56 | 1191 | 327 | 18 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 7 | 1234 | 327 | 9 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 12.5% | 1370 | 327 | 45 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Demand | 76 | 346 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Stock-outs | 96 | 356 | 72 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 3, all ORS at Maninagar | 296 | 356 | 154 | 17 | Inter | 14 | 400 | #E8EEF7 |
| See stock | 934 | 356 | 66 | 17 | Inter | 14 | 600 | #8FBAFF |
| Maninagar | 1049 | 371 | 70 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 28 | 1191 | 371 | 18 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 3 | 1234 | 371 | 9 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 10.7% | 1356 | 371 | 45 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Peak time | 76 | 396 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| Delivery time error | 96 | 400 | 123 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 4.8 min on average, 82% inside the promised range | 296 | 400 | 341 | 17 | Inter | 14 | 400 | #E8EEF7 |
| See accuracy | 908 | 400 | 92 | 17 | Inter | 14 | 600 | #8FBAFF |
| Show SQL, 84 ms | 1064 | 430 | 109 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Fleet | 96 | 444 | 33 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Garud-6 is back from maintenance | 296 | 444 | 230 | 17 | Inter | 14 | 400 | #E8EEF7 |
| See fleet | 940 | 444 | 60 | 17 | Inter | 14 | 600 | #8FBAFF |
| Stock forecast | 76 | 446 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Shown on yesterday’s line, 18:10 to 18:40 | 1076 | 471 | 250 | 16 | Inter | 13 | 400 | #FFE3A3 |
| Written at 02:41 from stored numbers only. | 96 | 487 | 242 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Hub planner | 76 | 496 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| Delete the cancelled orders | 1217 | 541 | 199 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Right now, 4 of 8 drones are flying | 96 | 553 | 401 | 33 | Jakarta | 26 | 600 | #E8EEF7 |
| Drone vs bike | 76 | 561 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| I can only read data, not change it. You could ask this instead: | 1048 | 578 | 348 | 42 | Inter | 15 | 400 | #E8EEF7 |
| Delivery time accuracy | 76 | 611 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| How many orders were cancelled this week? | 1062 | 649 | 301 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Locker simulator | 76 | 661 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-1 | 125 | 713 | 50 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-3 | 238 | 713 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-4 | 351 | 713 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-7 | 466 | 713 | 52 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-2 | 580 | 713 | 52 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-8 | 694 | 713 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-5 | 808 | 713 | 52 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-6 | 922 | 713 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Which items ran out this week? | 1048 | 727 | 191 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Flying | 133 | 731 | 34 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Flying | 247 | 731 | 34 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Flying | 361 | 731 | 34 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Flying | 475 | 731 | 34 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Charging, 48% | 563 | 731 | 85 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Charging, 71% | 677 | 731 | 85 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Ready | 816 | 731 | 36 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Ready | 930 | 731 | 36 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Which drop points are slowest? | 1048 | 763 | 192 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 61 orders so far today. 58 arrived inside the promise and 3 were late. | 96 | 824 | 678 | 28 | Jakarta | 22 | 600 | #E8EEF7 |
| Ask about orders, stock or flights | 1065 | 831 | 219 | 17 | Inter | 14 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TodayLive mapOrdersFleet and safetyAirsp | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px | 0/0/0/0 |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px | 0/0/0/0 |
| Ask your data | 1024 | 0 | 416 | 900 | #111C2E | – | 0px | 0/0/0/0 |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px | 0/0/0/0 |
| Today | 12 | 68 | 48 | 46 | #24344D | – | 12px | 0/0/0/0 |
| Today | 64 | 74 | 63 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Live map | 64 | 124 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Orders | 64 | 174 | 67 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Fleet and safety | 64 | 224 | 125 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Airspace | 64 | 274 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Navrangpura56712.5% | 1048 | 314 | 368 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| – | 1262 | 332 | 100 | 8 | #5B9BFF | – | 0px 4px 4px 0px | 0/0/0/0 |
| Demand | 64 | 339 | 76 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Stock-outs3, all ORS at ManinagarSee sto | 96 | 342 | 904 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Maninagar28310.7% | 1048 | 358 | 368 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| – | 1262 | 376 | 86 | 8 | #5B9BFF | – | 0px 4px 4px 0px | 0/0/0/0 |
| Delivery time error4.8 min on average, 8 | 96 | 386 | 904 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Peak time | 64 | 389 | 86 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| FleetGarud-6 is back from maintenanceSee | 96 | 430 | 904 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Stock forecast | 64 | 439 | 115 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Hub planner | 64 | 489 | 101 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Right now | 72 | 530 | 952 | 370 | #0E192A | – | 0px | 0/0/0/0 |
| Drone vs bike | 64 | 554 | 109 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Delivery time accuracy | 64 | 604 | 168 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| How many orders were cancelled this week | 1048 | 634 | 368 | 48 | #24344D | – | 10px | 12/14/12/14 |
| Locker simulator | 64 | 654 | 129 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Which items ran out this week? | 1048 | 716 | 368 | 36 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Which drop points are slowest? | 1048 | 752 | 368 | 36 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| 61 orders so far today. 58 arrived insid | 96 | 798 | 904 | 55 | – | 1px solid #24344D | 0px | 24/0/0/0 |
| Ask about orders, stock or flights | 1048 | 812 | 368 | 56 | #0A1320 | 1px solid #5C7294 | 14px | 0/8/0/16 |
| Ask | 1367 | 820 | 40 | 40 | #FF9F1C | – | 10px | 0/0/0/0 |

## Done when

- `npm run visual -- --id S7x-04` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT7.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
