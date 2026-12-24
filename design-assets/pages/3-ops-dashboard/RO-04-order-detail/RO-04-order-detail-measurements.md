# RO-04 OrderDetail

| | |
|---|---|
| App | Ops dashboard, 1440×900 |
| Tickets it restyles | S2-FE-06, S5-FE-06 |
| Replaces designs | S5x-11, S2-FE-06 |
| States | default |
| Design source | `docs/screens/html/RO-04.html` |
| Reference | `docs/screens/reference/RO-04.png` (2×) |

**Notes:** SD-2412 at 18:04. Three ways to send it on one clock; waiting for Garud-2 is the fastest. 62% now, leaves at 78% at 18:12. The first promise 18:13 to 18:22 moved to 18:21 to 18:29 because of the charge wait, and the page shows both. Contents: 2 strips Paracetamol 650 mg ₹64, 5 ORS sachets ₹105, 1 tube Vitamin C ₹25 = ₹194, delivery ₹25, total ₹219, 215 g. Card, Stripe test mode, no prescription. Placed and paid 17:56, accepted 17:57, packed 18:02. Reassign is only before take-off; after take-off the only overrides are pause, return and land. No marigold: nothing needs doing.

## Drawings on this page

- waiting-for-charge: `marker-drone-charging`, `marker-drone-returning`, `marker-bike`, `marker-hub`, `marker-locker`, `strip`, `sachet`, `vitamin-tube`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- options[] for reassign: vehicle, leaves_at, eta_from, eta_to, battery_pct, blocked_reason
- first_promise_from, first_promise_to, promise_changed_reason
- needed_pct, reserve_pct, charge_rate
- hold reason when a drone is kept for SOS

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SD-2412 | 156 | 16 | 82 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Orders | 96 | 23 | 46 | 17 | Inter | 14 | 600 | #8FBAFF |
| Simulated data | 254 | 24 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Hold order | 1188 | 29 | 71 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Call Meena | 1326 | 29 | 75 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Waiting 8 minutes for Garud-2 is still the fastest way | 96 | 51 | 802 | 43 | Jakarta | 34 | 600 | #E8EEF7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| It leaves by itself at 78% and arrives 18:21 to 18:29. The first promise was 18:13 to 18:22. A bike would arrive 15 minutes later. | 96 | 99 | 907 | 19 | Inter | 15 | 400 | #9FB0C7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| 18:00 | 307 | 140 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:10 | 519 | 140 | 28 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:20 | 728 | 140 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:30 | 939 | 140 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:40 | 1150 | 140 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:04 | 390 | 141 | 33 | 15 | Inter | 12 | 700 | #E8EEF7 |
| Choose how it goes | 96 | 167 | 123 | 16 | Inter | 13 | 600 | #9FB0C7 |
| Promised now | 826 | 171 | 89 | 16 | Inter | 13 | 600 | #E8EEF7 |
| First promise, 18:13 to 18:22 | 602 | 172 | 157 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 18:21 to 18:29 | 800 | 199 | 99 | 19 | Inter | 15 | 700 | #E8EEF7 |
| leaves 18:12 | 537 | 203 | 76 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-2 | 176 | 210 | 60 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Charging here, 62% | 176 | 232 | 124 | 16 | Inter | 13 | 400 | #C7D3E6 |
| 18:36 to 18:44 | 1121 | 267 | 89 | 16 | Inter | 13 | 600 | #E8EEF7 |
| leaves 18:06 | 410 | 269 | 76 | 16 | Inter | 13 | 400 | #E8EEF7 |
| By bike | 176 | 276 | 53 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Farid is free now | 176 | 298 | 102 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 18:35 to 18:43 | 1100 | 333 | 88 | 16 | Inter | 13 | 600 | #E8EEF7 |
| leaves 18:26 | 832 | 335 | 76 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Garud-3 | 176 | 342 | 61 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Home 18:07 with 40% | 176 | 364 | 139 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Approximate map | 96 | 435 | 108 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| So far | 1108 | 441 | 54 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Why it waits | 648 | 442 | 110 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Placed | 1142 | 480 | 49 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 17:56 | 1379 | 482 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| leaves at 78% | 893 | 484 | 88 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Customer, app | 1142 | 501 | 90 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| 25% | 685 | 535 | 32 | 17 | Inter | 14 | 700 | #E8EEF7 |
| 62% now | 780 | 535 | 64 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Vastrapur | 270 | 537 | 55 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Navrangpura hub | 478 | 542 | 118 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Paid | 1142 | 542 | 31 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 17:56 | 1379 | 544 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ₹219, card, Stripe test mode | 1142 | 563 | 175 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| 25% always kept | 656 | 584 | 105 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 53% for this trip and back | 798 | 584 | 159 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Accepted | 1142 | 604 | 70 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 17:57 | 1379 | 606 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Iskcon Cross Road locker | 105 | 620 | 171 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Asha, Navrangpura | 1142 | 625 | 118 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| 5.5 km, 9 min in the air | 268 | 654 | 152 | 17 | Inter | 14 | 600 | #E8EEF7 |
| What is inside | 648 | 662 | 125 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Packed and weighed | 1142 | 666 | 150 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 18:02 | 1379 | 668 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 215 g, inside the 2.5 kg limit | 1142 | 687 | 174 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| 2 strips Paracetamol 650 mg | 808 | 703 | 194 | 17 | Inter | 14 | 600 | #E8EEF7 |
| ₹64 | 1022 | 703 | 26 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Ellisbridge | 497 | 708 | 59 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Satellite | 181 | 726 | 45 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 5 sachets ORS | 808 | 726 | 98 | 17 | Inter | 14 | 600 | #E8EEF7 |
| ₹105 | 1013 | 726 | 35 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Leaves | 1142 | 728 | 50 | 19 | Inter | 15 | 400 | #9FB0C7 |
| 18:12 | 1379 | 730 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| 1 tube Vitamin C | 808 | 749 | 109 | 17 | Inter | 14 | 600 | #E8EEF7 |
| ₹25 | 1022 | 749 | 26 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Garud-2, by itself | 1142 | 749 | 110 | 16 | Inter | 13 | 400 | #9FB0C7 |
| With ₹25 delivery | 808 | 775 | 116 | 17 | Inter | 14 | 400 | #9FB0C7 |
| ₹219 | 1013 | 775 | 35 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Arrives | 1142 | 790 | 50 | 19 | Inter | 15 | 400 | #9FB0C7 |
| 18:21 | 1379 | 792 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| until 18:29 | 1142 | 811 | 67 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Garud-5 is full but kept for SOS, so it is not offered. No prescription needed. In the air you can only pause, return or land. | 648 | 816 | 352 | 54 | Inter | 13 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| Hold order | 1173 | 18 | 101 | 40 | – | 1px solid #3A4E6C | 10px |
| Call Meena | 1285 | 18 | 131 | 40 | – | 1px solid #3A4E6C | 10px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Garud-2Charging here, 62% | 72 | 198 | 1368 | 64 | #18263B | – | 0px |
| Orders | 12 | 215 | 48 | 46 | #24344D | – | 12px |
| – | 96 | 219 | 22 | 22 | – | 2px solid #E8EEF7 | 11px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| – | 102 | 225 | 10 | 10 | #E8EEF7 | – | 5px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 285 | 22 | 22 | – | 2px solid #5C7294 | 11px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 351 | 22 | 22 | – | 2px solid #5C7294 | 11px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| Charge | 616 | 416 | 464 | 484 | – | 1px solid #24344D | 0px |
| History | 1080 | 416 | 360 | 484 | #111C2E | – | 0px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
