# RH-09 Restock

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S4-FE-01 |
| Replaces designs | S4x-03, S4x-04 |
| States | default |
| Design source | `docs/screens/html/RH-09.html` |
| Reference | `docs/screens/reference/RH-09.png` (2×) |

**Notes:** Review and history on one page. Suggested amounts 45, 12 and 45 (102 units), changed in pack steps. Below, sent requests travel Sent, Approved, Here; a cancelled one stops at an amber mark. "It’s here" marks an approved request as received and adds the stock.

## Drawings on this page

- default: `strip`, `sachet`, `antacid-bottle`, `distributor-crate`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- expected_on per request
- created_by name
- PATCH /hub/restock-requests/:id with status=received or cancelled
- who approves a request (the tickets do not say)

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Check the order | 176 | 24 | 256 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| 102 | 1073 | 31 | 97 | 70 | Jakarta | 56 | 700 | #0E1B2C |
| Add a note | 632 | 36 | 89 | 20 | Inter | 17 | 700 | #0E1B2C |
| units | 1129 | 98 | 41 | 21 | Inter | 18 | 400 | #0E1B2C |
| Paracetamol 650 mg | 222 | 122 | 222 | 26 | Inter | 22 | 700 | #0E1B2C |
| 45 | 611 | 122 | 46 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Runs out today | 222 | 154 | 123 | 20 | Inter | 17 | 600 | #A3222D |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Antacid gel 170 ml | 222 | 234 | 195 | 26 | Inter | 22 | 700 | #0E1B2C |
| 12 | 611 | 234 | 46 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| Runs out Sun, SD-2414 needs 8 | 222 | 266 | 258 | 20 | Inter | 17 | 600 | #A3222D |
| Here on Monday | 796 | 268 | 214 | 35 | Jakarta | 28 | 700 | #0E1B2C |
| 22 Feb, 2 days after you send it | 796 | 306 | 253 | 20 | Inter | 17 | 400 | #0E1B2C |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| ORS sachet | 222 | 346 | 124 | 26 | Inter | 22 | 700 | #0E1B2C |
| 45 | 611 | 346 | 46 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| Send the request | 892 | 369 | 175 | 25 | Inter | 21 | 700 | #0E1B2C |
| Runs out Mon | 222 | 378 | 111 | 20 | Inter | 17 | 400 | #4A5568 |
| Stock | 30 | 407 | 45 | 20 | Inter | 16 | 700 | #0E1B2C |
| Already sent | 128 | 456 | 152 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Vitamin C 20, Cough syrup 12 | 250 | 521 | 257 | 21 | Inter | 18 | 600 | #0E1B2C |
| RR-0039 | 128 | 523 | 89 | 24 | Inter | 20 | 700 | #0E1B2C |
| It’s here | 1041 | 538 | 74 | 23 | Inter | 19 | 700 | #0E1B2C |
| Dev, Fri 19 Feb 18:10 | 250 | 549 | 165 | 20 | Inter | 16 | 400 | #4A5568 |
| Sent | 543 | 558 | 34 | 20 | Inter | 16 | 400 | #0E1B2C |
| Approved | 672 | 558 | 77 | 20 | Inter | 16 | 700 | #0E1B2C |
| Here | 842 | 558 | 36 | 20 | Inter | 16 | 400 | #4A5568 |
| Rx | 42 | 583 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Insulin pen needles 20 | 250 | 625 | 196 | 21 | Inter | 18 | 600 | #0E1B2C |
| RR-0035 | 128 | 627 | 88 | 24 | Inter | 20 | 700 | #0E1B2C |
| 20 added | 986 | 630 | 78 | 20 | Inter | 17 | 600 | #0B7A5A |
| Dev, Mon 15 Feb 11:02 | 250 | 653 | 179 | 20 | Inter | 16 | 400 | #4A5568 |
| to shelf F2 | 986 | 654 | 87 | 20 | Inter | 17 | 600 | #0B7A5A |
| Sent | 543 | 662 | 34 | 20 | Inter | 16 | 400 | #0E1B2C |
| Approved | 673 | 662 | 73 | 20 | Inter | 16 | 400 | #0E1B2C |
| Here | 841 | 662 | 37 | 20 | Inter | 16 | 700 | #0E1B2C |
| Vitamin C 30 | 250 | 729 | 112 | 21 | Inter | 18 | 600 | #0E1B2C |
| RR-0031 | 128 | 731 | 84 | 24 | Inter | 20 | 700 | #0E1B2C |
| Cancelled | 652 | 738 | 83 | 20 | Inter | 17 | 700 | #8A5300 |
| Nothing ordered | 986 | 742 | 131 | 20 | Inter | 17 | 400 | #4A5568 |
| Dev, Sun 14 Feb 09:40 | 250 | 757 | 175 | 20 | Inter | 16 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRxCheck the order | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| – | 764 | 0 | 430 | 436 | #E9E0CF | – | 0px |
| Fewer | 528 | 116 | 64 | 64 | #F0E9DC | – | 16px |
| More | 676 | 116 | 64 | 64 | #F0E9DC | – | 16px |
| Fewer | 528 | 228 | 64 | 64 | #F0E9DC | – | 16px |
| More | 676 | 228 | 64 | 64 | #F0E9DC | – | 16px |
| Fewer | 528 | 340 | 64 | 64 | #F0E9DC | – | 16px |
| More | 676 | 340 | 64 | 64 | #F0E9DC | – | 16px |
| Send the request | 788 | 346 | 382 | 72 | #FF9F1C | – | 18px |
| Stock | 10 | 360 | 84 | 80 | #FF9F1C | – | 16px |
| It’s here | 986 | 518 | 184 | 64 | #FFFFFF | 2px solid #0E1B2C | 18px |
