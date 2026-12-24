# RH-11 RxReview

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S5-FE-10 |
| Replaces designs | S5x-07 |
| States | default |
| Design source | `docs/screens/html/RH-11.html` |
| Reference | `docs/screens/reference/RH-11.png` (2×) |

**Notes:** Photo beside the AI reading. Lines under 80% open by themselves with the handwriting enlarged and a neutral question. The two answers have the same weight and neither is marigold, so the screen does not push the pharmacist to accept the guess. Approve turns marigold only when every line under 80% has been answered. Edit changes product or quantity on any line. Decision enum: approved, needs_info ("Ask customer"), rejected. The registration number is remembered and sent with the decision.

## Drawings on this page

- line-open: `prescription-photo`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- box of each line on the photo: x, y, w, h (needed for the frame and the crop)
- confidence per line and the threshold (80%) from settings
- lines_confirmed[] in the review request, so the audit log shows who answered the uncertain line
- reg_no remembered per user

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RX-1042 | 672 | 18 | 142 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Phone ends 5108 | 832 | 32 | 152 | 21 | Inter | 18 | 400 | #4A5568 |
| Read by AI. A suggestion only. | 636 | 70 | 264 | 21 | Inter | 18 | 600 | #0E1B2C |
| Telmisartan 40 mg | 668 | 118 | 183 | 24 | Inter | 20 | 700 | #0E1B2C |
| 1 | 636 | 119 | 13 | 28 | Jakarta | 22 | 700 | #4A5568 |
| Edit | 1104 | 132 | 32 | 20 | Inter | 17 | 700 | #0E1B2C |
| Orders | 26 | 143 | 52 | 20 | Inter | 16 | 400 | #E8EEF7 |
| 30 tablets | 668 | 148 | 81 | 20 | Inter | 17 | 400 | #0E1B2C |
| 94% | 990 | 148 | 39 | 20 | Inter | 17 | 600 | #4A5568 |
| Offer generic, | 732 | 188 | 115 | 20 | Inter | 17 | 400 | #0E1B2C |
| saves 78% | 847 | 188 | 92 | 20 | Inter | 17 | 700 | #0E1B2C |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Paracetamol 650 mg | 668 | 246 | 202 | 24 | Inter | 20 | 700 | #0E1B2C |
| 2 | 636 | 247 | 13 | 28 | Jakarta | 22 | 700 | #4A5568 |
| Edit | 1104 | 260 | 32 | 20 | Inter | 17 | 700 | #0E1B2C |
| 9 tablets | 668 | 276 | 70 | 20 | Inter | 17 | 400 | #0E1B2C |
| 91% | 990 | 276 | 39 | 20 | Inter | 17 | 600 | #4A5568 |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| What does line 3 say? | 668 | 323 | 258 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| 3 | 636 | 325 | 13 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 52% sure | 1075 | 328 | 95 | 24 | Inter | 20 | 700 | #A3222D |
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| The AI guesses Ambroxol syrup, 1 bottle. Look, then choose. | 636 | 456 | 486 | 20 | Inter | 17 | 400 | #0E1B2C |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Ambroxol 100 ml | 689 | 516 | 155 | 23 | Inter | 19 | 700 | #0E1B2C |
| Another medicine | 975 | 516 | 165 | 23 | Inter | 19 | 700 | #0E1B2C |
| Rx | 42 | 583 | 20 | 20 | Inter | 16 | 700 | #0E1B2C |
| Pantoprazole 40 mg | 668 | 598 | 196 | 24 | Inter | 20 | 700 | #0E1B2C |
| 4 | 636 | 599 | 13 | 28 | Jakarta | 22 | 700 | #4A5568 |
| Edit | 1104 | 612 | 32 | 20 | Inter | 17 | 700 | #0E1B2C |
| 14 tablets | 668 | 628 | 81 | 20 | Inter | 17 | 400 | #0E1B2C |
| 88% | 990 | 628 | 39 | 20 | Inter | 17 | 600 | #4A5568 |
| Kavya J., reg. G-12345 | 636 | 682 | 200 | 21 | Inter | 18 | 700 | #0E1B2C |
| Line 3 is still open | 1015 | 682 | 155 | 21 | Inter | 18 | 600 | #A3222D |
| Approve 4 | 683 | 758 | 102 | 24 | Inter | 20 | 700 | #5B6472 |
| Reject | 1074 | 758 | 58 | 23 | Inter | 19 | 700 | #A3222D |
| Ask customer | 873 | 759 | 122 | 21 | Inter | 18 | 700 | #0E1B2C |
| Placeholder picture | 412 | 785 | 151 | 20 | Inter | 16 | 600 | #FFFFFF |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRx Placeholder pi | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| – | 604 | 0 | 590 | 834 | #FAF8F4 | – | 0px |
| – | 668 | 182 | 52 | 32 | #0B7A5A | – | 16px |
| – | 692 | 186 | 24 | 24 | #FFFFFF | – | 12px |
| 3What does line 3 say?52% sure The AI gu | 604 | 312 | 590 | 272 | #FFF0D3 | – | 0px |
| Ambroxol 100 ml | 636 | 492 | 261 | 72 | #FFFFFF | 2px solid #0E1B2C | 18px |
| Another medicine | 909 | 492 | 261 | 72 | #FFFFFF | 2px solid #0E1B2C | 18px |
| Rx | 10 | 536 | 84 | 80 | #FF9F1C | – | 16px |
| Approve 4 | 636 | 730 | 196 | 80 | #EAE2D4 | – | 18px |
| Ask customer | 844 | 730 | 180 | 80 | #FFFFFF | 2px solid #0E1B2C | 18px |
| Reject | 1036 | 730 | 134 | 80 | #FFFFFF | 2px solid #C62F3A | 18px |
| Zoom out | 128 | 754 | 64 | 64 | #0E1B2C | – | 16px |
| Zoom in | 204 | 754 | 64 | 64 | #0E1B2C | – | 16px |
| Turn | 280 | 754 | 64 | 64 | #0E1B2C | – | 16px |
| Placeholder picture | 400 | 780 | 175 | 30 | #0E1B2C @0.88 | – | 6px |
