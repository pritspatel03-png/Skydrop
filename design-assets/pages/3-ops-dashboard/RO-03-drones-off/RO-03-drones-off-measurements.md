# RO-03 DronesOff

| | |
|---|---|
| App | Ops dashboard, 1440×900 |
| Tickets it restyles | S4-FE-04 |
| Replaces designs | S4x-06, S4x-07 (panel plus confirm) |
| States | default |
| Design source | `docs/screens/html/RO-03.html` |
| Reference | `docs/screens/reference/RO-03.png` (2×) |

**Notes:** The confirm sheet over the live map, before anything changes. It lists each of the 3 flights: Garud-1 delivers 18:06 and is home 18:14, Garud-4 delivers 18:07 and is home 18:13, Garud-3 is empty and home 18:07. Then the 3 waiting orders with old and new times; 2 miss their promise. SOS goes by rider only. A reason is needed. Dispatch today and the nearest-rider comparison are always side by side.

## Drawings on this page

- confirm: `marker-drone-flying`, `marker-drone-returning`, `marker-hub`, `marker-hub-held`, `marker-locker`, `marker-desk`, `marker-garden`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- GET a dry run of delivery-modes: flights[] {drone_id, delivers_at, home_at}, moved_orders[] {order_id, old_from, old_to, new_from, new_to, rider_name}, sos_effect
- reason on PUT delivery-modes
- dispatch/summary: cost in paise with 2 decimals

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Live map | 96 | 19 | 83 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Turn drones off? | 768 | 21 | 120 | 19 | Inter | 15 | 600 | #9FB0C7 |
| Drones on | 587 | 23 | 69 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Simulated data | 195 | 24 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| The 3 drones in the air finish first. Then nothing flies. | 768 | 45 | 371 | 74 | Jakarta | 30 | 600 | #E8EEF7 |
| Approximate – verify on Digital Sky | 122 | 79 | 219 | 16 | Inter | 13 | 600 | #FFE3A3 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| The last one is home at 18:14. 3 orders that wait for a drone go by bike, and 2 of them will miss their promise. | 768 | 124 | 608 | 42 | Inter | 15 | 400 | #9FB0C7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-3 | 289 | 179 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 18:04 now | 930 | 186 | 61 | 15 | Inter | 12 | 700 | #E8EEF7 |
| 18:10 | 1011 | 186 | 28 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:20 | 1118 | 186 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:30 | 1227 | 186 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:40 | 1335 | 186 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| In the air now | 768 | 207 | 84 | 16 | Inter | 13 | 600 | #9FB0C7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-1 | 768 | 234 | 58 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Delivers 18:06, home 18:14 | 1089 | 244 | 167 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Raipur Gate locker | 768 | 255 | 113 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Old city | 530 | 259 | 43 | 15 | Inter | 12 | 400 | #E8EEF7 |
| SD-2412 | 86 | 268 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-4 | 768 | 288 | 61 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Delivers 18:07, home 18:13 | 1080 | 298 | 164 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-1 | 497 | 304 | 50 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Prahlad Nagar garden | 768 | 309 | 134 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2410 | 350 | 329 | 54 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-4 | 79 | 336 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-3 | 768 | 342 | 61 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Home 18:07 | 1013 | 352 | 74 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Empty | 768 | 363 | 39 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Sabarmati river | 336 | 415 | 54 | 83 | Inter | 12 | 400 | #E8EEF7 |
| Waiting for a drone | 768 | 415 | 119 | 16 | Inter | 13 | 600 | #9FB0C7 |
| SD-2407 | 669 | 420 | 56 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2412 | 768 | 448 | 69 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Vejalpur | 112 | 452 | 46 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:36 to 18:44, 15 min later | 1131 | 466 | 167 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Farid takes it | 768 | 469 | 78 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2410 | 768 | 502 | 69 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 18:18 to 18:28, still inside | 1231 | 520 | 155 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Farid takes it | 768 | 523 | 78 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| SD-2407 | 768 | 556 | 69 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 18:20 to 18:28, 14 min later | 1231 | 574 | 167 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Sunil takes it | 768 | 577 | 78 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| Preview. Nothing has changed yet. | 108 | 586 | 213 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Promised by drone | 993 | 615 | 116 | 16 | Inter | 13 | 400 | #E8EEF7 |
| New time by bike | 1164 | 615 | 106 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 99 orders today: 48 by drone, 46 by bike, 5 on foot | 96 | 642 | 389 | 22 | Jakarta | 17 | 600 | #E8EEF7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Each drone finishes its delivery. It turns back early only for wind or low battery, as always. | 768 | 665 | 595 | 17 | Inter | 14 | 400 | #E8EEF7 |
| SOS requests go by rider only until drones are on again. | 768 | 688 | 369 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| The 3 customers get a message with the new time. Your name and reason are saved. | 768 | 711 | 562 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| SkyDrop | 509 | 746 | 53 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Nearest free rider | 604 | 746 | 108 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Reason | 784 | 766 | 53 | 19 | Inter | 15 | 400 | #9FB0C7 |
| Demonstration for visitors | 849 | 766 | 189 | 19 | Inter | 15 | 600 | #E8EEF7 |
| On time | 96 | 775 | 51 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 95% | 530 | 775 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 81% | 680 | 775 | 32 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Cost of one order | 96 | 804 | 116 | 17 | Inter | 14 | 400 | #9FB0C7 |
| ₹45.37 | 514 | 804 | 48 | 17 | Inter | 14 | 600 | #E8EEF7 |
| ₹54.75 | 664 | 804 | 48 | 17 | Inter | 14 | 400 | #9FB0C7 |
| CO₂ of one order | 96 | 833 | 112 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 101.3 g | 509 | 833 | 53 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 206.5 g | 660 | 833 | 52 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Keep drones on | 861 | 842 | 113 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Turn drones off | 1190 | 842 | 113 | 19 | Inter | 15 | 700 | #0E1B2C |
| Orders that share a trip | 96 | 862 | 152 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 31% | 530 | 862 | 32 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 0% | 689 | 862 | 23 | 17 | Inter | 14 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| – | 72 | 0 | 664 | 64 | #0A1320 | – | 0px |
| Turn drones off? | 736 | 0 | 704 | 900 | #111C2E | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| Drones | 668 | 18 | 48 | 28 | #E8EEF7 | – | 14px |
| – | 691 | 21 | 22 | 22 | #0E1B2C | – | 11px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| Live map | 12 | 166 | 48 | 46 | #24344D | – | 12px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| Preview. Nothing has changed yet. | 96 | 578 | 237 | 32 | #0A1320 | – | 8px |
| Dispatch today | 72 | 626 | 664 | 274 | #0A1320 | 1px solid #24344D | 0px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
| ReasonDemonstration for visitors | 768 | 752 | 640 | 48 | #18263B | – | 12px |
| On time95%81% | 96 | 769 | 616 | 29 | – | 1px solid #24344D | 0px |
| Cost of one order₹45.37₹54.75 | 96 | 798 | 616 | 29 | – | 1px solid #24344D | 0px |
| CO₂ of one order101.3 g206.5 g | 96 | 827 | 616 | 29 | – | 1px solid #24344D | 0px |
| Keep drones on | 768 | 828 | 300 | 48 | – | 1px solid #3A4E6C | 12px |
| Turn drones off | 1084 | 828 | 324 | 48 | #FF9F1C | – | 12px |
| Orders that share a trip31%0% | 96 | 856 | 616 | 29 | – | 1px solid #24344D | 0px |
