# S9x-02 SOS: call first, choose, confirm the place

| | |
|---|---|
| App | Customer app (React Native, 390×844; multi-phone boards show states side by side, 80 px apart) |
| Ticket | S9-FE-03 |
| States | call-first, choose-item, confirm-place |
| Design source | `docs/screens/html/S9x-02.html` |
| Reference | `docs/screens/reference/S9x-02.png` (2×), plus one per state |
| Motion | S9-M3: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Three steps, one decision each. Call 112 first; then three equal answers, none of which blocks. Item tap goes straight on. The place shows a true-scale 12 m circle and "I’m somewhere else". No sign-in, payment, prescription or medicines. Item wording is a plain description and needs approval from a medical partner. The number is set by location and can be changed.

## Data this screen needs

- emergency_number by country and source of the country
- sos_items: id, name, short_description, approved_by, approved_at
- location: lat, lng, accuracy_m, place_label
- call_status: called | someone_calling | cannot_call
- POST /sos/requests with an idempotency key; phone number only if signed out
- demo_mode flag

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. | 64 | 8 | 261 | 19 | Inter | 15 | 600 | #FFFFFF |
| Demonstration. No help will be sent. | 534 | 8 | 261 | 19 | Inter | 15 | 600 | #FFFFFF |
| Demonstration. No help will be sent. | 1004 | 8 | 261 | 19 | Inter | 15 | 600 | #FFFFFF |
| Call 112 first | 20 | 52 | 295 | 66 | Jakarta | 52 | 700 | #0E1B2C |
| Call 112 | 769 | 54 | 57 | 20 | Inter | 16 | 700 | #0E1B2C |
| Call 112 | 1239 | 54 | 57 | 20 | Inter | 16 | 700 | #0E1B2C |
| Bring it here? | 960 | 95 | 255 | 53 | Jakarta | 42 | 700 | #0E1B2C |
| What do you need? | 490 | 96 | 324 | 45 | Jakarta | 36 | 700 | #0E1B2C |
| SkyDrop is not an ambulance. We only bring things. | 20 | 120 | 327 | 47 | Inter | 18 | 400 | #4A5568 |
| AED | 490 | 208 | 87 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Call 112 | 170 | 216 | 105 | 40 | Jakarta | 32 | 700 | #0E1B2C |
| Heart defibrillator | 490 | 265 | 86 | 42 | Inter | 16 | 400 | #0E1B2C |
| Demo: opens a practice screen, never dials. | 20 | 299 | 311 | 19 | Inter | 15 | 400 | #4A5568 |
| Law Garden | 1126 | 320 | 81 | 17 | Inter | 14 | 600 | #0E1B2C |
| Then tell us | 20 | 342 | 112 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| Garden road | 1199 | 371 | 82 | 17 | Inter | 14 | 400 | #0E1B2C |
| First-aid kit | 606 | 387 | 112 | 24 | Inter | 20 | 700 | #0E1B2C |
| 50 m | 1048 | 400 | 34 | 17 | Inter | 14 | 600 | #0E1B2C |
| I’ve called | 145 | 408 | 99 | 24 | Inter | 20 | 700 | #0E1B2C |
| Dressings, bandages, gloves, tape | 606 | 416 | 164 | 42 | Inter | 16 | 400 | #4A5568 |
| Law Garden, Ellisbridge | 960 | 441 | 253 | 26 | Inter | 22 | 700 | #0E1B2C |
| Your phone is accurate to 12 m | 960 | 472 | 233 | 20 | Inter | 16 | 400 | #4A5568 |
| Foil blanket | 606 | 495 | 111 | 24 | Inter | 20 | 700 | #0E1B2C |
| Someone is calling | 103 | 496 | 183 | 24 | Inter | 20 | 700 | #0E1B2C |
| I’m somewhere else | 1048 | 523 | 174 | 21 | Inter | 18 | 700 | #0E1B2C |
| Thin metal-coated sheet | 606 | 524 | 185 | 20 | Inter | 16 | 400 | #4A5568 |
| I can’t call | 146 | 584 | 99 | 24 | Inter | 20 | 700 | #0E1B2C |
| AED | 1044 | 602 | 42 | 24 | Inter | 20 | 700 | #0E1B2C |
| CPR face shield | 606 | 603 | 152 | 24 | Inter | 20 | 700 | #0E1B2C |
| Change | 1250 | 604 | 60 | 20 | Inter | 16 | 600 | #1659D6 |
| Small plastic barrier | 606 | 632 | 150 | 20 | Inter | 16 | 400 | #4A5568 |
| Hospital staff | 20 | 657 | 103 | 20 | Inter | 16 | 600 | #0E1B2C |
| Send request | 1057 | 687 | 156 | 29 | Inter | 24 | 700 | #0E1B2C |
| Free. No payment, no prescription. | 490 | 700 | 262 | 20 | Inter | 16 | 400 | #0E1B2C |
| Number for India | 20 | 709 | 127 | 20 | Inter | 16 | 400 | #0E1B2C |
| Change | 310 | 709 | 60 | 20 | Inter | 16 | 600 | #1659D6 |
| We can’t bring medicines here. | 490 | 724 | 234 | 20 | Inter | 16 | 400 | #0E1B2C |
| Home | 35 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 134 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 227 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 314 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |
| Home | 505 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 604 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 697 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 784 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |
| Home | 975 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 1074 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 1167 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 1254 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. Cal | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| SOS, call first | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 0 | 0 | 390 | 36 | #0E1B2C | – | 0px |
| SOS, choose an item | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 470 | 0 | 390 | 36 | #0E1B2C | – | 0px |
| SOS, confirm the place | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 940 | 0 | 390 | 36 | #0E1B2C | – | 0px |
| Call 112 | 716 | 40 | 132 | 48 | #FFFFFF | 2px solid #0E1B2C | 14px |
| Call 112 | 1186 | 40 | 132 | 48 | #FFFFFF | 2px solid #0E1B2C | 14px |
| AED, heart defibrillator | 470 | 154 | 390 | 206 | #DDEBE3 | – | 0px |
| Call 112 | 20 | 184 | 350 | 104 | #FF9F1C | – | 24px |
| First-aid kitDressings, bandages, gloves | 470 | 360 | 390 | 108 | – | 1px solid #E6DFD3 | 0px |
| I’ve called | 20 | 384 | 350 | 72 | #FFFFFF | 2px solid #0E1B2C | 20px |
| Foil blanketThin metal-coated sheet | 470 | 468 | 390 | 108 | – | 1px solid #E6DFD3 | 0px |
| Someone is calling | 20 | 472 | 350 | 72 | #FFFFFF | 2px solid #0E1B2C | 20px |
| I’m somewhere else | 960 | 506 | 350 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| I can’t call | 20 | 560 | 350 | 72 | #FFFFFF | 2px solid #0E1B2C | 20px |
| CPR face shieldSmall plastic barrier | 470 | 576 | 390 | 108 | – | 1px solid #E6DFD3 | 0px |
| Hospital staff | 20 | 640 | 350 | 52 | – | 1px solid #E6DFD3 | 0px |
| Send request | 960 | 662 | 350 | 80 | #FF9F1C | – | 22px |
| Number for IndiaChange | 20 | 692 | 350 | 52 | – | 1px solid #E6DFD3 | 0px |
| Main | 0 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 470 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 940 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
