# RC-03 Shop

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S1-FE-04 |
| Replaces designs | C06-C08 |
| States | search, product, no-result |
| Design source | `docs/screens/html/RC-03.html` |
| Reference | `docs/screens/reference/RC-03.png` (2×) |

**Notes:** Intent: find one medicine fast, even misspelled. States: search, product, no-result. "paracetmol" finds paracetamol. Best match is large on the shelf and has the only marigold button. Pack drawings never identify a medicine: name and strength always stand beside them, and the product page says "Drawing. Your pack may look different." Paracetamol 650 mg is ₹32, MRP ₹35, 20 g, 90 x 50 mm, up to 5 per order, 42 in stock (API sample). Dose questions go to the leaflet or a pharmacist. New invented prices: paracetamol 500 mg ₹14, paracetamol syrup ₹38, aceclofenac and paracetamol ₹64.

## Drawings on this page

- search: `tablet-strip-15`, `strip`, `syrup-carton`, `prescription-page`
- product: `tablet-strip-15`
- no-result: `shelf-gap`, `syrup-carton`, `strip`, `bandages`, `baby-care`, `water-bottle`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- products: matched_query, the corrected spelling
- products: total_count
- back-in-stock request endpoint
- product label_text (approved wording) separate from description

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| paracetmol | 68 | 28 | 90 | 20 | Inter | 17 | 400 | #0E1B2C |
| thermos | 1008 | 28 | 66 | 20 | Inter | 17 | 400 | #0E1B2C |
| 50 mm | 636 | 33 | 50 | 19 | Inter | 15 | 600 | #0E1B2C |
| All | 20 | 80 | 19 | 19 | Inter | 15 | 700 | #0E1B2C |
| Medicines | 64 | 80 | 73 | 19 | Inter | 15 | 400 | #0E1B2C |
| First aid | 153 | 80 | 56 | 19 | Inter | 15 | 400 | #0E1B2C |
| Baby care | 226 | 80 | 71 | 19 | Inter | 15 | 400 | #0E1B2C |
| Groceries | 314 | 80 | 69 | 19 | Inter | 15 | 400 | #0E1B2C |
| All | 960 | 80 | 19 | 19 | Inter | 15 | 700 | #0E1B2C |
| Medicines | 1004 | 80 | 73 | 19 | Inter | 15 | 400 | #0E1B2C |
| First aid | 1093 | 80 | 56 | 19 | Inter | 15 | 400 | #0E1B2C |
| Baby care | 1166 | 80 | 71 | 19 | Inter | 15 | 400 | #0E1B2C |
| Groceries | 1254 | 80 | 69 | 19 | Inter | 15 | 400 | #0E1B2C |
| 4 results for “paracetamol” | 20 | 123 | 191 | 19 | Inter | 15 | 400 | #4A5568 |
| Paracetamol 650 mg | 194 | 163 | 131 | 55 | Jakarta | 22 | 700 | #0E1B2C |
| 90 mm | 798 | 191 | 50 | 19 | Inter | 15 | 600 | #0E1B2C |
| 15 tablets, 20 g | 194 | 223 | 119 | 20 | Inter | 16 | 400 | #4A5568 |
| MRP | 194 | 253 | 37 | 19 | Inter | 15 | 400 | #4A5568 |
| ₹35 | 231 | 253 | 28 | 19 | Inter | 15 | 400 | #4A5568 |
| ₹32 | 194 | 290 | 58 | 40 | Jakarta | 32 | 700 | #0E1B2C |
| Add | 309 | 302 | 34 | 20 | Inter | 17 | 700 | #0E1B2C |
| “thermos” isn’t on our shelves | 960 | 314 | 335 | 30 | Jakarta | 24 | 700 | #0E1B2C |
| Drawing. Your pack may look different. | 490 | 345 | 257 | 17 | Inter | 14 | 400 | #0E1B2C |
| Is it a medicine? Check the name on the strip or the box. Or look here: | 960 | 348 | 339 | 44 | Inter | 16 | 400 | #4A5568 |
| Paracetamol 650 mg | 490 | 385 | 287 | 38 | Jakarta | 30 | 700 | #0E1B2C |
| ₹32 | 490 | 422 | 62 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| MRP | 564 | 441 | 39 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹35 | 603 | 441 | 29 | 20 | Inter | 16 | 400 | #4A5568 |
| In the pack | 490 | 486 | 84 | 20 | Inter | 16 | 400 | #4A5568 |
| 15 tablets, 20 g | 719 | 486 | 121 | 20 | Inter | 16 | 600 | #0E1B2C |
| Paracetamol 500 mg | 20 | 510 | 98 | 41 | Inter | 16 | 700 | #0E1B2C |
| Paracetamol syrup | 204 | 510 | 98 | 41 | Inter | 16 | 700 | #0E1B2C |
| Prescription | 490 | 530 | 91 | 20 | Inter | 16 | 400 | #4A5568 |
| Not needed | 750 | 530 | 90 | 20 | Inter | 16 | 600 | #0E1B2C |
| 10 tablets, | 20 | 555 | 79 | 19 | Inter | 15 | 400 | #0E1B2C |
| ₹14 | 99 | 555 | 28 | 19 | Inter | 15 | 700 | #0E1B2C |
| 60 ml, out of stock | 204 | 555 | 132 | 19 | Inter | 15 | 400 | #8A5300 |
| Medicines | 960 | 565 | 80 | 20 | Inter | 16 | 600 | #0E1B2C |
| First aid | 1165 | 565 | 62 | 20 | Inter | 16 | 600 | #0E1B2C |
| Most per order | 490 | 574 | 112 | 20 | Inter | 16 | 400 | #4A5568 |
| 5 strips | 782 | 574 | 59 | 20 | Inter | 16 | 600 | #0E1B2C |
| Aceclofenac and paracetamol | 98 | 609 | 233 | 20 | Inter | 16 | 700 | #0E1B2C |
| In stock near you | 490 | 618 | 130 | 20 | Inter | 16 | 400 | #4A5568 |
| 42 strips | 771 | 618 | 69 | 20 | Inter | 16 | 600 | #0E1B2C |
| 10 tablets, | 98 | 631 | 79 | 19 | Inter | 15 | 400 | #0E1B2C |
| ₹64 | 177 | 631 | 28 | 19 | Inter | 15 | 700 | #0E1B2C |
| Needs a prescription | 98 | 655 | 151 | 19 | Inter | 15 | 600 | #8A5300 |
| Label: for fever and pain. For how much and how often, read the leaflet or ask a pharmacist. | 490 | 663 | 346 | 41 | Inter | 15 | 400 | #0E1B2C |
| Ask a pharmacist | 490 | 720 | 134 | 20 | Inter | 16 | 600 | #1659D6 |
| Not sure which one? | 20 | 725 | 155 | 20 | Inter | 16 | 400 | #4A5568 |
| Ask a pharmacist | 236 | 725 | 134 | 20 | Inter | 16 | 600 | #1659D6 |
| Baby care | 960 | 737 | 77 | 20 | Inter | 16 | 600 | #0E1B2C |
| Groceries | 1165 | 737 | 75 | 20 | Inter | 16 | 600 | #0E1B2C |
| 2 | 552 | 784 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| Add 2, ₹64 | 693 | 784 | 90 | 20 | Inter | 17 | 700 | #0E1B2C |
| Home | 35 | 803 | 40 | 17 | Inter | 14 | 700 | #0E1B2C |
| SOS | 134 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 227 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 314 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |
| Home | 975 | 803 | 40 | 17 | Inter | 14 | 700 | #0E1B2C |
| SOS | 1074 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 1167 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 1254 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| paracetmolAllMedicinesFirst aidBaby care | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Search results | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Product | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| No result | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| paracetmol | 20 | 12 | 350 | 52 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Back | 482 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| thermos | 960 | 12 | 350 | 52 | #FFFFFF | 2px solid #0E1B2C | 16px |
| – | 0 | 112 | 390 | 242 | #E7EDF4 | – | 0px |
| Add Paracetamol 650 mg | 282 | 288 | 88 | 48 | #FF9F1C | – | 14px |
| – | 0 | 352 | 390 | 10 | #CDBC9F | 2px solid #0E1B2C | 0px |
| – | 0 | 362 | 390 | 132 | #F0E7D8 | – | 0px |
| – | 940 | 404 | 390 | 154 | #F0E7D8 | – | 0px |
| – | 0 | 492 | 390 | 10 | #CDBC9F | 2px solid #0E1B2C | 0px |
| Add Paracetamol 500 mg | 132 | 510 | 44 | 44 | #FFFFFF | 2px solid #0E1B2C | 14px |
| – | 940 | 556 | 390 | 38 | #CDBC9F | 2px solid #0E1B2C | 0px |
| – | 940 | 586 | 390 | 144 | #F0E7D8 | – | 0px |
| Add Aceclofenac and paracetamol | 326 | 632 | 44 | 44 | #FFFFFF | 2px solid #0E1B2C | 14px |
| – | 940 | 728 | 390 | 38 | #CDBC9F | 2px solid #0E1B2C | 0px |
| Main | 0 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| – | 490 | 766 | 134 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Add 2, ₹64 | 636 | 766 | 204 | 56 | #FF9F1C | – | 16px |
| Main | 940 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
