# RC-07 Tracking

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S2-FE-02, S4-FE-03, S5-FE-07, S5-FE-08 |
| Replaces designs | C12, S4x-09, S5x-05 |
| States | drone, around-zone, bike, why-changed |
| Design source | `docs/screens/html/RC-07.html` |
| Reference | `docs/screens/reference/RC-07.png` (2×) |

**Notes:** Intent: when, then who, then where. States: drone, around-zone, bike, why-changed. The Line on the map is the real route: dotted behind, solid ahead, violet for a drone, yellow with a brown edge along roads for a bike. Garud-2 left Navrangpura hub at 18:12; 5.5 km straight. Around the zone the shortest safe path is computed: about 290 m and 20 s longer, so the range does not move. Bike: 32 to 40 minutes from 18:04 = 18:36–18:44, as on S7x-02. Why: 18:12 + 7–12 min flight + 2–5 min drop and lock = 18:21–18:29. Maps and zones are approximate.

## Drawings on this page

- drone: `hub-roof`, `drone-top`, `locker-front`
- around-zone: `hub-roof`, `drone-top`, `locker-front`
- bike: `hub-roof`, `bike-rider`, `locker-front`, `rider-portrait`
- why-changed: none

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- eta_from, eta_to and first_promise_from, first_promise_to
- eta_reasons[]: code, label, min, max, started_at, ended_at
- route extra_distance_m and extra_time_s, with the zone that caused it
- rider: first_name, photo_url, call_url (masked number)
- mode_changed: from, to, reason, at
- switch_to_bike endpoint and its new range
- position_age_s

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SD-2412 | 288 | 24 | 74 | 20 | Inter | 16 | 600 | #0E1B2C |
| SD-2412 | 758 | 24 | 74 | 20 | Inter | 16 | 600 | #0E1B2C |
| SD-2412 | 1228 | 24 | 74 | 20 | Inter | 16 | 600 | #0E1B2C |
| Vastrapur | 153 | 110 | 65 | 17 | Inter | 14 | 500 | #0E1B2C |
| Vastrapur | 623 | 110 | 65 | 17 | Inter | 14 | 500 | #0E1B2C |
| Vastrapur | 1093 | 110 | 65 | 17 | Inter | 14 | 500 | #0E1B2C |
| We wait 8 minutes for a charged drone | 1430 | 123 | 274 | 74 | Jakarta | 30 | 700 | #0E1B2C |
| Navrangpura hub | 262 | 133 | 118 | 17 | Inter | 14 | 600 | #0E1B2C |
| Navrangpura hub | 732 | 133 | 118 | 17 | Inter | 14 | 600 | #0E1B2C |
| Navrangpura hub | 1202 | 133 | 118 | 17 | Inter | 14 | 600 | #0E1B2C |
| Garud-2 | 154 | 166 | 60 | 19 | Inter | 15 | 600 | #0E1B2C |
| No flying | 628 | 167 | 66 | 19 | Inter | 15 | 700 | #0E1B2C |
| until 21:00 | 626 | 185 | 71 | 17 | Inter | 14 | 600 | #0E1B2C |
| 18:13–18:22 | 1691 | 222 | 89 | 20 | Inter | 16 | 600 | #0E1B2C |
| At 17:56 we said | 1430 | 223 | 115 | 19 | Inter | 15 | 500 | #0E1B2C |
| Your locker | 28 | 249 | 77 | 17 | Inter | 14 | 600 | #0E1B2C |
| Your locker | 498 | 249 | 77 | 17 | Inter | 14 | 600 | #0E1B2C |
| Your locker | 968 | 249 | 77 | 17 | Inter | 14 | 600 | #0E1B2C |
| Imran | 1166 | 265 | 41 | 19 | Inter | 15 | 600 | #0E1B2C |
| Garud-2 | 694 | 274 | 60 | 19 | Inter | 15 | 600 | #0E1B2C |
| Prahlad Nagar | 37 | 309 | 95 | 17 | Inter | 14 | 500 | #0E1B2C |
| Prahlad Nagar | 507 | 309 | 95 | 17 | Inter | 14 | 500 | #0E1B2C |
| Prahlad Nagar | 977 | 309 | 95 | 17 | Inter | 14 | 500 | #0E1B2C |
| 18:21–18:29 | 1689 | 310 | 91 | 20 | Inter | 16 | 700 | #0E1B2C |
| Now it is | 1430 | 311 | 62 | 19 | Inter | 15 | 700 | #0E1B2C |
| 1 km | 80 | 362 | 30 | 17 | Inter | 14 | 500 | #0E1B2C |
| 1 km | 550 | 362 | 30 | 17 | Inter | 14 | 500 | #0E1B2C |
| 1 km | 1020 | 362 | 30 | 17 | Inter | 14 | 500 | #0E1B2C |
| 18:04 | 1494 | 376 | 37 | 17 | Inter | 14 | 500 | #0E1B2C |
| leaves 18:12 | 1599 | 376 | 80 | 17 | Inter | 14 | 500 | #0E1B2C |
| Arrives | 20 | 403 | 54 | 20 | Inter | 16 | 400 | #4A5568 |
| Arrives | 490 | 403 | 54 | 20 | Inter | 16 | 400 | #4A5568 |
| Arrives | 960 | 403 | 54 | 20 | Inter | 16 | 400 | #4A5568 |
| Why this time? | 256 | 406 | 114 | 20 | Inter | 16 | 600 | #1659D6 |
| Why this time? | 726 | 406 | 114 | 20 | Inter | 16 | 600 | #1659D6 |
| Why this time? | 1196 | 406 | 114 | 20 | Inter | 16 | 600 | #1659D6 |
| 18:21–18:29 | 20 | 418 | 303 | 66 | Jakarta | 52 | 700 | #0E1B2C |
| 18:21–18:29 | 490 | 418 | 303 | 66 | Jakarta | 52 | 700 | #0E1B2C |
| 18:36–18:44 | 960 | 418 | 303 | 66 | Jakarta | 52 | 700 | #0E1B2C |
| Packed | 1430 | 423 | 57 | 20 | Inter | 16 | 600 | #0E1B2C |
| 18:02 | 1726 | 430 | 54 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| At the hub, on the pad | 1430 | 445 | 156 | 19 | Inter | 15 | 400 | #4A5568 |
| Waiting for charge | 1430 | 481 | 144 | 20 | Inter | 16 | 700 | #0E1B2C |
| 8 min | 1731 | 488 | 49 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Garud-2 is flying itself to you | 20 | 489 | 269 | 23 | Inter | 19 | 700 | #0E1B2C |
| Going round a no-fly area | 490 | 489 | 236 | 23 | Inter | 19 | 700 | #0E1B2C |
| Imran is bringing it by bike | 1052 | 489 | 243 | 23 | Inter | 19 | 700 | #0E1B2C |
| Garud-2 leaves by itself at 78% | 1430 | 503 | 228 | 19 | Inter | 15 | 400 | #4A5568 |
| 55 m up, 69% battery, seen 2 s ago | 20 | 518 | 271 | 20 | Inter | 16 | 400 | #4A5568 |
| The drone planned this itself. It is 290 m further, about 20 seconds, so your time stays the same. | 490 | 518 | 343 | 68 | Inter | 16 | 400 | #0E1B2C |
| Wind stopped the drones at 18:05. The price stays ₹219. | 1052 | 518 | 219 | 44 | Inter | 16 | 400 | #0E1B2C |
| Flight | 1430 | 539 | 43 | 20 | Inter | 16 | 600 | #0E1B2C |
| 7–12 min | 1695 | 546 | 85 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| 5.5 km from Navrangpura | 1430 | 561 | 182 | 19 | Inter | 15 | 400 | #4A5568 |
| Placed | 40 | 565 | 48 | 19 | Inter | 15 | 400 | #0E1B2C |
| Packed | 128 | 565 | 52 | 19 | Inter | 15 | 400 | #0E1B2C |
| In flight | 195 | 565 | 56 | 19 | Inter | 15 | 700 | #0E1B2C |
| Locker | 282 | 565 | 48 | 19 | Inter | 15 | 400 | #0E1B2C |
| 17:56 | 20 | 586 | 43 | 19 | Inter | 15 | 400 | #4A5568 |
| 18:02 | 108 | 586 | 43 | 19 | Inter | 15 | 400 | #4A5568 |
| 18:12 | 195 | 586 | 43 | 19 | Inter | 15 | 400 | #4A5568 |
| next | 282 | 586 | 31 | 19 | Inter | 15 | 400 | #4A5568 |
| Your code | 960 | 593 | 77 | 20 | Inter | 16 | 400 | #4A5568 |
| Drop and lock | 1430 | 597 | 107 | 20 | Inter | 16 | 600 | #0E1B2C |
| Meet Imran at the locker. Say the code when you have the parcel. | 1110 | 600 | 187 | 68 | Inter | 16 | 400 | #0E1B2C |
| 2–5 min | 1707 | 604 | 73 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| 4821 | 960 | 609 | 119 | 61 | Jakarta | 48 | 700 | #0E1B2C |
| Placed | 510 | 613 | 48 | 19 | Inter | 15 | 400 | #0E1B2C |
| Packed | 598 | 613 | 52 | 19 | Inter | 15 | 400 | #0E1B2C |
| In flight | 665 | 613 | 56 | 19 | Inter | 15 | 700 | #0E1B2C |
| Locker | 752 | 613 | 48 | 19 | Inter | 15 | 400 | #0E1B2C |
| Into door B3 | 1430 | 619 | 87 | 19 | Inter | 15 | 400 | #4A5568 |
| Iskcon Cross Road, door B3 | 88 | 634 | 227 | 20 | Inter | 17 | 700 | #0E1B2C |
| 17:56 | 490 | 634 | 43 | 19 | Inter | 15 | 400 | #4A5568 |
| 18:02 | 578 | 634 | 43 | 19 | Inter | 15 | 400 | #4A5568 |
| 18:12 | 665 | 634 | 43 | 19 | Inter | 15 | 400 | #4A5568 |
| next | 752 | 634 | 31 | 19 | Inter | 15 | 400 | #4A5568 |
| 8 of 10 orders arrive inside the range we show. | 1430 | 655 | 334 | 19 | Inter | 15 | 400 | #4A5568 |
| 3 min walk from home | 88 | 657 | 167 | 20 | Inter | 16 | 400 | #4A5568 |
| Approximate. Verify on Digital Sky. | 490 | 675 | 245 | 19 | Inter | 15 | 400 | #4A5568 |
| Keep the drone | 1542 | 706 | 126 | 20 | Inter | 17 | 700 | #FFFFFF |
| See my code | 142 | 724 | 106 | 20 | Inter | 17 | 700 | #0E1B2C |
| See my code | 612 | 724 | 106 | 20 | Inter | 17 | 700 | #0E1B2C |
| Call Imran | 1109 | 724 | 83 | 20 | Inter | 17 | 700 | #0E1B2C |
| Switch to a bike, 18:36–18:44 | 1484 | 770 | 241 | 20 | Inter | 17 | 700 | #0E1B2C |
| Call the hub | 20 | 784 | 92 | 20 | Inter | 16 | 600 | #1659D6 |
| Report a problem | 237 | 784 | 133 | 20 | Inter | 16 | 600 | #1659D6 |
| Call the hub | 490 | 784 | 92 | 20 | Inter | 16 | 600 | #1659D6 |
| Report a problem | 707 | 784 | 133 | 20 | Inter | 16 | 600 | #1659D6 |
| Call the hub | 960 | 784 | 92 | 20 | Inter | 16 | 600 | #1659D6 |
| Report a problem | 1177 | 784 | 133 | 20 | Inter | 16 | 600 | #1659D6 |
| Same price, ₹219 | 1547 | 815 | 117 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| VastrapurPrahlad NagarNavrangpura hubYou | 0 | 0 | 1800 | 844 | #EFEAE1 | – | 0px |
| Drone on the way | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Round a no-fly area | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Coming by bike | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Why the time changed | 1410 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| – | 1410 | 0 | 390 | 180 | #0E1B2C @0.42 | – | 0px |
| Back | 12 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| SD-2412 | 272 | 12 | 106 | 44 | #FFFFFF | – | 22px |
| Back | 482 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| SD-2412 | 742 | 12 | 106 | 44 | #FFFFFF | – | 22px |
| Back | 952 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| SD-2412 | 1212 | 12 | 106 | 44 | #FFFFFF | – | 22px |
| – | 1410 | 96 | 390 | 748 | #FFFFFF | – | 24px 24px 0px 0px |
| – | 960 | 490 | 76 | 76 | #FFF1CC | – | 38px |
| – | 940 | 581 | 390 | 104 | #FFFFFF | – | 0px |
| Keep the drone | 1430 | 688 | 350 | 56 | #0E1B2C | – | 16px |
| See my code | 20 | 706 | 350 | 56 | #FF9F1C | – | 16px |
| See my code | 490 | 706 | 350 | 56 | #FF9F1C | – | 16px |
| Call Imran | 960 | 706 | 350 | 56 | #FF9F1C | – | 16px |
| Switch to a bike, 18:36–18:44 | 1430 | 752 | 350 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
