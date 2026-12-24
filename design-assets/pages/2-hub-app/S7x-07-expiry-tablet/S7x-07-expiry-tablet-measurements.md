# S7x-07 Hub tablet: expiry alerts

| | |
|---|---|
| App | Hub app, tablet layout (1194×834, Counter style, ink nav rail) |
| Sprint / ticket | Sprint 7 · S7-FE-04 (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 1194 × 834 px |
| States | default |
| Design source | `docs/screens/html/S7x-07.html` |
| Reference picture | `docs/screens/reference/S7x-07.png` (2× scale) |
| Motion | S7-M12: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** One time axis for all batches; policy limits (15, 30, 60 days) run through every lane. Most urgent first. Days are computed from Sat 20 Feb 2027. Move wins over Discount when another hub sells the item faster, which is why Paracetamol at 20 days is in Move. Expired batches can never be picked.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Expiry | 128 | 22 | 99 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Add batch | 1039 | 34 | 85 | 20 | Inter | 17 | 700 | #0E1B2C |
| Navrangpura hub, Sat 20 Feb | 252 | 36 | 250 | 21 | Inter | 18 | 400 | #4A5568 |
| Today | 446 | 78 | 47 | 20 | Inter | 16 | 600 | #0E1B2C |
| 15 days | 517 | 78 | 62 | 20 | Inter | 16 | 600 | #C62F3A |
| 30 days | 595 | 78 | 62 | 20 | Inter | 16 | 600 | #8A5300 |
| 60 days | 751 | 78 | 62 | 20 | Inter | 16 | 600 | #4A5568 |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Return | 128 | 147 | 62 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| under 15 days | 206 | 151 | 105 | 20 | Inter | 16 | 400 | #4A5568 |
| Cough syrup 100 ml | 204 | 191 | 185 | 23 | Inter | 19 | 700 | #0E1B2C |
| 9 | 850 | 192 | 26 | 56 | Jakarta | 44 | 700 | #C62F3A |
| days | 884 | 197 | 37 | 20 | Inter | 16 | 600 | #C62F3A |
| Return to distributor | 988 | 210 | 158 | 20 | Inter | 16 | 700 | #0E1B2C |
| 1 Mar | 884 | 219 | 44 | 20 | Inter | 16 | 400 | #4A5568 |
| AS0811, 2 bottles, ₹236 | 204 | 220 | 186 | 20 | Inter | 16 | 400 | #4A5568 |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Antacid gel 170 ml | 204 | 271 | 169 | 23 | Inter | 19 | 700 | #0E1B2C |
| 12 | 825 | 272 | 51 | 56 | Jakarta | 44 | 700 | #C62F3A |
| days | 884 | 277 | 37 | 20 | Inter | 16 | 600 | #C62F3A |
| Return to distributor | 988 | 290 | 158 | 20 | Inter | 16 | 700 | #0E1B2C |
| 4 Mar | 884 | 299 | 44 | 20 | Inter | 16 | 400 | #4A5568 |
| AG0747, 4 bottles, ₹380 | 204 | 300 | 187 | 20 | Inter | 16 | 400 | #4A5568 |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Discount | 128 | 359 | 84 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| under 30 days | 226 | 363 | 109 | 20 | Inter | 16 | 400 | #4A5568 |
| Vitamin C 500 mg | 204 | 403 | 166 | 23 | Inter | 19 | 700 | #0E1B2C |
| 16 | 825 | 404 | 51 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Stock | 30 | 407 | 45 | 20 | Inter | 16 | 700 | #0E1B2C |
| days | 884 | 409 | 37 | 20 | Inter | 16 | 600 | #0E1B2C |
| Mark 30% off | 1013 | 422 | 107 | 20 | Inter | 16 | 700 | #0E1B2C |
| 8 Mar | 884 | 431 | 44 | 20 | Inter | 16 | 400 | #4A5568 |
| VC2210, 5 strips, ₹125 | 204 | 432 | 177 | 20 | Inter | 16 | 400 | #4A5568 |
| ORS sachet | 204 | 483 | 107 | 23 | Inter | 19 | 700 | #0E1B2C |
| 18 | 825 | 484 | 51 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| days | 884 | 489 | 37 | 20 | Inter | 16 | 600 | #0E1B2C |
| Rx | 42 | 495 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Mark 20% off | 1014 | 502 | 107 | 20 | Inter | 16 | 700 | #0E1B2C |
| 10 Mar | 884 | 511 | 55 | 20 | Inter | 16 | 400 | #4A5568 |
| OR1104, 12 sachets, ₹252 | 204 | 512 | 205 | 20 | Inter | 16 | 400 | #4A5568 |
| Move | 128 | 571 | 52 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| if another hub sells it faster | 194 | 575 | 206 | 20 | Inter | 16 | 400 | #4A5568 |
| Paracetamol 650 mg | 204 | 615 | 192 | 23 | Inter | 19 | 700 | #0E1B2C |
| 20 | 825 | 616 | 51 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| days | 884 | 621 | 37 | 20 | Inter | 16 | 600 | #0E1B2C |
| Move to Satellite | 1002 | 634 | 130 | 20 | Inter | 16 | 700 | #0E1B2C |
| 12 Mar | 884 | 643 | 55 | 20 | Inter | 16 | 400 | #4A5568 |
| PC2611A, 3 strips, ₹96 | 204 | 644 | 178 | 20 | Inter | 16 | 400 | #4A5568 |
| Cetirizine 10 mg | 204 | 695 | 149 | 23 | Inter | 19 | 700 | #0E1B2C |
| 35 | 825 | 696 | 51 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| days | 884 | 701 | 37 | 20 | Inter | 16 | 600 | #0E1B2C |
| Move to Maninagar | 992 | 714 | 150 | 20 | Inter | 16 | 700 | #0E1B2C |
| 27 Mar | 884 | 723 | 55 | 20 | Inter | 16 | 400 | #4A5568 |
| CZ0920, 8 strips, ₹64 | 204 | 724 | 167 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹1,840 of stock saved from waste this month. Expired batches can never be picked. | 128 | 788 | 631 | 20 | Inter | 16 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRxExpiryNavrangpura h | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px | 0/0/0/0 |
| Add batch | 964 | 16 | 206 | 56 | – | 2px solid #0E1B2C | 16px | 0/0/0/0 |
| Returnunder 15 days | 128 | 136 | 1042 | 40 | – | 2px solid #0E1B2C | 0px | 0/0/0/0 |
| Return to distributor | 964 | 190 | 206 | 60 | #FF9F1C | – | 16px | 0/0/0/0 |
| Return to distributor | 964 | 270 | 206 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px | 0/0/0/0 |
| Discountunder 30 days | 128 | 348 | 1042 | 40 | – | 2px solid #0E1B2C | 0px | 0/0/0/0 |
| Stock | 10 | 360 | 84 | 80 | #FF9F1C | – | 16px | 0/0/0/0 |
| Mark 30% off | 964 | 402 | 206 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px | 0/0/0/0 |
| Mark 20% off | 964 | 482 | 206 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px | 0/0/0/0 |
| Moveif another hub sells it faster | 128 | 560 | 1042 | 40 | – | 2px solid #0E1B2C | 0px | 0/0/0/0 |
| Move to Satellite | 964 | 614 | 206 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px | 0/0/0/0 |
| Move to Maninagar | 964 | 694 | 206 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px | 0/0/0/0 |

## Done when

- `npm run visual -- --id S7x-07` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT7.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
