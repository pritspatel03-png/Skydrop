# RH-02 Orders

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S3-FE-01 |
| Replaces designs | S3x-03, H01 |
| States | default |
| Design source | `docs/screens/html/RH-02.html` |
| Reference | `docs/screens/reference/RH-02.png` (2×) |

**Notes:** The board is about time left to promise. Each row: minutes left to leave the hub (big), the order, one line on a shared clock. Ink part = time you still have, tick = leave by, coloured part = the trip (violet drone, yellow bike), end mark = latest promised time. Sorted by leave-by time, priority first. minutes = promised_to − trip − now. Frozen at Sat 20 Feb, 18:04: SD-2412 8 min, SD-2413 14, SD-2410 15, SD-2414 23. SD-2412 is already packed (18:02, 215 g), so the action is Load it on Garud-2, pad 2. Orders, vehicles, promises and expected times are those of the dashboard (redesign/ops/HUB-SYNC.md); SD-2413 and SD-2414 are new and not accepted, so the dashboard does not have them yet. New orders sit on white. The four status counts of the ticket are filters (All 9, New 2, Packing 0, Ready 2, On the way 5). Orders on the way (Garud-1, Kabir on foot, Imran with three stops) move to the foot with their expected times because they need nothing. One marigold: the order with the least time.

## Drawings on this page

- default: `delivery-box-closed`, `box-label`, `bike-rider`, `drone-side`, `walk-courier`, `packer-portrait`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- promised_from, promised_to
- leave_by (server computes it from promised_to and the trip)
- mode: drone | bike and mode_reason (for example TOO_HEAVY)
- packed_at, pad and drone charge for packed orders
- items_picked for orders being packed
- rider: name, back_at
- drone_ready_at and next_drone_at
- in-flight rows: vehicle_name, eta_at
- server_time
- hub open or closed: GET and PATCH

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
| 8 | 139 | 99 | 83 | 189 | Jakarta | 150 | 700 | #0E1B2C |
| SD-2412 | 252 | 131 | 108 | 31 | Inter | 26 | 700 | #0E1B2C |
| Priority | 370 | 136 | 58 | 20 | Inter | 16 | 700 | #A3222D |
| Orders | 25 | 143 | 54 | 20 | Inter | 16 | 700 | #0E1B2C |
| Packed, load it | 252 | 170 | 127 | 21 | Inter | 18 | 600 | #0E1B2C |
| on Garud-2 | 252 | 196 | 99 | 21 | Inter | 18 | 600 | #0E1B2C |
| Leave | 529 | 214 | 49 | 20 | Inter | 17 | 600 | #0E1B2C |
| Promised | 642 | 214 | 77 | 20 | Inter | 17 | 600 | #0E1B2C |
| 3 items, 215 g, pad 2 | 252 | 226 | 166 | 20 | Inter | 17 | 400 | #4A5568 |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| 18:12 | 529 | 238 | 49 | 20 | Inter | 17 | 600 | #0E1B2C |
| 18:29 | 657 | 238 | 49 | 20 | Inter | 17 | 600 | #0E1B2C |
| Load it | 1007 | 250 | 65 | 24 | Inter | 20 | 700 | #0E1B2C |
| min to leave | 128 | 264 | 99 | 20 | Inter | 17 | 600 | #0E1B2C |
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
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| SD-2410 | 252 | 460 | 88 | 25 | Inter | 21 | 700 | #0E1B2C |
| Packed | 350 | 462 | 57 | 20 | Inter | 16 | 700 | #0B7A5A |
| 15 | 134 | 463 | 58 | 63 | Jakarta | 50 | 700 | #0E1B2C |
| Garud-3 is back | 1016 | 475 | 140 | 21 | Inter | 18 | 400 | #0E1B2C |
| min | 200 | 489 | 27 | 20 | Inter | 16 | 400 | #4A5568 |
| 1,180 g, on the rack | 252 | 490 | 154 | 20 | Inter | 17 | 400 | #0E1B2C |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| 18:07 | 1016 | 501 | 51 | 21 | Inter | 18 | 700 | #0E1B2C |
| by 18:30 | 649 | 510 | 69 | 20 | Inter | 16 | 400 | #4A5568 |
| By drone, Garud-3 | 252 | 514 | 149 | 20 | Inter | 17 | 400 | #4A5568 |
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
| Dev, packer. Your shift | 1110 | 12 | 60 | 60 | #E4EDFB | – | 30px |
| – | 1042 | 28 | 52 | 32 | #0B7A5A | – | 16px |
| – | 1066 | 32 | 24 | 24 | #FFFFFF | – | 12px |
| Orders | 10 | 96 | 84 | 80 | #FF9F1C | – | 16px |
| Leave | 525 | 214 | 57 | 20 | #FAF8F4 | – | 0px |
| Promised | 638 | 214 | 85 | 20 | #FAF8F4 | – | 0px |
| Load it | 910 | 228 | 260 | 68 | #FF9F1C | – | 18px |
| 18:12 | 525 | 238 | 57 | 20 | #FAF8F4 | – | 0px |
| 18:29 | 653 | 238 | 57 | 20 | #FAF8F4 | – | 0px |
| – | 104 | 304 | 1090 | 130 | #FFFFFF | – | 0px |
| Accept | 910 | 339 | 152 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| by 18:33 | 667 | 380 | 77 | 20 | #FFFFFF | – | 0px |
| by 18:30 | 645 | 510 | 77 | 20 | #FAF8F4 | – | 0px |
| – | 104 | 564 | 1090 | 130 | #FFFFFF | – | 0px |
| Accept | 910 | 599 | 152 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| by 18:54 | 818 | 640 | 77 | 20 | #FFFFFF | – | 0px |
| – | 104 | 698 | 1090 | 136 | #E4EDFB | – | 0px |
