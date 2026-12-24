# S9x-04 SOS for hospitals

| | |
|---|---|
| App | Customer app (React Native, 390×844; multi-phone boards show states side by side, 80 px apart) |
| Ticket | S9-FE-05 |
| States | request, tracking |
| Design source | `docs/screens/html/S9x-04.html` |
| Reference | `docs/screens/reference/S9x-04.png` (2×), plus one per state |
| Motion | S9-M5, S9-M6: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Verified hospital account in the same tab. The request is a sentence with six changeable parts. Riverside and Lakeview are invented. The time is always labelled as an estimate (12:21–12:26, sent 12:10). There is one cold box, so the drone carries it and the rider follows as back-up; blood travels in one vehicle only. Handover is confirmed at both ends.

## Data this screen needs

- hospital_account: name, verified_at, sites[]
- item, quantity, packaging, reference, from_site, to_site, receiver_name
- estimate_from, estimate_to, estimate_updated_at
- handovers[]: site, confirmed_at, confirmed_by
- carrier: which vehicle holds the box
- receiver_phone, hub_phone, owner

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. | 64 | 8 | 261 | 19 | Inter | 15 | 600 | #FFFFFF |
| Demonstration. No help will be sent. | 534 | 8 | 261 | 19 | Inter | 15 | 600 | #FFFFFF |
| Other tabs | 518 | 54 | 81 | 20 | Inter | 16 | 600 | #0E1B2C |
| Cancel request | 723 | 54 | 117 | 20 | Inter | 16 | 600 | #0E1B2C |
| Riverside Hospital | 20 | 62 | 142 | 20 | Inter | 16 | 700 | #0E1B2C |
| , verified | 162 | 62 | 66 | 20 | Inter | 16 | 400 | #4A5568 |
| Call 112 | 313 | 62 | 57 | 20 | Inter | 16 | 600 | #0E1B2C |
| Estimate, may change | 490 | 94 | 166 | 20 | Inter | 16 | 400 | #4A5568 |
| Bring | 20 | 108 | 69 | 33 | Jakarta | 26 | 600 | #4A5568 |
| 2 units of red cells | 90 | 108 | 219 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| 12:21–12:26 | 490 | 111 | 303 | 66 | Jakarta | 52 | 700 | #0E1B2C |
| in a | 20 | 154 | 44 | 33 | Jakarta | 26 | 600 | #4A5568 |
| the blood bank | 20 | 154 | 343 | 79 | Jakarta | 26 | 700 | #0E1B2C |
| cold box | 65 | 154 | 108 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| from | 174 | 154 | 68 | 33 | Jakarta | 26 | 600 | #4A5568 |
| 2 units of red cells, cold box, RH-5521 | 490 | 180 | 287 | 20 | Inter | 16 | 400 | #0E1B2C |
| to | 83 | 200 | 35 | 33 | Jakarta | 26 | 600 | #4A5568 |
| Lakeview Hospital, | 119 | 200 | 235 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| Riverside, blood bank | 490 | 229 | 190 | 21 | Inter | 18 | 700 | #0E1B2C |
| Hand to | 20 | 246 | 319 | 79 | Jakarta | 26 | 600 | #4A5568 |
| operating theatre 2. | 21 | 246 | 247 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| Handed over | 516 | 256 | 99 | 20 | Inter | 16 | 600 | #0B7A5A |
| Dr. N. Rao. | 52 | 292 | 132 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| Garud-5 | 577 | 378 | 61 | 19 | Inter | 15 | 600 | #0E1B2C |
| has the box | 556 | 397 | 82 | 19 | Inter | 15 | 400 | #0E1B2C |
| Farid | 814 | 453 | 36 | 19 | Inter | 15 | 600 | #0E1B2C |
| Lakeview, theatre 2 | 640 | 559 | 170 | 21 | Inter | 18 | 700 | #0E1B2C |
| Riverside | 20 | 576 | 72 | 20 | Inter | 16 | 600 | #0E1B2C |
| Lakeview | 298 | 576 | 72 | 20 | Inter | 16 | 600 | #0E1B2C |
| Dr. N. Rao signs with a code | 640 | 584 | 199 | 19 | Inter | 15 | 400 | #0E1B2C |
| Estimate if sent now | 20 | 619 | 152 | 20 | Inter | 16 | 400 | #4A5568 |
| Your reference | 206 | 619 | 112 | 20 | Inter | 16 | 400 | #4A5568 |
| Farid follows by road. If the drone has to land, Farid takes the box. | 490 | 631 | 346 | 43 | Inter | 16 | 400 | #0E1B2C |
| Edit | 340 | 636 | 30 | 20 | Inter | 16 | 600 | #1659D6 |
| 12:21–12:26 | 20 | 640 | 144 | 30 | Jakarta | 24 | 700 | #0E1B2C |
| RH-5521 | 206 | 640 | 102 | 30 | Jakarta | 24 | 700 | #0E1B2C |
| Karan at Navrangpura hub follows this. Updated 4 seconds ago. | 490 | 691 | 292 | 43 | Inter | 16 | 400 | #4A5568 |
| Send request | 124 | 705 | 143 | 26 | Inter | 22 | 700 | #0E1B2C |
| Call hub | 555 | 777 | 72 | 21 | Inter | 18 | 700 | #0E1B2C |
| Call Dr. Rao | 724 | 777 | 100 | 21 | Inter | 18 | 700 | #0E1B2C |
| Home | 35 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 134 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 227 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 314 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. Riv | 0 | 0 | 860 | 844 | #EFEAE1 | – | 0px |
| Hospital request | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 0 | 0 | 390 | 36 | #0E1B2C | – | 0px |
| Hospital tracking | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 470 | 0 | 390 | 36 | #0E1B2C | – | 0px |
| RiversideLakeview | 0 | 384 | 390 | 222 | #E7EDF4 | – | 0px |
| Send request | 20 | 682 | 350 | 72 | #FF9F1C | – | 20px |
| Call hub | 490 | 756 | 167 | 64 | #FFFFFF | 2px solid #0E1B2C | 20px |
| Call Dr. Rao | 673 | 756 | 167 | 64 | #FFFFFF | 2px solid #0E1B2C | 20px |
| Main | 0 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
