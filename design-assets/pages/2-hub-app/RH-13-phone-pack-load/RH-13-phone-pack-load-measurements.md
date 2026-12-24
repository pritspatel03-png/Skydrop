# RH-13 PhonePackLoad

| | |
|---|---|
| App | Hub app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S3-FE-02, S3-FE-03 |
| Replaces designs | HM-* |
| States | pack, scan, launched |
| Design source | `docs/screens/html/RH-13.html` |
| Reference | `docs/screens/reference/RH-13.png` (2×) |

**Notes:** States: pack with the right weight (1,424 g against 1,420 g), scan (box 2412 in the frame, label not read yet), launched. The scan state has no marigold: the task is to point the camera, not to tap. Pack is SD-2413 at 18:15; scan at 18:10 and launched at 18:12 are SD-2412. In time order: scan, launched, pack.

## Drawings on this page

- pack: `strip`, `sachet`, `bottle`, `antacid-bottle`, `delivery-box-open`, `packing-scale`
- scan: `delivery-box-closed`, `box-label`, `landing-pad`, `drone-side`
- launched: `drone-leaving`, `landing-pad`, `drone-side`, `delivery-box-empty`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- same as RH-05, RH-06 and RH-07

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 min | 315 | 11 | 59 | 30 | Jakarta | 24 | 700 | #0E1B2C |
| 2 min | 785 | 11 | 59 | 30 | Jakarta | 24 | 700 | #0E1B2C |
| Garud-2 has left | 956 | 22 | 322 | 53 | Jakarta | 42 | 700 | #0E1B2C |
| Pack SD-2413 | 62 | 24 | 129 | 23 | Inter | 19 | 700 | #0E1B2C |
| Load Garud-2 | 532 | 24 | 127 | 23 | Inter | 19 | 700 | #0E1B2C |
| to leave | 315 | 39 | 59 | 20 | Inter | 16 | 400 | #0E1B2C |
| to leave | 785 | 39 | 59 | 20 | Inter | 16 | 400 | #0E1B2C |
| SD-2412 arrives | 956 | 80 | 149 | 23 | Inter | 19 | 400 | #0E1B2C |
| 18:21–18:29 | 1105 | 80 | 108 | 23 | Inter | 19 | 700 | #0E1B2C |
| The weight is right | 16 | 87 | 284 | 43 | Jakarta | 34 | 700 | #075C44 |
| It flies itself. You are done here. | 956 | 108 | 268 | 21 | Inter | 18 | 400 | #0E1B2C |
| Camera placeholder | 592 | 467 | 146 | 19 | Inter | 15 | 600 | #FFFFFF |
| Point at label | 486 | 520 | 110 | 21 | Inter | 18 | 400 | #0E1B2C |
| 1,424 g, should be 1,420 g | 16 | 529 | 203 | 20 | Inter | 16 | 600 | #0E1B2C |
| limit 2,500 g | 280 | 529 | 94 | 20 | Inter | 16 | 400 | #0E1B2C |
| 2412 | 484 | 535 | 153 | 84 | Jakarta | 66 | 700 | #0E1B2C |
| Next to leave, 6 min | 956 | 614 | 169 | 21 | Inter | 18 | 400 | #0E1B2C |
| 2 | 65 | 636 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| 10 | 151 | 636 | 22 | 20 | Inter | 17 | 700 | #0E1B2C |
| 2 | 247 | 636 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| 2 | 338 | 636 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| SD-2413 | 956 | 639 | 125 | 36 | Inter | 30 | 700 | #0E1B2C |
| All 4 items are in. Close the lid. | 16 | 674 | 267 | 21 | Inter | 18 | 600 | #0E1B2C |
| 4 items, 1,420 g, not packed | 956 | 680 | 227 | 20 | Inter | 17 | 400 | #0E1B2C |
| Then close the latch and step back. It takes off by itself. | 486 | 684 | 324 | 47 | Inter | 18 | 600 | #0E1B2C |
| Packed, load it | 120 | 735 | 149 | 25 | Inter | 21 | 700 | #0E1B2C |
| Pack SD-2413 | 1064 | 735 | 142 | 25 | Inter | 21 | 700 | #0E1B2C |
| Type the code | 599 | 778 | 132 | 23 | Inter | 19 | 700 | #0E1B2C |
| Something is wrong | 113 | 804 | 165 | 20 | Inter | 17 | 700 | #0E1B2C |
| Back to orders | 1075 | 804 | 120 | 20 | Inter | 17 | 700 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pack SD-24133 minto leave The weight is  | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Pack, weight right | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Scan the box | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Launched | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| – | 0 | 72 | 390 | 484 | #DDEBE3 | – | 0px |
| Camera placeholder | 470 | 72 | 390 | 430 | #C9BCA6 | – | 0px |
| Camera placeholder | 582 | 463 | 166 | 27 | #0E1B2C | – | 6px |
| – | 940 | 596 | 390 | 248 | #FAF8F4 | – | 0px |
| Packed, load it | 16 | 712 | 358 | 72 | #FF9F1C | – | 20px |
| Pack SD-2413 | 956 | 712 | 358 | 72 | #FF9F1C | – | 20px |
| Type the code | 486 | 756 | 358 | 68 | #FFFFFF | 2px solid #0E1B2C | 18px |
