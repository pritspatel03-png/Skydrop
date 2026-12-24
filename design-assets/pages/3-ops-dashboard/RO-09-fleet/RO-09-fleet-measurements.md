# RO-09 Fleet

| | |
|---|---|
| App | Ops dashboard, 1440×900 |
| Tickets it restyles | S5-FE-05, S5-FE-06 |
| Replaces designs | S5x-08, S5x-09 (overrides) |
| States | default |
| Design source | `docs/screens/html/RO-09.html` |
| Reference | `docs/screens/reference/RO-09.png` (2×) |

**Notes:** Every flight today for 8 drones, 44 in all. State, battery with the 25% reserve mark, next service. Maninagar’s two drones are held 17:40 to 19:00. Gusts 11.2 m/s, limit 13. The panel shows the three supervisor overrides and the landing question, which needs a reason. Land now is disabled until one is typed. The green cross on Garud-3 is the SOS flight at 11:43.

## Drawings on this page

- land-confirm: `drone-side`, `weather-wind`, `marker-drone-flying`, `marker-drone-returning`, `marker-drone-charging`, `marker-drone-held`, `marker-drone-ready`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- flights today per drone: started_at, landed_at, kind
- weather history and 2 hour forecast
- landing spot preview: distance_m and what happens to the order
- hold: created_by, affected_order_ids

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fleet and safety | 96 | 19 | 149 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Simulated data | 261 | 24 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Kite season | 834 | 26 | 74 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Hold a hub | 974 | 26 | 67 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 6 of 8 drones can fly. Gusts are 1.8 m/s below the limit. | 96 | 56 | 792 | 40 | Jakarta | 32 | 600 | #E8EEF7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| 44 deliveries flown today. Two drones wait at Maninagar while people work on the roof. | 96 | 103 | 617 | 19 | Inter | 15 | 400 | #9FB0C7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Every flight today | 96 | 145 | 107 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Battery | 878 | 145 | 44 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Service in | 997 | 145 | 61 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Garud-1 flies itself | 1104 | 151 | 201 | 30 | Jakarta | 24 | 600 | #E8EEF7 |
| 06:00 | 305 | 176 | 34 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 08:00 | 382 | 176 | 34 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10:00 | 461 | 176 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12:00 | 538 | 176 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 14:00 | 615 | 176 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16:00 | 692 | 176 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 20:00 | 845 | 176 | 34 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 18:04 | 771 | 179 | 33 | 15 | Inter | 12 | 700 | #E8EEF7 |
| With SD-2409, 55 m high, 13 m/s. It lands at Raipur Gate locker at 18:06 and comes home by itself. | 1104 | 188 | 299 | 59 | Inter | 14 | 400 | #9FB0C7 |
| Garud-1 | 138 | 211 | 58 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 66% | 961 | 222 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 9 days | 1017 | 223 | 41 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Navrangpura, flying | 138 | 233 | 121 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Supervisor overrides | 1104 | 263 | 142 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Garud-2 | 138 | 269 | 60 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| 62% | 961 | 280 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 16 days | 1008 | 281 | 50 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Navrangpura, charging | 138 | 291 | 141 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Pause | 1159 | 298 | 44 | 19 | Inter | 15 | 600 | #E8EEF7 |
| It hovers here until you resume it | 1159 | 320 | 201 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-3 | 138 | 327 | 61 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 44% | 961 | 338 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 4 days | 1017 | 339 | 41 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Navrangpura, coming home | 138 | 349 | 171 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Return | 1159 | 364 | 48 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Garud-5 | 138 | 385 | 61 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Turns back, SD-2409 goes by bike | 1159 | 386 | 213 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| 100% | 961 | 396 | 41 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 21 days | 1008 | 397 | 50 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Navrangpura, ready | 138 | 407 | 122 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Land | 1159 | 430 | 36 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-4 | 138 | 443 | 61 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Lands at the nearest safe spot | 1159 | 452 | 186 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 71% | 961 | 454 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 12 days | 1008 | 455 | 50 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Satellite, flying | 138 | 465 | 90 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-7 | 138 | 501 | 60 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 94% | 961 | 512 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 2 days | 1016 | 513 | 42 | 16 | Inter | 13 | 600 | #FFE3A3 |
| Land Garud-1 now? | 1104 | 517 | 198 | 28 | Jakarta | 22 | 600 | #E8EEF7 |
| Satellite, ready | 138 | 523 | 91 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| It picks the nearest approved spot, 180 m away. SD-2409 will not arrive, and the hub sends a new one by bike. Someone must collect the drone. | 1104 | 554 | 285 | 80 | Inter | 14 | 400 | #C7D3E6 |
| Garud-6 | 138 | 559 | 61 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 88% | 961 | 570 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 30 days | 1008 | 571 | 50 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Maninagar, held | 138 | 581 | 98 | 16 | Inter | 13 | 400 | #FFE3A3 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-8 | 138 | 617 | 61 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 91% | 961 | 628 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 18 days | 1008 | 629 | 50 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Maninagar, held | 138 | 639 | 98 | 16 | Inter | 13 | 400 | #FFE3A3 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Why? You must give a reason | 1104 | 648 | 199 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Gusts today | 96 | 688 | 96 | 22 | Jakarta | 17 | 600 | #E8EEF7 |
| Other limits | 644 | 688 | 91 | 22 | Jakarta | 17 | 600 | #E8EEF7 |
| One hold | 872 | 688 | 72 | 22 | Jakarta | 17 | 600 | #E8EEF7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| 13 m/s, no take-offs above this | 434 | 704 | 178 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Maninagar roof work | 872 | 721 | 141 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Wind | 644 | 723 | 34 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 7.6 m/s | 700 | 723 | 51 | 17 | Inter | 14 | 600 | #E8EEF7 |
| limit 10 | 774 | 724 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| 17:40 to 19:00, by Priya. SD-2407 waits for it. | 872 | 742 | 186 | 38 | Inter | 14 | 400 | #9FB0C7 |
| Rain | 644 | 749 | 28 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 0 mm/h | 700 | 749 | 52 | 17 | Inter | 14 | 600 | #E8EEF7 |
| limit 2 | 774 | 750 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 11.2 now | 477 | 756 | 54 | 16 | Inter | 13 | 700 | #E8EEF7 |
| Saved with your name. Land works after you type. | 1104 | 761 | 308 | 16 | Inter | 13 | 400 | #C7D3E6 |
| Heat | 644 | 775 | 31 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 31 °C | 700 | 775 | 38 | 17 | Inter | 14 | 600 | #E8EEF7 |
| limit 45 | 774 | 776 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| View | 644 | 801 | 32 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 6 km | 700 | 801 | 33 | 17 | Inter | 14 | 600 | #E8EEF7 |
| at least 1 | 774 | 802 | 56 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Lift the hold | 887 | 804 | 74 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Land now | 1306 | 822 | 71 | 19 | Inter | 15 | 700 | #A9B8CD |
| Let it fly on | 1142 | 823 | 75 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Checked 18:02, again 18:12 | 644 | 834 | 153 | 15 | Inter | 12 | 400 | #9FB0C7 |
| 12:00 | 165 | 837 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 14:00 | 272 | 837 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16:00 | 381 | 837 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:00 | 489 | 837 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 20:00 | 595 | 837 | 34 | 15 | Inter | 12 | 400 | #E8EEF7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| Garud-1 | 1080 | 0 | 360 | 900 | #111C2E | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| Kite season | 793 | 16 | 130 | 36 | – | 1px solid #3A4E6C | 10px |
| Hold a hub | 933 | 16 | 123 | 36 | – | 1px solid #3A4E6C | 10px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Garud-1Navrangpura, flying66%9 days | 72 | 202 | 1008 | 58 | #18263B | – | 0px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| Fleet and safety | 12 | 264 | 48 | 46 | #24344D | – | 12px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| PauseIt hovers here until you resume it | 1104 | 288 | 312 | 58 | – | 1px solid #5C7294 | 12px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| ReturnTurns back, SD-2409 goes by bike | 1104 | 354 | 312 | 58 | – | 1px solid #5C7294 | 12px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| LandLands at the nearest safe spot | 1104 | 420 | 312 | 58 | – | 1px solid #E8EEF7 | 12px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| Confirm landing | 1080 | 496 | 360 | 404 | #18263B | – | 0px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Weather and holds | 72 | 672 | 1008 | 228 | – | 1px solid #24344D | 0px |
| – | 1104 | 676 | 312 | 76 | #0A1320 | 2px solid #E8EEF7 | 12px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
| Lift the hold | 872 | 794 | 104 | 36 | – | 1px solid #3A4E6C | 10px |
| Let it fly on | 1104 | 808 | 150 | 48 | – | 1px solid #3A4E6C | 12px |
| Land now | 1266 | 808 | 150 | 48 | #24344D | – | 12px |
