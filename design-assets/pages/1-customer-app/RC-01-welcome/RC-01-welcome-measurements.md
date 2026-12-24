# RC-01 Welcome

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S1-FE-01 |
| Replaces designs | C02, C03 |
| States | welcome, phone, code |
| Design source | `docs/screens/html/RC-01.html` |
| Reference | `docs/screens/reference/RC-01.png` (2×) |

**Notes:** Intent: show the whole service in one picture, then get out of the way. States: welcome, phone, code. The city drawing is one file; the phone and code states are crops of the same city (hub roof with a slack Line, then the home with the Line tight). English only, so the language chips of S1-FE-01 are gone. The test code line shows only when the API returns `dev_otp`. "Demo in Ahmedabad. Deliveries are simulated." stays until a real launch. The number pad is the phone's own keyboard: mask it in visual tests. Wrong code: "Wrong code, 4 tries left" replaces the "Sent to" line.

## Drawings on this page

- welcome: `welcome-city`, `drone-side`, `bike-rider`, `hub-roof`
- phone: `welcome-city`, `hub-roof`, `drone-side`
- code: `welcome-city`, `drone-side`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- demo_mode: boolean, for the "Deliveries are simulated" line

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Medicines, | 20 | 56 | 227 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| across the city | 20 | 104 | 298 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| By drone where allowed, by bike everywhere | 20 | 159 | 342 | 20 | Inter | 16 | 500 | #0E1B2C |
| What’s your number? | 490 | 264 | 340 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Type the code | 960 | 264 | 225 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| 4 | 971 | 315 | 24 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| 8 | 1025 | 315 | 24 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| 2 | 1079 | 315 | 24 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| 1 | 1151 | 315 | 24 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| 9 | 1205 | 315 | 24 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| 3 | 1259 | 315 | 24 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| Phone number | 490 | 320 | 111 | 20 | Inter | 16 | 400 | #0E1B2C |
| 98765 43120 | 546 | 325 | 222 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| +91 | 490 | 336 | 43 | 26 | Inter | 22 | 600 | #4A5568 |
| Sent to 98765 43120 | 960 | 390 | 166 | 20 | Inter | 16 | 400 | #4A5568 |
| Change | 1250 | 390 | 60 | 20 | Inter | 16 | 600 | #1659D6 |
| We text you a 6-digit code. No password. | 490 | 392 | 313 | 20 | Inter | 16 | 400 | #4A5568 |
| Staff only see the last 4 digits. | 490 | 416 | 228 | 20 | Inter | 16 | 400 | #4A5568 |
| Test build, no text is sent. Code: | 960 | 422 | 244 | 20 | Inter | 16 | 400 | #4A5568 |
| 482193 | 1204 | 422 | 62 | 20 | Inter | 16 | 700 | #0E1B2C |
| Sign in | 1107 | 488 | 56 | 20 | Inter | 17 | 700 | #0E1B2C |
| Text me a code | 603 | 516 | 125 | 20 | Inter | 17 | 700 | #0E1B2C |
| Send again in 0:21 | 1064 | 543 | 142 | 20 | Inter | 16 | 400 | #4A5568 |
| 1 | 530 | 612 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 2 | 657 | 612 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 3 | 784 | 612 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 1 | 1000 | 612 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 2 | 1127 | 612 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 3 | 1254 | 612 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 4 | 530 | 665 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 5 | 657 | 665 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 6 | 784 | 665 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 4 | 1000 | 665 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 5 | 1127 | 665 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 6 | 1254 | 665 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 7 | 530 | 718 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 8 | 657 | 718 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 9 | 784 | 718 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 7 | 1000 | 718 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 8 | 1127 | 718 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 9 | 1254 | 718 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 0 | 657 | 771 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| 0 | 1127 | 771 | 16 | 29 | Inter | 24 | 400 | #0E1B2C |
| Start with your phone | 105 | 772 | 179 | 20 | Inter | 17 | 700 | #0E1B2C |
| Demo in Ahmedabad. Deliveries are simulated. | 39 | 816 | 312 | 17 | Inter | 14 | 500 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Medicines,across the city By drone where | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Welcome | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Phone number | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Code | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Back | 482 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| Back | 952 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| Sign in | 960 | 470 | 350 | 56 | #FF9F1C | – | 16px |
| Text me a code | 490 | 498 | 350 | 56 | #FF9F1C | – | 16px |
| 1234567890 | 470 | 594 | 390 | 250 | #D3DAE3 | – | 0px |
| 1234567890 | 940 | 594 | 390 | 250 | #D3DAE3 | – | 0px |
| 1 | 478 | 604 | 120 | 46 | #FFFFFF | – | 6px |
| 2 | 605 | 604 | 120 | 46 | #FFFFFF | – | 6px |
| 3 | 732 | 604 | 120 | 46 | #FFFFFF | – | 6px |
| 1 | 948 | 604 | 120 | 46 | #FFFFFF | – | 6px |
| 2 | 1075 | 604 | 120 | 46 | #FFFFFF | – | 6px |
| 3 | 1202 | 604 | 120 | 46 | #FFFFFF | – | 6px |
| 4 | 478 | 657 | 120 | 46 | #FFFFFF | – | 6px |
| 5 | 605 | 657 | 120 | 46 | #FFFFFF | – | 6px |
| 6 | 732 | 657 | 120 | 46 | #FFFFFF | – | 6px |
| 4 | 948 | 657 | 120 | 46 | #FFFFFF | – | 6px |
| 5 | 1075 | 657 | 120 | 46 | #FFFFFF | – | 6px |
| 6 | 1202 | 657 | 120 | 46 | #FFFFFF | – | 6px |
| 7 | 478 | 710 | 120 | 46 | #FFFFFF | – | 6px |
| 8 | 605 | 710 | 120 | 46 | #FFFFFF | – | 6px |
| 9 | 732 | 710 | 120 | 46 | #FFFFFF | – | 6px |
| 7 | 948 | 710 | 120 | 46 | #FFFFFF | – | 6px |
| 8 | 1075 | 710 | 120 | 46 | #FFFFFF | – | 6px |
| 9 | 1202 | 710 | 120 | 46 | #FFFFFF | – | 6px |
| Start with your phone | 20 | 754 | 350 | 56 | #FF9F1C | – | 16px |
| 0 | 605 | 763 | 120 | 46 | #FFFFFF | – | 6px |
| 0 | 1075 | 763 | 120 | 46 | #FFFFFF | – | 6px |
