# RH-03 Reject

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S3-FE-01 |
| Replaces designs | S3x-04 |
| States | default |
| Design source | `docs/screens/html/RH-03.html` |
| Reference | `docs/screens/reference/RH-03.png` (2×) |

**Notes:** Dialog over the board. A reason is required and maps to the API enum (out_of_stock, prescription_invalid, hub_closing, other). The right side shows what happens: the shelf with 2 free of 8 bottles, ₹1,702 back in full (items ₹1,677 + delivery ₹25), the other four items return to free stock. Reject is rose, not marigold, because it cannot be undone. Damaged items use "Something else" with a note.

## Drawings on this page

- out-of-stock: `strip`, `sachet`, `bottle`, `antacid-bottle`, `delivery-box-closed`, `box-label`, `bike-rider`, `drone-side`, `walk-courier`, `packer-portrait`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- items[]: product_id, name, qty, shelf, available
- refund_amount before the reject is sent
- next_delivery_on
- note is optional except for reason=other

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Orders | 128 | 20 | 112 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Navrangpura | 256 | 34 | 111 | 21 | Inter | 18 | 400 | #4A5568 |
| All | 448 | 34 | 26 | 20 | Inter | 17 | 700 | #0E1B2C |
| 9 | 473 | 34 | 11 | 20 | Inter | 17 | 900 | #0E1B2C |
| New | 519 | 34 | 41 | 20 | Inter | 17 | 400 | #0E1B2C |
| 2 | 560 | 34 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| Packing | 602 | 34 | 69 | 20 | Inter | 17 | 400 | #0E1B2C |
| 0 | 671 | 34 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| Ready | 711 | 34 | 55 | 20 | Inter | 17 | 400 | #0E1B2C |
| 2 | 766 | 34 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| On the way | 807 | 34 | 96 | 20 | Inter | 17 | 400 | #0E1B2C |
| 5 | 902 | 34 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| Hub open | 952 | 34 | 80 | 20 | Inter | 17 | 700 | #0E1B2C |
| Now 18:04 | 453 | 82 | 85 | 20 | Inter | 16 | 600 | #0E1B2C |
| 18:20 | 588 | 82 | 46 | 20 | Inter | 16 | 400 | #4A5568 |
| 18:35 | 696 | 82 | 46 | 20 | Inter | 16 | 400 | #4A5568 |
| 18:50 | 804 | 82 | 46 | 20 | Inter | 16 | 400 | #4A5568 |
| Why can’t you fill | 216 | 93 | 268 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| 8 | 139 | 99 | 83 | 189 | Jakarta | 150 | 700 | #0E1B2C |
| Shelf C3 | 712 | 102 | 75 | 21 | Inter | 18 | 700 | #0E1B2C |
| 2 free of 8 | 969 | 102 | 91 | 21 | Inter | 18 | 700 | #A3222D |
| SD-2412 | 252 | 131 | 108 | 31 | Inter | 26 | 700 | #0E1B2C |
| SD-2414? | 216 | 135 | 164 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Priority | 370 | 136 | 58 | 20 | Inter | 16 | 700 | #A3222D |
| Orders | 25 | 143 | 54 | 20 | Inter | 16 | 700 | #0E1B2C |
| Packed, load it | 252 | 170 | 127 | 21 | Inter | 18 | 600 | #0E1B2C |
| on Garud-2 | 252 | 196 | 99 | 21 | Inter | 18 | 600 | #0E1B2C |
| Leave | 529 | 214 | 49 | 20 | Inter | 17 | 600 | #0E1B2C |
| Promised | 642 | 214 | 77 | 20 | Inter | 17 | 600 | #0E1B2C |
| Out of stock | 270 | 215 | 137 | 28 | Inter | 23 | 700 | #FFFFFF |
| 3 items, 215 g, pad 2 | 252 | 226 | 166 | 20 | Inter | 17 | 400 | #4A5568 |
| Next delivery Mon 22 Feb | 712 | 230 | 207 | 20 | Inter | 17 | 400 | #0E1B2C |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| 18:12 | 529 | 238 | 49 | 20 | Inter | 17 | 600 | #0E1B2C |
| 18:29 | 657 | 238 | 49 | 20 | Inter | 17 | 600 | #0E1B2C |
| Antacid gel: 8 needed, 2 free | 270 | 246 | 233 | 20 | Inter | 17 | 400 | #E8EEF7 |
| Load it | 1007 | 250 | 65 | 24 | Inter | 20 | 700 | #0E1B2C |
| min to leave | 128 | 264 | 99 | 20 | Inter | 17 | 600 | #0E1B2C |
| What the customer gets | 712 | 288 | 211 | 21 | Inter | 18 | 700 | #0E1B2C |
| ₹1,702 | 708 | 312 | 253 | 96 | Jakarta | 76 | 700 | #0E1B2C |
| Prescription not valid | 270 | 313 | 218 | 25 | Inter | 21 | 700 | #0E1B2C |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| SD-2413 | 252 | 330 | 87 | 25 | Inter | 21 | 700 | #0E1B2C |
| New | 349 | 332 | 35 | 20 | Inter | 16 | 700 | #0E1B2C |
| 14 | 134 | 333 | 58 | 63 | Jakarta | 50 | 700 | #0E1B2C |
| Accept | 955 | 358 | 63 | 21 | Inter | 18 | 700 | #0E1B2C |
| min | 200 | 359 | 27 | 20 | Inter | 16 | 400 | #4A5568 |
| Reject | 1095 | 359 | 52 | 20 | Inter | 17 | 700 | #0E1B2C |
| 4 items, 1,420 g | 252 | 360 | 128 | 20 | Inter | 17 | 400 | #0E1B2C |
| by 18:33 | 671 | 380 | 69 | 20 | Inter | 16 | 400 | #4A5568 |
| By drone, Garud-1 | 252 | 384 | 146 | 20 | Inter | 17 | 400 | #4A5568 |
| Hub is closing | 270 | 389 | 144 | 25 | Inter | 21 | 700 | #0E1B2C |
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| back, in full. We tell them now and the order closes. | 712 | 408 | 323 | 47 | Inter | 18 | 400 | #0E1B2C |
| Something else | 270 | 452 | 159 | 25 | Inter | 21 | 700 | #0E1B2C |
| SD-2410 | 252 | 460 | 88 | 25 | Inter | 21 | 700 | #0E1B2C |
| Packed | 350 | 462 | 57 | 20 | Inter | 16 | 700 | #0B7A5A |
| 15 | 134 | 463 | 58 | 63 | Jakarta | 50 | 700 | #0E1B2C |
| Garud-3 is back | 1016 | 475 | 140 | 21 | Inter | 18 | 400 | #0E1B2C |
| Damaged, spilled, other | 270 | 482 | 189 | 20 | Inter | 17 | 400 | #4A5568 |
| min | 200 | 489 | 27 | 20 | Inter | 16 | 400 | #4A5568 |
| 1,180 g, on the rack | 252 | 490 | 154 | 20 | Inter | 17 | 400 | #0E1B2C |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| The other 4 items | 712 | 496 | 154 | 21 | Inter | 18 | 700 | #0E1B2C |
| 18:07 | 1016 | 501 | 51 | 21 | Inter | 18 | 700 | #0E1B2C |
| by 18:30 | 649 | 510 | 69 | 20 | Inter | 16 | 400 | #4A5568 |
| By drone, Garud-3 | 252 | 514 | 149 | 20 | Inter | 17 | 400 | #4A5568 |
| go back to free stock by themselves. | 712 | 524 | 296 | 20 | Inter | 17 | 400 | #0E1B2C |
| Add a note | 216 | 531 | 94 | 21 | Inter | 18 | 600 | #0E1B2C |
| Optional | 236 | 580 | 67 | 20 | Inter | 17 | 400 | #5B6472 |
| Rx | 42 | 583 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |
| SD-2414 | 252 | 590 | 88 | 25 | Inter | 21 | 700 | #0E1B2C |
| New | 350 | 592 | 35 | 20 | Inter | 16 | 700 | #0E1B2C |
| 23 | 134 | 593 | 58 | 63 | Jakarta | 50 | 700 | #0E1B2C |
| Accept | 955 | 618 | 63 | 21 | Inter | 18 | 700 | #0E1B2C |
| min | 200 | 619 | 27 | 20 | Inter | 16 | 400 | #4A5568 |
| Reject | 1095 | 619 | 52 | 20 | Inter | 17 | 700 | #0E1B2C |
| 5 items, 2,954 g | 252 | 620 | 130 | 20 | Inter | 17 | 400 | #0E1B2C |
| by 18:54 | 822 | 640 | 69 | 20 | Inter | 16 | 400 | #4A5568 |
| By bike, too heavy to fly | 252 | 644 | 193 | 20 | Inter | 17 | 400 | #4A5568 |
| Keep order | 263 | 696 | 102 | 23 | Inter | 19 | 700 | #0E1B2C |
| Reject and refund ₹1,702 | 770 | 696 | 229 | 23 | Inter | 19 | 700 | #FFFFFF |
| Garud-1 | 412 | 721 | 74 | 23 | Inter | 19 | 700 | #0E1B2C |
| Kabir | 676 | 721 | 50 | 23 | Inter | 19 | 700 | #0E1B2C |
| Imran, 3 stops | 918 | 721 | 132 | 23 | Inter | 19 | 700 | #0E1B2C |
| On the way | 128 | 725 | 105 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| SD-2409 | 412 | 747 | 73 | 20 | Inter | 16 | 400 | #0E1B2C |
| 18:06 | 485 | 747 | 43 | 20 | Inter | 16 | 600 | #0E1B2C |
| SD-2404 | 676 | 747 | 73 | 20 | Inter | 16 | 400 | #0E1B2C |
| 18:08 | 749 | 747 | 43 | 20 | Inter | 16 | 600 | #0E1B2C |
| SD-2403 | 918 | 747 | 73 | 20 | Inter | 16 | 400 | #0E1B2C |
| 18:07 | 991 | 747 | 42 | 20 | Inter | 16 | 600 | #0E1B2C |
| They need | 128 | 753 | 80 | 20 | Inter | 16 | 400 | #4A5568 |
| SD-2405 | 918 | 769 | 73 | 20 | Inter | 16 | 400 | #0E1B2C |
| 18:15 | 991 | 769 | 39 | 20 | Inter | 16 | 600 | #0E1B2C |
| nothing from you | 128 | 775 | 129 | 20 | Inter | 16 | 400 | #4A5568 |
| SD-2408 | 918 | 791 | 73 | 20 | Inter | 16 | 400 | #0E1B2C |
| 18:27 | 991 | 791 | 41 | 20 | Inter | 16 | 600 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRxOrdersNavrangpu | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| – | 0 | 0 | 1194 | 834 | #0E1B2C @0.62 | – | 0px |
| Dev, packer. Your shift | 1110 | 12 | 60 | 60 | #E4EDFB | – | 30px |
| – | 1042 | 28 | 52 | 32 | #0B7A5A | – | 16px |
| – | 1066 | 32 | 24 | 24 | #FFFFFF | – | 12px |
| Reject order SD-2414 | 184 | 64 | 900 | 706 | #FAF8F4 | – | 28px |
| – | 684 | 64 | 400 | 706 | #F0E7D8 | – | 0px |
| Orders | 10 | 96 | 84 | 80 | #FF9F1C | – | 16px |
| Out of stockAntacid gel: 8 needed, 2 fre | 184 | 196 | 500 | 92 | #0E1B2C | – | 0px |
| Leave | 525 | 214 | 57 | 20 | #FAF8F4 | – | 0px |
| Promised | 638 | 214 | 85 | 20 | #FAF8F4 | – | 0px |
| – | 216 | 226 | 32 | 32 | – | 3px solid #FFFFFF | 16px |
| Load it | 910 | 228 | 260 | 68 | #FF9F1C | – | 18px |
| – | 225 | 235 | 14 | 14 | #FFFFFF | – | 7px |
| 18:12 | 525 | 238 | 57 | 20 | #FAF8F4 | – | 0px |
| 18:29 | 653 | 238 | 57 | 20 | #FAF8F4 | – | 0px |
| – | 104 | 304 | 1090 | 130 | #FFFFFF | – | 0px |
| – | 216 | 310 | 32 | 32 | – | 3px solid #0E1B2C | 16px |
| Accept | 910 | 339 | 152 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| by 18:33 | 667 | 380 | 77 | 20 | #FFFFFF | – | 0px |
| – | 216 | 386 | 32 | 32 | – | 3px solid #0E1B2C | 16px |
| – | 216 | 462 | 32 | 32 | – | 3px solid #0E1B2C | 16px |
| by 18:30 | 645 | 510 | 77 | 20 | #FAF8F4 | – | 0px |
| Optional | 216 | 560 | 436 | 60 | #FFFFFF | 2px solid #8A93A1 | 14px |
| – | 104 | 564 | 1090 | 130 | #FFFFFF | – | 0px |
| Accept | 910 | 599 | 152 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| by 18:54 | 818 | 640 | 77 | 20 | #FFFFFF | – | 0px |
| Keep order | 216 | 674 | 196 | 68 | #FFFFFF | 2px solid #0E1B2C | 18px |
| Reject and refund ₹1,702 | 712 | 674 | 344 | 68 | #C62F3A | – | 18px |
| – | 104 | 698 | 1090 | 136 | #E4EDFB | – | 0px |
