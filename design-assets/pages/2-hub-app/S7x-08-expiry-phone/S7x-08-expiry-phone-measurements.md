# S7x-08 Hub phone: expiry alerts and add batch

| | |
|---|---|
| App | Hub app, phone layout (390×844 with bottom tab bar; states side by side, 80 px apart) |
| Sprint / ticket | Sprint 7 · S7-FE-04 (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 860 × 844 px |
| States | list, add-batch |
| Design source | `docs/screens/html/S7x-08.html` |
| Reference picture | `docs/screens/reference/S7x-08.png` (2× scale) + one per state |
| Motion | S7-M12, HM-M1..M5: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** The next batch to act on fills the top, the other five follow by days left. Add batch follows the physical order: pack, expiry, quantity, batch number. Expiry is a month grid; save the last day of that month as `expiry_date`. Past months are struck and disabled. Typed past dates still return EXPIRY_IN_PAST.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Expiry | 16 | 18 | 64 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| Expiry | 486 | 18 | 64 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| ₹1,840 saved this month | 202 | 22 | 172 | 19 | Inter | 15 | 400 | #4A5568 |
| ₹1,840 saved this month | 672 | 22 | 172 | 19 | Inter | 15 | 400 | #4A5568 |
| 9 | 12 | 33 | 73 | 166 | Jakarta | 132 | 700 | #C62F3A |
| 9 | 482 | 33 | 73 | 166 | Jakarta | 132 | 700 | #C62F3A |
| Add batch | 486 | 103 | 127 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| days left | 96 | 131 | 91 | 26 | Inter | 22 | 600 | #C62F3A |
| days left | 566 | 131 | 91 | 26 | Inter | 22 | 600 | #C62F3A |
| Paracetamol 650 mg | 568 | 161 | 182 | 21 | Inter | 18 | 700 | #0E1B2C |
| Cough syrup 100 ml | 16 | 193 | 214 | 26 | Inter | 22 | 700 | #0E1B2C |
| Cough syrup 100 ml | 486 | 193 | 214 | 26 | Inter | 22 | 700 | #0E1B2C |
| Scan another pack | 596 | 194 | 145 | 20 | Inter | 16 | 600 | #1659D6 |
| Batch AS0811, 2 bottles, ₹236 | 16 | 223 | 210 | 19 | Inter | 15 | 400 | #4A5568 |
| Batch AS0811, 2 bottles, ₹236 | 486 | 223 | 210 | 19 | Inter | 15 | 400 | #4A5568 |
| Expires 1 Mar | 16 | 245 | 94 | 19 | Inter | 15 | 400 | #4A5568 |
| Expires 1 Mar | 486 | 245 | 94 | 19 | Inter | 15 | 400 | #4A5568 |
| When does it expire? | 486 | 254 | 204 | 24 | Inter | 20 | 700 | #0E1B2C |
| Look on the flat end of the strip. | 486 | 281 | 160 | 40 | Inter | 15 | 400 | #4A5568 |
| EXP 11/2027 | 742 | 291 | 78 | 16 | Inter | 13 | 700 | #0E1B2C |
| Return to distributor | 111 | 298 | 167 | 20 | Inter | 17 | 700 | #0E1B2C |
| Return to distributor | 581 | 298 | 167 | 20 | Inter | 17 | 700 | #0E1B2C |
| 2027 | 635 | 339 | 60 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| Antacid gel 170 ml | 72 | 363 | 140 | 20 | Inter | 16 | 600 | #0E1B2C |
| Antacid gel 170 ml | 542 | 363 | 140 | 20 | Inter | 16 | 600 | #0E1B2C |
| Return | 322 | 376 | 52 | 20 | Inter | 16 | 700 | #0E1B2C |
| Return | 792 | 376 | 52 | 20 | Inter | 16 | 700 | #0E1B2C |
| 12 | 133 | 385 | 26 | 28 | Jakarta | 22 | 700 | #C62F3A |
| 12 | 603 | 385 | 26 | 28 | Jakarta | 22 | 700 | #C62F3A |
| Jan | 514 | 403 | 29 | 20 | Inter | 17 | 400 | #667080 |
| Feb | 605 | 403 | 30 | 20 | Inter | 17 | 400 | #0E1B2C |
| Mar | 695 | 403 | 31 | 20 | Inter | 17 | 400 | #0E1B2C |
| Apr | 787 | 403 | 29 | 20 | Inter | 17 | 400 | #0E1B2C |
| Vitamin C 500 mg | 72 | 429 | 138 | 20 | Inter | 16 | 600 | #0E1B2C |
| Vitamin C 500 mg | 542 | 429 | 138 | 20 | Inter | 16 | 600 | #0E1B2C |
| 30% off | 311 | 442 | 63 | 20 | Inter | 16 | 700 | #0E1B2C |
| 30% off | 781 | 442 | 63 | 20 | Inter | 16 | 700 | #0E1B2C |
| 16 | 150 | 451 | 26 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 16 | 620 | 451 | 26 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| May | 511 | 463 | 34 | 20 | Inter | 17 | 400 | #0E1B2C |
| Jun | 605 | 463 | 30 | 20 | Inter | 17 | 400 | #0E1B2C |
| Jul | 699 | 463 | 24 | 20 | Inter | 17 | 400 | #0E1B2C |
| Aug | 785 | 463 | 32 | 20 | Inter | 17 | 400 | #0E1B2C |
| ORS sachet | 72 | 495 | 89 | 20 | Inter | 16 | 600 | #0E1B2C |
| ORS sachet | 542 | 495 | 89 | 20 | Inter | 16 | 600 | #0E1B2C |
| 20% off | 311 | 508 | 63 | 20 | Inter | 16 | 700 | #0E1B2C |
| 20% off | 781 | 508 | 63 | 20 | Inter | 16 | 700 | #0E1B2C |
| 18 | 158 | 517 | 26 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 18 | 628 | 517 | 26 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| Sep | 513 | 523 | 31 | 20 | Inter | 17 | 400 | #0E1B2C |
| Oct | 605 | 523 | 28 | 20 | Inter | 17 | 400 | #0E1B2C |
| Nov | 694 | 523 | 33 | 20 | Inter | 17 | 700 | #FFFFFF |
| Dec | 786 | 523 | 32 | 20 | Inter | 17 | 400 | #0E1B2C |
| Paracetamol 650 mg | 72 | 561 | 160 | 20 | Inter | 16 | 600 | #0E1B2C |
| Paracetamol 650 mg | 542 | 561 | 160 | 20 | Inter | 16 | 600 | #0E1B2C |
| Move | 331 | 574 | 43 | 20 | Inter | 16 | 700 | #0E1B2C |
| Move | 801 | 574 | 43 | 20 | Inter | 16 | 700 | #0E1B2C |
| 20 | 166 | 583 | 26 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 20 | 636 | 583 | 26 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 50 | 729 | 595 | 35 | 38 | Jakarta | 30 | 700 | #0E1B2C |
| Strips | 486 | 603 | 51 | 21 | Inter | 18 | 600 | #0E1B2C |
| Cetirizine 10 mg | 72 | 627 | 124 | 20 | Inter | 16 | 600 | #0E1B2C |
| Cetirizine 10 mg | 542 | 627 | 124 | 20 | Inter | 16 | 600 | #0E1B2C |
| Move | 331 | 640 | 43 | 20 | Inter | 16 | 700 | #0E1B2C |
| Move | 801 | 640 | 43 | 20 | Inter | 16 | 700 | #0E1B2C |
| 35 | 228 | 649 | 26 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 35 | 698 | 649 | 26 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| Batch number | 486 | 679 | 122 | 21 | Inter | 18 | 600 | #0E1B2C |
| PC2702B | 700 | 680 | 93 | 24 | Inter | 20 | 600 | #0E1B2C |
| Add batch | 167 | 712 | 85 | 20 | Inter | 17 | 700 | #0E1B2C |
| Add batch | 637 | 712 | 85 | 20 | Inter | 17 | 700 | #0E1B2C |
| Save 50 strips, Nov 2027 | 555 | 777 | 220 | 21 | Inter | 18 | 700 | #0E1B2C |
| Orders | 24 | 806 | 42 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Pack | 105 | 806 | 30 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Load | 180 | 806 | 31 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Stock | 252 | 806 | 36 | 16 | Inter | 13 | 700 | #FF9F1C |
| Rx | 337 | 806 | 15 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Orders | 494 | 806 | 42 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Pack | 575 | 806 | 30 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Load | 650 | 806 | 31 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Stock | 722 | 806 | 36 | 16 | Inter | 13 | 700 | #FF9F1C |
| Rx | 807 | 806 | 15 | 16 | Inter | 13 | 400 | #E8EEF7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Expiry₹1,840 saved this month 9days left | 0 | 0 | 860 | 844 | #EFEAE1 | – | 0px | 0/0/0/0 |
| Expiry list | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Add batch | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| – | 470 | 0 | 390 | 844 | #0E1B2C @0.55 | – | 0px | 0/0/0/0 |
| Add batch | 470 | 84 | 390 | 760 | #FFFFFF | – | 28px 28px 0px 0px | 0/0/0/0 |
| Return to distributor | 16 | 280 | 358 | 56 | #FF9F1C | – | 16px | 0/0/0/0 |
| Return to distributor | 486 | 280 | 358 | 56 | #FF9F1C | – | 16px | 0/0/0/0 |
| Feb 2027 | 577 | 386 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Mar 2027 | 668 | 386 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Apr 2027 | 759 | 386 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| May 2027 | 486 | 446 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Jun 2027 | 577 | 446 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Jul 2027 | 668 | 446 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Aug 2027 | 759 | 446 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Sep 2027 | 486 | 506 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Oct 2027 | 577 | 506 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Nov 2027 | 668 | 506 | 85 | 54 | #0E1B2C | – | 12px | 0/0/0/0 |
| Dec 2027 | 759 | 506 | 85 | 54 | #F6F2EA | – | 12px | 0/0/0/0 |
| Fewer | 648 | 586 | 56 | 56 | #F6F2EA | – | 14px | 0/0/0/0 |
| More | 788 | 586 | 56 | 56 | #F6F2EA | – | 14px | 0/0/0/0 |
| PC2702B | 648 | 664 | 196 | 56 | – | 2px solid #8A93A1 | 14px | 0/0/0/0 |
| Add batch | 16 | 694 | 358 | 56 | – | 2px solid #0E1B2C | 16px | 0/0/0/0 |
| Add batch | 486 | 694 | 358 | 56 | – | 2px solid #0E1B2C | 16px | 0/0/0/0 |
| Save 50 strips, Nov 2027 | 486 | 756 | 358 | 64 | #FF9F1C | – | 18px | 0/0/0/0 |
| Hub sections | 0 | 764 | 390 | 80 | #0E1B2C | – | 0px | 0/8/8/8 |
| Hub sections | 470 | 764 | 390 | 80 | #0E1B2C | – | 0px | 0/8/8/8 |

## Done when

- `npm run visual -- --id S7x-08` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT7.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
