# RC-06 Checkout

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S1-FE-06, S5-FE-01 |
| Replaces designs | C10, S5x-01 |
| States | choose, confirming, declined |
| Design source | `docs/screens/html/RC-06.html` |
| Reference | `docs/screens/reference/RC-06.png` (2×) |

**Notes:** Intent: one exact total and a plain answer to "is my money safe". States: choose, confirming, declined. ₹194 + ₹25 = ₹219. "Stripe test mode. No real money moves." is on every payment state. Order placed 17:56; an unpaid order is kept 15 minutes, until 18:11. Declined: nothing taken, nothing to refund. Not confirmed: if the bank took ₹219, ₹219 comes back. The hub sees an order only after `paid`. The arrival range is 17 to 26 minutes from 17:56 = 18:13–18:22. The card drawing has no brand. The Stripe payment sheet itself is Stripe's own screen.

## Drawings on this page

- choose: `receipt`, `parcel-open`, `locker-front`, `payment-card`
- confirming: `payment-card`, `hub-roof`
- declined: `payment-card`, `hub-roof`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- orders: number (SD-2412) next to id
- orders: pay_by, the time an unpaid order is cancelled
- refund: amount_paise, status, sent_at when a payment is found later
- payments: customer-safe decline text
- estimate as a range on POST /orders

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Checkout | 60 | 24 | 74 | 20 | Inter | 16 | 600 | #0E1B2C |
| Payment | 530 | 24 | 68 | 20 | Inter | 16 | 600 | #0E1B2C |
| ₹219 | 800 | 24 | 40 | 20 | Inter | 16 | 600 | #0E1B2C |
| Payment | 1000 | 24 | 68 | 20 | Inter | 16 | 600 | #0E1B2C |
| ₹219 | 1270 | 24 | 40 | 20 | Inter | 16 | 600 | #0E1B2C |
| Stripe test mode. No real money moves. | 51 | 64 | 289 | 19 | Inter | 15 | 600 | #FFFFFF |
| Stripe test mode. No real money moves. | 521 | 64 | 289 | 19 | Inter | 15 | 600 | #FFFFFF |
| Stripe test mode. No real money moves. | 991 | 64 | 289 | 19 | Inter | 15 | 600 | #FFFFFF |
| To pay | 38 | 119 | 51 | 20 | Inter | 16 | 400 | #4A5568 |
| ₹219 | 38 | 134 | 128 | 68 | Jakarta | 54 | 700 | #0E1B2C |
| Paracetamol 650 mg, 2 strips | 38 | 214 | 223 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹64 | 319 | 214 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| ORS, 5 sachets | 38 | 240 | 115 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹105 | 308 | 240 | 40 | 20 | Inter | 16 | 400 | #0E1B2C |
| Vitamin C, 1 tube | 38 | 266 | 130 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹25 | 319 | 266 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| Delivery, drone or bike | 38 | 306 | 170 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹25 | 319 | 306 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| Iskcon Cross Road locker | 90 | 372 | 209 | 20 | Inter | 17 | 700 | #0E1B2C |
| Change | 310 | 374 | 60 | 20 | Inter | 16 | 600 | #1659D6 |
| Your bank said no | 960 | 376 | 274 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| Waiting for the last yes | 490 | 397 | 334 | 40 | Jakarta | 32 | 700 | #0E1B2C |
| By drone | 90 | 398 | 68 | 20 | Inter | 16 | 400 | #5B4BD6 |
| 18:13–18:22 | 90 | 418 | 132 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| No money was taken, so there is nothing to refund. The hub has not seen this order yet. | 960 | 426 | 331 | 44 | Inter | 16 | 400 | #0E1B2C |
| Your card was accepted. We wait for Stripe to confirm it, for 30 seconds at most. | 490 | 444 | 346 | 44 | Inter | 16 | 400 | #0E1B2C |
| Card | 146 | 488 | 37 | 20 | Inter | 16 | 700 | #0E1B2C |
| Saved until 18:11 | 960 | 503 | 159 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Test: 4242 4242 4242 4242 | 146 | 511 | 206 | 19 | Inter | 15 | 400 | #4A5568 |
| Order SD-2412 saved | 524 | 516 | 172 | 20 | Inter | 17 | 400 | #0E1B2C |
| 17:56 | 794 | 516 | 46 | 20 | Inter | 16 | 400 | #4A5568 |
| SD-2412 is cancelled after that, at no cost. | 960 | 534 | 327 | 20 | Inter | 16 | 400 | #4A5568 |
| Card accepted | 524 | 560 | 118 | 20 | Inter | 17 | 400 | #0E1B2C |
| 17:56 | 794 | 560 | 46 | 20 | Inter | 16 | 400 | #4A5568 |
| Demo payment | 146 | 574 | 118 | 20 | Inter | 16 | 700 | #0E1B2C |
| Paid at once, works offline | 146 | 597 | 187 | 19 | Inter | 15 | 400 | #4A5568 |
| Payment confirmed | 524 | 604 | 163 | 20 | Inter | 17 | 700 | #0E1B2C |
| Waiting | 784 | 604 | 56 | 20 | Inter | 16 | 400 | #4A5568 |
| Try the card again, ₹219 | 1036 | 604 | 198 | 20 | Inter | 17 | 700 | #0E1B2C |
| Add a note for the hub | 54 | 661 | 172 | 20 | Inter | 16 | 600 | #0E1B2C |
| If it isn’t confirmed | 490 | 662 | 156 | 20 | Inter | 17 | 700 | #0E1B2C |
| Use another card | 1064 | 672 | 142 | 20 | Inter | 17 | 700 | #0E1B2C |
| Nothing is packed. If your bank took ₹219, you get ₹219 back. | 490 | 688 | 320 | 44 | Inter | 16 | 400 | #0E1B2C |
| Pay ₹219 | 158 | 730 | 73 | 20 | Inter | 17 | 700 | #0E1B2C |
| Use demo payment | 1060 | 736 | 149 | 20 | Inter | 16 | 600 | #1659D6 |
| You can leave this page. The order stays saved. | 496 | 771 | 339 | 19 | Inter | 15 | 400 | #4A5568 |
| If we can’t send it, you get all ₹219 back. | 50 | 777 | 289 | 19 | Inter | 15 | 400 | #0E1B2C |
| Same result again? Your bank can tell you why. | 969 | 779 | 333 | 19 | Inter | 15 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CheckoutStripe test mode. No real money  | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px |
| Choose payment | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Confirming | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Declined | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Stripe test mode. No real money moves. | 0 | 58 | 390 | 32 | #0E1B2C | – | 0px |
| Stripe test mode. No real money moves. | 470 | 58 | 390 | 32 | #0E1B2C | – | 0px |
| Stripe test mode. No real money moves. | 940 | 58 | 390 | 32 | #0E1B2C | – | 0px |
| CardTest: 4242 4242 4242 4242 | 12 | 468 | 366 | 84 | #FFFFFF | 2px solid #0E1B2C | 16px |
| – | 26 | 499 | 22 | 22 | #FFFFFF | 7px solid #0E1B2C | 11px |
| – | 26 | 585 | 22 | 22 | #FFFFFF | 2px solid #4A5568 | 11px |
| Try the card again, ₹219 | 960 | 586 | 350 | 56 | #FF9F1C | – | 16px |
| – | 490 | 604 | 20 | 20 | – | 2px solid #4A5568 | 10px |
| Use another card | 960 | 654 | 350 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Pay ₹219 | 20 | 712 | 350 | 56 | #FF9F1C | – | 16px |
