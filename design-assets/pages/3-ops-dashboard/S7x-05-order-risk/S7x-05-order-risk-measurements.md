# S7x-05 Dashboard: orders with risk + reasons drawer

| | |
|---|---|
| App | Ops dashboard (React + Vite, dark Night Watch; fluid page measured at 1440×900) |
| Sprint / ticket | Sprint 7 · S7-ML-05 (prompt S7-FE-07x) (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 1440 × 900 px |
| States | default |
| Design source | `docs/screens/html/S7x-05.html` |
| Reference picture | `docs/screens/reference/S7x-05.png` (2× scale) |
| Motion | S7-M11: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** The page leads with what to do: call before dispatch. The strongest evidence is spatial, so it is a map. Reasons add to a score: 0.18 + 0.22 + 0.19 + 0.12 = 0.71. Wording is "needs a check", never "high risk". Promo-code use is not a reason. Clear orders carry no status. Phone numbers show 4 digits only.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Orders | 96 | 19 | 66 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Approximate map | 888 | 20 | 100 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Order or last 4 digits | 636 | 24 | 126 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Simulated data | 182 | 25 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Vastrapur | 983 | 49 | 55 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Address they typed | 1263 | 51 | 123 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 2 orders need a check | 96 | 75 | 262 | 33 | Jakarta | 26 | 600 | #E8EEF7 |
| Today | 76 | 81 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Live map | 76 | 131 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Pin they dropped | 994 | 141 | 107 | 16 | Inter | 13 | 600 | #E8EEF7 |
| SD-2452 | 96 | 144 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:48 | 182 | 144 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| New, ends 7781 | 242 | 144 | 102 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Vastrapur, door | 372 | 144 | 95 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 2 items | 592 | 144 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 700 | 144 | 26 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Call first | 783 | 144 | 49 | 15 | Inter | 12 | 600 | #FFB3B5 |
| 430 m apart | 1244 | 179 | 102 | 20 | Inter | 17 | 700 | #E8EEF7 |
| Orders | 76 | 181 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2446 | 96 | 200 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:21 | 182 | 200 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 2291 | 242 | 200 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Bodakdev, door | 372 | 200 | 96 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 item | 592 | 200 | 38 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 700 | 200 | 26 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Check pin | 774 | 200 | 58 | 15 | Inter | 12 | 600 | #FFB3B5 |
| Fleet and safety | 76 | 231 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| 13 clear since 20:30 | 96 | 264 | 156 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Airspace | 76 | 281 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2451 | 96 | 310 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:44 | 182 | 310 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 4410 | 242 | 310 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Iskcon Cross Road locker | 372 | 310 | 155 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 2 items | 592 | 310 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drone | 700 | 310 | 37 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Call before dispatch | 880 | 326 | 373 | 51 | Jakarta | 40 | 600 | #E8EEF7 |
| Demand | 76 | 346 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2450 | 96 | 354 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:39 | 182 | 354 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 3372 | 242 | 354 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Prahlad Nagar garden | 372 | 354 | 134 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 item | 592 | 354 | 38 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drone | 700 | 354 | 37 | 16 | Inter | 13 | 400 | #E8EEF7 |
| SD-2452, 2 items, demo payment. Customer ends 7781, placed at 21:48. | 880 | 384 | 491 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Peak time | 76 | 396 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2449 | 96 | 398 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:33 | 182 | 398 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 9013 | 242 | 398 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Satellite, door | 372 | 398 | 84 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 4 items | 592 | 398 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 700 | 398 | 26 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Why it was picked | 880 | 431 | 123 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SD-2448 | 96 | 442 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:30 | 182 | 442 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 1186 | 242 | 442 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Raipur Gate locker | 372 | 442 | 113 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 item | 592 | 442 | 38 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drone | 700 | 442 | 37 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Stock forecast | 76 | 446 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| First order from this phone | 880 | 472 | 176 | 17 | Inter | 14 | 400 | #E8EEF7 |
| +0.22 | 1376 | 472 | 40 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SD-2447 | 96 | 486 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:26 | 182 | 486 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 5520 | 242 | 486 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Maninagar, door | 372 | 486 | 100 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 3 items | 592 | 486 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 700 | 486 | 26 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Hub planner | 76 | 496 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| Pin 430 m from the typed address | 880 | 516 | 226 | 17 | Inter | 14 | 400 | #E8EEF7 |
| +0.19 | 1376 | 516 | 40 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SD-2445 | 96 | 530 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:17 | 182 | 530 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 7044 | 242 | 530 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Iskcon Cross Road locker | 372 | 530 | 155 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 2 items | 592 | 530 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drone | 700 | 530 | 37 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Placed late, 21:48 | 880 | 560 | 117 | 17 | Inter | 14 | 400 | #E8EEF7 |
| +0.12 | 1376 | 560 | 40 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Drone vs bike | 76 | 561 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2444 | 96 | 574 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:09 | 182 | 574 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 6631 | 242 | 574 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Navrangpura, door | 372 | 574 | 115 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 item | 592 | 574 | 38 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 700 | 574 | 26 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Every order starts at | 880 | 604 | 134 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 0.18 | 1385 | 604 | 31 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Delivery time accuracy | 76 | 611 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2443 | 96 | 618 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 21:02 | 182 | 618 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 2958 | 242 | 618 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Prahlad Nagar garden | 372 | 618 | 134 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 2 items | 592 | 618 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drone | 700 | 618 | 37 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Score | 880 | 648 | 39 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 0.71 | 1385 | 648 | 31 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Locker simulator | 76 | 661 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2442 | 96 | 662 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 20:58 | 182 | 662 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 8820 | 242 | 662 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Paldi, door | 372 | 662 | 65 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 5 items | 592 | 662 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 700 | 662 | 26 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Ask: is the address right, and will someone be there? | 880 | 695 | 374 | 19 | Inter | 15 | 400 | #E8EEF7 |
| SD-2441 | 96 | 706 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 20:51 | 182 | 706 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 3107 | 242 | 706 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Kankaria locker | 372 | 706 | 95 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 item | 592 | 706 | 38 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drone | 700 | 706 | 37 | 16 | Inter | 13 | 400 | #E8EEF7 |
| SD-2440 | 96 | 750 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 20:44 | 182 | 750 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 4495 | 242 | 750 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Satellite, door | 372 | 750 | 84 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 2 items | 592 | 750 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 700 | 750 | 26 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Call customer | 1011 | 776 | 108 | 20 | Inter | 16 | 700 | #0E1B2C |
| Mark confirmed | 1266 | 776 | 116 | 19 | Inter | 15 | 600 | #E8EEF7 |
| SD-2439 | 96 | 794 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 20:40 | 182 | 794 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 9378 | 242 | 794 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Iskcon Cross Road locker | 372 | 794 | 155 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 item | 592 | 794 | 38 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drone | 700 | 794 | 37 | 16 | Inter | 13 | 400 | #E8EEF7 |
| A check, not a block. Nothing is cancelled automatically. | 880 | 831 | 346 | 16 | Inter | 13 | 400 | #9FB0C7 |
| SD-2438 | 96 | 838 | 60 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 20:33 | 182 | 838 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ends 1264 | 242 | 838 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Vastrapur, door | 372 | 838 | 95 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 3 items | 592 | 838 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Bike | 700 | 838 | 26 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Model risk_v1, trained on simulated orders | 880 | 853 | 237 | 15 | Inter | 12 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TodayLive mapOrdersFleet and safetyAirsp | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px | 0/0/0/0 |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px | 0/0/0/0 |
| Order SD-2452 | 856 | 0 | 584 | 900 | #111C2E | – | 0px | 0/0/0/0 |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px | 0/0/0/0 |
| Approximate map | 880 | 16 | 116 | 24 | #0C1626 | – | 6px | 3/8/3/8 |
| Today | 64 | 74 | 63 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Live map | 64 | 124 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| SD-245221:48New, ends 7781Vastrapur, doo | 72 | 124 | 784 | 56 | #24344D | – | 0px | 0/0/0/0 |
| Orders | 12 | 168 | 48 | 46 | #24344D | – | 12px | 0/0/0/0 |
| Orders | 64 | 174 | 67 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Fleet and safety | 64 | 224 | 125 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Airspace | 64 | 274 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Demand | 64 | 339 | 76 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Peak time | 64 | 389 | 86 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Stock forecast | 64 | 439 | 115 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| First order from this phone+0.22 | 880 | 458 | 536 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| – | 1130 | 477 | 167 | 8 | #9FB0C7 | – | 0px 4px 4px 0px | 0/0/0/0 |
| Hub planner | 64 | 489 | 101 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Pin 430 m from the typed address+0.19 | 880 | 502 | 536 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| – | 1130 | 521 | 144 | 8 | #9FB0C7 | – | 0px 4px 4px 0px | 0/0/0/0 |
| Placed late, 21:48+0.12 | 880 | 546 | 536 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Drone vs bike | 64 | 554 | 109 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| – | 1130 | 565 | 91 | 8 | #9FB0C7 | – | 0px 4px 4px 0px | 0/0/0/0 |
| Every order starts at0.18 | 880 | 590 | 536 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Delivery time accuracy | 64 | 604 | 168 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| – | 1130 | 609 | 137 | 8 | #4A5F7F | – | 0px 4px 4px 0px | 0/0/0/0 |
| Score0.71 | 880 | 634 | 536 | 44 | – | 1px solid #5C7294 | 0px | 0/0/0/0 |
| Locker simulator | 64 | 654 | 129 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Call customer | 880 | 760 | 340 | 52 | #FF9F1C | – | 12px | 0/0/0/0 |
| Mark confirmed | 1232 | 760 | 184 | 52 | – | 1px solid #3A4E6C | 12px | 0/14/0/14 |

## Done when

- `npm run visual -- --id S7x-05` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT7.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
