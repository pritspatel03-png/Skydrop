# RH-10 RxQueue

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S5-FE-10 |
| Replaces designs | S5x-06 |
| States | default |
| Design source | `docs/screens/html/RH-10.html` |
| Reference | `docs/screens/reference/RH-10.png` (2×) |

**Notes:** Only for users with the pharmacist flag. The least certain prescription is already open on the left; the rest wait on the right. RX-1042 52%, RX-1041 71%, RX-1039 blocked by Schedule X. Customers appear only as the last four digits of their phone, as the API returns them. RX-1042 is not Meena’s prescription. Photos are drawn, synthetic and stamped.

## Drawings on this page

- default: `prescription-photo`, `pharmacist-portrait`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- block_reason (SCHEDULE_X)
- index of the least certain line
- counts: approved_today, rejected_today, needs_info
- asked_at for needs_info

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 to check | 632 | 18 | 212 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| The AI reads. You decide. | 632 | 80 | 243 | 24 | Inter | 20 | 400 | #0E1B2C |
| Nothing is packed before you approve. | 632 | 110 | 311 | 20 | Inter | 17 | 400 | #4A5568 |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Kavya J., reg. G-12345 | 994 | 160 | 176 | 20 | Inter | 16 | 600 | #0E1B2C |
| RX-1041 | 760 | 219 | 96 | 29 | Inter | 24 | 700 | #0E1B2C |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Phone ends 7044, sent 18:14 | 760 | 254 | 240 | 20 | Inter | 17 | 400 | #4A5568 |
| Open | 1094 | 265 | 47 | 21 | Inter | 18 | 700 | #0E1B2C |
| 71% sure | 902 | 288 | 80 | 20 | Inter | 17 | 600 | #0E1B2C |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| RX-1039 | 760 | 395 | 101 | 29 | Inter | 24 | 700 | #0E1B2C |
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Phone ends 4410, sent 18:09 | 760 | 430 | 240 | 20 | Inter | 17 | 400 | #4A5568 |
| Open | 1094 | 441 | 47 | 21 | Inter | 18 | 700 | #0E1B2C |
| Schedule X. Cannot be sold | 796 | 467 | 228 | 20 | Inter | 17 | 700 | #A3222D |
| Placeholder picture | 384 | 475 | 151 | 20 | Inter | 16 | 600 | #FFFFFF |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Check this one first | 128 | 534 | 169 | 21 | Inter | 18 | 600 | #E8EEF7 |
| RX-1042 | 128 | 556 | 184 | 56 | Jakarta | 44 | 700 | #FFFFFF |
| Waiting for the customer | 632 | 567 | 230 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Rx | 42 | 583 | 20 | 20 | Inter | 16 | 700 | #0E1B2C |
| Open | 1094 | 603 | 47 | 21 | Inter | 18 | 700 | #0E1B2C |
| RX-1038 | 632 | 604 | 85 | 24 | Inter | 20 | 700 | #0E1B2C |
| Asked for a clearer photo at 17:52 | 760 | 605 | 291 | 21 | Inter | 18 | 400 | #0E1B2C |
| Phone ends 5108. Order SD-2416, sent 18:18. | 128 | 618 | 381 | 21 | Inter | 18 | 400 | #FFFFFF |
| 52% sure | 128 | 654 | 85 | 21 | Inter | 18 | 700 | #FFFFFF |
| of line 3. The other three read well. | 213 | 654 | 301 | 21 | Inter | 18 | 400 | #FFFFFF |
| 14 | 632 | 681 | 65 | 70 | Jakarta | 56 | 700 | #0B7A5A |
| approved today, | 712 | 694 | 138 | 21 | Inter | 18 | 400 | #0E1B2C |
| See today’s list | 1002 | 705 | 132 | 21 | Inter | 18 | 700 | #0E1B2C |
| 1 rejected | 712 | 720 | 86 | 21 | Inter | 18 | 400 | #0E1B2C |
| Check RX-1042 | 261 | 747 | 182 | 29 | Inter | 24 | 700 | #0E1B2C |
| Lowest certainty comes first. Synthetic data. | 632 | 778 | 337 | 20 | Inter | 16 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRx Check this one | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| – | 104 | 0 | 496 | 834 | #6E573C | – | 0px |
| – | 1046 | 20 | 124 | 132 | #DDEBE3 | – | 12px |
| Open | 1066 | 246 | 104 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Open | 1066 | 422 | 104 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Placeholder picture | 372 | 470 | 175 | 30 | #0E1B2C @0.88 | – | 6px |
| Check this one firstRX-1042Phone ends 51 | 104 | 512 | 496 | 322 | #0E1B2C | – | 0px |
| Rx | 10 | 536 | 84 | 80 | #FF9F1C | – | 16px |
| Open | 1066 | 584 | 104 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Check RX-1042 | 128 | 718 | 448 | 88 | #FF9F1C | – | 22px |
