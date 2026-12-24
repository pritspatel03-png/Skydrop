# S7x-06 Dashboard: kite season mode + battery-aware dispatch

| | |
|---|---|
| App | Ops dashboard (React + Vite, dark Night Watch; fluid page measured at 1440×900) |
| Sprint / ticket | Sprint 7 · S7-BE-02, S7-BE-01 (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 1440 × 900 px |
| States | default |
| Design source | `docs/screens/html/S7x-06.html` |
| Reference picture | `docs/screens/reference/S7x-06.png` (2× scale) |
| Motion | S7-M6: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** The season as a board of 8 days × 24 hours, Thu 14 Jan 2027 at 17:16. Drag the two edges, or type exact hours. Unblocked in 2 h 14 min. Two hospital pads stay open; line length is route length. The phone shows exactly what customers see. Turning the mode off asks for confirmation. Hours are team assumptions.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kite season | 96 | 19 | 107 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Until drones can fly again | 1024 | 23 | 168 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 10 to 17 January 2027 | 218 | 24 | 134 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Simulated data | 892 | 25 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| 2 h 14 min | 1024 | 42 | 299 | 80 | Jakarta | 64 | 600 | #E8EEF7 |
| On. Drones stay down in the hatched hours | 156 | 66 | 312 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Type exact hours | 850 | 68 | 108 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Today | 76 | 81 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| 00 | 160 | 116 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 07:00 | 381 | 116 | 34 | 15 | Inter | 12 | 600 | #E8EEF7 |
| 12 | 562 | 116 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 19:30 | 807 | 116 | 32 | 15 | Inter | 12 | 600 | #E8EEF7 |
| 24 | 961 | 116 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Until 19:30 only the 2 hospital pads get drones. | 1024 | 127 | 333 | 19 | Inter | 15 | 400 | #E8EEF7 |
| Live map | 76 | 131 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Sun 10 | 96 | 159 | 41 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Orders | 76 | 181 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| Orders moved to bikes today | 1024 | 186 | 190 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 23 | 1398 | 186 | 18 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Mon 11 | 96 | 203 | 41 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Kite reports from riders | 1024 | 230 | 154 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 4, near Maninagar | 1291 | 230 | 125 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Fleet and safety | 76 | 231 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Tue 12 | 96 | 247 | 40 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Started today at | 1024 | 274 | 105 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 07:00 | 1376 | 274 | 40 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Airspace | 76 | 281 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Wed 13 | 96 | 291 | 45 | 16 | Inter | 13 | 400 | #E8EEF7 |
| What customers see | 1024 | 337 | 189 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Thu 14 | 96 | 339 | 46 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Demand | 76 | 346 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| 17:16 now | 672 | 349 | 56 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Uttarayan | 96 | 359 | 57 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Message | 1024 | 373 | 56 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Kite season: drone deliveries only before 07:00 and after 19:30 until 17 Jan. Bikes deliver all day. | 1038 | 386 | 340 | 38 | Inter | 14 | 400 | #E8EEF7 |
| Peak time | 76 | 396 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| Fri 15 | 96 | 403 | 32 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Stock forecast | 76 | 446 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Sat 16 | 96 | 447 | 37 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Sun 17 | 96 | 491 | 40 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Hub planner | 76 | 496 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| Drones rest until | 1076 | 504 | 233 | 39 | Jakarta | 31 | 700 | #0E1B2C |
| 19:30 | 1076 | 539 | 81 | 39 | Jakarta | 31 | 700 | #0E1B2C |
| Two pads may still get drones | 96 | 557 | 270 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Drone vs bike | 76 | 561 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Short routes only. Line length is the route from the hub. | 96 | 585 | 338 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Kite season: drone deliveries only before 07:00 and after 19:30 until 17 Jan. Bikes deliver all day. | 1076 | 587 | 223 | 57 | Inter | 14 | 400 | #4A5568 |
| Delivery time accuracy | 76 | 611 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| Sterling Hospital pad | 96 | 631 | 138 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 0.9 km | 469 | 631 | 43 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Drones allowed | 844 | 631 | 102 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Locker simulator | 76 | 661 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| VS Hospital pad | 96 | 677 | 106 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 1.2 km | 508 | 677 | 40 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Drones allowed | 844 | 677 | 102 | 17 | Inter | 14 | 400 | #E8EEF7 |
| Iskcon Cross Road locker | 96 | 723 | 168 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 2.4 km | 664 | 723 | 42 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Bike only | 886 | 723 | 60 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 28–36 min | 1243 | 757 | 87 | 23 | Jakarta | 18 | 700 | #0E1B2C |
| Bike now | 1162 | 760 | 62 | 17 | Inter | 14 | 700 | #0E1B2C |
| Prahlad Nagar garden | 96 | 769 | 145 | 17 | Inter | 14 | 400 | #E8EEF7 |
| 3.1 km | 755 | 769 | 38 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Bike only | 886 | 769 | 60 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 19:34–19:42 | 1226 | 839 | 108 | 23 | Jakarta | 18 | 700 | #0E1B2C |
| Hours are team assumptions, to agree with the drone partner. | 96 | 841 | 377 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Tonight | 1162 | 842 | 52 | 17 | Inter | 14 | 700 | #0E1B2C |
| Save changes | 854 | 851 | 96 | 17 | Inter | 14 | 700 | #0E1B2C |
| Discard | 732 | 852 | 48 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Saved version 2, 13 Jan by Priya | 96 | 859 | 198 | 16 | Inter | 13 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TodayLive mapOrdersFleet and safetyAirsp | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px | 0/0/0/0 |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px | 0/0/0/0 |
| Right now | 1000 | 0 | 440 | 900 | #111C2E | – | 0px | 0/0/0/0 |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px | 0/0/0/0 |
| Type exact hours | 832 | 58 | 144 | 36 | – | 1px solid #3A4E6C | 10px | 0/14/0/14 |
| – | 96 | 62 | 48 | 28 | #E8EEF7 | – | 14px | 0/0/0/0 |
| – | 119 | 65 | 22 | 22 | #0E1B2C | – | 11px | 0/0/0/0 |
| Today | 64 | 74 | 63 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Live map | 64 | 124 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Orders moved to bikes today23 | 1024 | 172 | 392 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Orders | 64 | 174 | 67 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Kite reports from riders4, near Maninaga | 1024 | 216 | 392 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Fleet and safety | 12 | 218 | 48 | 46 | #24344D | – | 12px | 0/0/0/0 |
| Fleet and safety | 64 | 224 | 125 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Started today at07:00 | 1024 | 260 | 392 | 44 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| Airspace | 64 | 274 | 80 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Demand | 64 | 339 | 76 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Kite season: drone deliveries only befor | 1024 | 372 | 392 | 66 | #18263B | – | 10px | 12/14/12/14 |
| Peak time | 64 | 389 | 86 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Stock forecast | 64 | 439 | 115 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| – | 1046 | 470 | 324 | 600 | #05090F | 2px solid #3A4E6C | 40px | 0/0/0/0 |
| Drones rest until19:30Kite season: drone | 1056 | 480 | 304 | 600 | #FAF8F4 | – | 31px | 0/0/0/0 |
| Hub planner | 64 | 489 | 101 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Drone vs bike | 64 | 554 | 109 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Delivery time accuracy | 64 | 604 | 168 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| Sterling Hospital pad0.9 kmDrones allowe | 96 | 616 | 880 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| – | 956 | 630 | 20 | 20 | #E8EEF7 | – | 5px | 0/0/0/0 |
| Locker simulator | 64 | 654 | 129 | 30 | #E8EEF7 | – | 8px | 6/12/6/12 |
| VS Hospital pad1.2 kmDrones allowed | 96 | 662 | 880 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| – | 956 | 676 | 20 | 20 | #E8EEF7 | – | 5px | 0/0/0/0 |
| Iskcon Cross Road locker2.4 kmBike only | 96 | 708 | 880 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| – | 956 | 722 | 20 | 20 | – | 2px solid #7E92AD | 5px | 0/0/0/0 |
| Bike now28–36 min | 1070 | 732 | 276 | 74 | #FFFFFF | 2px solid #0E1B2C | 14px | 0/14/0/14 |
| Prahlad Nagar garden3.1 kmBike only | 96 | 754 | 880 | 46 | – | 1px solid #24344D | 0px | 0/0/0/0 |
| – | 956 | 768 | 20 | 20 | – | 2px solid #7E92AD | 5px | 0/0/0/0 |
| Discard | 696 | 840 | 120 | 40 | – | 1px solid #3A4E6C | 10px | 0/14/0/14 |
| Save changes | 828 | 840 | 148 | 40 | #FF9F1C | – | 10px | 0/0/0/0 |

## Done when

- `npm run visual -- --id S7x-06` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT7.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
