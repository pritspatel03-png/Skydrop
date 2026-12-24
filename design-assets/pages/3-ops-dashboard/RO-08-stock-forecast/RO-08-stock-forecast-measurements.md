# RO-08 StockForecast

| | |
|---|---|
| App | Ops dashboard, 1440×900 |
| Tickets it restyles | S4-FE-02 |
| Replaces designs | S4x-05 |
| States | default |
| Design source | `docs/screens/html/RO-08.html` |
| Reference | `docs/screens/reference/RO-08.png` (2×) |

**Notes:** Maninagar hub. Each product is a Line that ends when it may run out, on the same calendar as the next delivery (Mon 22 Feb, evening). Sorted by days left. ORS 1.6 days, paracetamol 1.9 days, delivery in 2. Suggested amount covers 14 days plus the spare stock, rounded up to 10. The hub decides.

## Drawings on this page

- default: `sachet`, `strip`, `bottle`, `injection-pen`, `vitamin-tube`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- days_of_cover lower and upper
- next_delivery_at per hub
- on_hand history by day
- other hubs that can spare stock
- POST to send a restock suggestion to a hub

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Stock forecast | 96 | 19 | 139 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Maninagar hub | 802 | 23 | 102 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Simulated data | 251 | 24 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Made today at 01:30 | 351 | 24 | 128 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Export CSV | 985 | 24 | 72 | 16 | Inter | 13 | 600 | #E8EEF7 |
| ORS sachets | 1224 | 26 | 143 | 30 | Jakarta | 24 | 600 | #E8EEF7 |
| ORS and paracetamol will probably run out | 96 | 55 | 667 | 43 | Jakarta | 34 | 600 | #E8EEF7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| 14 left at Maninagar | 1224 | 93 | 133 | 17 | Inter | 14 | 400 | #9FB0C7 |
| before the next delivery | 96 | 97 | 372 | 43 | Jakarta | 34 | 600 | #E8EEF7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Most likely gone by | 1120 | 135 | 128 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Product | 142 | 157 | 48 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Here now | 283 | 157 | 59 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Next 7 days | 362 | 157 | 73 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Lasts | 930 | 157 | 33 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Suggested | 1006 | 157 | 66 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Mon morning | 1120 | 158 | 234 | 51 | Jakarta | 40 | 600 | #E8EEF7 |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Mon 22, delivery | 514 | 182 | 97 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Sat 27 | 690 | 182 | 36 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 6 Mar | 898 | 182 | 33 | 15 | Inter | 12 | 400 | #E8EEF7 |
| The delivery comes that evening. | 1120 | 215 | 235 | 19 | Inter | 15 | 400 | #9FB0C7 |
| 62 | 362 | 219 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| ORS sachets | 142 | 227 | 86 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 14 | 314 | 227 | 18 | 17 | Inter | 14 | 600 | #FFB3B5 |
| 1.6 days | 930 | 227 | 58 | 17 | Inter | 14 | 600 | #FFB3B5 |
| 130 | 1045 | 227 | 27 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| now | 1305 | 256 | 25 | 15 | Inter | 12 | 700 | #E8EEF7 |
| 60 | 1124 | 268 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 34 | 362 | 272 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Paracetamol 650 mg | 142 | 280 | 140 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 9 | 323 | 280 | 9 | 17 | Inter | 14 | 600 | #FFB3B5 |
| 1.9 days | 930 | 280 | 58 | 17 | Inter | 14 | 600 | #FFB3B5 |
| 70 | 1054 | 280 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| delivery | 1345 | 280 | 47 | 15 | Inter | 12 | 600 | #E8EEF7 |
| 9 | 362 | 325 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 30 | 1124 | 330 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Insulin pen needles | 142 | 333 | 131 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 4 | 323 | 333 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 3.1 days | 930 | 333 | 58 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 20 | 1054 | 333 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 21 | 362 | 378 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Cetirizine 10 mg | 142 | 386 | 109 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 12 | 314 | 386 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 4.0 days | 930 | 386 | 58 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 40 | 1054 | 386 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Fri 12 Feb | 1120 | 416 | 54 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Wed 24 | 1372 | 416 | 44 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16 | 362 | 431 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| Vitamin C tube | 142 | 439 | 100 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 11 | 314 | 439 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 4.8 days | 930 | 439 | 58 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 30 | 1054 | 439 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| What to do | 1120 | 473 | 102 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| 17 | 362 | 484 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Telmisartan 40 mg | 142 | 492 | 127 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 13 | 314 | 492 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 5.4 days | 930 | 492 | 58 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 30 | 1054 | 492 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Order 130 sachets today. That covers 14 days and keeps 16 spare. It costs ₹2,730 at shop price. | 1120 | 507 | 293 | 63 | Inter | 15 | 400 | #9FB0C7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| 9 | 362 | 537 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Cough syrup 100 ml | 142 | 545 | 135 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 8 | 323 | 545 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 6.2 days | 930 | 545 | 58 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 20 | 1054 | 545 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| Until Monday, Navrangpura can send 12 sachets with the next rider. | 1120 | 585 | 286 | 41 | Inter | 15 | 400 | #9FB0C7 |
| 8 | 362 | 590 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Antacid gel 170 ml | 142 | 598 | 123 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 9 | 323 | 598 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 7.9 days | 930 | 598 | 58 | 17 | Inter | 14 | 600 | #E8EEF7 |
| none | 1039 | 598 | 33 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 8 | 362 | 643 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Glucometer strips | 142 | 651 | 121 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 10 | 314 | 651 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 8.8 days | 930 | 651 | 58 | 17 | Inter | 14 | 600 | #E8EEF7 |
| none | 1039 | 651 | 33 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Send to Maninagar hub | 1183 | 670 | 169 | 19 | Inter | 15 | 700 | #0E1B2C |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| 15 | 362 | 696 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Amlodipine 5 mg | 142 | 704 | 114 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 22 | 314 | 704 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 10.3 days | 930 | 704 | 67 | 17 | Inter | 14 | 600 | #E8EEF7 |
| none | 1039 | 704 | 33 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Ask Navrangpura for 12 | 1189 | 731 | 158 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| 19 | 362 | 749 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Metformin 500 mg | 142 | 757 | 125 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 31 | 314 | 757 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 11.4 days | 930 | 757 | 67 | 17 | Inter | 14 | 600 | #E8EEF7 |
| none | 1039 | 757 | 33 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 8 | 362 | 802 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| The hub decides. Nothing is ordered until someone at Maninagar says yes. | 1120 | 804 | 273 | 38 | Inter | 14 | 400 | #9FB0C7 |
| Bandage rolls | 142 | 810 | 92 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 14 | 314 | 810 | 18 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 12.2 days | 930 | 810 | 67 | 17 | Inter | 14 | 600 | #E8EEF7 |
| none | 1039 | 810 | 33 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Line: safe days. Soft end: when it may run out, 8 times in 10. White mark: most likely. The forecast is usually 22% off, a simple average is 31% off. | 96 | 859 | 889 | 16 | Inter | 13 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| ORS sachets | 1096 | 0 | 344 | 900 | #111C2E | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| Export CSV | 944 | 14 | 128 | 36 | – | 1px solid #3A4E6C | 10px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| ORS sachets14621.6 days130 | 72 | 210 | 1024 | 53 | #18263B | – | 0px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| Stock forecast | 12 | 472 | 48 | 46 | #24344D | – | 12px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Send to Maninagar hub | 1120 | 654 | 296 | 52 | #FF9F1C | – | 12px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| Ask Navrangpura for 12 | 1120 | 718 | 296 | 44 | – | 1px solid #3A4E6C | 10px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
