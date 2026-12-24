# S9x-06 Rent: in use, book return, money back

| | |
|---|---|
| App | Customer app (React Native, 390×844; multi-phone boards show states side by side, 80 px apart) |
| Ticket | S9-FE-09 |
| States | in-use, book-return, money-back |
| Design source | `docs/screens/html/S9x-06.html` |
| Reference | `docs/screens/reference/S9x-06.png` (2×), plus one per state |
| Motion | S9-M10, S9-M11: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** In use: 3 days left on Sat 20 Feb, back Tue 23 Feb 20:00, booking RN-0115 (unit CR-05 on the rental board); extend 3 days for ₹150 (₹350 − ₹200). Book return: a rider collects, 17:00–19:00 chosen; our missed slot costs the customer nothing. Money back: three real times, ₹1,008 − ₹208 = ₹800.

## Data this screen needs

- booking: id, item, starts_on, due_at, status, paid, deposit
- extension_quote: days, price, new_due_at, available
- pickup_slots[]: from, to, full
- return_checklist[]
- settlement: received_at, checked_at, refund_sent_at, kept, refunded, reason
- receipt_url

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rental RN-0115 | 60 | 24 | 117 | 20 | Inter | 16 | 600 | #0E1B2C |
| Get help | 305 | 24 | 65 | 20 | Inter | 16 | 600 | #1659D6 |
| Book return | 530 | 24 | 90 | 20 | Inter | 16 | 600 | #0E1B2C |
| BP monitor | 1000 | 24 | 85 | 20 | Inter | 16 | 600 | #0E1B2C |
| Receipt | 1252 | 24 | 58 | 20 | Inter | 16 | 600 | #1659D6 |
| ₹800 | 960 | 56 | 194 | 106 | Jakarta | 84 | 700 | #0B7A5A |
| Collect them | 490 | 63 | 177 | 38 | Jakarta | 30 | 700 | #0E1B2C |
| 3 | 14 | 71 | 81 | 187 | Jakarta | 148 | 700 | #0E1B2C |
| Crutches | 20 | 76 | 80 | 21 | Inter | 18 | 600 | #0E1B2C |
| Tue 23 Feb, 17:00–19:00 | 490 | 100 | 335 | 38 | Jakarta | 30 | 700 | #0E1B2C |
| is on its way back | 960 | 153 | 240 | 38 | Jakarta | 30 | 700 | #0E1B2C |
| Sun 21 | 516 | 176 | 58 | 20 | Inter | 17 | 400 | #0E1B2C |
| Mon 22 | 634 | 176 | 62 | 20 | Inter | 17 | 400 | #0E1B2C |
| Tue 23 | 756 | 176 | 57 | 20 | Inter | 17 | 700 | #FFFFFF |
| days left | 112 | 187 | 92 | 26 | Inter | 22 | 700 | #0E1B2C |
| Your bank decides when you see it. | 960 | 198 | 268 | 20 | Inter | 16 | 400 | #4A5568 |
| Back by Tue 23 Feb, | 20 | 252 | 173 | 21 | Inter | 18 | 400 | #0E1B2C |
| Received | 1006 | 266 | 90 | 24 | Inter | 20 | 700 | #0E1B2C |
| 20:00 | 20 | 277 | 52 | 21 | Inter | 18 | 400 | #0E1B2C |
| 17–19 | 758 | 280 | 46 | 19 | Inter | 15 | 700 | #FFFFFF |
| Full | 535 | 292 | 25 | 19 | Inter | 15 | 600 | #4A5568 |
| 11–13 | 584 | 292 | 46 | 19 | Inter | 15 | 600 | #0E1B2C |
| 13–15 | 642 | 292 | 46 | 19 | Inter | 15 | 600 | #0E1B2C |
| Wed 17 Feb, 17:20 | 1006 | 293 | 146 | 20 | Inter | 16 | 400 | #0E1B2C |
| Collected at your door | 1006 | 314 | 168 | 20 | Inter | 16 | 400 | #4A5568 |
| 08:00 | 490 | 341 | 40 | 17 | Inter | 14 | 400 | #4A5568 |
| 12:00 | 587 | 341 | 40 | 17 | Inter | 14 | 400 | #4A5568 |
| 16:00 | 703 | 341 | 40 | 17 | Inter | 14 | 400 | #4A5568 |
| 20:00 | 800 | 341 | 40 | 17 | Inter | 14 | 400 | #4A5568 |
| Checked, all fine | 1006 | 354 | 163 | 24 | Inter | 20 | 700 | #0E1B2C |
| Tue 16 | 20 | 366 | 50 | 19 | Inter | 15 | 400 | #4A5568 |
| Sat 20 | 196 | 366 | 47 | 19 | Inter | 15 | 600 | #1659D6 |
| Tue 23 | 320 | 366 | 50 | 19 | Inter | 15 | 600 | #0E1B2C |
| Due back at 20:00. If our rider misses the slot, you pay no late fee. | 490 | 367 | 349 | 43 | Inter | 16 | 400 | #0E1B2C |
| Thu 18 Feb, 10:05 | 1006 | 381 | 141 | 20 | Inter | 16 | 400 | #0E1B2C |
| came | 20 | 386 | 39 | 19 | Inter | 15 | 400 | #4A5568 |
| today | 200 | 386 | 41 | 19 | Inter | 15 | 600 | #1659D6 |
| back | 335 | 386 | 35 | 19 | Inter | 15 | 600 | #0E1B2C |
| Cuff, hose and screen | 1006 | 402 | 166 | 20 | Inter | 16 | 400 | #4A5568 |
| Need them longer? | 20 | 437 | 178 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Have these ready | 490 | 441 | 161 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| ₹800 refund sent | 1006 | 442 | 169 | 24 | Inter | 20 | 700 | #0E1B2C |
| Add, ₹150 | 275 | 458 | 82 | 20 | Inter | 17 | 700 | #0E1B2C |
| 3 more days, to Fri 26 Feb | 20 | 468 | 198 | 20 | Inter | 16 | 400 | #0E1B2C |
| Thu 18 Feb, 10:06 | 1006 | 469 | 141 | 20 | Inter | 16 | 400 | #0E1B2C |
| 2 crutches, with rubber tips | 490 | 481 | 221 | 20 | Inter | 17 | 400 | #0E1B2C |
| To the card you paid with | 1006 | 490 | 191 | 20 | Inter | 16 | 400 | #4A5568 |
| Pay now, same deposit | 20 | 491 | 163 | 19 | Inter | 15 | 400 | #4A5568 |
| The bag they came in | 490 | 515 | 174 | 20 | Inter | 17 | 400 | #0E1B2C |
| You paid | 960 | 542 | 66 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹1,008 | 1255 | 542 | 55 | 20 | Inter | 16 | 600 | #0E1B2C |
| You paid ₹1,058 | 20 | 546 | 124 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹800 comes back | 231 | 546 | 139 | 20 | Inter | 16 | 700 | #0B7A5A |
| Your phone, for the code | 490 | 549 | 200 | 20 | Inter | 17 | 400 | #0E1B2C |
| Rubber tip loose, or something wrong? Stop using them and tell us. A swap is free. | 20 | 578 | 332 | 44 | Inter | 16 | 400 | #0E1B2C |
| Rental cost, 10 to 17 Feb | 960 | 578 | 181 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹208 | 1270 | 578 | 40 | 20 | Inter | 16 | 600 | #0E1B2C |
| The rider checks the tag and takes one photo at the door. Then you say your 4-digit code. | 490 | 614 | 343 | 44 | Inter | 16 | 400 | #0E1B2C |
| Late or damage charges | 960 | 614 | 183 | 20 | Inter | 16 | 400 | #0E1B2C |
| None | 1269 | 614 | 41 | 20 | Inter | 16 | 600 | #0E1B2C |
| Back to you | 960 | 651 | 91 | 20 | Inter | 16 | 700 | #0B7A5A |
| ₹800 | 1270 | 651 | 40 | 20 | Inter | 16 | 600 | #0B7A5A |
| Book return | 141 | 680 | 108 | 23 | Inter | 19 | 700 | #0E1B2C |
| Book this pickup | 596 | 708 | 137 | 20 | Inter | 17 | 700 | #0E1B2C |
| Rent it again | 1084 | 714 | 102 | 20 | Inter | 17 | 700 | #0E1B2C |
| Home | 35 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 134 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 226 | 803 | 31 | 17 | Inter | 14 | 700 | #0E1B2C |
| Profile | 314 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |
| Home | 505 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 604 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 696 | 803 | 31 | 17 | Inter | 14 | 700 | #0E1B2C |
| Profile | 784 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |
| Home | 975 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 1074 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 1166 | 803 | 31 | 17 | Inter | 14 | 700 | #0E1B2C |
| Profile | 1254 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Rental RN-0115Get help Crutches3days lef | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Rental in use | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Book a return | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Money back | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Crutches3days leftBack by Tue 23 Feb,20: | 0 | 60 | 390 | 250 | #E7EDF4 | – | 0px |
| Sun 21 | 490 | 156 | 110 | 60 | #EFE8DB | – | 14px |
| Mon 22 | 610 | 156 | 110 | 60 | #EFE8DB | – | 14px |
| Tue 23 | 730 | 156 | 110 | 60 | #0E1B2C | – | 14px |
| – | 940 | 244 | 390 | 276 | #DDEBE3 | – | 0px |
| Have these ready 2 crutches, with rubber | 470 | 426 | 390 | 172 | #E7EDF4 | – | 0px |
| Extend by 3 days for ₹150 | 262 | 440 | 108 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Back to you₹800 | 960 | 642 | 350 | 36 | – | 2px solid #0E1B2C | 0px |
| Book return | 20 | 660 | 350 | 64 | #FF9F1C | – | 18px |
| Book this pickup | 490 | 690 | 350 | 56 | #FF9F1C | – | 16px |
| Rent it again | 960 | 696 | 350 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Main | 0 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 470 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 940 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
