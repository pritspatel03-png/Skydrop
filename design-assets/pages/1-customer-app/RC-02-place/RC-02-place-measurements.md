# RC-02 Place

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S1-FE-02, S4-FE-03, S6-FE-01 |
| Replaces designs | C04, S4x-08, S6x-01 |
| States | drop-points, unavailable, add-address, wrong-pin |
| Design source | `docs/screens/html/RC-02.html` |
| Reference | `docs/screens/reference/RC-02.png` (2×) |

**Notes:** Intent: choose where to collect, and say plainly why a place cannot be used. States: drop-points, unavailable, add-address, wrong-pin. Every distance is computed from the pins: Iskcon locker 210 m, society gate 90 m, garden desk 600 m, wrong pin 430 m. Reason texts: DROP_POINT_RESTRICTED = "It is inside the airport's no-fly zone"; NO_ROUTE = "Not available: no safe route". A place that cannot be used stays in the list, grey, with its reason, and cannot be selected. Shahibaug Gate is 4.7 km from the airport centre in our approximate map, inside the 5 km circle. Walking distance there is 1.25 times the straight line. Airspace carries "Approximate. Verify on Digital Sky." The underlined parts of the address are the `parsed` fields.

## Drawings on this page

- drop-points: `locker-front`, `society-gate`, `garden-desk`
- unavailable: `locker-off`, `locker-front`, `society-gate`
- add-address: `locker-front`
- wrong-pin: none

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- drop_points[].unserviceable_until, for "until 21:00"
- drop_points[].walking_min
- drop point `limit` above 3 or a second call, so that unavailable places can be listed too
- nearest_available[] for a restricted drop point
- address/check: character ranges of the parsed parts
- address/check: nearest_drop_point also when the pin does not match

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Add an address | 1000 | 24 | 121 | 20 | Inter | 16 | 600 | #0E1B2C |
| Airport no-fly zone | 686 | 43 | 140 | 19 | Inter | 15 | 700 | #0E1B2C |
| Home | 960 | 70 | 46 | 20 | Inter | 16 | 700 | #0E1B2C |
| Work | 1028 | 70 | 40 | 20 | Inter | 16 | 400 | #0E1B2C |
| Other | 1090 | 70 | 42 | 20 | Inter | 16 | 400 | #0E1B2C |
| Type it the way you say it | 960 | 113 | 179 | 19 | Inter | 15 | 400 | #4A5568 |
| Shivalik Heights | 1523 | 120 | 116 | 19 | Inter | 15 | 600 | #0E1B2C |
| B-402, Shivalik Heights | 960 | 142 | 228 | 24 | Inter | 20 | 600 | #0E1B2C |
| near Iskcon temple | 960 | 142 | 282 | 57 | Inter | 20 | 600 | #0E1B2C |
| , | 1188 | 142 | 11 | 24 | Inter | 20 | 600 | #0E1B2C |
| You | 240 | 164 | 28 | 19 | Inter | 15 | 600 | #0E1B2C |
| , | 1095 | 175 | 11 | 24 | Inter | 20 | 600 | #0E1B2C |
| Satellite | 1106 | 175 | 78 | 24 | Inter | 20 | 600 | #0E1B2C |
| , | 1183 | 175 | 6 | 24 | Inter | 20 | 600 | #0E1B2C |
| Ahmedabad 380015 | 960 | 208 | 195 | 24 | Inter | 20 | 600 | #0E1B2C |
| Shahibaug Gate | 652 | 217 | 107 | 17 | Inter | 14 | 600 | #0E1B2C |
| 430 m | 1519 | 218 | 82 | 31 | Inter | 26 | 700 | #0E1B2C |
| Iskcon temple | 1672 | 238 | 93 | 17 | Inter | 14 | 500 | #0E1B2C |
| We understood every part | 988 | 246 | 202 | 20 | Inter | 16 | 600 | #0B7A5A |
| Not available | 170 | 268 | 88 | 17 | Inter | 14 | 600 | #0E1B2C |
| Approximate. Verify on Digital Sky. | 490 | 301 | 232 | 17 | Inter | 14 | 500 | #0E1B2C |
| Your pin | 1579 | 330 | 60 | 19 | Inter | 15 | 600 | #0E1B2C |
| 200 m | 83 | 342 | 43 | 17 | Inter | 14 | 500 | #0E1B2C |
| We can’t deliver to Shahibaug Gate | 490 | 345 | 259 | 74 | Jakarta | 30 | 700 | #0E1B2C |
| 200 m | 1744 | 370 | 43 | 17 | Inter | 14 | 500 | #0E1B2C |
| Where will you collect? | 20 | 385 | 322 | 38 | Jakarta | 30 | 700 | #0E1B2C |
| Your pin is 430 m from your address | 1430 | 417 | 272 | 78 | Jakarta | 32 | 700 | #0E1B2C |
| It is inside the airport’s no-fly zone. Drones may not fly there, so SkyDrop can’t use this locker. | 490 | 426 | 325 | 68 | Inter | 16 | 400 | #0E1B2C |
| Iskcon Cross Road | 104 | 447 | 172 | 23 | Inter | 19 | 700 | #0E1B2C |
| 210 m | 320 | 449 | 50 | 20 | Inter | 16 | 600 | #0E1B2C |
| Locker, open all day, 4 doors free | 104 | 474 | 237 | 19 | Inter | 15 | 400 | #4A5568 |
| 3 min walk | 104 | 495 | 76 | 19 | Inter | 15 | 400 | #4A5568 |
| You typed | 1430 | 505 | 72 | 19 | Inter | 15 | 400 | #4A5568 |
| Nearest places that work | 490 | 511 | 193 | 20 | Inter | 16 | 600 | #0E1B2C |
| Iskcon temple | 1111 | 521 | 93 | 17 | Inter | 14 | 500 | #0E1B2C |
| B-402, Shivalik Heights, near Iskcon temple, Satellite | 1430 | 528 | 298 | 45 | Inter | 17 | 600 | #0E1B2C |
| Shivalik society gate | 104 | 547 | 172 | 20 | Inter | 17 | 700 | #0E1B2C |
| 90 m | 331 | 548 | 39 | 20 | Inter | 16 | 600 | #0E1B2C |
| 100 m | 1001 | 550 | 40 | 17 | Inter | 14 | 500 | #0E1B2C |
| Subhash Bridge | 574 | 553 | 147 | 23 | Inter | 19 | 700 | #0E1B2C |
| 2.0 km | 787 | 555 | 53 | 20 | Inter | 16 | 600 | #0E1B2C |
| Guard desk, 07:00 to 22:00 | 104 | 573 | 197 | 19 | Inter | 15 | 400 | #4A5568 |
| Locker, open all day | 574 | 580 | 142 | 19 | Inter | 15 | 400 | #4A5568 |
| A drone or a rider goes to the pin, not to the words. | 1430 | 590 | 302 | 44 | Inter | 16 | 400 | #0E1B2C |
| 1 min walk | 104 | 594 | 76 | 19 | Inter | 15 | 400 | #4A5568 |
| Pin and address match | 960 | 594 | 231 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| 6 doors free | 574 | 601 | 87 | 19 | Inter | 15 | 400 | #4A5568 |
| Drag the pin if your door is somewhere else. | 960 | 626 | 334 | 20 | Inter | 16 | 400 | #4A5568 |
| Prahlad Nagar Garden | 104 | 639 | 182 | 20 | Inter | 17 | 700 | #4A5568 |
| 600 m | 320 | 640 | 50 | 20 | Inter | 16 | 600 | #0E1B2C |
| Usmanpura Garden gate | 574 | 645 | 201 | 20 | Inter | 17 | 700 | #0E1B2C |
| 2.8 km | 787 | 646 | 53 | 20 | Inter | 16 | 600 | #0E1B2C |
| Not available: no safe route | 104 | 665 | 200 | 19 | Inter | 15 | 700 | #8A5300 |
| Guard desk, 07:00 to 22:00 | 574 | 669 | 197 | 19 | Inter | 15 | 400 | #4A5568 |
| Iskcon Cross Road locker | 1022 | 673 | 197 | 20 | Inter | 16 | 700 | #0E1B2C |
| 210 m | 1260 | 673 | 50 | 20 | Inter | 16 | 600 | #0E1B2C |
| Move the pin to my address | 1491 | 678 | 228 | 20 | Inter | 17 | 700 | #0E1B2C |
| A no-fly area blocks it until 21:00 | 104 | 686 | 239 | 19 | Inter | 15 | 400 | #4A5568 |
| Your nearest drop point | 1022 | 695 | 167 | 19 | Inter | 15 | 400 | #4A5568 |
| Use Subhash Bridge | 581 | 746 | 168 | 20 | Inter | 17 | 700 | #0E1B2C |
| My pin is right | 1546 | 746 | 118 | 20 | Inter | 17 | 700 | #0E1B2C |
| Collect at Iskcon Cross Road | 77 | 750 | 236 | 20 | Inter | 17 | 700 | #0E1B2C |
| Save as Home | 1077 | 764 | 117 | 20 | Inter | 17 | 700 | #0E1B2C |
| Both are outside the zone. | 572 | 795 | 186 | 19 | Inter | 15 | 400 | #4A5568 |
| You can change it later in Profile. | 1489 | 797 | 233 | 19 | Inter | 15 | 400 | #4A5568 |
| Add another address | 114 | 802 | 162 | 20 | Inter | 16 | 600 | #1659D6 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| YouNot available200 m Where will you col | 0 | 0 | 1800 | 844 | #EFEAE1 | – | 0px |
| Drop points | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Drop point not available | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Add address | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Pin does not match | 1410 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Back | 12 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| Back | 482 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| Back | 1422 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| Iskcon Cross RoadLocker, open all day, 4 | 0 | 432 | 390 | 98 | #FFFFFF | – | 0px |
| Shivalik society gateGuard desk, 07:00 t | 0 | 530 | 390 | 92 | – | 1px solid #E6DFD3 | 0px |
| Subhash BridgeLocker, open all day6 door | 470 | 538 | 390 | 92 | #FFFFFF | – | 0px |
| Prahlad Nagar GardenNot available: no sa | 0 | 622 | 390 | 94 | – | 1px solid #E6DFD3 | 0px |
| Usmanpura Garden gateGuard desk, 07:00 t | 470 | 630 | 390 | 82 | – | 1px solid #E6DFD3 | 0px |
| Move the pin to my address | 1430 | 660 | 350 | 56 | #FF9F1C | – | 16px |
| Use Subhash Bridge | 490 | 728 | 350 | 56 | #FF9F1C | – | 16px |
| My pin is right | 1430 | 728 | 350 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Collect at Iskcon Cross Road | 20 | 732 | 350 | 56 | #FF9F1C | – | 16px |
| Save as Home | 960 | 746 | 350 | 56 | #FF9F1C | – | 16px |
