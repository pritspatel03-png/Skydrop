# RO-13 DemoControl

| | |
|---|---|
| App | Ops dashboard, 1440×900 |
| Tickets it restyles | S6-FE-02 |
| Replaces designs | S6x-03 |
| States | default |
| Design source | `docs/screens/html/RO-13.html` |
| Reference | `docs/screens/reference/RO-13.png` (2×) |

**Notes:** Seven scenes as a drawn storyboard, one playing. The playing scene is a Line with its steps; the log is the demo_event stream. Speed 1, 2, 5, 10. Reset asks first. Only when DEMO_MODE=true and the user is an admin.

## Drawings on this page

- playing: `demo-standard-order`, `demo-airport-detour`, `demo-wind-hold`, `demo-prescription`, `demo-drones-off`, `demo-stock-out`, `demo-lost-link`, `marker-drone-returning`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- demo/status: scene_id, elapsed_s, total_s, steps[] {name, at_s, done}
- demo_event stream
- reset steps with status

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Demo mode, 5 times speed. All data is simulated. | 579 | 8 | 355 | 19 | Inter | 15 | 600 | #0E1B2C |
| Demo control | 96 | 51 | 128 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Pitch metrics | 1327 | 55 | 89 | 17 | Inter | 14 | 600 | #8FBAFF |
| Simulated data | 240 | 56 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Admins only | 340 | 56 | 76 | 16 | Inter | 13 | 400 | #9FB0C7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| Wind hold is playing. 1 min 10 s left. | 96 | 87 | 578 | 45 | Jakarta | 36 | 600 | #E8EEF7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Standard order | 96 | 307 | 116 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Airport detour | 286 | 307 | 109 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Wind hold | 475 | 307 | 78 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Prescription to cart | 665 | 307 | 148 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Drones off | 854 | 307 | 81 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Stock-out | 1044 | 307 | 76 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Lost link | 1234 | 307 | 65 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| One drone, hub to locker | 96 | 329 | 152 | 16 | Inter | 13 | 400 | #9FB0C7 |
| The route bends round the zone | 286 | 329 | 140 | 34 | Inter | 13 | 400 | #9FB0C7 |
| Gusts rise, drones come home | 475 | 329 | 111 | 34 | Inter | 13 | 400 | #9FB0C7 |
| Photo, AI, pharmacist, pay | 665 | 329 | 161 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Waiting orders move to bikes | 854 | 329 | 178 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ORS runs low, two taps to restock | 1044 | 329 | 142 | 34 | Inter | 13 | 400 | #9FB0C7 |
| The drone returns by itself | 1234 | 329 | 163 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Playing now | 475 | 381 | 82 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Play, 2 min | 135 | 382 | 68 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Play, 2 min | 325 | 382 | 68 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Play, 2 min | 704 | 382 | 68 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Play, 3 min | 893 | 382 | 68 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Play, 1 min | 1083 | 382 | 65 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Play, 2 min | 1273 | 382 | 68 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| What the audience sees, in order | 96 | 461 | 299 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Speed | 1020 | 462 | 62 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Wind drops | 838 | 503 | 72 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 1x | 1057 | 513 | 19 | 23 | Inter | 19 | 700 | #E8EEF7 |
| 2x | 1156 | 513 | 23 | 23 | Inter | 19 | 700 | #E8EEF7 |
| 5x | 1257 | 513 | 23 | 23 | Inter | 19 | 700 | #0E1B2C |
| 10x | 1353 | 513 | 32 | 23 | Inter | 19 | 700 | #E8EEF7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| Priya starts it | 96 | 563 | 83 | 16 | Inter | 13 | 600 | #E8EEF7 |
| No new take-offs | 217 | 563 | 108 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-1 finishes | 382 | 563 | 103 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Garud-4 is home | 613 | 563 | 106 | 16 | Inter | 13 | 600 | #9FB0C7 |
| Drones fly again | 866 | 563 | 102 | 16 | Inter | 13 | 600 | #9FB0C7 |
| A 9 minute flight takes 1 min 48 s. | 1020 | 563 | 225 | 17 | Inter | 14 | 400 | #9FB0C7 |
| gusts rise | 96 | 581 | 60 | 16 | Inter | 13 | 400 | #9FB0C7 |
| gusts 14.2 m/s | 226 | 581 | 89 | 16 | Inter | 13 | 400 | #9FB0C7 |
| box at Raipur Gate | 377 | 581 | 113 | 16 | Inter | 13 | 400 | #9FB0C7 |
| by itself | 641 | 581 | 48 | 16 | Inter | 13 | 400 | #9FB0C7 |
| hold lifts by itself | 864 | 581 | 104 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| Start again | 1020 | 618 | 100 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Stop this scene | 142 | 637 | 104 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Drones stay autonomous. The demo only changes the weather they read. | 284 | 637 | 485 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Last reset 18:02, took 41 s. It puts back: | 1020 | 649 | 266 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Orders and stock as at the start | 1050 | 685 | 208 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| Live log | 96 | 707 | 56 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Live positions cleared | 1050 | 714 | 144 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| Forecasts loaded | 1050 | 743 | 114 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 18:05:50 | 96 | 745 | 62 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Garud-1 delivered SD-2409, no new trip | 184 | 745 | 273 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 8 drones home, all full | 1050 | 772 | 146 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 18:05:15 | 96 | 779 | 62 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Take-offs stopped, gusts 14.2 m/s | 184 | 779 | 230 | 17 | Inter | 14 | 400 | #C7D3E6 |
| Present, admins only | 76 | 795 | 132 | 16 | Inter | 13 | 600 | #0E1B2C |
| 3 demo customers ready | 1050 | 801 | 165 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 18:04:40 | 96 | 813 | 62 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Wind hold started by Priya, at 5 times speed | 184 | 813 | 291 | 17 | Inter | 14 | 400 | #C7D3E6 |
| 18:02:41 | 96 | 847 | 62 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Reset done, 41 s, seed 42 | 184 | 847 | 173 | 17 | Inter | 14 | 400 | #C7D3E6 |
| Reset the demo | 1175 | 852 | 113 | 19 | Inter | 15 | 600 | #FFB3B5 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| Demo mode, 5 times speed. All data is si | 72 | 0 | 1368 | 36 | #E8EEF7 | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| Play, 2 min | 96 | 372 | 122 | 36 | – | 1px solid #3A4E6C | 10px |
| Play, 2 min | 286 | 372 | 122 | 36 | – | 1px solid #3A4E6C | 10px |
| Play, 2 min | 665 | 372 | 122 | 36 | – | 1px solid #3A4E6C | 10px |
| Play, 3 min | 854 | 372 | 122 | 36 | – | 1px solid #3A4E6C | 10px |
| Play, 1 min | 1044 | 372 | 119 | 36 | – | 1px solid #3A4E6C | 10px |
| Play, 2 min | 1234 | 372 | 122 | 36 | – | 1px solid #3A4E6C | 10px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| Playing now | 72 | 440 | 920 | 460 | #111C2E | – | 0px |
| Speed and reset | 992 | 440 | 448 | 460 | – | 1px solid #24344D | 0px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| 1x | 1020 | 499 | 93 | 52 | #18263B | – | 12px |
| 2x | 1121 | 499 | 93 | 52 | #18263B | – | 12px |
| 5x | 1222 | 499 | 93 | 52 | #E8EEF7 | – | 12px |
| 10x | 1323 | 499 | 93 | 52 | #18263B | – | 12px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| Stop this scene | 96 | 624 | 170 | 44 | – | 1px solid #3A4E6C | 10px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
| 18:05:50Garud-1 delivered SD-2409, no ne | 96 | 736 | 872 | 34 | – | 1px solid #18263B | 0px |
| 18:05:15Take-offs stopped, gusts 14.2 m/ | 96 | 770 | 872 | 34 | – | 1px solid #18263B | 0px |
| Present, admins only | 12 | 782 | 48 | 46 | #24344D | – | 12px |
| Present, admins only | 64 | 788 | 156 | 30 | #E8EEF7 | – | 8px |
| 18:04:40Wind hold started by Priya, at 5 | 96 | 804 | 872 | 34 | – | 1px solid #18263B | 0px |
| 18:02:41Reset done, 41 s, seed 42 | 96 | 838 | 872 | 34 | – | 1px solid #18263B | 0px |
| Reset the demo | 1020 | 839 | 396 | 46 | – | 1px solid #8A4A52 | 12px |
