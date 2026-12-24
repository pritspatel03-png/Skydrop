# S9x-11 Dashboard: SOS board

| | |
|---|---|
| App | Ops dashboard (React + Vite, 1440×900) |
| Ticket | S9-FE-07 |
| States | default |
| Design source | `docs/screens/html/S9x-11.html` |
| Reference | `docs/screens/reference/S9x-11.png` (2×) |
| Motion | S9-M5, S9-M6: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Frozen at 11:43:20. SOS-0031 is healthy and selected; SOS-0030 has had no progress for 96 s, so the one marigold action is to call its owner. Navrangpura shows "SOS reduced" because both its AEDs are out. The supervisor can pause, return or land, nothing else.

## Data this screen needs

- open_requests[]: id, item, place_label, caller_first_name, owner, hub, sent_at, last_progress_at, last_progress_text
- events[]: at, text
- vehicles[]: position, updated_at, altitude_m, battery_pct, route
- reserve per hub: drone, rider, kits by item, reduced_reason
- supervisor role; POST pause | return | land with a reason and a second confirmation
- closed_today[]: outcome

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. | 625 | 8 | 261 | 19 | Inter | 15 | 600 | #0E1B2C |
| 2 SOS requests open | 96 | 53 | 252 | 33 | Jakarta | 26 | 600 | #E8EEF7 |
| Approximate map | 432 | 53 | 108 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Asha owns this | 1184 | 57 | 149 | 28 | Jakarta | 22 | 600 | #E8EEF7 |
| Navrangpura hub | 803 | 64 | 126 | 19 | Inter | 15 | 600 | #E8EEF7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| Navrangpura hub | 1184 | 89 | 115 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Call Asha | 1352 | 89 | 64 | 17 | Inter | 14 | 600 | #8FBAFF |
| Simulated data | 96 | 90 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Imran with AED 2 | 514 | 97 | 124 | 19 | Inter | 15 | 600 | #E8EEF7 |
| position 2 s old | 545 | 118 | 93 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| 1 min 12 s | 1104 | 137 | 223 | 66 | Jakarta | 52 | 600 | #E8EEF7 |
| AED, asked by Meena | 96 | 144 | 179 | 20 | Inter | 17 | 700 | #E8EEF7 |
| SOS-0031, Law Garden, 11:42:08 | 96 | 169 | 214 | 16 | Inter | 13 | 400 | #C7D3E6 |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 8 s | 356 | 184 | 30 | 30 | Jakarta | 24 | 700 | #E8EEF7 |
| Asha, Navrangpura | 96 | 193 | 127 | 17 | Inter | 14 | 400 | #E8EEF7 |
| since the request. Someone there is calling 112. | 1104 | 201 | 313 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| CG Road | 646 | 231 | 17 | 51 | Inter | 12 | 400 | #E8EEF7 |
| Garud-3 with AED 1 | 823 | 243 | 140 | 19 | Inter | 15 | 600 | #E8EEF7 |
| First-aid kit, asked by Jignesh | 96 | 244 | 249 | 20 | Inter | 17 | 700 | #E8EEF7 |
| Meena sent the request | 1136 | 248 | 171 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 11:42:08 | 1358 | 250 | 58 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 55 m high, 71% charged | 823 | 264 | 148 | 16 | Inter | 13 | 400 | #E8EEF7 |
| SOS-0030, Kankaria Gate, 11:35:40 | 96 | 269 | 226 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| 1 min 36 s | 280 | 284 | 106 | 30 | Jakarta | 24 | 700 | #FFC24D |
| Ravi, Maninagar | 96 | 293 | 106 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Asha confirmed | 1136 | 304 | 115 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 11:42:21 | 1358 | 306 | 58 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Rider Sunil arrived. Nobody has confirmed that the kit is in hand. | 96 | 321 | 281 | 37 | Inter | 14 | 400 | #E8EEF7 |
| 13 s after the request | 1136 | 325 | 129 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Imran left the hub | 1136 | 360 | 127 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 11:42:49 | 1358 | 362 | 58 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Call Ravi | 211 | 387 | 59 | 17 | Inter | 14 | 700 | #0E1B2C |
| Garud-3 took off | 1136 | 416 | 120 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 11:42:55 | 1358 | 418 | 58 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| by its own route | 1136 | 437 | 98 | 16 | Inter | 13 | 400 | #9FB0C7 |
| The times are since the last progress. After 1 min 30 s a supervisor must act. | 96 | 449 | 273 | 35 | Inter | 13 | 400 | #9FB0C7 |
| Garud-3 at cruise height | 1136 | 472 | 177 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 11:43:12 | 1358 | 474 | 58 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| last progress, 8 s ago | 1136 | 493 | 132 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Closed today | 96 | 507 | 95 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Next: someone says it is in hand | 1136 | 518 | 229 | 19 | Inter | 15 | 400 | #9FB0C7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| Ellisbridge | 870 | 543 | 59 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Foil blanket, Paldi | 96 | 548 | 118 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SOS-0029 | 310 | 548 | 74 | 17 | Inter | 14 | 400 | #9FB0C7 |
| In hand, rider first | 96 | 568 | 117 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Call Meena | 1141 | 571 | 75 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Add a rider | 1304 | 571 | 74 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| Meena | 602 | 596 | 49 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Law Garden east gate | 792 | 597 | 157 | 19 | Inter | 15 | 600 | #E8EEF7 |
| AED, Navrangpura | 96 | 609 | 124 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SOS-0028 | 310 | 609 | 74 | 17 | Inter | 14 | 400 | #9FB0C7 |
| within 12 m | 583 | 617 | 68 | 16 | Inter | 13 | 400 | #E8EEF7 |
| approved drop point, 180 m from Meena | 792 | 618 | 246 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Cancelled by the caller | 96 | 629 | 151 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Garud-3 flies itself | 1104 | 644 | 146 | 22 | Jakarta | 17 | 600 | #E8EEF7 |
| Face shield, Maninagar | 96 | 670 | 156 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SOS-0027 | 310 | 670 | 74 | 17 | Inter | 14 | 400 | #9FB0C7 |
| A supervisor may only do these three things. It keeps 25% battery to come home. | 1104 | 671 | 308 | 37 | Inter | 14 | 400 | #9FB0C7 |
| What each hub has left for SOS | 432 | 685 | 241 | 22 | Jakarta | 17 | 600 | #E8EEF7 |
| In hand, rider first | 96 | 690 | 117 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| Drone | 584 | 722 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Rider | 670 | 722 | 32 | 16 | Inter | 13 | 400 | #9FB0C7 |
| AED | 752 | 722 | 26 | 16 | Inter | 13 | 400 | #9FB0C7 |
| First aid | 828 | 722 | 49 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Blanket | 908 | 722 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Shield | 996 | 722 | 38 | 16 | Inter | 13 | 400 | #9FB0C7 |
| First-aid kit, Gota | 96 | 731 | 117 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SOS-0026 | 310 | 731 | 74 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| In hand, drone first | 96 | 751 | 125 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Navrangpura | 432 | 755 | 88 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Pause | 1134 | 763 | 42 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Return | 1237 | 763 | 45 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Land | 1348 | 763 | 33 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Garud-5 | 584 | 764 | 55 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Farid | 670 | 764 | 33 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 0 | 767 | 764 | 9 | 17 | Inter | 14 | 600 | #FFC24D |
| 2 | 856 | 764 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 3 | 949 | 764 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 3 | 1037 | 764 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SOS reduced, no AED | 432 | 775 | 125 | 15 | Inter | 12 | 600 | #FFC24D |
| AED, Vastrapur | 96 | 792 | 102 | 17 | Inter | 14 | 600 | #E8EEF7 |
| SOS-0025 | 310 | 792 | 74 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Each one asks you to confirm. Imran keeps riding whatever you choose. | 1104 | 811 | 284 | 37 | Inter | 14 | 400 | #9FB0C7 |
| Could not bring, no rider free | 96 | 812 | 192 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Satellite | 432 | 812 | 54 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Garud-7 | 584 | 812 | 54 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Neel | 670 | 812 | 30 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 2 | 780 | 812 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 2 | 856 | 812 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 2 | 936 | 812 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 3 | 1037 | 812 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Places and phone numbers are deleted after 30 days. | 96 | 849 | 272 | 35 | Inter | 13 | 400 | #9FB0C7 |
| Maninagar | 432 | 860 | 72 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Garud-8 | 584 | 860 | 56 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Hiral | 670 | 860 | 30 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 1 | 767 | 860 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 1 | 843 | 860 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 2 | 936 | 860 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 2 | 1024 | 860 | 9 | 17 | Inter | 14 | 600 | #E8EEF7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| Demonstration. No help will be sent. | 72 | 0 | 1368 | 36 | #E8EEF7 | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| SOS-0031 | 1080 | 36 | 360 | 864 | #111C2E | – | 0px |
| – | 1104 | 56 | 64 | 64 | #DCE8FB | – | 32px |
| SOS | 12 | 68 | 48 | 46 | #24344D | – | 12px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| AED, asked by MeenaSOS-0031, Law Garden, | 72 | 128 | 336 | 100 | #24344D | – | 0px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| Call Ravi | 96 | 374 | 288 | 44 | #FF9F1C | – | 10px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Foil blanket, PaldiSOS-0029In hand, ride | 96 | 536 | 288 | 61 | – | 1px solid #24344D | 0px |
| Call Meena | 1104 | 558 | 150 | 44 | – | 1px solid #3A4E6C | 10px |
| Add a rider | 1266 | 558 | 150 | 44 | – | 1px solid #3A4E6C | 10px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| AED, NavrangpuraSOS-0028Cancelled by the | 96 | 597 | 288 | 61 | – | 1px solid #24344D | 0px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Face shield, ManinagarSOS-0027In hand, r | 96 | 658 | 288 | 61 | – | 1px solid #24344D | 0px |
| Reserve | 408 | 670 | 672 | 230 | #0A1320 | 1px solid #24344D | 0px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| First-aid kit, GotaSOS-0026In hand, dron | 96 | 719 | 288 | 61 | – | 1px solid #24344D | 0px |
| Pause | 1104 | 726 | 102 | 68 | – | 1px solid #5C7294 | 12px |
| Return | 1209 | 726 | 102 | 68 | – | 1px solid #5C7294 | 12px |
| Land | 1314 | 726 | 102 | 68 | – | 1px solid #5C7294 | 12px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
| NavrangpuraSOS reduced, no AEDGarud-5Far | 408 | 749 | 672 | 48 | – | 1px solid #24344D | 0px |
| AED, VastrapurSOS-0025Could not bring, n | 96 | 780 | 288 | 61 | – | 1px solid #24344D | 0px |
| SatelliteGarud-7Neel2223 | 408 | 797 | 672 | 48 | – | 1px solid #24344D | 0px |
| ManinagarGarud-8Hiral1122 | 408 | 845 | 672 | 48 | – | 1px solid #24344D | 0px |
