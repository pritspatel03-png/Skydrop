# S8x-03 Refill reminders: home card and settings

| | |
|---|---|
| App | Customer app (React Native, 390×844 phones; multi-phone frames are states side by side, 80 px apart) |
| Sprint / ticket | Sprint 8 · S8-FE-03 (S8-BE-02, S8-ML-02) (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 860 × 844 px |
| States | home-card, settings |
| Design source | `docs/screens/html/S8x-03.html` |
| Reference picture | `docs/screens/reference/S8x-03.png` (2× scale) + one per state |
| Motion | S8-M3: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** Home: a reminder based on order dates (25 Jan + about 30 days, band 22–26 Feb). It never shows how many tablets are left. Settings: the rhythm of past orders explains the prediction; Vitamin D3 is uneven, so its switch is disabled. Changes save at once. The no-medical-advice line stays on both screens.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home, Satellite | 20 | 24 | 109 | 19 | Inter | 15 | 600 | #0E1B2C |
| M | 343 | 24 | 15 | 20 | Inter | 16 | 600 | #FFFFFF |
| Refill reminders | 530 | 24 | 121 | 20 | Inter | 16 | 600 | #0E1B2C |
| Saved | 795 | 24 | 45 | 19 | Inter | 15 | 600 | #0B7A5A |
| Good morning, Meena | 20 | 65 | 190 | 21 | Inter | 18 | 400 | #4A5568 |
| A nudge before a regular medicine runs out | 490 | 71 | 319 | 69 | Jakarta | 28 | 700 | #0E1B2C |
| Telmisartan | 20 | 94 | 182 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| may run out in | 20 | 133 | 218 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Off until you choose. Dots are your past orders. | 490 | 149 | 336 | 19 | Inter | 15 | 400 | #4A5568 |
| about 4 days | 20 | 172 | 205 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Today | 757 | 181 | 41 | 17 | Inter | 14 | 600 | #1659D6 |
| Telmisartan 40 mg | 490 | 215 | 165 | 21 | Inter | 18 | 700 | #0E1B2C |
| Every 30 days, next about 24 Feb | 490 | 239 | 238 | 19 | Inter | 15 | 400 | #4A5568 |
| 25 Jan | 20 | 281 | 46 | 17 | Inter | 14 | 400 | #4A5568 |
| 20 Feb | 259 | 281 | 47 | 17 | Inter | 14 | 600 | #1659D6 |
| 22–26 | 321 | 281 | 43 | 17 | Inter | 14 | 400 | #4A5568 |
| last order | 20 | 300 | 62 | 17 | Inter | 14 | 400 | #4A5568 |
| today | 268 | 300 | 38 | 17 | Inter | 14 | 600 | #1659D6 |
| Feb | 330 | 300 | 24 | 17 | Inter | 14 | 400 | #4A5568 |
| Telmisartan 40 mg, ordered about every 30 days. Your prescription is valid until 31 Mar. | 20 | 333 | 308 | 41 | Inter | 15 | 400 | #4A5568 |
| Metformin 500 mg | 490 | 343 | 163 | 21 | Inter | 18 | 700 | #0E1B2C |
| Every 30 days, next about 2 Mar | 490 | 367 | 230 | 19 | Inter | 15 | 400 | #4A5568 |
| Reorder, ₹41 | 87 | 404 | 102 | 20 | Inter | 17 | 700 | #0E1B2C |
| Not now | 291 | 404 | 64 | 20 | Inter | 16 | 600 | #0E1B2C |
| Only a reminder. Your doctor or pharmacist decides doses and changes. | 20 | 451 | 341 | 37 | Inter | 14 | 400 | #4A5568 |
| Vitamin D3 | 490 | 471 | 97 | 21 | Inter | 18 | 700 | #0E1B2C |
| Not regular enough to predict | 490 | 495 | 208 | 19 | Inter | 15 | 400 | #4A5568 |
| Search medicines, essentials | 67 | 526 | 219 | 20 | Inter | 16 | 400 | #4A5568 |
| Dec | 508 | 603 | 26 | 17 | Inter | 14 | 400 | #4A5568 |
| Jan | 605 | 603 | 24 | 17 | Inter | 14 | 400 | #4A5568 |
| Feb | 702 | 603 | 24 | 17 | Inter | 14 | 400 | #4A5568 |
| Mar | 790 | 603 | 26 | 17 | Inter | 14 | 400 | #4A5568 |
| Upload prescription | 213 | 632 | 94 | 40 | Inter | 16 | 600 | #0E1B2C |
| Medicines | 34 | 652 | 80 | 20 | Inter | 16 | 600 | #0E1B2C |
| Remind me | 490 | 654 | 86 | 20 | Inter | 16 | 600 | #0E1B2C |
| 3 days before | 527 | 700 | 104 | 20 | Inter | 16 | 400 | #0E1B2C |
| 5 days before | 697 | 700 | 106 | 20 | Inter | 16 | 700 | #FFFFFF |
| Daily essentials | 34 | 746 | 78 | 40 | Inter | 16 | 600 | #0E1B2C |
| We only use your own order dates. Turn a reminder off and its history is deleted within 30 days. Doses are for your doctor or pharmacist. | 490 | 755 | 339 | 57 | Inter | 14 | 400 | #4A5568 |
| Talk to order | 213 | 766 | 97 | 20 | Inter | 16 | 600 | #FFFFFF |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home, SatelliteM Good morning, Meena Tel | 0 | 0 | 860 | 844 | #EFEAE1 | – | 0px | 0/0/0/0 |
| Home with a refill reminder | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Refill reminder settings | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Your profile | 330 | 14 | 40 | 40 | #0E1B2C | – | 20px | 0/0/0/0 |
| Remind me about Telmisartan 40 mg | 788 | 218 | 52 | 32 | #0B7A5A | – | 16px | 0/0/0/0 |
| – | 811 | 221 | 26 | 26 | #FFFFFF | – | 13px | 0/0/0/0 |
| Remind me about Metformin 500 mg | 788 | 346 | 52 | 32 | #0B7A5A | – | 16px | 0/0/0/0 |
| – | 811 | 349 | 26 | 26 | #FFFFFF | – | 13px | 0/0/0/0 |
| Reorder, ₹41 | 20 | 388 | 236 | 52 | #FF9F1C | – | 16px | 0/0/0/0 |
| Remind me about Vitamin D3 | 788 | 474 | 52 | 32 | – | 2px dashed #A9B1BC | 16px | 0/0/0/0 |
| Search medicines, essentials | 20 | 510 | 350 | 52 | #FFFFFF | 1px solid #D9D0C0 | 14px | 0/16/0/16 |
| Medicines | 20 | 580 | 171 | 104 | #E7EDF4 | – | 14px | 0/0/0/0 |
| Upload prescription | 199 | 580 | 171 | 104 | #DCE8FB | – | 14px | 0/0/0/0 |
| Days before | 490 | 682 | 350 | 56 | #EFE8DB | – | 16px | 4/4/4/4 |
| 5 days before | 665 | 686 | 171 | 48 | #0E1B2C | – | 12px | 0/0/0/0 |
| Daily essentials | 20 | 694 | 171 | 104 | #F0E6D4 | – | 14px | 0/0/0/0 |
| Talk to order | 199 | 694 | 171 | 104 | #0E1B2C | – | 14px | 0/0/0/0 |

## Done when

- `npm run visual -- --id S8x-03` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT8.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
