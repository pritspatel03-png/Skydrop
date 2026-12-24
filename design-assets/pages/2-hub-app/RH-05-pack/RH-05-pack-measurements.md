# RH-05 Pack

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S3-FE-02 |
| Replaces designs | S3x-05, H02 |
| States | default |
| Design source | `docs/screens/html/RH-05.html` |
| Reference | `docs/screens/reference/RH-05.png` (2×) |

**Notes:** Packing SD-2413 at 18:14, 4 min before it leaves with Garud-1, which is back at 18:14. It has 2 paracetamol strips, 10 ORS, 2 cough syrups and 2 antacids; SD-2412 is a different, lighter order. The box stands open on the scale with one cut-out per item. Expected = item weights + 380 g box = 1,420 g, tolerance 50 g. Scale reads 1,585 g, so 165 g too heavy, which is the weight of one cough syrup: the page names that item and asks to count it again. The weight line runs to the 2,500 g drone limit. Packed stays off until the weight passes. The dotted bottle is a guess from the weight, not something the app can see. If no single item explains the difference, show only the difference and "Check all items".

## Drawings on this page

- too-heavy: `strip`, `sachet`, `bottle`, `antacid-bottle`, `delivery-box-open`, `packing-scale`, `drone-side`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- item weight_g is there; also box.weight_g
- limit_g (2500)
- WEIGHT_MISMATCH details: likely_item { product_id, qty_diff } or null
- leave_by, drone name and pad
- box layout: which cut-out each item takes (later)

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 165 g too heavy | 592 | 17 | 381 | 66 | Jakarta | 52 | 700 | #A3222D |
| Pack SD-2413 | 128 | 20 | 223 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| That is the weight of one cough syrup. Count them again. | 592 | 86 | 228 | 80 | Inter | 20 | 400 | #0E1B2C |
| Paracetamol 650 mg | 240 | 93 | 192 | 23 | Inter | 19 | 700 | #0E1B2C |
| A3 | 503 | 101 | 33 | 33 | Jakarta | 26 | 700 | #4A5568 |
| 2 strips | 240 | 120 | 60 | 20 | Inter | 17 | 400 | #4A5568 |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| ORS sachet | 240 | 177 | 107 | 23 | Inter | 19 | 700 | #0E1B2C |
| B1 | 509 | 185 | 27 | 33 | Jakarta | 26 | 700 | #4A5568 |
| 10 sachets | 240 | 204 | 89 | 20 | Inter | 17 | 400 | #4A5568 |
| Pack | 33 | 231 | 38 | 20 | Inter | 16 | 700 | #0E1B2C |
| Count this one again | 256 | 270 | 170 | 20 | Inter | 17 | 700 | #A3222D |
| 2 | 464 | 291 | 60 | 131 | Jakarta | 104 | 700 | #0E1B2C |
| Cough syrup | 256 | 295 | 151 | 29 | Inter | 24 | 700 | #0E1B2C |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| 100 ml, shelf C2 | 256 | 328 | 129 | 20 | Inter | 17 | 400 | #4A5568 |
| There should be | 256 | 358 | 131 | 20 | Inter | 17 | 400 | #0E1B2C |
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Antacid gel 170 ml | 240 | 441 | 169 | 23 | Inter | 19 | 700 | #0E1B2C |
| C3 | 501 | 449 | 35 | 33 | Jakarta | 26 | 700 | #4A5568 |
| 2 bottles | 240 | 468 | 70 | 20 | Inter | 17 | 400 | #4A5568 |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| 4 min | 290 | 529 | 108 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Rx | 42 | 583 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |
| to leave with Garud-1. | 290 | 586 | 175 | 20 | Inter | 17 | 400 | #4A5568 |
| It is back on its pad. | 290 | 610 | 161 | 20 | Inter | 17 | 400 | #4A5568 |
| Items are in. The weight is not right yet. | 128 | 670 | 342 | 21 | Inter | 18 | 600 | #0E1B2C |
| Should be 1,420 g | 756 | 684 | 151 | 20 | Inter | 17 | 600 | #075C44 |
| 2,500 g | 1068 | 684 | 64 | 20 | Inter | 17 | 400 | #0E1B2C |
| give or take 50 g | 756 | 708 | 138 | 20 | Inter | 17 | 600 | #075C44 |
| drone limit | 1047 | 708 | 84 | 20 | Inter | 17 | 400 | #0E1B2C |
| Packed, load it | 194 | 764 | 135 | 23 | Inter | 19 | 700 | #5B6472 |
| Problem | 433 | 764 | 77 | 23 | Inter | 19 | 700 | #0E1B2C |
| Weigh again | 733 | 764 | 121 | 24 | Inter | 20 | 700 | #0E1B2C |
| Type weight | 1034 | 765 | 108 | 21 | Inter | 18 | 700 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRxPack SD-2413 Pa | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| – | 560 | 0 | 634 | 834 | #F9E6E2 | – | 0px |
| Pack | 10 | 184 | 84 | 80 | #FF9F1C | – | 16px |
| Count this one againCough syrup100 ml, s | 104 | 244 | 456 | 176 | #F9E6E2 | – | 0px |
| Packed, load it | 128 | 742 | 268 | 68 | #EAE2D4 | – | 18px |
| Problem | 408 | 742 | 128 | 68 | #FFFFFF | 2px solid #0E1B2C | 18px |
| Weigh again | 592 | 742 | 402 | 68 | #FF9F1C | – | 18px |
| Type weight | 1006 | 742 | 164 | 68 | – | 2px solid #0E1B2C | 18px |
