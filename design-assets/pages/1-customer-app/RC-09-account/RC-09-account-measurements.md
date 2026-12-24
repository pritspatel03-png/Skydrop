# RC-09 Account

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S6-FE-01, S6-DO-02 |
| Replaces designs | S6x-01, S6x-02 |
| States | saved-addresses, privacy, offline |
| Design source | `docs/screens/html/RC-09.html` |
| Reference | `docs/screens/reference/RC-09.png` (2×) |

**Notes:** Intent: account pages that show something true, not rows of settings. States: saved-addresses, privacy, offline. Addresses: the dotted walk is drawn to one scale (210 m and 350 m); Mum has no drop point within 1 km, so a bike comes to the door. Privacy: one bar per kind of data shows how long it is kept; an arrow means "until you delete it"; the card number is never stored here. Bars show order, not exact scale. Offline: what still works comes first, with the saved code; the last known arrival time carries the time it was received.

## Drawings on this page

- saved-addresses: `home-house`, `office-block`, `lake-home`
- privacy: none
- offline: `string-parted`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- addresses[]: nearest_drop_point or null, walking_distance_m, is_default
- retention list from the server: data kind, days or "until_deleted" or "never"
- data export and account deletion endpoints
- the hand-over code cached on the phone, encrypted, removed after collection

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Addresses | 60 | 24 | 83 | 20 | Inter | 16 | 600 | #0E1B2C |
| 3 of 10 | 315 | 24 | 55 | 20 | Inter | 16 | 400 | #4A5568 |
| Privacy | 530 | 24 | 58 | 20 | Inter | 16 | 600 | #0E1B2C |
| What we keep, | 490 | 61 | 224 | 40 | Jakarta | 32 | 700 | #0E1B2C |
| Where you live, | 20 | 63 | 199 | 35 | Jakarta | 28 | 700 | #0E1B2C |
| and how far you walk | 20 | 97 | 272 | 35 | Jakarta | 28 | 700 | #0E1B2C |
| and for how long | 490 | 99 | 248 | 40 | Jakarta | 32 | 700 | #0E1B2C |
| Prescription photo | 490 | 157 | 154 | 20 | Inter | 17 | 700 | #0E1B2C |
| Home | 136 | 162 | 57 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Used first | 210 | 165 | 71 | 19 | Inter | 15 | 600 | #0B7A5A |
| 30 days | 773 | 166 | 67 | 20 | Inter | 17 | 700 | #0E1B2C |
| Only a pharmacist sees it | 490 | 179 | 179 | 19 | Inter | 15 | 400 | #4A5568 |
| B-402, Shivalik Heights, near Iskcon temple | 136 | 193 | 182 | 43 | Inter | 16 | 400 | #0E1B2C |
| SOS place and phone | 490 | 237 | 176 | 20 | Inter | 17 | 700 | #0E1B2C |
| 30 days | 773 | 246 | 67 | 20 | Inter | 17 | 700 | #0E1B2C |
| So help can find you | 490 | 259 | 145 | 19 | Inter | 15 | 400 | #4A5568 |
| No internet | 960 | 273 | 208 | 51 | Jakarta | 40 | 700 | #0E1B2C |
| 210 m to Iskcon locker | 136 | 289 | 165 | 19 | Inter | 15 | 600 | #0E1B2C |
| Orders and ratings | 490 | 317 | 154 | 20 | Inter | 17 | 700 | #0E1B2C |
| 2 years | 778 | 326 | 62 | 20 | Inter | 17 | 700 | #0E1B2C |
| Your drone doesn’t need your phone. | 960 | 326 | 299 | 20 | Inter | 17 | 400 | #0E1B2C |
| Work | 136 | 338 | 50 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Refunds and better times | 490 | 339 | 178 | 19 | Inter | 15 | 400 | #4A5568 |
| SD-2412 | 960 | 351 | 68 | 20 | Inter | 17 | 400 | #0E1B2C |
| keeps flying to the locker. | 1028 | 351 | 211 | 20 | Inter | 17 | 400 | #0E1B2C |
| 3rd floor, Crescent House, Prahlad Nagar | 136 | 369 | 199 | 43 | Inter | 16 | 400 | #0E1B2C |
| This still works | 960 | 387 | 116 | 20 | Inter | 16 | 600 | #0E1B2C |
| Addresses | 490 | 397 | 89 | 20 | Inter | 17 | 700 | #0E1B2C |
| Your choice | 741 | 406 | 99 | 20 | Inter | 17 | 700 | #1659D6 |
| Until you delete them | 490 | 419 | 150 | 19 | Inter | 15 | 400 | #4A5568 |
| Your code for door B3 | 1000 | 425 | 172 | 20 | Inter | 16 | 700 | #0E1B2C |
| 4821 | 1240 | 427 | 70 | 38 | Jakarta | 30 | 700 | #0E1B2C |
| Saved on this phone | 1000 | 447 | 144 | 19 | Inter | 15 | 400 | #4A5568 |
| 350 m to the garden desk | 136 | 465 | 186 | 19 | Inter | 15 | 600 | #0E1B2C |
| Phone number | 490 | 477 | 121 | 20 | Inter | 17 | 700 | #0E1B2C |
| Your choice | 741 | 486 | 99 | 20 | Inter | 17 | 700 | #1659D6 |
| Call the hub | 1000 | 489 | 94 | 20 | Inter | 16 | 700 | #0E1B2C |
| Staff see the last 4 digits | 490 | 499 | 175 | 19 | Inter | 15 | 400 | #4A5568 |
| Call | 1281 | 500 | 29 | 20 | Inter | 16 | 600 | #1659D6 |
| Uses the phone network | 1000 | 511 | 173 | 19 | Inter | 15 | 400 | #4A5568 |
| Mum | 136 | 514 | 47 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Opposite Vastrapur Lake | 136 | 545 | 186 | 20 | Inter | 16 | 400 | #0E1B2C |
| Your cart | 1000 | 553 | 72 | 20 | Inter | 16 | 700 | #0E1B2C |
| Card number | 490 | 557 | 108 | 20 | Inter | 17 | 700 | #0E1B2C |
| Never here | 748 | 566 | 92 | 20 | Inter | 17 | 700 | #0B7A5A |
| 2 items, prices from 18:16 | 1000 | 575 | 188 | 19 | Inter | 15 | 400 | #4A5568 |
| Stripe keeps it, we never do | 490 | 579 | 197 | 19 | Inter | 15 | 400 | #4A5568 |
| Last update 18:17, arriving 18:21–18:29. | 960 | 617 | 293 | 19 | Inter | 15 | 400 | #4A5568 |
| To the door by bike, no drone | 136 | 629 | 212 | 19 | Inter | 15 | 600 | #8A5300 |
| Download my data | 604 | 668 | 154 | 20 | Inter | 17 | 700 | #0E1B2C |
| Try again | 1096 | 670 | 78 | 20 | Inter | 17 | 700 | #0E1B2C |
| Add an address | 130 | 708 | 129 | 20 | Inter | 17 | 700 | #0E1B2C |
| We also try again by ourselves. | 1025 | 719 | 221 | 19 | Inter | 15 | 400 | #4A5568 |
| Delete my account | 490 | 724 | 144 | 20 | Inter | 16 | 600 | #A3212C |
| Ask us | 788 | 724 | 52 | 20 | Inter | 16 | 600 | #1659D6 |
| Home | 35 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 134 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 227 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 313 | 803 | 45 | 17 | Inter | 14 | 700 | #0E1B2C |
| Home | 505 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 604 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 697 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 783 | 803 | 45 | 17 | Inter | 14 | 700 | #0E1B2C |
| Home | 975 | 803 | 40 | 17 | Inter | 14 | 700 | #0E1B2C |
| SOS | 1074 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 1167 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 1254 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Addresses3 of 10 Where you live,and how  | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Saved addresses | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Privacy | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Offline | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Download my data | 490 | 652 | 350 | 52 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Try again | 960 | 652 | 350 | 56 | #FF9F1C | – | 16px |
| Add an address | 20 | 690 | 350 | 56 | #FF9F1C | – | 16px |
| Main | 0 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 470 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 940 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
