# S9x-09 Hub phone: SOS alarm and rental pickup

| | |
|---|---|
| App | Hub app, phone (390×844, states side by side, 80 px apart) |
| Ticket | S9-FE-06, S9-FE-10 |
| States | sos-alert, rider-pickup |
| Design source | `docs/screens/html/S9x-09.html` |
| Reference | `docs/screens/reference/S9x-09.png` (2×), plus one per state |
| Motion | S9-M8, S9-M12: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Left: the same alert on a phone, with a blame-free way to pass it on. Right: pickup RN-0112, tag CR-07: tag and parts done, photo is now, the 4-digit code is last. Photograph the item only.

## Data this screen needs

- same alert fields as S9x-08, plus decline endpoint
- pickup: booking_id, asset_tag, parts[]: name, expected, ticked
- photo upload with purpose=pickup
- code check endpoint and attempts left

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. | 64 | 8 | 261 | 19 | Inter | 15 | 600 | #0E1B2C |
| Pickup RN-0112 | 530 | 24 | 121 | 20 | Inter | 16 | 600 | #0E1B2C |
| Problem | 776 | 24 | 64 | 20 | Inter | 16 | 600 | #1659D6 |
| Take a photo | 486 | 58 | 213 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| SOS-0031 | 66 | 61 | 90 | 21 | Inter | 18 | 700 | #0E1B2C |
| 9 s | 12 | 100 | 105 | 115 | Jakarta | 92 | 700 | #0E1B2C |
| at the door | 486 | 100 | 183 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| Crutches only. No people, no rooms. | 486 | 152 | 293 | 20 | Inter | 17 | 400 | #4A5568 |
| Tag scanned | 524 | 201 | 113 | 21 | Inter | 18 | 700 | #0E1B2C |
| CR-07 | 796 | 202 | 48 | 20 | Inter | 16 | 400 | #4A5568 |
| since the | 16 | 213 | 77 | 21 | Inter | 18 | 400 | #0E1B2C |
| request | 16 | 237 | 65 | 21 | Inter | 18 | 400 | #0E1B2C |
| Parts, 3 of 3 | 524 | 248 | 106 | 21 | Inter | 18 | 700 | #0E1B2C |
| 2 crutches | 518 | 290 | 80 | 20 | Inter | 16 | 400 | #0E1B2C |
| 2 rubber tips | 642 | 290 | 97 | 20 | Inter | 16 | 400 | #0E1B2C |
| Bag | 798 | 290 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| Meena asks for an AED | 16 | 308 | 343 | 41 | Jakarta | 33 | 700 | #FFFFFF |
| Law Garden, Ellisbridge | 16 | 358 | 250 | 26 | Inter | 22 | 600 | #FFFFFF |
| Someone there is calling 112. | 16 | 392 | 245 | 21 | Inter | 18 | 400 | #E8EEF7 |
| Take both AEDs, S1 and S2, by the front door. Garud-3 and Imran are ready. | 16 | 450 | 337 | 47 | Inter | 18 | 400 | #FFFFFF |
| I’ve got this | 104 | 553 | 183 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Asha | 173 | 597 | 44 | 21 | Inter | 18 | 600 | #0E1B2C |
| Camera placeholder | 598 | 624 | 146 | 19 | Inter | 15 | 600 | #FFFFFF |
| I can’t. Ring the next person | 73 | 689 | 245 | 21 | Inter | 18 | 700 | #FFFFFF |
| Take photo | 631 | 694 | 108 | 24 | Inter | 20 | 700 | #0E1B2C |
| Last: their code | 486 | 770 | 129 | 20 | Inter | 17 | 700 | #0E1B2C |
| 15 s, all devices | 126 | 781 | 118 | 20 | Inter | 16 | 400 | #E8EEF7 |
| 30 s, | 336 | 781 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Ask, then type it | 486 | 794 | 130 | 20 | Inter | 17 | 400 | #4A5568 |
| supervisor | 294 | 803 | 80 | 20 | Inter | 16 | 400 | #E8EEF7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent.SOS- | 0 | 0 | 860 | 844 | #EFEAE1 | – | 0px |
| SOS alert on the hub phone | 0 | 0 | 390 | 844 | #0E1B2C | – | 0px |
| Demonstration. No help will be sent. | 0 | 0 | 390 | 36 | #E8EEF7 | – | 0px |
| Rider collects a rental | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| SOS-00319 ssince therequest | 0 | 36 | 390 | 250 | #DDEBE3 | – | 0px |
| Meena asks for an AEDLaw Garden, Ellisbr | 0 | 286 | 390 | 558 | #0E1B2C | – | 0px |
| – | 486 | 288 | 24 | 24 | #0B7A5A | – | 6px |
| – | 610 | 288 | 24 | 24 | #0B7A5A | – | 6px |
| – | 766 | 288 | 24 | 24 | #0B7A5A | – | 6px |
| Camera placeholder | 470 | 344 | 390 | 312 | #C9BCA6 | – | 0px |
| I’ve got thisAsha | 16 | 524 | 358 | 128 | #FF9F1C | – | 28px |
| Camera placeholder | 588 | 620 | 166 | 28 | #0E1B2C | – | 6px |
| I can’t. Ring the next person | 16 | 668 | 358 | 64 | – | 2px solid #9FB0C7 | 20px |
| Take photo | 486 | 670 | 358 | 72 | #FF9F1C | – | 20px |
| – | 668 | 766 | 38 | 52 | – | 2px dashed #8A93A1 | 10px |
| – | 714 | 766 | 38 | 52 | – | 2px dashed #8A93A1 | 10px |
| – | 760 | 766 | 38 | 52 | – | 2px dashed #8A93A1 | 10px |
| – | 806 | 766 | 38 | 52 | – | 2px dashed #8A93A1 | 10px |
