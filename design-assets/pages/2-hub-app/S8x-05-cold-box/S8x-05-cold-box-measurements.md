# S8x-05 Hub tablet: cold box suggestion while packing

| | |
|---|---|
| App | Hub app, tablet layout (1194×834, Counter style, ink nav rail) |
| Sprint / ticket | Sprint 8 · S8-FE-05 (S8-ML-04) (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 1194 × 834 px |
| States | default |
| Design source | `docs/screens/html/S8x-05.html` |
| Reference picture | `docs/screens/reference/S8x-05.png` (2× scale) |
| Motion | S8-M5: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** The task is physical, so the box is the picture. Slots are tapped as packs go in; then the box can be confirmed; then hand-over. The hand-over button says what is missing. 18 in 100 against 3 in 100 are model outputs from simulated runs, not a certification. Above 32 °C cold items do not fly (team rule).

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Use the insulated box | 592 | 21 | 337 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Pack SD-2384 | 128 | 22 | 231 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| with 2 ice packs | 592 | 63 | 251 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Insulin glargine pens, 2 | 168 | 104 | 186 | 20 | Inter | 17 | 400 | #4A5568 |
| Fridge 1 | 468 | 104 | 68 | 20 | Inter | 17 | 600 | #4A5568 |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Pen needles, 1 box | 168 | 164 | 150 | 20 | Inter | 17 | 400 | #4A5568 |
| F2 | 515 | 164 | 21 | 20 | Inter | 17 | 600 | #4A5568 |
| Pack | 33 | 231 | 38 | 20 | Inter | 16 | 700 | #0E1B2C |
| Glucose tablets | 300 | 239 | 152 | 24 | Inter | 20 | 700 | #0E1B2C |
| D4 | 476 | 240 | 60 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Ice pack 1 | 1060 | 256 | 81 | 20 | Inter | 17 | 600 | #0E1B2C |
| 1 bottle | 300 | 268 | 57 | 20 | Inter | 17 | 400 | #4A5568 |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Ice pack 2 | 1060 | 340 | 84 | 20 | Inter | 17 | 600 | #0E1B2C |
| 27 min | 336 | 388 | 133 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| by bike, 34 °C outside | 336 | 444 | 178 | 20 | Inter | 17 | 400 | #4A5568 |
| Rx | 42 | 495 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Not by drone today. Above 32 °C we do not fly cold items (team rule). | 128 | 570 | 374 | 45 | Inter | 17 | 400 | #0E1B2C |
| Chance a trip leaves 2–8 °C | 592 | 572 | 225 | 20 | Inter | 17 | 600 | #0E1B2C |
| Normal bag, | 592 | 680 | 102 | 20 | Inter | 17 | 400 | #0E1B2C |
| 18 in 100 | 694 | 680 | 79 | 20 | Inter | 17 | 700 | #0E1B2C |
| This box, | 902 | 680 | 77 | 20 | Inter | 17 | 400 | #0E1B2C |
| 3 in 100 | 979 | 680 | 68 | 20 | Inter | 17 | 700 | #0E1B2C |
| Still to do: glucose tablets, cold box | 128 | 685 | 291 | 20 | Inter | 17 | 600 | #0E1B2C |
| Estimate from simulated runs, not a certification. Pharmacist rules come first. | 592 | 709 | 545 | 19 | Inter | 15 | 400 | #4A5568 |
| Hand over | 215 | 765 | 95 | 23 | Inter | 19 | 700 | #5B6472 |
| Problem | 433 | 765 | 77 | 23 | Inter | 19 | 700 | #0E1B2C |
| Box packed with 2 ice packs | 750 | 765 | 261 | 23 | Inter | 19 | 700 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRx Pack SD-2384 Insul | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px | 0/0/0/0 |
| – | 560 | 0 | 634 | 834 | #E4EDFB | – | 0px | 0/0/0/0 |
| Pack | 10 | 184 | 84 | 80 | #FF9F1C | – | 16px | 0/0/0/0 |
| Ice pack 1 | 1010 | 230 | 160 | 72 | #FFFFFF | 2px solid #1659D6 | 16px | 0/12/0/12 |
| Mark glucose tablets as picked | 128 | 236 | 64 | 64 | #FFFFFF | 3px solid #0E1B2C | 16px | 0/0/0/0 |
| Ice pack 2 | 1010 | 314 | 160 | 72 | #FFFFFF | 2px solid #1659D6 | 16px | 0/12/0/12 |
| Hand over | 128 | 742 | 268 | 68 | #EAE2D4 | – | 18px | 0/0/0/0 |
| Problem | 408 | 742 | 128 | 68 | – | 2px solid #0E1B2C | 18px | 0/0/0/0 |
| Box packed with 2 ice packs | 592 | 742 | 578 | 68 | #FF9F1C | – | 18px | 0/0/0/0 |

## Done when

- `npm run visual -- --id S8x-05` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT8.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
