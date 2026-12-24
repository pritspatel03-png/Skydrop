# RH-04 Quiet

| | |
|---|---|
| App | Hub app, 1194×834 tablet |
| Tickets it restyles | S3-FE-01 |
| Replaces designs | S3x-09 |
| States | default |
| Design source | `docs/screens/html/RH-04.html` |
| Reference | `docs/screens/reference/RH-04.png` (2×) |

**Notes:** Two states in one honest page: the board was empty at 15:12 and the tablet has had no connection since. So the title says when it was last true, not "No orders". The Line from the tablet stops at an amber mark before the router. Try again is the action; the app also retries by itself. "Hub is quiet" (online and empty) uses the same bench without the banner and the router gap.

## Drawings on this page

- empty-offline: `quiet-bench`, `no-connection`, `delivery-box-empty`, `packing-scale`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- last_sync_at on the device and a list of unsent taps with idempotency keys

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| No connection since 15:12. New orders cannot reach this tablet. | 166 | 20 | 592 | 23 | Inter | 19 | 600 | #FFFFFF |
| Trying again by itself | 1003 | 22 | 167 | 20 | Inter | 17 | 400 | #E8EEF7 |
| All packed at 15:12 | 128 | 96 | 566 | 80 | Jakarta | 64 | 700 | #0E1B2C |
| When it is back | 912 | 105 | 125 | 23 | Jakarta | 18 | 700 | #0E1B2C |
| Waiting orders ring here. Everything you tapped is saved. | 912 | 138 | 257 | 45 | Inter | 17 | 400 | #0E1B2C |
| Orders | 25 | 143 | 54 | 20 | Inter | 16 | 700 | #0E1B2C |
| That is the last this tablet heard. New orders may be waiting. | 128 | 189 | 628 | 26 | Inter | 22 | 400 | #0E1B2C |
| Pack | 33 | 231 | 37 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Can’t wait? | 912 | 241 | 96 | 23 | Jakarta | 18 | 700 | #0E1B2C |
| Open the hub app on a phone with mobile data. | 912 | 272 | 239 | 45 | Inter | 17 | 400 | #0E1B2C |
| Try again | 205 | 297 | 96 | 25 | Inter | 21 | 700 | #0E1B2C |
| Test the sound | 450 | 298 | 137 | 23 | Inter | 19 | 700 | #0E1B2C |
| Load | 33 | 319 | 38 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Stock | 31 | 407 | 43 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Rent | 35 | 495 | 34 | 20 | Inter | 16 | 400 | #E8EEF7 |
| Rx | 42 | 583 | 19 | 20 | Inter | 16 | 400 | #E8EEF7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OrdersPackLoadStockRentRxNo connection s | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Hub sections | 0 | 0 | 104 | 834 | #0E1B2C | – | 0px |
| – | 104 | 0 | 1090 | 64 | #0E1B2C | – | 0px |
| Orders | 10 | 96 | 84 | 80 | #FF9F1C | – | 16px |
| Try again | 128 | 274 | 250 | 72 | #FF9F1C | – | 18px |
| Test the sound | 394 | 274 | 250 | 72 | #FFFFFF | 2px solid #0E1B2C | 18px |
