# S9x-01 Four tabs and Home

| | |
|---|---|
| App | Customer app (React Native, 390×844; multi-phone boards show states side by side, 80 px apart) |
| Ticket | S9-FE-01 |
| States | live-order, new-user |
| Design source | `docs/screens/html/S9x-01.html` |
| Reference | `docs/screens/reference/S9x-01.png` (2×), plus one per state |
| Motion | S9-M1, S9-M2: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Two states. Live order: the order is the hero, then search with Talk, then one shelf, then the cart bar (2 items, ₹41 + ₹210 = ₹251, delivery is added in the cart). New user: search is the hero and the only marigold; no cart bar, no invented suggestions. Orders is one tap in the header. The refill reminder from S8x-03 takes the hero place when there is no live order.

## Data this screen needs

- active_order: id, status, eta_from, eta_to, wait_reason, drone_name, leaves_at_pct
- cart: item_count, items_total, first_two_item_images
- address_label
- open_sos_request_id (for the return strip)

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home, Satellite | 20 | 24 | 116 | 20 | Inter | 16 | 600 | #0E1B2C |
| Orders | 317 | 24 | 53 | 20 | Inter | 16 | 600 | #0E1B2C |
| Add your address | 490 | 24 | 137 | 20 | Inter | 16 | 600 | #0E1B2C |
| Orders | 787 | 24 | 53 | 20 | Inter | 16 | 600 | #0E1B2C |
| What do you | 490 | 64 | 259 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Order SD-2412 arrives | 20 | 66 | 168 | 20 | Inter | 16 | 400 | #4A5568 |
| 18:21–18:29 | 20 | 83 | 326 | 70 | Jakarta | 56 | 700 | #0E1B2C |
| need today? | 490 | 112 | 261 | 56 | Jakarta | 44 | 700 | #0E1B2C |
| Waiting for charge | 20 | 170 | 142 | 20 | Inter | 16 | 600 | #0E1B2C |
| Search | 761 | 200 | 55 | 20 | Inter | 16 | 700 | #0E1B2C |
| Medicine or item name | 538 | 201 | 172 | 20 | Inter | 16 | 400 | #4A5568 |
| Medicines | 490 | 413 | 80 | 20 | Inter | 16 | 600 | #0E1B2C |
| Garud-2 leaves by itself at 78% | 20 | 416 | 238 | 20 | Inter | 16 | 400 | #0E1B2C |
| Follow | 298 | 416 | 50 | 20 | Inter | 16 | 600 | #1659D6 |
| Search medicines | 65 | 472 | 135 | 20 | Inter | 16 | 400 | #4A5568 |
| Talk | 314 | 472 | 32 | 20 | Inter | 16 | 600 | #FFFFFF |
| Upload prescription | 490 | 579 | 153 | 20 | Inter | 16 | 600 | #0E1B2C |
| Essentials | 739 | 579 | 79 | 20 | Inter | 16 | 600 | #0E1B2C |
| Or hold and say what you need | 490 | 626 | 238 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Medicines | 20 | 647 | 80 | 20 | Inter | 16 | 600 | #0E1B2C |
| Prescription | 155 | 647 | 94 | 20 | Inter | 16 | 600 | #0E1B2C |
| Essentials | 291 | 647 | 79 | 20 | Inter | 16 | 600 | #0E1B2C |
| Delivery ₹25, by drone or bike. You see the time before you pay. | 490 | 707 | 338 | 41 | Inter | 15 | 400 | #4A5568 |
| 2 items, | 102 | 722 | 64 | 20 | Inter | 16 | 400 | #FFFFFF |
| ₹251 | 166 | 722 | 40 | 20 | Inter | 16 | 700 | #FFFFFF |
| View cart | 278 | 722 | 75 | 20 | Inter | 16 | 700 | #0E1B2C |
| Home | 35 | 803 | 40 | 17 | Inter | 14 | 700 | #0E1B2C |
| SOS | 134 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 227 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 314 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |
| Home | 505 | 803 | 40 | 17 | Inter | 14 | 700 | #0E1B2C |
| SOS | 604 | 803 | 29 | 17 | Inter | 14 | 700 | #0E1B2C |
| Rent | 697 | 803 | 30 | 17 | Inter | 14 | 400 | #4A5568 |
| Profile | 784 | 803 | 43 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home, SatelliteOrders Order SD-2412 arri | 0 | 0 | 860 | 844 | #EFEAE1 | – | 0px |
| Home with a live order | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Home for a new customer | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Medicine or item nameSearch | 490 | 180 | 350 | 60 | #FFFFFF | 2px solid #0E1B2C | 18px |
| Search | 742 | 186 | 92 | 48 | #FF9F1C | – | 13px |
| – | 470 | 262 | 390 | 344 | #F0E7D8 | – | 0px |
| – | 470 | 404 | 390 | 38 | #CDBC9F | 2px solid #0E1B2C | 0px |
| Search medicinesTalk | 20 | 454 | 350 | 56 | #FFFFFF | 1px solid #D9D0C0 | 16px |
| Talk to order | 265 | 455 | 104 | 53 | #0E1B2C | – | 0px |
| – | 0 | 526 | 390 | 104 | #F0E7D8 | – | 0px |
| – | 470 | 568 | 390 | 38 | #CDBC9F | 2px solid #0E1B2C | 0px |
| Or hold and say what you need | 470 | 606 | 390 | 84 | #0E1B2C | 2px solid #0E1B2C | 0px |
| Talk to order | 784 | 621 | 56 | 56 | #FAF8F4 | – | 28px |
| – | 0 | 630 | 390 | 10 | #CDBC9F | 2px solid #0E1B2C | 0px |
| 2 items, ₹251View cart | 0 | 698 | 390 | 68 | #0E1B2C | – | 0px |
| View cart | 252 | 708 | 126 | 48 | #FF9F1C | – | 14px |
| Main | 0 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
| Main | 470 | 766 | 390 | 78 | #FFFFFF | 1px solid #E6DFD3 | 0px |
