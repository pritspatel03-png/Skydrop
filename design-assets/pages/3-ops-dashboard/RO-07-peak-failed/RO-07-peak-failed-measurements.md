# RO-07 PeakFailed

| | |
|---|---|
| App | Ops dashboard, 1440×900 |
| Tickets it restyles | S3-FE-05, S3-BE-01 |
| Replaces designs | S3x-11 |
| States | default |
| Design source | `docs/screens/html/RO-07.html` |
| Reference | `docs/screens/reference/RO-07.png` (2×) |

**Notes:** 07:40, the 02:00 job stopped while reading the weather. Both old states on one page: Saturday runs on Friday’s forecast with wider, dashed ranges (job failed), Sunday is empty (NO_FORECAST_YET). Retry by itself at 08:00 or by hand.

## Drawings on this page

- job-failed: `forecast-stopped`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- job run: steps[] {name, status, started_at, message}, next_retry_at, notified_at
- forecast_made_at and covers_until
- POST to run the job (admin), affected_features[]

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Peak time | 96 | 19 | 92 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Simulated data | 204 | 24 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Sat 20 Feb, 07:40 | 304 | 24 | 111 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Last night’s forecast stopped halfway. | 96 | 56 | 601 | 43 | Jakarta | 34 | 600 | #E8EEF7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| Today runs on Friday’s, Sunday has none. | 96 | 99 | 636 | 43 | Jakarta | 34 | 600 | #E8EEF7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Read the orders | 96 | 207 | 107 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Read the weather | 254 | 207 | 118 | 17 | Inter | 14 | 600 | #FFE3A3 |
| Prepare the numbers | 412 | 207 | 142 | 17 | Inter | 14 | 600 | #9FB0C7 |
| Make the forecast | 570 | 207 | 122 | 17 | Inter | 14 | 600 | #9FB0C7 |
| Send it here | 728 | 207 | 81 | 17 | Inter | 14 | 600 | #9FB0C7 |
| 02:00, done in 12 s | 96 | 227 | 120 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 02:01, no answer, 3 tries | 254 | 227 | 123 | 34 | Inter | 13 | 400 | #9FB0C7 |
| not started | 412 | 227 | 66 | 16 | Inter | 13 | 400 | #9FB0C7 |
| not started | 570 | 227 | 66 | 16 | Inter | 13 | 400 | #9FB0C7 |
| not started | 728 | 227 | 66 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Takes about 3 min. It also tries by itself at 08:00. Priya was told at 02:05. | 1168 | 235 | 238 | 35 | Inter | 13 | 400 | #9FB0C7 |
| Run it again | 1022 | 246 | 86 | 19 | Inter | 15 | 700 | #0E1B2C |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Today, with Friday’s forecast | 168 | 331 | 264 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Sunday 21 Feb | 816 | 331 | 131 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| A day older, so the ranges are wider. Busiest hour still 19:00, 10 to 20 orders. | 168 | 359 | 505 | 17 | Inter | 14 | 400 | #9FB0C7 |
| No forecast yet. The next one that finishes will fill this in. | 816 | 359 | 373 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Orders | 96 | 393 | 43 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 07:40 | 207 | 403 | 35 | 15 | Inter | 12 | 700 | #E8EEF7 |
| an hour | 96 | 411 | 48 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| 20 | 141 | 450 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| 15 | 144 | 498 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| 10 | 144 | 546 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| 5 | 149 | 594 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 0 | 148 | 642 | 8 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| 06 | 177 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 07 | 212 | 658 | 14 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 08 | 246 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 09 | 279 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10 | 315 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 11 | 350 | 658 | 10 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12 | 383 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 13 | 417 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 14 | 451 | 658 | 13 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 15 | 485 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16 | 519 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 17 | 553 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18 | 587 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 19 | 621 | 658 | 13 | 15 | Inter | 12 | 700 | #E8EEF7 |
| 20 | 654 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 21 | 689 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 22 | 722 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 23 | 756 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 06 | 825 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 07 | 860 | 658 | 14 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 08 | 894 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 09 | 927 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10 | 963 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 11 | 998 | 658 | 10 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12 | 1031 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 13 | 1065 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 14 | 1099 | 658 | 13 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 15 | 1133 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16 | 1167 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 17 | 1201 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18 | 1235 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 19 | 1269 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 20 | 1302 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 21 | 1337 | 658 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 22 | 1370 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 23 | 1404 | 658 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| Have | 96 | 697 | 32 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 4 drones | 180 | 700 | 56 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 5 drones | 316 | 700 | 55 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 5 drones | 452 | 700 | 55 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 6 drones | 588 | 700 | 55 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 4 dr. | 732 | 700 | 29 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Use the same as last Sunday if you must plan now | 968 | 710 | 308 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ready | 96 | 715 | 36 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 1 operator | 180 | 719 | 61 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 operator | 316 | 719 | 61 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 operator | 452 | 719 | 61 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 2 operators | 588 | 719 | 71 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 1 op. | 732 | 719 | 28 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| What this touches | 96 | 792 | 141 | 22 | Jakarta | 17 | 600 | #E8EEF7 |
| Stock forecast | 128 | 828 | 98 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Arrival times | 464 | 828 | 86 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Live map and orders | 800 | 828 | 137 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Peak alerts to hubs | 1136 | 828 | 129 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Made at 01:30. Works. | 128 | 849 | 151 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Live. Work. | 464 | 849 | 73 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Work. | 800 | 849 | 38 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Off until a new forecast | 1136 | 849 | 153 | 17 | Inter | 14 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| Run it again | 952 | 232 | 196 | 48 | #FF9F1C | – | 12px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| Peak time | 12 | 423 | 48 | 46 | #24344D | – | 12px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
| What still works | 72 | 770 | 1368 | 130 | #111C2E | – | 0px |
