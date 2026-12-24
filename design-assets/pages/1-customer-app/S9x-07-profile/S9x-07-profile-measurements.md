# S9x-07 Profile and all orders

| | |
|---|---|
| App | Customer app (React Native, 390×844; multi-phone boards show states side by side, 80 px apart) |
| Ticket | S9-FE-02 |
| States | profile, orders |
| Design source | `docs/screens/html/S9x-07.html` |
| Reference | `docs/screens/reference/S9x-07.png` (2×), plus one per state |
| Motion | S9-M1: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Profile: the person, then what they have now, then six rows. Emergency contact is optional and says so without a nag. Orders: deliveries, rentals and SOS differ by picture, ground and what is measured, not only by a label. SOS has no price. SD-2412 says "Arrives", not "On its way", because it is still charging at the hub.

## Data this screen needs

- customer: first_name, phone_last4, portrait
- active_rentals[], live_order_count
- addresses[], prescriptions[]: valid_until, reminders_on_count, emergency_contact or null
- orders feed with kind: delivery | rental | sos, status, title, dates, amount or null

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Orders and rentals | 530 | 24 | 143 | 20 | Inter | 16 | 600 | #0E1B2C |
| Meena | 20 | 36 | 147 | 58 | Jakarta | 46 | 700 | #0E1B2C |
| All | 489 | 70 | 21 | 20 | Inter | 16 | 700 | #0E1B2C |
| Deliveries | 537 | 70 | 74 | 20 | Inter | 16 | 400 | #0E1B2C |
| Rentals | 637 | 70 | 55 | 20 | Inter | 16 | 400 | #0E1B2C |
| SOS | 719 | 70 | 33 | 20 | Inter | 16 | 400 | #0E1B2C |
| Phone ends 3120 | 20 | 95 | 135 | 20 | Inter | 16 | 400 | #0E1B2C |
| Arrives | 490 | 115 | 56 | 20 | Inter | 16 | 600 | #5B4BD6 |
| Edit | 20 | 126 | 30 | 20 | Inter | 16 | 600 | #1659D6 |
| 18:21–18:29 | 490 | 135 | 204 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Crutches, 3 days left | 118 | 181 | 192 | 23 | Inter | 19 | 700 | #0E1B2C |
| SD-2412, waiting for charge at the hub | 490 | 221 | 280 | 19 | Inter | 15 | 400 | #0E1B2C |
| Back by Tue 23 Feb, 20:00 | 118 | 244 | 204 | 20 | Inter | 16 | 400 | #0E1B2C |
| Crutches | 568 | 267 | 76 | 20 | Inter | 17 | 700 | #0E1B2C |
| 3 days left | 765 | 268 | 75 | 19 | Inter | 15 | 600 | #0E1B2C |
| RN-0115, back Tue 23 Feb, 20:00 | 568 | 291 | 247 | 19 | Inter | 15 | 400 | #4A5568 |
| Orders | 78 | 312 | 53 | 20 | Inter | 16 | 600 | #0E1B2C |
| 1 arriving | 270 | 312 | 68 | 19 | Inter | 15 | 400 | #5B4BD6 |
| Addresses | 78 | 368 | 83 | 20 | Inter | 16 | 600 | #0E1B2C |
| Home, Satellite | 232 | 368 | 106 | 19 | Inter | 15 | 400 | #4A5568 |
| SOS, AED | 568 | 370 | 80 | 20 | Inter | 17 | 700 | #0E1B2C |
| Law Garden, today 11:42. Closed. | 568 | 394 | 241 | 19 | Inter | 15 | 400 | #4A5568 |
| Demonstration. No help was sent. | 568 | 415 | 238 | 19 | Inter | 15 | 400 | #4A5568 |
| Prescriptions | 78 | 422 | 103 | 20 | Inter | 16 | 600 | #0E1B2C |
| 1 valid to 31 Mar | 218 | 422 | 120 | 19 | Inter | 15 | 400 | #4A5568 |
| BP monitor | 568 | 475 | 91 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹208 | 797 | 475 | 43 | 20 | Inter | 17 | 700 | #0E1B2C |
| Refill reminders | 78 | 476 | 121 | 20 | Inter | 16 | 600 | #0E1B2C |
| 2 on | 306 | 476 | 32 | 19 | Inter | 15 | 400 | #4A5568 |
| 10 to 17 Feb. ₹800 came back. | 568 | 499 | 222 | 19 | Inter | 15 | 400 | #4A5568 |
| Emergency contact | 78 | 530 | 150 | 20 | Inter | 16 | 600 | #0E1B2C |
| Not added | 264 | 530 | 74 | 19 | Inter | 15 | 400 | #4A5568 |
| Telmisartan 40 mg | 568 | 555 | 156 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹66 | 808 | 555 | 32 | 20 | Inter | 17 | 700 | #0E1B2C |
| 25 Jan, by bike | 568 | 579 | 108 | 19 | Inter | 15 | 400 | #4A5568 |
| Privacy | 78 | 584 | 58 | 20 | Inter | 16 | 600 | #0E1B2C |
| Telmisartan 40 mg | 568 | 631 | 156 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹66 | 808 | 631 | 32 | 20 | Inter | 17 | 700 | #0E1B2C |
| SOS places and phone numbers are removed after 30 days. | 78 | 635 | 253 | 41 | Inter | 15 | 400 | #4A5568 |
| 26 Dec, by drone | 568 | 655 | 122 | 19 | Inter | 15 | 400 | #4A5568 |
| Sign out | 63 | 708 | 64 | 20 | Inter | 16 | 700 | #0E1B2C |
| Get help | 305 | 708 | 65 | 20 | Inter | 16 | 600 | #1659D6 |
| Older than two months | 490 | 718 | 176 | 20 | Inter | 16 | 600 | #0E1B2C |
| Home | 35 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 134 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 227 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 313 | 803 | 45 | 17 | Inter | 14 | 700 | #0E1B2C |
| Home | 505 | 803 | 39 | 17 | Inter | 14 | 400 | #4A5568 |
| SOS | 604 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 697 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 783 | 803 | 45 | 17 | Inter | 14 | 700 | #0E1B2C |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MeenaPhone ends 3120Edit Crutches, 3 day | 0 | 0 | 860 | 844 | #EFEAE1 | – | 0px |
| Profile | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| MeenaPhone ends 3120Edit | 0 | 0 | 390 | 166 | #DDEBE3 | – | 0px |
| Orders and rentals | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Arrives18:21–18:29 SD-2412, waiting for  | 470 | 102 | 390 | 150 | #E9E6FC | – | 0px |
| Crutches, 3 days left | 0 | 166 | 390 | 126 | #E7EDF4 | – | 0px |
| CrutchesRN-0115, back Tue 23 Feb, 20:003 | 470 | 252 | 390 | 104 | – | 1px solid #E6DFD3 | 0px |
| Orders1 arriving | 20 | 292 | 350 | 58 | – | 1px solid #E6DFD3 | 0px |
| AddressesHome, Satellite | 20 | 350 | 350 | 54 | – | 1px solid #E6DFD3 | 0px |
| SOS, AEDLaw Garden, today 11:42. Closed. | 470 | 356 | 390 | 104 | #DDEBE3 | – | 0px |
| Prescriptions1 valid to 31 Mar | 20 | 404 | 350 | 54 | – | 1px solid #E6DFD3 | 0px |
| Refill reminders2 on | 20 | 458 | 350 | 54 | – | 1px solid #E6DFD3 | 0px |
| BP monitor10 to 17 Feb. ₹800 came back.₹ | 470 | 460 | 390 | 80 | – | 1px solid #E6DFD3 | 0px |
| Emergency contactNot added | 20 | 512 | 350 | 54 | – | 1px solid #E6DFD3 | 0px |
| Telmisartan 40 mg25 Jan, by bike₹66 | 470 | 540 | 390 | 76 | – | 1px solid #E6DFD3 | 0px |
| Privacy | 20 | 566 | 350 | 54 | – | 1px solid #E6DFD3 | 0px |
| Telmisartan 40 mg26 Dec, by drone₹66 | 470 | 616 | 390 | 76 | – | 1px solid #E6DFD3 | 0px |
| Sign out | 20 | 694 | 150 | 48 | #FFFFFF | 2px solid #0E1B2C | 14px |
| Main | 0 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 470 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
