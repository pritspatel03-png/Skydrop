# S9x-12 Dashboard: rentals board and damage

| | |
|---|---|
| App | Ops dashboard (React + Vite, 1440×900) |
| Ticket | S9-FE-11 |
| States | default |
| Design source | `docs/screens/html/S9x-12.html` |
| Reference | `docs/screens/reference/S9x-12.png` (2×) |
| Motion | S9-M12: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Twelve units over 35 days. HT-01 is 2 days late and booked again on Sun 21 Feb; HT-02 is free with its cleaning day, so the board proposes the move. Damage: PJ-02, paid ₹4,658 − ₹658 − ₹2,500 = ₹1,500 back; Priya decided; reply until Mon 22 Feb 10:30.

## Data this screen needs

- assets[]: tag, item, category, status
- bookings[]: id, asset_tag, starts_on, ends_on, buffer_days, status, reserved_until
- late[]: days_late, conflicting_booking_id, free_assets[]
- POST /rentals/:id/reassign, or 409 DATES_TAKEN
- damage: paid, rental_cost, repair_cost, deposit, refund, photos, checked_in_by, decided_by, decided_at, reply_until, customer_reply

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rentals | 96 | 18 | 73 | 24 | Inter | 20 | 700 | #E8EEF7 |
| PJ-02 came back with a cracked lens | 1100 | 18 | 193 | 57 | Jakarta | 22 | 600 | #E8EEF7 |
| Simulated data | 184 | 23 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| HT-01 is 2 days late and booked again tomorrow | 96 | 48 | 618 | 35 | Jakarta | 28 | 600 | #E8EEF7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| Mini projector, booking RN-0108, 2 days | 1100 | 81 | 273 | 17 | Inter | 14 | 400 | #9FB0C7 |
| With a customer | 130 | 93 | 100 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Finished | 278 | 93 | 52 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Booked | 378 | 93 | 46 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Held 15 min, not paid | 470 | 93 | 128 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Cleaning | 650 | 93 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Today | 495 | 127 | 36 | 15 | Inter | 12 | 700 | #E8EEF7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| Mon 8 Feb | 222 | 146 | 60 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Mon 15 Feb | 386 | 146 | 65 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Mon 22 Feb | 550 | 146 | 67 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Mon 1 Mar | 713 | 146 | 59 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Mon 8 Mar | 877 | 146 | 61 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 8 | 228 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 9 | 251 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10 | 272 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 11 | 297 | 165 | 10 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12 | 319 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 13 | 343 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 14 | 366 | 165 | 13 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 15 | 390 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16 | 413 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 17 | 436 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18 | 460 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 19 | 483 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 20 | 505 | 165 | 16 | 15 | Inter | 12 | 700 | #E8EEF7 |
| 21 | 530 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 22 | 552 | 165 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 23 | 575 | 165 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 24 | 599 | 165 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 25 | 622 | 165 | 14 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 26 | 646 | 165 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 27 | 669 | 165 | 14 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 28 | 692 | 165 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 1 | 721 | 165 | 5 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 2 | 743 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 3 | 766 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 4 | 789 | 165 | 8 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 5 | 813 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 6 | 836 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 7 | 860 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 8 | 883 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 9 | 907 | 165 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10 | 927 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 11 | 952 | 165 | 10 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12 | 974 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 13 | 998 | 165 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 14 | 1021 | 165 | 13 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| Health at home | 96 | 197 | 102 | 17 | Inter | 14 | 600 | #9FB0C7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| BP-01 | 138 | 234 | 45 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0106 | 298 | 237 | 50 | 15 | Inter | 12 | 400 | #E8EEF7 |
| RN-0119 | 485 | 237 | 48 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Before, 17 Feb | 1098 | 271 | 92 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Now, 20 Feb | 1263 | 271 | 79 | 16 | Inter | 13 | 600 | #E8EEF7 |
| BP-02 | 138 | 273 | 45 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0109 | 275 | 276 | 50 | 15 | Inter | 12 | 400 | #E8EEF7 |
| RN-0122 | 602 | 276 | 49 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| Placeholder pictures | 1098 | 290 | 126 | 16 | Inter | 13 | 400 | #9FB0C7 |
| CR-05 | 138 | 312 | 47 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0115 | 415 | 315 | 48 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| We keep for the repair | 1098 | 339 | 147 | 17 | Inter | 14 | 400 | #9FB0C7 |
| CR-07 | 138 | 351 | 47 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0112 | 251 | 354 | 47 | 15 | Inter | 12 | 400 | #E8EEF7 |
| RN-0123 | 649 | 354 | 49 | 15 | Inter | 12 | 400 | #E8EEF7 |
| ₹2,500 | 1098 | 355 | 168 | 66 | Jakarta | 52 | 600 | #E8EEF7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| Study and tech | 96 | 389 | 102 | 17 | Inter | 14 | 600 | #9FB0C7 |
| CA-01 | 138 | 426 | 47 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0113 | 392 | 429 | 48 | 15 | Inter | 12 | 600 | #E8EEF7 |
| RN-0125 | 719 | 429 | 49 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| Customer paid | 1098 | 463 | 97 | 17 | Inter | 14 | 400 | #E8EEF7 |
| ₹4,658 | 1374 | 463 | 48 | 17 | Inter | 14 | 600 | #E8EEF7 |
| CA-02 | 138 | 465 | 47 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0110 | 275 | 468 | 47 | 15 | Inter | 12 | 400 | #E8EEF7 |
| RN-0120 | 462 | 468 | 51 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Rental cost, 2 days | 1098 | 495 | 125 | 17 | Inter | 14 | 400 | #9FB0C7 |
| ₹658 | 1387 | 495 | 35 | 17 | Inter | 14 | 600 | #9FB0C7 |
| PJ-01 | 138 | 504 | 43 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Repair, never above the ₹4,000 deposit | 1098 | 527 | 260 | 17 | Inter | 14 | 400 | #E8EEF7 |
| ₹2,500 | 1374 | 527 | 48 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| PJ-02 | 138 | 543 | 43 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Repair, new lens | 512 | 546 | 95 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Goes back to the customer | 1098 | 559 | 178 | 17 | Inter | 14 | 400 | #3DD68C |
| ₹1,500 | 1374 | 559 | 48 | 17 | Inter | 14 | 600 | #3DD68C |
| Tools and trips | 96 | 581 | 100 | 17 | Inter | 14 | 600 | #9FB0C7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| Priya decided this | 1098 | 614 | 140 | 22 | Jakarta | 17 | 600 | #E8EEF7 |
| HT-01 | 138 | 618 | 46 | 17 | Inter | 14 | 600 | #FFB3B5 |
| RN-0111 | 298 | 621 | 46 | 15 | Inter | 12 | 600 | #E8EEF7 |
| 2 days late | 458 | 621 | 63 | 15 | Inter | 12 | 700 | #E8EEF7 |
| RN-0121 | 532 | 621 | 47 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Supervisor, today 10:30. Asha checked the projector in and did not decide the charge. | 1098 | 641 | 282 | 37 | Inter | 14 | 400 | #9FB0C7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| HT-02 | 138 | 657 | 46 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0107 | 228 | 660 | 49 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Free here | 579 | 660 | 55 | 15 | Inter | 12 | 600 | #E8EEF7 |
| RN-0127 | 790 | 660 | 49 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| TN-01 | 138 | 696 | 47 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0114 | 322 | 699 | 47 | 15 | Inter | 12 | 400 | #E8EEF7 |
| RN-0128 | 649 | 699 | 49 | 15 | Inter | 12 | 400 | #E8EEF7 |
| RN-0129 | 930 | 699 | 50 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Customer can reply until | 1098 | 702 | 202 | 20 | Inter | 17 | 600 | #E8EEF7 |
| Mon 22 Feb, 10:30 | 1098 | 726 | 155 | 20 | Inter | 17 | 600 | #E8EEF7 |
| TN-02 | 138 | 735 | 47 | 17 | Inter | 14 | 600 | #E8EEF7 |
| RN-0117 | 485 | 738 | 48 | 15 | Inter | 12 | 600 | #E8EEF7 |
| RN-0124 | 907 | 738 | 50 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| 48 hours. We keep nothing before then. | 1098 | 755 | 263 | 17 | Inter | 14 | 400 | #9FB0C7 |
| RN-0121 needs a hand-tool kit from Sun 21 to Sun 28 Feb. | 96 | 789 | 441 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Move RN-0121 to HT-02 | 844 | 805 | 174 | 19 | Inter | 15 | 700 | #0E1B2C |
| Call customer | 685 | 806 | 93 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Change amount | 1122 | 809 | 107 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Message them | 1294 | 809 | 100 | 17 | Inter | 14 | 600 | #E8EEF7 |
| HT-02 is free then, with a cleaning day on each side. The dates stay the same. | 96 | 814 | 519 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Normal wear is always free. | 1098 | 855 | 170 | 16 | Inter | 13 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| Damage decision | 1080 | 0 | 360 | 900 | #111C2E | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 224 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 227 | 32 | 32 | #DCE4EE | – | 8px |
| – | 96 | 263 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 266 | 32 | 32 | #DCE4EE | – | 8px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 302 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 305 | 32 | 32 | #DCE4EE | – | 8px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 341 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 344 | 32 | 32 | #DCE4EE | – | 8px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 416 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 419 | 32 | 32 | #DCE4EE | – | 8px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 455 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 458 | 32 | 32 | #DCE4EE | – | 8px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 494 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 497 | 32 | 32 | #DCE4EE | – | 8px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 533 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 536 | 32 | 32 | #DCE4EE | – | 8px |
| Rentals | 12 | 570 | 48 | 46 | #24344D | – | 12px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 608 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 611 | 32 | 32 | #DCE4EE | – | 8px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 647 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 650 | 32 | 32 | #DCE4EE | – | 8px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| – | 96 | 686 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 689 | 32 | 32 | #DCE4EE | – | 8px |
| – | 96 | 725 | 970 | 39 | – | 1px solid #18263B | 0px |
| – | 96 | 728 | 32 | 32 | #DCE4EE | – | 8px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
| RN-0121 needs a hand-tool kit from Sun 2 | 72 | 770 | 1008 | 130 | #0A1320 | 1px solid #24344D | 0px |
| Call customer | 670 | 791 | 124 | 48 | – | 1px solid #3A4E6C | 10px |
| Move RN-0121 to HT-02 | 806 | 791 | 250 | 48 | #FF9F1C | – | 10px |
| Change amount | 1098 | 796 | 156 | 44 | – | 1px solid #3A4E6C | 10px |
| Message them | 1266 | 796 | 156 | 44 | – | 1px solid #3A4E6C | 10px |
