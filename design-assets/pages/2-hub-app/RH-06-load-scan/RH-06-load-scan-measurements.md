# RH-06 LoadScan

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S3-FE-03 |
| Replaces designs | S3x-06, S3x-08 |
| States | default |
| Design source | `docs/screens/html/RH-06.html` |
| Reference | `docs/screens/reference/RH-06.png` (2×) |

**Notes:** Load SD-2412 at 18:10; Garud-2 is at 74% and leaves by itself at 78%, 18:12. Wrong box is an inline state of the scan page, not a dialog. Box and pad stand side by side, both numbers are written large and only the two digits that differ are coloured and underlined. "Nothing took off" comes first. Copy says where this box belongs (SD-2410 flies at 18:19 with Garud-3) and what to look for. No blame. Normal scan state: see RH-13. Staff never fly: after the right scan they close the latch and the drone checks itself and leaves.

## Drawings on this page

- wrong-box: `delivery-box-closed`, `box-label`, `landing-pad`, `drone-side`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- pad number and battery_pct of the assigned drone
- BOX_QR_MISMATCH details: scanned_order_id, its mode and rider, needed_order_id
- leave_by
- latch_closed event from the drone or simulator

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Wrong box | 136 | 16 | 307 | 75 | Jakarta | 60 | 700 | #A3222D |
| 2 min | 1062 | 23 | 108 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Load Garud-2 | 662 | 28 | 225 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Pad 2, 74% charged | 662 | 78 | 194 | 24 | Inter | 20 | 400 | #0E1B2C |
| to leave | 1103 | 79 | 67 | 21 | Inter | 18 | 400 | #4A5568 |
| Nothing took off. Garud-2 is waiting. | 136 | 94 | 350 | 24 | Inter | 20 | 600 | #0E1B2C |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 700 | #0E1B2C |
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| You scanned | 136 | 576 | 110 | 21 | Inter | 18 | 400 | #0E1B2C |
| Garud-2 needs | 662 | 576 | 128 | 21 | Inter | 18 | 400 | #0E1B2C |
| Rx | 42 | 583 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |
| 24 | 132 | 590 | 84 | 91 | Jakarta | 72 | 700 | #0E1B2C |
| 10 | 216 | 590 | 84 | 91 | Jakarta | 72 | 700 | #A3222D |
| 24 | 658 | 590 | 84 | 91 | Jakarta | 72 | 700 | #0E1B2C |
| 12 | 742 | 590 | 84 | 91 | Jakarta | 72 | 700 | #5B4BD6 |
| Flies later, with Garud-3. | 380 | 602 | 208 | 21 | Inter | 18 | 400 | #0E1B2C |
| Look on the rack for the label that ends in 12. | 906 | 602 | 247 | 47 | Inter | 18 | 400 | #0E1B2C |
| Put it back on the rack. | 380 | 628 | 196 | 21 | Inter | 18 | 400 | #0E1B2C |
| After the right box, close the latch. It checks itself and takes off. | 906 | 724 | 242 | 73 | Inter | 18 | 400 | #0E1B2C |
| Scan again | 320 | 743 | 140 | 31 | Inter | 26 | 700 | #0E1B2C |
| Type the code | 704 | 747 | 132 | 23 | Inter | 19 | 700 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRx Wrong boxNothi | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| – | 104 | 0 | 526 | 834 | #F9E6E2 | – | 0px |
| – | 630 | 0 | 564 | 834 | #EEECFC | – | 0px |
| Load | 10 | 272 | 84 | 80 | #FF9F1C | – | 16px |
| Scan again | 136 | 716 | 462 | 86 | #FF9F1C | – | 22px |
| Type the code | 662 | 716 | 216 | 86 | – | 2px solid #0E1B2C | 22px |
