# S9x-03 SOS: follow the request

| | |
|---|---|
| App | Customer app (React Native, 390×844; multi-phone boards show states side by side, 80 px apart) |
| Ticket | S9-FE-04 |
| States | waiting, on-the-way, cant-bring |
| Design source | `docs/screens/html/S9x-03.html` |
| Reference | `docs/screens/reference/S9x-03.png` (2×), plus one per state |
| Motion | S9-M4, S9-M5, S9-M6, S9-M7: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Waiting: sent 11:42:08, nobody named until a person confirms (11:42:21). On the way: Asha, Imran and Garud-3, "Updated 5 seconds ago"; the drone carries a second AED to the east gate 180 m away and the screen says when that helps. Can’t bring: SOS-0032, weather hold and no rider free. No minutes, no countdown, no arrival time, no first-aid advice. Tabs are hidden during an open request; "Other tabs" keeps it open.

## Data this screen needs

- request: id, status, item, place_label, sent_at
- owner: first_name, hub_name, acknowledged_at, portrait_key
- drone: name, lat, lng, updated_at, drop_point_name, drop_point_distance_m
- rider: first_name, lat, lng, updated_at
- cannot_bring_reasons[]
- hub_phone
- cancel endpoint. Never send an ETA to public clients

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. | 64 | 8 | 261 | 19 | Inter | 15 | 600 | #FFFFFF |
| Demonstration. No help will be sent. | 534 | 8 | 261 | 19 | Inter | 15 | 600 | #FFFFFF |
| Demonstration. No help will be sent. | 1004 | 8 | 261 | 19 | Inter | 15 | 600 | #FFFFFF |
| Other tabs | 48 | 54 | 81 | 20 | Inter | 16 | 600 | #0E1B2C |
| Cancel request | 253 | 54 | 117 | 20 | Inter | 16 | 600 | #0E1B2C |
| Other tabs | 518 | 54 | 81 | 20 | Inter | 16 | 600 | #0E1B2C |
| Cancel request | 723 | 54 | 117 | 20 | Inter | 16 | 600 | #0E1B2C |
| We can’t | 960 | 55 | 217 | 66 | Jakarta | 52 | 700 | #0E1B2C |
| Request sent | 20 | 97 | 269 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Asha is following this | 590 | 97 | 250 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| bring this | 960 | 111 | 223 | 66 | Jakarta | 52 | 700 | #0E1B2C |
| Navrangpura hub, since 11:42 | 590 | 135 | 223 | 20 | Inter | 16 | 400 | #4A5568 |
| AED to Law Garden, Ellisbridge. | 20 | 154 | 238 | 20 | Inter | 16 | 400 | #4A5568 |
| Updated 5 seconds ago | 590 | 157 | 184 | 20 | Inter | 16 | 600 | #0E1B2C |
| Sent 11:42:08. | 20 | 178 | 114 | 20 | Inter | 16 | 400 | #4A5568 |
| Stay with 112. | 960 | 186 | 145 | 26 | Inter | 22 | 700 | #0E1B2C |
| Navrangpura hub | 706 | 208 | 118 | 17 | Inter | 14 | 600 | #0E1B2C |
| Do what they tell you. | 960 | 216 | 231 | 26 | Inter | 22 | 700 | #0E1B2C |
| Imran | 575 | 244 | 39 | 17 | Inter | 14 | 600 | #0E1B2C |
| You | 47 | 297 | 29 | 20 | Inter | 16 | 600 | #0E1B2C |
| Garud-3 | 714 | 309 | 57 | 17 | Inter | 14 | 600 | #0E1B2C |
| Held | 1123 | 321 | 36 | 20 | Inter | 16 | 700 | #8A5300 |
| You, Bopal | 1227 | 387 | 82 | 20 | Inter | 16 | 600 | #0E1B2C |
| Navrangpura hub | 245 | 405 | 134 | 20 | Inter | 16 | 600 | #0E1B2C |
| First-aid kit | 960 | 415 | 88 | 20 | Inter | 16 | 600 | #0E1B2C |
| You | 601 | 449 | 26 | 17 | Inter | 14 | 600 | #0E1B2C |
| East gate, 180 m | 700 | 449 | 111 | 17 | Inter | 14 | 600 | #0E1B2C |
| The weather has stopped drones. No rider is free near Bopal. | 960 | 468 | 315 | 47 | Inter | 18 | 400 | #0E1B2C |
| Nobody at SkyDrop has confirmed yet. | 20 | 498 | 337 | 21 | Inter | 18 | 600 | #0E1B2C |
| Imran is riding to you. | 490 | 508 | 190 | 21 | Inter | 18 | 700 | #0E1B2C |
| SOS-0032, today 11:58. This request is closed. | 960 | 525 | 341 | 19 | Inter | 15 | 400 | #4A5568 |
| The drone takes a second AED to the east gate, only useful if someone else can fetch it. | 490 | 534 | 343 | 43 | Inter | 16 | 400 | #0E1B2C |
| Stay on the phone with 112. | 20 | 551 | 291 | 26 | Inter | 22 | 700 | #0E1B2C |
| Do what they tell you. | 20 | 580 | 231 | 26 | Inter | 22 | 700 | #0E1B2C |
| Call 112 | 1110 | 584 | 93 | 31 | Inter | 26 | 700 | #0E1B2C |
| Stay on the phone with 112. | 490 | 601 | 291 | 26 | Inter | 22 | 700 | #0E1B2C |
| Don’t leave the person alone. | 20 | 616 | 276 | 24 | Inter | 20 | 400 | #0E1B2C |
| Do what they tell you. | 490 | 630 | 231 | 26 | Inter | 22 | 700 | #0E1B2C |
| We can’t promise when it will arrive. | 20 | 662 | 272 | 20 | Inter | 16 | 400 | #4A5568 |
| Don’t leave the person alone. | 490 | 666 | 276 | 24 | Inter | 20 | 400 | #0E1B2C |
| Call hub | 1008 | 683 | 72 | 21 | Inter | 18 | 700 | #0E1B2C |
| Other item | 1180 | 683 | 92 | 21 | Inter | 18 | 700 | #0E1B2C |
| Don’t wait for it. | 20 | 686 | 119 | 20 | Inter | 16 | 400 | #4A5568 |
| Don’t wait for us. We can’t promise a time. | 490 | 702 | 319 | 20 | Inter | 16 | 400 | #4A5568 |
| Call 112 | 104 | 773 | 79 | 26 | Inter | 22 | 700 | #0E1B2C |
| Call 112 | 574 | 773 | 79 | 26 | Inter | 22 | 700 | #0E1B2C |
| Call hub | 272 | 775 | 72 | 21 | Inter | 18 | 700 | #0E1B2C |
| Call hub | 742 | 775 | 72 | 21 | Inter | 18 | 700 | #0E1B2C |
| Home | 975 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 1074 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 1167 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 1254 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent.Othe | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| SOS, waiting for a person | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 0 | 0 | 390 | 36 | #0E1B2C | – | 0px |
| SOS, both on the way | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 470 | 0 | 390 | 36 | #0E1B2C | – | 0px |
| SOS, we can’t bring this | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 940 | 0 | 390 | 36 | #0E1B2C | – | 0px |
| – | 490 | 96 | 84 | 84 | #DCE8FB | – | 42px |
| YouNavrangpura hub | 0 | 214 | 390 | 268 | #F0E7D8 | – | 0px |
| First-aid kitHeldYou, Bopal | 940 | 262 | 390 | 190 | #F0E7D8 | – | 0px |
| Call 112 | 960 | 560 | 350 | 80 | #FF9F1C | – | 22px |
| Call hub | 960 | 656 | 167 | 76 | #FFFFFF | 2px solid #0E1B2C | 22px |
| Other item | 1143 | 656 | 167 | 76 | #FFFFFF | 2px solid #0E1B2C | 22px |
| Call 112 | 20 | 748 | 210 | 76 | #FF9F1C | – | 22px |
| Call hub | 246 | 748 | 124 | 76 | #FFFFFF | 2px solid #0E1B2C | 22px |
| Call 112 | 490 | 748 | 210 | 76 | #FF9F1C | – | 22px |
| Call hub | 716 | 748 | 124 | 76 | #FFFFFF | 2px solid #0E1B2C | 22px |
| Main | 940 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
