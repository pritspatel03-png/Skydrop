# RH-08 Stock

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S4-FE-01 |
| Replaces designs | S4x-01, S4x-02 |
| States | default |
| Design source | `docs/screens/html/RH-08.html` |
| Reference | `docs/screens/reference/RH-08.png` (2×) |

**Notes:** Each product is a line of days: how long the free stock lasts, against the Monday delivery. Hatched red = days without stock. The right panel explains one suggestion with the shelf itself: 38 sold in a week + 8 spare − 4 free = 42 missing, packs of 5, so 45. Same formula for every row: ceil((forecast_7d + safety_stock − available) / pack) × pack, none when cover is 7 days or more. Forecast is labelled simulated. Tapping a row changes the panel; ticking a row adds it to the order.

## Drawings on this page

- default: `strip`, `sachet`, `bottle`, `antacid-bottle`, `medicine-carton`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- shelf and pack_size on every inventory item
- next_delivery_on or lead_time_days
- forecast generated_at and is_simulated
- low_only filter is there; add sort by days_of_cover

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Stock | 128 | 20 | 95 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Why 45 strips? | 848 | 20 | 231 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Name or shelf | 300 | 34 | 113 | 20 | Inter | 17 | 400 | #5B6472 |
| Low only | 598 | 34 | 74 | 20 | Inter | 17 | 600 | #0E1B2C |
| Requests 3 | 694 | 34 | 93 | 20 | Inter | 17 | 700 | #0E1B2C |
| Paracetamol 650 mg, shelf A3 | 848 | 68 | 243 | 20 | Inter | 17 | 400 | #0E1B2C |
| Today | 426 | 82 | 47 | 20 | Inter | 16 | 600 | #0E1B2C |
| Mon delivery | 504 | 82 | 102 | 20 | Inter | 16 | 700 | #0B7A5A |
| Sat | 662 | 82 | 24 | 20 | Inter | 16 | 400 | #4A5568 |
| You sell about 38 in a week | 848 | 108 | 227 | 20 | Inter | 17 | 700 | #0E1B2C |
| +45 | 739 | 132 | 61 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Paracetamol 650 mg | 244 | 138 | 182 | 21 | Inter | 18 | 700 | #0E1B2C |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Runs out today | 528 | 153 | 117 | 20 | Inter | 16 | 700 | #A3222D |
| 4 free, shelf A3 | 244 | 166 | 117 | 20 | Inter | 16 | 400 | #4A5568 |
| strips | 758 | 174 | 42 | 20 | Inter | 16 | 400 | #4A5568 |
| +12 | 739 | 224 | 61 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Antacid gel 170 ml | 244 | 230 | 160 | 21 | Inter | 18 | 700 | #0E1B2C |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Runs out Sun | 528 | 245 | 103 | 20 | Inter | 16 | 700 | #A3222D |
| 2 free, shelf C3 | 244 | 258 | 117 | 20 | Inter | 16 | 400 | #4A5568 |
| bottles | 748 | 266 | 52 | 20 | Inter | 16 | 400 | #4A5568 |
| and keep 8 spare | 1008 | 278 | 143 | 20 | Inter | 17 | 700 | #0E1B2C |
| +45 | 739 | 316 | 61 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| ORS sachet | 244 | 322 | 101 | 21 | Inter | 18 | 700 | #0E1B2C |
| Runs out Mon | 539 | 337 | 104 | 20 | Inter | 16 | 400 | #0E1B2C |
| 16 free, shelf B1 | 244 | 350 | 119 | 20 | Inter | 16 | 400 | #4A5568 |
| Sells this week | 848 | 354 | 126 | 21 | Inter | 18 | 400 | #0E1B2C |
| 38 | 1147 | 354 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| sachets | 741 | 358 | 59 | 20 | Inter | 16 | 400 | #4A5568 |
| Spare for busy days | 848 | 394 | 170 | 21 | Inter | 18 | 400 | #0E1B2C |
| + 8 | 1142 | 394 | 28 | 21 | Inter | 18 | 400 | #0E1B2C |
| Stock | 30 | 407 | 45 | 20 | Inter | 16 | 700 | #0E1B2C |
| +30 | 739 | 408 | 61 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Cetirizine 10 mg | 244 | 414 | 141 | 21 | Inter | 18 | 700 | #0E1B2C |
| Runs out Mon | 554 | 429 | 104 | 20 | Inter | 16 | 400 | #0E1B2C |
| Free on the shelf | 848 | 434 | 142 | 21 | Inter | 18 | 400 | #0E1B2C |
| − 4 | 1142 | 434 | 28 | 21 | Inter | 18 | 400 | #0E1B2C |
| 14 free, shelf A5 | 244 | 442 | 123 | 20 | Inter | 16 | 400 | #4A5568 |
| strips | 758 | 450 | 42 | 20 | Inter | 16 | 400 | #4A5568 |
| Missing | 848 | 487 | 77 | 24 | Inter | 20 | 700 | #0E1B2C |
| 42 | 1144 | 487 | 26 | 24 | Inter | 20 | 700 | #0E1B2C |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| +15 | 739 | 500 | 61 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Insulin pen needles | 244 | 506 | 170 | 21 | Inter | 18 | 700 | #0E1B2C |
| Runs out Tue | 588 | 521 | 99 | 20 | Inter | 16 | 400 | #0E1B2C |
| Packs hold 5, so order 45. | 848 | 526 | 223 | 21 | Inter | 18 | 400 | #0E1B2C |
| 10 free, shelf F2 | 244 | 534 | 121 | 20 | Inter | 16 | 400 | #4A5568 |
| boxes | 755 | 542 | 45 | 20 | Inter | 16 | 400 | #4A5568 |
| Rx | 42 | 583 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Shelf A3 runs out today. The next delivery is Monday, so there is a gap. | 848 | 592 | 316 | 47 | Inter | 18 | 400 | #0E1B2C |
| Cough syrup 100 ml | 244 | 598 | 175 | 21 | Inter | 18 | 700 | #0E1B2C |
| Enough | 743 | 613 | 57 | 20 | Inter | 16 | 400 | #4A5568 |
| 12 free, shelf C2 | 244 | 626 | 123 | 20 | Inter | 16 | 400 | #4A5568 |
| A suggestion. You decide. | 848 | 678 | 229 | 21 | Inter | 18 | 700 | #0E1B2C |
| Forecast from simulated sales, updated 02:04. | 128 | 694 | 351 | 20 | Inter | 16 | 400 | #4A5568 |
| Check the order, 3 items | 271 | 764 | 237 | 24 | Inter | 20 | 700 | #0E1B2C |
| Clear | 707 | 764 | 49 | 23 | Inter | 19 | 700 | #0E1B2C |
| Fix the shelf count | 924 | 764 | 171 | 23 | Inter | 19 | 700 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRxStock Name or s | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| – | 824 | 0 | 370 | 834 | #E4EDFB | – | 0px |
| Name or shelf | 248 | 16 | 272 | 56 | #FFFFFF | 2px solid #8A93A1 | 16px |
| – | 536 | 28 | 52 | 32 | #7A8494 | – | 16px |
| – | 540 | 32 | 24 | 24 | #FFFFFF | – | 12px |
| – | 104 | 118 | 720 | 92 | #FFFFFF | – | 0px |
| – | 130 | 146 | 36 | 36 | #0E1B2C | – | 10px |
| – | 104 | 210 | 720 | 92 | #FFFFFF | – | 0px |
| – | 130 | 238 | 36 | 36 | #0E1B2C | – | 10px |
| and keep 8 spare | 1000 | 276 | 172 | 24 | #E4EDFB | – | 0px |
| – | 104 | 302 | 720 | 92 | #FFFFFF | – | 0px |
| – | 130 | 330 | 36 | 36 | #0E1B2C | – | 10px |
| Stock | 10 | 360 | 84 | 80 | #FF9F1C | – | 16px |
| – | 130 | 422 | 36 | 36 | #FFFFFF | 3px solid #0E1B2C | 10px |
| Missing42 | 848 | 476 | 322 | 44 | – | 2px solid #0E1B2C | 0px |
| – | 130 | 514 | 36 | 36 | #FFFFFF | 3px solid #0E1B2C | 10px |
| Check the order, 3 items | 128 | 742 | 524 | 68 | #FF9F1C | – | 18px |
| Clear | 664 | 742 | 136 | 68 | #FFFFFF | 2px solid #0E1B2C | 18px |
| Fix the shelf count | 848 | 742 | 322 | 68 | – | 2px solid #0E1B2C | 18px |
