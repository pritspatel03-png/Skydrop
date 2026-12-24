# RC-04 Cart

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S1-FE-05, S5-FE-03 |
| Replaces designs | C09, S4x-08, S5x-04 |
| States | cart, too-heavy, drones-paused |
| Design source | `docs/screens/html/RC-04.html` |
| Reference | `docs/screens/reference/RC-04.png` (2×) |

**Notes:** Intent: show whether a drone can lift the parcel. States: cart, too-heavy, drones-paused. This is the cart that becomes SD-2412: 2 paracetamol ₹64 + 5 ORS ₹105 + 1 vitamin C ₹25 = ₹194, delivery ₹25, total ₹219, 215 g. It is a different cart from the one on S9x-01 (₹251), which Meena starts after placing this order. Too heavy: plus 3 one-litre water bottles (₹20, 1,040 g each) = 3,335 g, 835 g over 2,500 g; taking 1 out gives 2,295 g and ₹259. Paused: gusts 14 m/s, limit 13; no time is promised for the drone. Drone and bike cost the same.

## Drawings on this page

- cart: `drone-carrying-parcel`, `tablet-strip-15`, `sachet`, `vitamin-tube`, `drone-side`, `bike-rider`
- too-heavy: `drone-overloaded`, `water-bottle`, `tablet-strip-15`, `sachet`, `vitamin-tube`
- drones-paused: `drone-parked-wind`, `bike-rider`, `drone-side`, `tablet-strip-15`, `sachet`, `vitamin-tube`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- cart/quote lines[].weight_g is the line total: say so in the contract
- cart/quote suggested_fix: product_id, remove_qty, new_total_paise, new_weight_g
- cart/quote estimate as ranges: drone_min, drone_max, bike_min, bike_max
- safety/status for customers: gust value and limit
- mode choice (drone or bike) on POST /orders

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Your cart | 60 | 24 | 71 | 20 | Inter | 16 | 600 | #0E1B2C |
| 8 items | 315 | 24 | 55 | 20 | Inter | 16 | 400 | #4A5568 |
| Your cart | 530 | 24 | 71 | 20 | Inter | 16 | 600 | #0E1B2C |
| 11 items | 774 | 24 | 66 | 20 | Inter | 16 | 400 | #4A5568 |
| Your cart | 1000 | 24 | 71 | 20 | Inter | 16 | 600 | #0E1B2C |
| 8 items | 1255 | 24 | 55 | 20 | Inter | 16 | 400 | #4A5568 |
| 215 g | 20 | 71 | 129 | 66 | Jakarta | 52 | 700 | #0E1B2C |
| Too heavy | 490 | 71 | 169 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| to fly | 490 | 111 | 85 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| of the 2.5 kg | 20 | 135 | 95 | 20 | Inter | 16 | 400 | #0E1B2C |
| a drone can lift | 20 | 158 | 113 | 20 | Inter | 16 | 400 | #0E1B2C |
| 835 g over | 490 | 163 | 84 | 20 | Inter | 16 | 600 | #A3212C |
| the 2.5 kg limit | 490 | 186 | 114 | 20 | Inter | 16 | 600 | #A3212C |
| Too windy for drones | 960 | 284 | 331 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Your parcel | 20 | 310 | 83 | 19 | Inter | 15 | 600 | #0E1B2C |
| 2.5 kg | 241 | 310 | 45 | 19 | Inter | 15 | 600 | #0E1B2C |
| Your parcel, 3.3 kg | 490 | 310 | 136 | 19 | Inter | 15 | 600 | #0E1B2C |
| 2.5 kg | 711 | 310 | 45 | 19 | Inter | 15 | 600 | #0E1B2C |
| Gusts are 14 m/s and our limit is 13. Riders are still going out, at the same price. | 960 | 330 | 324 | 44 | Inter | 16 | 400 | #0E1B2C |
| Paracetamol 650 mg | 76 | 347 | 162 | 20 | Inter | 16 | 700 | #0E1B2C |
| Drinking water, 1 L | 546 | 353 | 147 | 20 | Inter | 16 | 700 | #0E1B2C |
| 2 | 317 | 358 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| 3 | 787 | 364 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹64 | 76 | 369 | 28 | 19 | Inter | 15 | 400 | #4A5568 |
| ₹60 | 546 | 375 | 28 | 19 | Inter | 15 | 400 | #4A5568 |
| ORS | 76 | 403 | 33 | 20 | Inter | 16 | 700 | #0E1B2C |
| 32–44 min | 1208 | 407 | 96 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Bike now | 1074 | 410 | 70 | 20 | Inter | 16 | 700 | #0E1B2C |
| Paracetamol 650 mg | 546 | 412 | 162 | 20 | Inter | 16 | 700 | #0E1B2C |
| 5 | 317 | 414 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| 2 | 787 | 423 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹105 | 76 | 425 | 37 | 19 | Inter | 15 | 400 | #4A5568 |
| ₹64 | 546 | 434 | 28 | 19 | Inter | 15 | 400 | #4A5568 |
| Vitamin C | 76 | 459 | 77 | 20 | Inter | 16 | 700 | #0E1B2C |
| ORS | 546 | 462 | 33 | 20 | Inter | 16 | 700 | #0E1B2C |
| Wait for a drone | 1074 | 465 | 124 | 20 | Inter | 16 | 700 | #0E1B2C |
| 1 | 317 | 470 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| 5 | 787 | 473 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹25 | 76 | 481 | 28 | 19 | Inter | 15 | 400 | #4A5568 |
| ₹105 | 546 | 484 | 37 | 19 | Inter | 15 | 400 | #4A5568 |
| No time yet, wind decides | 1074 | 486 | 184 | 19 | Inter | 15 | 400 | #4A5568 |
| Vitamin C | 546 | 512 | 77 | 20 | Inter | 16 | 700 | #0E1B2C |
| 1 | 787 | 523 | 11 | 20 | Inter | 17 | 700 | #0E1B2C |
| Paracetamol 650 mg | 1016 | 529 | 162 | 20 | Inter | 16 | 700 | #0E1B2C |
| ₹25 | 546 | 534 | 28 | 19 | Inter | 15 | 400 | #4A5568 |
| 17–26 min | 268 | 535 | 96 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Drone | 134 | 538 | 47 | 20 | Inter | 16 | 700 | #0E1B2C |
| 2 | 1300 | 540 | 10 | 20 | Inter | 16 | 600 | #0E1B2C |
| ₹64 | 1016 | 551 | 28 | 19 | Inter | 15 | 400 | #4A5568 |
| Items | 490 | 569 | 41 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹254 | 800 | 569 | 40 | 20 | Inter | 16 | 400 | #0E1B2C |
| ORS | 1016 | 573 | 33 | 20 | Inter | 16 | 700 | #0E1B2C |
| 5 | 1300 | 584 | 10 | 20 | Inter | 16 | 600 | #0E1B2C |
| Delivery, drone or bike | 490 | 593 | 170 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹25 | 811 | 593 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹105 | 1016 | 595 | 37 | 19 | Inter | 15 | 400 | #4A5568 |
| 32–44 min | 268 | 597 | 96 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Bike | 134 | 600 | 33 | 20 | Inter | 16 | 700 | #0E1B2C |
| ₹279 | 773 | 617 | 67 | 35 | Jakarta | 28 | 700 | #0E1B2C |
| Vitamin C | 1016 | 617 | 77 | 20 | Inter | 16 | 700 | #0E1B2C |
| Total | 490 | 622 | 45 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| 1 | 1300 | 628 | 10 | 20 | Inter | 16 | 600 | #0E1B2C |
| ₹25 | 1016 | 639 | 28 | 19 | Inter | 15 | 400 | #4A5568 |
| Items | 20 | 657 | 41 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹194 | 330 | 657 | 40 | 20 | Inter | 16 | 400 | #0E1B2C |
| Items | 960 | 671 | 41 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹194 | 1270 | 671 | 40 | 20 | Inter | 16 | 400 | #0E1B2C |
| Delivery, drone or bike | 20 | 681 | 170 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹25 | 341 | 681 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| Take out 1 bottle, ₹259 | 572 | 692 | 186 | 20 | Inter | 17 | 700 | #0E1B2C |
| Delivery, drone or bike | 960 | 695 | 170 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹25 | 1281 | 695 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹219 | 303 | 705 | 67 | 35 | Jakarta | 28 | 700 | #0E1B2C |
| Total | 20 | 710 | 45 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| ₹219 | 1243 | 719 | 67 | 35 | Jakarta | 28 | 700 | #0E1B2C |
| Total | 960 | 724 | 45 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Send it all by bike, 32–44 min | 544 | 757 | 241 | 20 | Inter | 17 | 700 | #0E1B2C |
| Go to payment, ₹219 | 111 | 782 | 169 | 20 | Inter | 17 | 700 | #0E1B2C |
| Go to payment, ₹219 | 1051 | 790 | 169 | 20 | Inter | 17 | 700 | #0E1B2C |
| With 1 bottle less it weighs 2.3 kg and can fly. | 503 | 803 | 324 | 19 | Inter | 15 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Your cart8 items 215 gof the 2.5 kga dro | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Cart | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Too heavy | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Drones paused | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| – | 470 | 340 | 390 | 68 | #FFFFFF | – | 0px |
| Bike now32–44 min | 952 | 390 | 366 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| – | 966 | 409 | 22 | 22 | #FFFFFF | 7px solid #0E1B2C | 11px |
| – | 966 | 475 | 22 | 22 | #FFFFFF | 2px solid #4A5568 | 11px |
| Drone17–26 min | 12 | 518 | 366 | 60 | #FFFFFF | 2px solid #0E1B2C | 16px |
| – | 26 | 537 | 22 | 22 | #FFFFFF | 7px solid #0E1B2C | 11px |
| – | 26 | 599 | 22 | 22 | #FFFFFF | 2px solid #4A5568 | 11px |
| Take out 1 bottle, ₹259 | 490 | 674 | 350 | 56 | #FF9F1C | – | 16px |
| Send it all by bike, 32–44 min | 490 | 740 | 350 | 54 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Go to payment, ₹219 | 20 | 764 | 350 | 56 | #FF9F1C | – | 16px |
| Go to payment, ₹219 | 960 | 772 | 350 | 56 | #FF9F1C | – | 16px |
