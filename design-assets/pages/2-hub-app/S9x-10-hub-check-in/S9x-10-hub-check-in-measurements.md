# S9x-10 Hub tablet: rental check-in

| | |
|---|---|
| App | Hub app, tablet (1194×834) |
| Ticket | S9-FE-10 |
| States | default |
| Design source | `docs/screens/html/S9x-10.html` |
| Reference | `docs/screens/reference/S9x-10.png` (2×) |
| Motion | S9-M12: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Before 9 Feb and now 20 Feb. The rubber tip is worn on one side: normal wear, no charge, ₹800 back. The unit still waits for a new tip and a trained check before it goes out. Pictures are drawn placeholders and stamped.

## Data this screen needs

- asset: tag, item, booking_id, collected_by, collected_at
- photos: before[], now[] with taken_at and angle
- parts[]: name, expected, counted
- condition enum: fine | dirty | missing | damaged, note, checked_by
- refund_amount if fine
- hold_reason that blocks the asset from the next booking

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Check in CR-07 | 128 | 20 | 251 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Crutches, booking RN-0112, collected today by Imran | 398 | 34 | 451 | 21 | Inter | 18 | 400 | #4A5568 |
| Rescan | 1079 | 34 | 61 | 20 | Inter | 17 | 700 | #0E1B2C |
| Before, 9 Feb | 154 | 107 | 103 | 20 | Inter | 16 | 600 | #FFFFFF |
| Now, 20 Feb | 680 | 107 | 97 | 20 | Inter | 16 | 600 | #FFFFFF |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Worn on | 1026 | 261 | 69 | 20 | Inter | 17 | 600 | #FFFFFF |
| one side | 1026 | 283 | 70 | 20 | Inter | 17 | 600 | #FFFFFF |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Placeholder pictures | 986 | 421 | 159 | 20 | Inter | 16 | 600 | #FFFFFF |
| All parts are here | 128 | 486 | 170 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 2 of 2 crutches | 354 | 490 | 130 | 21 | Inter | 18 | 400 | #0E1B2C |
| 2 of 2 rubber tips | 539 | 490 | 148 | 21 | Inter | 18 | 400 | #0E1B2C |
| 1 of 1 bag | 743 | 490 | 88 | 21 | Inter | 18 | 400 | #0E1B2C |
| Change the count | 1024 | 490 | 146 | 20 | Inter | 17 | 600 | #1659D6 |
| Rent | 34 | 495 | 36 | 20 | Inter | 16 | 700 | #0E1B2C |
| How did it come back? | 128 | 548 | 276 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| Rx | 42 | 583 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Fine | 148 | 628 | 46 | 26 | Inter | 22 | 700 | #FFFFFF |
| Dirty | 413 | 628 | 53 | 26 | Inter | 22 | 700 | #0E1B2C |
| Missing | 677 | 628 | 85 | 26 | Inter | 22 | 700 | #0E1B2C |
| Damaged | 940 | 628 | 102 | 26 | Inter | 22 | 700 | #0E1B2C |
| Normal wear is fine | 148 | 656 | 147 | 20 | Inter | 16 | 400 | #E8EEF7 |
| We clean it, no charge | 413 | 656 | 168 | 20 | Inter | 16 | 400 | #4A5568 |
| A part is not here | 677 | 656 | 130 | 20 | Inter | 16 | 400 | #4A5568 |
| A second person looks | 940 | 656 | 173 | 20 | Inter | 16 | 400 | #4A5568 |
| The tip is normal wear, so there is no charge. | 128 | 724 | 410 | 23 | Inter | 19 | 600 | #0E1B2C |
| CR-07 waits for a new tip and a check by a trained person before the next rental. | 128 | 752 | 553 | 44 | Inter | 17 | 400 | #0E1B2C |
| Save and refund ₹800 | 831 | 758 | 226 | 25 | Inter | 21 | 700 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRxCheck in CR-07C | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| Rescan | 1020 | 16 | 150 | 56 | – | 2px solid #0E1B2C | 16px |
| Before, 9 Feb | 142 | 102 | 127 | 30 | #0E1B2C @0.88 | – | 6px |
| Now, 20 Feb | 668 | 102 | 121 | 30 | #0E1B2C @0.88 | – | 6px |
| Placeholder pictures | 974 | 416 | 183 | 30 | #0E1B2C @0.88 | – | 6px |
| Rent | 10 | 448 | 84 | 80 | #FF9F1C | – | 16px |
| FineNormal wear is fine | 128 | 600 | 252 | 104 | #0E1B2C | – | 18px |
| DirtyWe clean it, no charge | 391 | 600 | 252 | 104 | #FFFFFF | 2px solid #0E1B2C | 18px |
| MissingA part is not here | 655 | 600 | 252 | 104 | #FFFFFF | 2px solid #0E1B2C | 18px |
| DamagedA second person looks | 918 | 600 | 252 | 104 | #FFFFFF | 2px solid #0E1B2C | 18px |
| Save and refund ₹800 | 718 | 730 | 452 | 80 | #FF9F1C | – | 22px |
