# S7x-02 Waiting for a charged drone; kite season cart

| | |
|---|---|
| App | Customer app (React Native, 390×844 phones; multi-phone frames are states side by side, 80 px apart) |
| Sprint / ticket | Sprint 7 · S7-BE-01, S7-BE-02 (customer states, prompt S7-FE-05x) (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 860 × 844 px |
| States | battery-wait, kite-season |
| Design source | `docs/screens/html/S7x-02.html` |
| Reference picture | `docs/screens/reference/S7x-02.png` (2× scale) + one per state |
| Motion | S7-M5, S7-M6: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** Left: Sat 20 Feb, 18:04. The slack Line means waiting; it pulls taut at 78%. The drone takes off by itself. Bike is offered as the slower option with a real switch action. Right: Thu 14 Jan, 17:16, the kite-season day. The day rail shows when drones may fly; bike is preselected. 2 × ₹32 + 5 × ₹21 + ₹25 delivery = ₹194.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Packed, done | 0 | 2 | 103 | 20 | Inter | 16 | 400 | #0E1B2C |
| How should it come? | 472 | 2 | 158 | 20 | Inter | 16 | 400 | #0E1B2C |
| Order SD-2412 | 60 | 24 | 114 | 20 | Inter | 16 | 600 | #0E1B2C |
| Your cart | 530 | 24 | 71 | 20 | Inter | 16 | 600 | #0E1B2C |
| Thu 14 Jan | 763 | 24 | 78 | 19 | Inter | 15 | 400 | #4A5568 |
| Waiting for drone | 0 | 26 | 130 | 20 | Inter | 16 | 400 | #0E1B2C |
| In flight | 0 | 50 | 56 | 20 | Inter | 16 | 400 | #0E1B2C |
| Drones rest until | 490 | 66 | 316 | 53 | Jakarta | 42 | 700 | #0E1B2C |
| Arrives | 20 | 72 | 57 | 20 | Inter | 17 | 400 | #4A5568 |
| Arrived | 0 | 74 | 55 | 20 | Inter | 16 | 400 | #0E1B2C |
| 18:21–18:29 | 20 | 89 | 326 | 70 | Jakarta | 56 | 700 | #0E1B2C |
| 19:30 | 490 | 112 | 109 | 53 | Jakarta | 42 | 700 | #0E1B2C |
| With about 8 min waiting for a charged drone | 20 | 162 | 320 | 19 | Inter | 15 | 400 | #4A5568 |
| Kite strings can bring a drone down. Until 17 Jan they fly only before 07:00 and after 19:30. | 490 | 173 | 342 | 41 | Inter | 15 | 400 | #4A5568 |
| Garud-2 is charging | 20 | 222 | 144 | 19 | Inter | 15 | 600 | #0E1B2C |
| Now 17:16 | 661 | 234 | 74 | 17 | Inter | 14 | 600 | #0E1B2C |
| Your home | 299 | 336 | 78 | 19 | Inter | 15 | 600 | #0E1B2C |
| 00 | 490 | 336 | 18 | 17 | Inter | 14 | 400 | #4A5568 |
| 07:00 | 574 | 336 | 40 | 17 | Inter | 14 | 600 | #0E1B2C |
| 19:30 | 752 | 336 | 40 | 17 | Inter | 14 | 600 | #0E1B2C |
| 24 | 822 | 336 | 18 | 17 | Inter | 14 | 400 | #4A5568 |
| 28–36 min | 726 | 404 | 106 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| Bike now | 620 | 408 | 70 | 20 | Inter | 16 | 600 | #0E1B2C |
| Drone tonight | 620 | 489 | 55 | 42 | Inter | 16 | 600 | #0E1B2C |
| 19:34–19:42 | 700 | 496 | 132 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 62% charged | 20 | 522 | 139 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| Paracetamol 650 mg, 2 strips | 546 | 586 | 223 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹64 | 810 | 586 | 30 | 20 | Inter | 16 | 600 | #0E1B2C |
| Leaves at 78%, about 18:12 | 179 | 587 | 191 | 17 | Inter | 14 | 600 | #0E1B2C |
| Drones only take trips they can finish with 20% battery left. | 20 | 615 | 312 | 37 | Inter | 14 | 400 | #4A5568 |
| ORS, 5 sachets | 546 | 638 | 115 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹105 | 800 | 638 | 40 | 20 | Inter | 16 | 600 | #0E1B2C |
| Delivery | 546 | 682 | 62 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹25 | 810 | 682 | 30 | 20 | Inter | 16 | 600 | #0E1B2C |
| Bike would take | 126 | 692 | 111 | 19 | Inter | 15 | 400 | #4A5568 |
| 32–40 min | 126 | 713 | 116 | 30 | Jakarta | 24 | 700 | #0E1B2C |
| Go to payment, ₹194 | 580 | 774 | 170 | 20 | Inter | 17 | 700 | #0E1B2C |
| Switch to bike | 140 | 788 | 109 | 20 | Inter | 16 | 700 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Order SD-2412 Arrives 18:21–18:29 With a | 0 | 0 | 860 | 844 | #EFEAE1 | – | 0px | 0/0/0/0 |
| Order waiting for a charged drone | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Cart in kite season | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Bike now28–36 min | 482 | 374 | 366 | 88 | #FFFFFF | 2px solid #0E1B2C | 16px | 0/14/0/12 |
| – | 496 | 407 | 22 | 22 | – | 7px solid #0E1B2C | 50% | 0/0/0/0 |
| – | 496 | 499 | 22 | 22 | – | 2px solid #4A5568 | 50% | 0/0/0/0 |
| Go to payment, ₹194 | 490 | 756 | 350 | 56 | #FF9F1C | – | 16px | 0/0/0/0 |
| Switch to bike | 20 | 772 | 350 | 52 | – | 2px solid #0E1B2C | 16px | 0/0/0/0 |

## Done when

- `npm run visual -- --id S7x-02` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT7.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
