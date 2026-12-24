# RO-02 LiveMap

| | |
|---|---|
| App | Ops dashboard, 1440×900 |
| Tickets it restyles | S2-FE-05, S2-FE-07 |
| Replaces designs | O01, O04 |
| States | default |
| Design source | `docs/screens/html/RO-02.html` |
| Reference | `docs/screens/reference/RO-02.png` (2×) |

**Notes:** Sat 20 Feb, 18:04. Sentence, map, then every open order against its promise on one clock. 99 orders so far = 84 delivered + 1 cancelled + 14 open. SD-2407 waits because Maninagar is on hold until 19:00, so the one marigold action gives it to Sunil. Every vehicle and state has its own shape. The selected drone (Garud-1) opens a small card. Hub filter and trend stay as in S2-FE-07.

## Drawings on this page

- default: `marker-drone-flying`, `marker-drone-returning`, `marker-drone-charging`, `marker-drone-held`, `marker-drone-ready`, `marker-bike`, `marker-walk`, `marker-hub`, `marker-hub-held`, `marker-locker`, `marker-desk`, `marker-garden`, `marker-unavailable`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- ops/orders: promise_from, promise_to, eta_at, vehicle {type, id, name}, stop_index, stop_count
- riders with names and remaining route polyline
- drop points: type (locker | desk | garden), available, closed_reason
- holds joined to orders: blocked_by_hold_id
- suggestion: rider_id, eta_from, eta_to for a blocked order

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Live map | 96 | 19 | 83 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Will they arrive when we said? | 1000 | 19 | 276 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Simulated data | 195 | 24 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Sat 20 Feb, 18:04, updated 2 s ago | 295 | 24 | 217 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drones on | 825 | 25 | 69 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 99 orders today, 84 delivered, 80 inside the promise. | 1000 | 49 | 350 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 13 of 14 open orders are on time. SD-2407 has no pad to leave from. | 96 | 55 | 838 | 34 | Jakarta | 27 | 600 | #E8EEF7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| Bar | 1000 | 93 | 21 | 16 | Inter | 13 | 600 | #E8EEF7 |
| what we promised | 1028 | 93 | 113 | 16 | Inter | 13 | 400 | #9FB0C7 |
| when it should arrive | 1194 | 93 | 128 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| 17:50 | 1151 | 130 | 29 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:20 | 1313 | 130 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:30 | 1368 | 130 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:04 | 1225 | 131 | 33 | 15 | Inter | 12 | 700 | #E8EEF7 |
| Approximate – verify on Digital Sky | 122 | 135 | 219 | 16 | Inter | 13 | 600 | #FFE3A3 |
| SD-2407 | 1032 | 160 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| no arrival yet | 1306 | 169 | 76 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Garud-8, held | 1032 | 176 | 79 | 15 | Inter | 12 | 400 | #C7D3E6 |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2398 | 1032 | 197 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Sana, at the desk | 1032 | 213 | 98 | 15 | Inter | 12 | 400 | #9FB0C7 |
| 1 | 582 | 216 | 5 | 15 | Inter | 12 | 700 | #E8EEF7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2399 | 1032 | 234 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Rakesh, stop 1 of 1 | 1032 | 250 | 104 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Garud-3, empty | 357 | 265 | 100 | 16 | Inter | 13 | 600 | #E8EEF7 |
| SD-2409 | 1032 | 271 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Red, no flying | 873 | 276 | 80 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Imran | 590 | 281 | 33 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Garud-1, flying | 1032 | 287 | 83 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Kabir | 483 | 304 | 31 | 15 | Inter | 12 | 600 | #E8EEF7 |
| SD-2403 | 1032 | 308 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Sana | 176 | 321 | 29 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Imran, stop 1 of 3 | 1032 | 324 | 98 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Rakesh | 137 | 334 | 42 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Navrangpura hub | 529 | 345 | 109 | 16 | Inter | 13 | 600 | #E8EEF7 |
| SD-2411 | 1032 | 345 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Vastrapur | 239 | 360 | 55 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Garud-4, flying | 1032 | 361 | 86 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Garud-2 charging, Garud-5 ready | 529 | 363 | 190 | 15 | Inter | 12 | 400 | #E8EEF7 |
| SD-2400 | 1032 | 382 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Old city | 716 | 396 | 43 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Neel, stop 1 of 2 | 1032 | 398 | 91 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Garud-1, autonomous | 705 | 410 | 164 | 19 | Inter | 15 | 700 | #E8EEF7 |
| SD-2404 | 1032 | 419 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SD-2409, lands 18:06 | 705 | 432 | 141 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Kabir, on foot | 1032 | 435 | 76 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| 55 m high, 13 m/s, 66% charged | 705 | 451 | 203 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Satellite hub | 294 | 453 | 78 | 16 | Inter | 13 | 600 | #E8EEF7 |
| SD-2402 | 1032 | 456 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Garud-7 ready | 294 | 471 | 82 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Ellisbridge | 436 | 472 | 59 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Hiral, stop 1 of 1 | 1032 | 472 | 89 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Pause, return or land | 705 | 473 | 131 | 16 | Inter | 13 | 600 | #8FBAFF |
| 2 | 548 | 476 | 8 | 15 | Inter | 12 | 700 | #E8EEF7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-4 | 103 | 485 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| SD-2405 | 1032 | 493 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SD-2411 | 110 | 503 | 46 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 2 | 251 | 508 | 8 | 15 | Inter | 12 | 700 | #E8EEF7 |
| Imran, stop 2 of 3 | 1032 | 509 | 100 | 15 | Inter | 12 | 400 | #9FB0C7 |
| SD-2406 | 1032 | 530 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| Neel, stop 2 of 2 | 1032 | 546 | 94 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Neel | 177 | 554 | 26 | 15 | Inter | 12 | 600 | #E8EEF7 |
| SD-2412 | 1032 | 567 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-2, leaves 18:12 | 1032 | 583 | 122 | 15 | Inter | 12 | 400 | #9FB0C7 |
| 3 | 491 | 592 | 8 | 15 | Inter | 12 | 700 | #E8EEF7 |
| 1 | 168 | 604 | 5 | 15 | Inter | 12 | 700 | #E8EEF7 |
| Sabarmati river | 445 | 604 | 54 | 83 | Inter | 12 | 400 | #E8EEF7 |
| Kankaria | 812 | 604 | 50 | 15 | Inter | 12 | 400 | #E8EEF7 |
| SD-2410 | 1032 | 604 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SD-2407 waits | 867 | 607 | 93 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-3, leaves 18:19 | 1032 | 620 | 122 | 15 | Inter | 12 | 400 | #9FB0C7 |
| SD-2408 | 1032 | 641 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Vejalpur | 125 | 644 | 46 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Maninagar hub, on hold | 626 | 653 | 148 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Imran, stop 3 of 3 | 1032 | 657 | 100 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Roof work until 19:00, Sunil is free | 582 | 671 | 192 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| Hiral | 837 | 693 | 27 | 15 | Inter | 12 | 600 | #E8EEF7 |
| SD-2407 can go by bike now | 1000 | 708 | 266 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Sunil is free at Maninagar and would arrive 18:20 to 18:28, about 6 min after the promise. | 1000 | 741 | 389 | 38 | Inter | 14 | 400 | #9FB0C7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| Give it to Sunil | 1088 | 813 | 104 | 19 | Inter | 15 | 700 | #0E1B2C |
| Call customer | 1305 | 814 | 93 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Flying | 127 | 864 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Coming home | 216 | 864 | 86 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Charging | 354 | 864 | 56 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Held | 463 | 864 | 28 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Ready | 543 | 864 | 39 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Locker | 634 | 864 | 42 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Desk | 729 | 864 | 31 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Garden | 812 | 864 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Closed | 909 | 864 | 43 | 16 | Inter | 13 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| – | 72 | 0 | 904 | 118 | #0A1320 | – | 0px |
| Open orders | 976 | 0 | 464 | 900 | #111C2E | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| Map layers | 775 | 16 | 36 | 36 | #18263B | – | 10px |
| Drones | 908 | 20 | 48 | 28 | #E8EEF7 | – | 14px |
| – | 931 | 23 | 22 | 22 | #0E1B2C | – | 11px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| SD-2407Garud-8, held | 976 | 158 | 464 | 37 | #24344D | – | 0px |
| Live map | 12 | 166 | 48 | 46 | #24344D | – | 12px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| Garud-1, autonomousSD-2409, lands 18:065 | 691 | 397 | 240 | 108 | #0A1320 | – | 12px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| SD-2407 can go by bike nowSunil is free  | 976 | 690 | 464 | 210 | – | 1px solid #24344D | 0px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
| Give it to Sunil | 1000 | 799 | 250 | 48 | #FF9F1C | – | 12px |
| Call customer | 1262 | 799 | 154 | 48 | – | 1px solid #3A4E6C | 12px |
| FlyingComing homeChargingHeldReadyLocker | 72 | 844 | 904 | 56 | #0A1320 | – | 0px |
