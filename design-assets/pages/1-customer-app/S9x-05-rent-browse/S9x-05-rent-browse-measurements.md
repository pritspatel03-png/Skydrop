# S9x-05 Rent: browse, dates, checkout

| | |
|---|---|
| App | Customer app (React Native, 390×844; multi-phone boards show states side by side, 80 px apart) |
| Ticket | S9-FE-08 |
| States | browse, dates, checkout |
| Design source | `docs/screens/html/S9x-05.html` |
| Reference | `docs/screens/reference/S9x-05.png` (2×), plus one per state |
| Motion | S9-M9: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Six items as a catalogue page. Dates: the Line is the rental; 10 to 14 Mar are taken because both tents are booked or drying (computed from the unit data). Checkout: pay ₹2,308, get ₹1,800 back, cost ₹508 = 450 + 29 + 29. The deposit is charged and refunded, never called a hold.

## Data this screen needs

- rental_items: id, name, category, day_price, week_price, deposit, includes, carrier, image_key
- availability: item, from, to, taken_dates[] (rental days plus buffer)
- quote: days, rent, delivery_fee, pickup_fee, deposit, cost, pay_today, refund_expected
- rules: late_day_price, late_cap_days, grace_until, minimum_rent
- POST /rentals returns reserved_until, or 409 DATES_TAKEN

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rent | 20 | 12 | 74 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Two-person tent | 530 | 24 | 128 | 20 | Inter | 16 | 600 | #0E1B2C |
| Checkout | 1000 | 24 | 74 | 20 | Inter | 16 | 600 | #0E1B2C |
| Fri 26 Feb | 490 | 62 | 167 | 47 | Jakarta | 38 | 700 | #0E1B2C |
| Pay today | 960 | 64 | 84 | 21 | Inter | 18 | 400 | #4A5568 |
| All | 19 | 70 | 21 | 20 | Inter | 16 | 700 | #0E1B2C |
| Health | 63 | 70 | 49 | 20 | Inter | 16 | 400 | #0E1B2C |
| Study and tech | 134 | 70 | 114 | 20 | Inter | 16 | 400 | #0E1B2C |
| Tools | 270 | 70 | 41 | 20 | Inter | 16 | 400 | #0E1B2C |
| Trips | 333 | 70 | 38 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹2,308 | 960 | 79 | 220 | 86 | Jakarta | 68 | 700 | #0E1B2C |
| to Fri 5 Mar | 490 | 105 | 189 | 47 | Jakarta | 38 | 700 | #0E1B2C |
| Two-person | 20 | 117 | 140 | 30 | Jakarta | 24 | 700 | #0E1B2C |
| tent | 20 | 145 | 47 | 30 | Jakarta | 24 | 700 | #0E1B2C |
| 7 days, back by 20:00 | 490 | 158 | 169 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹450 | 20 | 179 | 38 | 19 | Inter | 15 | 700 | #0E1B2C |
| a week | 58 | 179 | 55 | 19 | Inter | 15 | 400 | #0E1B2C |
| Mon | 499 | 195 | 31 | 19 | Inter | 15 | 400 | #4A5568 |
| Tue | 552 | 195 | 26 | 19 | Inter | 15 | 400 | #4A5568 |
| Wed | 599 | 195 | 32 | 19 | Inter | 15 | 400 | #4A5568 |
| Thu | 651 | 195 | 27 | 19 | Inter | 15 | 400 | #4A5568 |
| Fri | 706 | 195 | 18 | 19 | Inter | 15 | 400 | #4A5568 |
| Sat | 754 | 195 | 23 | 19 | Inter | 15 | 400 | #4A5568 |
| Sun | 801 | 195 | 27 | 19 | Inter | 15 | 400 | #4A5568 |
| ₹100 a day | 20 | 200 | 80 | 19 | Inter | 15 | 400 | #4A5568 |
| Rental cost | 960 | 213 | 84 | 20 | Inter | 16 | 400 | #4A5568 |
| You get back | 1211 | 213 | 99 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹508 | 960 | 232 | 67 | 35 | Jakarta | 28 | 700 | #0E1B2C |
| ₹1,800 | 1217 | 232 | 93 | 35 | Jakarta | 28 | 700 | #0B7A5A |
| 15 | 503 | 242 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 16 | 553 | 242 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 17 | 603 | 242 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 18 | 653 | 242 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 19 | 703 | 242 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 20 | 753 | 242 | 23 | 21 | Inter | 18 | 700 | #0E1B2C |
| 21 | 803 | 242 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| Today | 744 | 264 | 41 | 17 | Inter | 14 | 600 | #1659D6 |
| Rent, Fri 26 Feb to Fri 5 Mar | 960 | 288 | 210 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹450 | 1270 | 288 | 40 | 20 | Inter | 16 | 600 | #0E1B2C |
| BP monitor | 192 | 299 | 91 | 20 | Inter | 17 | 700 | #0E1B2C |
| 22 | 503 | 300 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 23 | 553 | 300 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 24 | 603 | 300 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 25 | 653 | 300 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 26 | 703 | 300 | 23 | 21 | Inter | 18 | 700 | #FFFFFF |
| 27 | 753 | 300 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 28 | 803 | 300 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| ₹150 | 192 | 322 | 38 | 19 | Inter | 15 | 700 | #0E1B2C |
| a week | 230 | 322 | 55 | 19 | Inter | 15 | 400 | #0E1B2C |
| A rider brings it | 960 | 324 | 116 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹29 | 1280 | 324 | 30 | 20 | Inter | 16 | 600 | #0E1B2C |
| Mar | 502 | 334 | 27 | 17 | Inter | 14 | 600 | #0E1B2C |
| ₹40 a day | 192 | 343 | 70 | 19 | Inter | 15 | 400 | #4A5568 |
| 1 | 509 | 358 | 12 | 21 | Inter | 18 | 400 | #0E1B2C |
| 2 | 559 | 358 | 12 | 21 | Inter | 18 | 400 | #0E1B2C |
| 3 | 609 | 358 | 12 | 21 | Inter | 18 | 400 | #0E1B2C |
| 4 | 659 | 358 | 12 | 21 | Inter | 18 | 400 | #0E1B2C |
| 5 | 709 | 358 | 12 | 21 | Inter | 18 | 700 | #FFFFFF |
| 6 | 759 | 358 | 12 | 21 | Inter | 18 | 400 | #0E1B2C |
| 7 | 809 | 358 | 12 | 21 | Inter | 18 | 400 | #0E1B2C |
| A rider collects it | 960 | 360 | 127 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹29 | 1280 | 360 | 30 | 20 | Inter | 16 | 600 | #0E1B2C |
| Deposit | 960 | 396 | 58 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹1,800 | 1255 | 396 | 55 | 20 | Inter | 16 | 600 | #0E1B2C |
| 8 | 509 | 416 | 12 | 21 | Inter | 18 | 400 | #0E1B2C |
| 9 | 559 | 416 | 12 | 21 | Inter | 18 | 400 | #0E1B2C |
| 10 | 603 | 416 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 11 | 653 | 416 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 12 | 703 | 416 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 13 | 753 | 416 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| 14 | 803 | 416 | 23 | 21 | Inter | 18 | 400 | #6B7280 |
| Calculator | 192 | 421 | 86 | 20 | Inter | 17 | 700 | #0E1B2C |
| Your deposit | 960 | 441 | 118 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| ₹80 | 192 | 444 | 28 | 19 | Inter | 15 | 700 | #0E1B2C |
| a week | 220 | 444 | 55 | 19 | Inter | 15 | 400 | #0E1B2C |
| Taken, 10 to 14 Mar | 590 | 451 | 129 | 17 | Inter | 14 | 600 | #4A5568 |
| Crutches | 16 | 452 | 76 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹20 a day | 192 | 465 | 70 | 19 | Inter | 15 | 400 | #4A5568 |
| We check the tent, then refund ₹1,800, within 24 hours if all is fine. Normal wear is free. | 960 | 473 | 345 | 44 | Inter | 16 | 400 | #0E1B2C |
| 15 | 503 | 474 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 16 | 553 | 474 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 17 | 603 | 474 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 18 | 653 | 474 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 19 | 703 | 474 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 20 | 753 | 474 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| 21 | 803 | 474 | 23 | 21 | Inter | 18 | 400 | #0E1B2C |
| ₹200 | 16 | 475 | 38 | 19 | Inter | 15 | 700 | #0E1B2C |
| a week | 54 | 475 | 55 | 19 | Inter | 15 | 400 | #0E1B2C |
| ₹50 a day | 16 | 496 | 70 | 19 | Inter | 15 | 400 | #4A5568 |
| Late: ₹100 a day after noon the next day, for 5 days at most. Late and damage charges together never pass the deposit. | 960 | 528 | 349 | 68 | Inter | 16 | 400 | #0E1B2C |
| 3 days, ₹300 | 525 | 556 | 100 | 20 | Inter | 16 | 600 | #0E1B2C |
| 1 week, ₹450 | 704 | 556 | 102 | 20 | Inter | 16 | 700 | #FFFFFF |
| A rider brings it, dry and checked, with poles, pegs and bag. Deposit ₹1,800, refunded after a check. | 490 | 605 | 322 | 63 | Inter | 15 | 400 | #4A5568 |
| Free to cancel until it leaves the hub. If you return early, the rent stays the same. | 960 | 614 | 324 | 44 | Inter | 16 | 400 | #4A5568 |
| Projector | 16 | 646 | 76 | 20 | Inter | 17 | 700 | #0E1B2C |
| Hand-tool kit | 222 | 646 | 108 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹1,200 | 16 | 669 | 51 | 19 | Inter | 15 | 700 | #0E1B2C |
| a week | 67 | 669 | 55 | 19 | Inter | 15 | 400 | #0E1B2C |
| ₹200 | 222 | 669 | 38 | 19 | Inter | 15 | 700 | #0E1B2C |
| a week | 260 | 669 | 55 | 19 | Inter | 15 | 400 | #0E1B2C |
| ₹300 a day | 16 | 690 | 80 | 19 | Inter | 15 | 400 | #4A5568 |
| ₹50 a day | 222 | 690 | 70 | 19 | Inter | 15 | 400 | #4A5568 |
| Continue, rent ₹450 | 582 | 708 | 166 | 20 | Inter | 17 | 700 | #0E1B2C |
| Pay ₹2,308 | 1088 | 708 | 94 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹99 minimum, plus a deposit you get back | 20 | 733 | 299 | 19 | Inter | 15 | 400 | #0E1B2C |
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
| Rent AllHealthStudy and techToolsTrips T | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Rent, browse | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Rent, choose dates | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Rent, checkout | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Two-person tent, ₹100 a day, ₹450 a week | 0 | 102 | 390 | 182 | #DDEBDD | – | 0px |
| Crutches, ₹50 a day, ₹200 a week | 0 | 284 | 178 | 244 | #E7EDF4 | – | 0px |
| BP monitor, ₹40 a day, ₹150 a week | 178 | 284 | 212 | 122 | #F0E6D4 | – | 0px |
| 27 | 748 | 300 | 33 | 21 | #FAF8F4 | – | 0px |
| 28 | 798 | 300 | 33 | 21 | #FAF8F4 | – | 0px |
| 1 | 504 | 358 | 22 | 21 | #FAF8F4 | – | 0px |
| 2 | 554 | 358 | 22 | 21 | #FAF8F4 | – | 0px |
| 3 | 604 | 358 | 22 | 21 | #FAF8F4 | – | 0px |
| 4 | 654 | 358 | 22 | 21 | #FAF8F4 | – | 0px |
| Scientific calculator, ₹20 a day, ₹80 a  | 178 | 406 | 212 | 122 | #FAF8F4 | – | 0px |
| Mini projector, ₹300 a day, ₹1,200 a wee | 0 | 528 | 206 | 194 | #F0E6D4 | – | 0px |
| Hand-tool kit, ₹50 a day, ₹200 a week | 206 | 528 | 184 | 194 | #E7EDF4 | – | 0px |
| 3 days, ₹300 | 490 | 541 | 170 | 50 | #EFE8DB | – | 14px |
| 1 week, ₹450 | 670 | 541 | 170 | 50 | #0E1B2C | – | 14px |
| Continue, rent ₹450 | 490 | 690 | 350 | 56 | #FF9F1C | – | 16px |
| Pay ₹2,308 | 960 | 690 | 350 | 56 | #FF9F1C | – | 16px |
| Main | 0 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 470 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 940 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
