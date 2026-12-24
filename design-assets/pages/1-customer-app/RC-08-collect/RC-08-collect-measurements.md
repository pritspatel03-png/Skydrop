# RC-08 Collect

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S2-FE-03 |
| Replaces designs | C13, C14 |
| States | arrived, open, rate |
| Design source | `docs/screens/html/RC-08.html` |
| Reference | `docs/screens/reference/RC-08.png` (2×) |

**Notes:** Intent: the code, readable at arm's length, at the moment it is needed. States: arrived, open, rate. Dropped 18:25, inside the promised 18:21–18:29; code 4821, door B3, works for 60 minutes, until 19:25. The square is a drawn sample, not a scannable code. The first state has no marigold button because the next action happens at the locker. The contents list lets the customer check the parcel. The trip took 29 minutes, 17:56 to 18:25. Rating can be sent once; after that it becomes "Thanks, sent".

## Drawings on this page

- arrived: `locker-front`, `drone-side`
- open: `locker-door-open`, `tablet-strip-15`, `sachet`, `vitamin-tube`
- rate: `customer-with-parcel`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- handoff: arrived_at
- handoff: what happens after expires_at
- locker event door_open and door_closed
- problem report endpoint with order and locker slot
- rating tags[]

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| B3 | 219 | 222 | 26 | 24 | Inter | 20 | 700 | #0E1B2C |
| 5 m | 55 | 298 | 28 | 20 | Inter | 16 | 700 | #0E1B2C |
| How did it go? | 960 | 302 | 240 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| Door B3 is open | 490 | 342 | 261 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| It’s in door B3 | 20 | 350 | 226 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| SD-2412 took 29 minutes, from 17:56 to 18:25, by drone. | 960 | 350 | 313 | 44 | Inter | 16 | 400 | #4A5568 |
| Take the parcel, then push the door shut. | 490 | 392 | 329 | 20 | Inter | 17 | 400 | #0E1B2C |
| Dropped at 18:25. Stay 5 m back until the drone has gone. | 20 | 398 | 315 | 44 | Inter | 16 | 400 | #0E1B2C |
| Inside | 490 | 431 | 47 | 20 | Inter | 16 | 600 | #0E1B2C |
| Paracetamol 650 mg | 556 | 478 | 170 | 20 | Inter | 17 | 600 | #0E1B2C |
| 2 strips | 783 | 478 | 57 | 20 | Inter | 16 | 400 | #4A5568 |
| Type this code | 20 | 479 | 111 | 20 | Inter | 16 | 400 | #4A5568 |
| 4821 | 20 | 497 | 173 | 91 | Jakarta | 72 | 700 | #0E1B2C |
| 4 of 5, good | 1085 | 502 | 100 | 20 | Inter | 17 | 700 | #0E1B2C |
| ORS | 556 | 538 | 35 | 20 | Inter | 17 | 600 | #0E1B2C |
| 5 sachets | 766 | 538 | 74 | 20 | Inter | 16 | 400 | #4A5568 |
| On time | 974 | 552 | 60 | 20 | Inter | 16 | 600 | #FFFFFF |
| Easy to collect | 1072 | 552 | 112 | 20 | Inter | 16 | 600 | #FFFFFF |
| or show the square | 20 | 595 | 145 | 20 | Inter | 16 | 400 | #0E1B2C |
| Vitamin C | 556 | 598 | 80 | 20 | Inter | 17 | 600 | #0E1B2C |
| 1 tube | 792 | 598 | 49 | 20 | Inter | 16 | 400 | #4A5568 |
| Well packed | 974 | 606 | 94 | 20 | Inter | 16 | 600 | #0E1B2C |
| Clear messages | 1106 | 606 | 124 | 20 | Inter | 16 | 600 | #0E1B2C |
| to the locker | 20 | 618 | 94 | 20 | Inter | 16 | 400 | #0E1B2C |
| Add a few words, if you like | 960 | 670 | 208 | 20 | Inter | 16 | 400 | #4A5568 |
| Works until 19:25 | 20 | 673 | 160 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| I have my parcel | 598 | 684 | 134 | 20 | Inter | 17 | 700 | #0E1B2C |
| After that a rider takes it back to the hub and we call you. | 20 | 704 | 337 | 44 | Inter | 16 | 400 | #4A5568 |
| Send 4 stars | 1083 | 746 | 104 | 20 | Inter | 17 | 700 | #0E1B2C |
| Something is wrong | 583 | 748 | 165 | 20 | Inter | 17 | 700 | #0E1B2C |
| The door won’t open | 110 | 780 | 171 | 20 | Inter | 17 | 700 | #0E1B2C |
| The door locks itself when you push it. | 528 | 797 | 274 | 19 | Inter | 15 | 400 | #4A5568 |
| Not now | 1103 | 800 | 64 | 20 | Inter | 16 | 600 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B35 m It’s in door B3Dropped at 18:25. S | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Arrived | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Door open | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Rate | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Back | 12 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| Back | 482 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| – | 0 | 462 | 390 | 196 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| On time | 960 | 540 | 88 | 44 | #0E1B2C | – | 14px |
| Easy to collect | 1058 | 540 | 140 | 44 | #0E1B2C | – | 14px |
| Well packed | 960 | 594 | 122 | 44 | #F0E7D8 | – | 14px |
| Clear messages | 1092 | 594 | 152 | 44 | #F0E7D8 | – | 14px |
| I have my parcel | 490 | 666 | 350 | 56 | #FF9F1C | – | 16px |
| Send 4 stars | 960 | 728 | 350 | 56 | #FF9F1C | – | 16px |
| Something is wrong | 490 | 732 | 350 | 52 | #FFFFFF | 2px solid #0E1B2C | 16px |
| The door won’t open | 20 | 764 | 350 | 52 | #FFFFFF | 2px solid #0E1B2C | 16px |
