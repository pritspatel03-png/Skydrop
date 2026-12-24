# RO-06 PeakTime

| | |
|---|---|
| App | Ops dashboard, 1440×900 |
| Tickets it restyles | S3-FE-05 |
| Replaces designs | S3x-10, O03 |
| States | default |
| Design source | `docs/screens/html/RO-06.html` |
| Reference | `docs/screens/reference/RO-06.png` (2×) |

**Notes:** One hour axis for three things: forecast range with real counts, drones and operators to have ready, and the usual week. 10 of 12 finished hours are inside the range; the two misses are named. Peak 19:00, 10 to 18 orders. MAE 2.1 against 3.4 for the simple guess.

## Drawings on this page

- default: none

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- interval_level (0.8)
- heatmap: average orders, not only 0 to 1
- staffing: rule text and the numbers behind it
- people on duty now

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Peak time | 96 | 19 | 92 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| How far to trust it | 1128 | 21 | 157 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Simulated data | 204 | 24 | 84 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Made today at 02:04 | 304 | 24 | 128 | 16 | Inter | 13 | 400 | #9FB0C7 |
| City | 846 | 24 | 26 | 16 | Inter | 13 | 600 | #0E1B2C |
| One hub | 920 | 24 | 53 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Reasons | 1006 | 24 | 54 | 16 | Inter | 13 | 600 | #E8EEF7 |
| The busiest hour should be 19:00, with 10 to 18 orders | 96 | 53 | 831 | 43 | Jakarta | 34 | 600 | #E8EEF7 |
| 10 of 12 | 1128 | 53 | 222 | 80 | Jakarta | 64 | 600 | #E8EEF7 |
| SOS | 76 | 81 | 27 | 16 | Inter | 13 | 600 | #0E1B2C |
| 99 orders came in by 18:00. We expect 49 to 68 more before midnight. | 96 | 99 | 505 | 19 | Inter | 15 | 400 | #9FB0C7 |
| Today | 76 | 130 | 39 | 16 | Inter | 13 | 600 | #0E1B2C |
| finished hours today landed inside the range. That is about right for a range that should hold 8 times in 10. | 1128 | 133 | 270 | 63 | Inter | 15 | 400 | #9FB0C7 |
| Orders | 96 | 135 | 43 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 18:04 | 771 | 137 | 33 | 15 | Inter | 12 | 700 | #E8EEF7 |
| an hour | 96 | 153 | 48 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 20 | 157 | 160 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Live map | 76 | 179 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 15 | 160 | 218 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Where it missed today | 1128 | 227 | 161 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Orders | 76 | 228 | 43 | 16 | Inter | 13 | 600 | #0E1B2C |
| 12 | 627 | 252 | 14 | 16 | Inter | 13 | 700 | #E8EEF7 |
| 08:00 had 10 orders | 1128 | 268 | 139 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 10 | 160 | 276 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10 | 327 | 276 | 14 | 16 | Inter | 13 | 700 | #E8EEF7 |
| Fleet and safety | 76 | 277 | 101 | 16 | Inter | 13 | 600 | #0E1B2C |
| We said 4 to 9. | 1128 | 288 | 98 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Airspace | 76 | 326 | 56 | 16 | Inter | 13 | 600 | #0E1B2C |
| 14:00 had 12 orders | 1128 | 329 | 139 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 5 | 165 | 334 | 7 | 15 | Inter | 12 | 400 | #E8EEF7 |
| We said 5 to 11. | 1128 | 349 | 107 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Demand | 76 | 387 | 52 | 16 | Inter | 13 | 600 | #0E1B2C |
| 0 | 164 | 392 | 8 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 06 | 201 | 410 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 07 | 252 | 410 | 14 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 08 | 302 | 410 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 09 | 351 | 410 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10 | 403 | 410 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 11 | 454 | 410 | 10 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12 | 503 | 410 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 13 | 553 | 410 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 14 | 603 | 410 | 13 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 15 | 653 | 410 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16 | 703 | 410 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 17 | 753 | 410 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18 | 803 | 410 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 19 | 853 | 410 | 13 | 15 | Inter | 12 | 700 | #E8EEF7 |
| 20 | 902 | 410 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 21 | 953 | 410 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 22 | 1002 | 410 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 23 | 1052 | 410 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Orders off in a usual hour | 1128 | 425 | 183 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Peak time | 76 | 436 | 62 | 16 | Inter | 13 | 600 | #0E1B2C |
| forecast, should hold 8 times in 10 | 206 | 436 | 209 | 16 | Inter | 13 | 400 | #9FB0C7 |
| what came in | 461 | 436 | 82 | 16 | Inter | 13 | 400 | #9FB0C7 |
| came in outside the range | 589 | 436 | 159 | 16 | Inter | 13 | 400 | #9FB0C7 |
| This forecast | 1128 | 460 | 86 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 2.1 | 1312 | 460 | 22 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Have | 96 | 479 | 32 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Stock forecast | 76 | 485 | 91 | 16 | Inter | 13 | 600 | #0E1B2C |
| Simple guess | 1128 | 490 | 89 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 3.4 | 1354 | 490 | 22 | 17 | Inter | 14 | 600 | #E8EEF7 |
| ready | 96 | 497 | 36 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 4 drones, 1 operator | 198 | 514 | 125 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 5 drones, 1 operator | 398 | 514 | 125 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 5 drones, 1 operator | 598 | 514 | 125 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 6 drones, 2 operators | 798 | 514 | 135 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 4, 1 op. | 998 | 514 | 44 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Last 28 days. The simple guess is the average for that weekday and hour. | 1128 | 523 | 284 | 35 | Inter | 13 | 400 | #9FB0C7 |
| Hub planner | 76 | 534 | 77 | 16 | Inter | 13 | 600 | #0E1B2C |
| Orders an hour, average of the last 8 weeks | 96 | 565 | 314 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Rentals | 76 | 583 | 47 | 16 | Inter | 13 | 600 | #0E1B2C |
| Before 19:00 | 1128 | 595 | 120 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Mon | 147 | 600 | 25 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 1 | 207 | 600 | 5 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 4 | 255 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 4 | 305 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 5 | 355 | 600 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 403 | 600 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 456 | 600 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 505 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 555 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 606 | 600 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 656 | 600 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 706 | 600 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 755 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 805 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 13 | 853 | 600 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 11 | 904 | 600 | 10 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 955 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 1005 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 3 | 1055 | 600 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| Tue | 151 | 627 | 21 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 2 | 205 | 627 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 5 | 255 | 627 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 5 | 305 | 627 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 356 | 627 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 405 | 627 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 455 | 627 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 505 | 627 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 555 | 627 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 606 | 627 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 656 | 627 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 705 | 627 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 11 | 754 | 627 | 10 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 12 | 803 | 627 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 853 | 627 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 903 | 627 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 955 | 627 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 5 | 1005 | 627 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 4 | 1055 | 627 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| The range needs 6 drones and 2 operators from 18:00 to 22:00. Now 6 drones can work and Priya watches alone. | 1128 | 629 | 239 | 85 | Inter | 15 | 400 | #9FB0C7 |
| Drone vs bike | 76 | 644 | 85 | 16 | Inter | 13 | 600 | #0E1B2C |
| Wed | 146 | 654 | 26 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 2 | 205 | 654 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 4 | 255 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 4 | 305 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 356 | 654 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 405 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 455 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 505 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 556 | 654 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 605 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 655 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 706 | 654 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 755 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 12 | 803 | 654 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 13 | 853 | 654 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 12 | 903 | 654 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 955 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 1005 | 654 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 2 | 1055 | 654 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| Thu | 150 | 681 | 22 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 2 | 205 | 681 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 4 | 255 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 305 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 355 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 405 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 453 | 681 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 505 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 555 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 605 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 655 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 706 | 681 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 753 | 681 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 12 | 803 | 681 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 12 | 853 | 681 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 12 | 903 | 681 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 955 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 1005 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 3 | 1055 | 681 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| Delivery time accuracy | 76 | 693 | 144 | 16 | Inter | 13 | 600 | #0E1B2C |
| Fri | 158 | 708 | 14 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 1 | 207 | 708 | 5 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 4 | 255 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 5 | 305 | 708 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 355 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 403 | 708 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 455 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 505 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 555 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 605 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 655 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 703 | 708 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 11 | 754 | 708 | 10 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 12 | 803 | 708 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 15 | 853 | 708 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 13 | 903 | 708 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 955 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 1005 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 3 | 1055 | 708 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| Sat, today | 113 | 735 | 59 | 15 | Inter | 12 | 700 | #E8EEF7 |
| 2 | 205 | 735 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 3 | 255 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 305 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 355 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 405 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 455 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 7 | 506 | 735 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 12 | 553 | 735 | 12 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 605 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 655 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 705 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 753 | 735 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 13 | 803 | 735 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 13 | 853 | 735 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 16 | 903 | 735 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 955 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 1005 | 735 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 2 | 1055 | 735 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| Locker simulator | 76 | 742 | 105 | 16 | Inter | 13 | 600 | #0E1B2C |
| Ask a second operator | 1190 | 748 | 165 | 19 | Inter | 15 | 700 | #0E1B2C |
| Sun | 150 | 762 | 22 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 2 | 205 | 762 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 5 | 255 | 762 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 5 | 305 | 762 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 355 | 762 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 11 | 404 | 762 | 10 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 11 | 454 | 762 | 10 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 505 | 762 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 555 | 762 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 8 | 605 | 762 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 655 | 762 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 703 | 762 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 10 | 753 | 762 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 13 | 803 | 762 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 16 | 853 | 762 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 13 | 903 | 762 | 13 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 9 | 955 | 762 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 6 | 1005 | 762 | 8 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 2 | 1055 | 762 | 7 | 15 | Inter | 12 | 500 | #E8EEF7 |
| 06 | 201 | 790 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 07 | 252 | 790 | 14 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 08 | 302 | 790 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 09 | 351 | 790 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 10 | 403 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 11 | 454 | 790 | 10 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12 | 503 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 13 | 553 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 14 | 603 | 790 | 13 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 15 | 653 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 16 | 703 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 17 | 753 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18 | 803 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 19 | 853 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 20 | 902 | 790 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 21 | 953 | 790 | 12 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 22 | 1002 | 790 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 23 | 1052 | 790 | 15 | 15 | Inter | 12 | 400 | #E8EEF7 |
| See why the forecast says this | 1169 | 807 | 206 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Drones are counted for the top of the range: half the orders by drone, two trips an hour each, and one spare. One operator watches up to 5 drones. You have 8 drones, and 2 are held at Maninagar until 19:00. | 96 | 837 | 974 | 35 | Inter | 13 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOSTodayLive mapOrdersFleet and safetyAi | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Main | 0 | 0 | 72 | 900 | #111C2E | – | 0px |
| Trust | 1104 | 0 | 336 | 900 | #111C2E | – | 0px |
| – | 16 | 14 | 40 | 40 | #7C6CF2 | – | 12px |
| Show | 812 | 14 | 268 | 36 | #111C2E | – | 10px |
| City | 815 | 17 | 87 | 30 | #E8EEF7 | – | 8px |
| SOS | 64 | 74 | 51 | 30 | #E8EEF7 | – | 8px |
| Today | 64 | 123 | 63 | 30 | #E8EEF7 | – | 8px |
| Live map | 64 | 172 | 80 | 30 | #E8EEF7 | – | 8px |
| Orders | 64 | 221 | 67 | 30 | #E8EEF7 | – | 8px |
| 08:00 had 10 ordersWe said 4 to 9. | 1128 | 256 | 288 | 61 | – | 1px solid #24344D | 0px |
| Fleet and safety | 64 | 270 | 125 | 30 | #E8EEF7 | – | 8px |
| 14:00 had 12 ordersWe said 5 to 11. | 1128 | 317 | 288 | 61 | – | 1px solid #24344D | 0px |
| Airspace | 64 | 319 | 80 | 30 | #E8EEF7 | – | 8px |
| Demand | 64 | 380 | 76 | 30 | #E8EEF7 | – | 8px |
| Peak time | 12 | 423 | 48 | 46 | #24344D | – | 12px |
| Peak time | 64 | 429 | 86 | 30 | #E8EEF7 | – | 8px |
| – | 1234 | 464 | 68 | 10 | #5B9BFF | – | 0px 5px 5px 0px |
| Stock forecast | 64 | 478 | 115 | 30 | #E8EEF7 | – | 8px |
| – | 1234 | 494 | 110 | 10 | #5C7294 | – | 0px 5px 5px 0px |
| Hub planner | 64 | 527 | 101 | 30 | #E8EEF7 | – | 8px |
| Rentals | 64 | 576 | 71 | 30 | #E8EEF7 | – | 8px |
| Drone vs bike | 64 | 637 | 109 | 30 | #E8EEF7 | – | 8px |
| Delivery time accuracy | 64 | 686 | 168 | 30 | #E8EEF7 | – | 8px |
| Ask a second operator | 1128 | 734 | 288 | 48 | #FF9F1C | – | 12px |
| Locker simulator | 64 | 735 | 129 | 30 | #E8EEF7 | – | 8px |
| See why the forecast says this | 1128 | 794 | 288 | 44 | – | 1px solid #3A4E6C | 10px |
