# Sprint 9 data

All data is synthetic. No real people, no real hospitals, no treatment details. Freeze the clock at the times below in galleries and visual tests.

## 1. Fixed demo records (used by every screen and visual test)
Today is Sat 20 Feb 2027. The person is Meena, home in Satellite. Prices in ₹.
- Home, 18:04: live order SD-2412, waiting for charge, arrives 18:21–18:29. Cart: 2 items, ₹251 (Telmisartan 40 mg ₹41, 10 ORS sachets ₹210).
- Public SOS, 11:42: item AED, request SOS-0031 sent 11:42:08 from "Law Garden, Ellisbridge", GPS accuracy 12 m. Asha at Navrangpura hub confirms at 11:42:21 (13 s). Drone Garud-3 to "Law Garden east gate", an approved drop point, 180 m from the person; rider Imran comes to the person. "Can't bring" example: SOS-0032, 11:58, first-aid kit, Bopal: weather hold and no rider free.
- Hospital SOS (invented names, never real hospitals): from "Riverside Hospital, blood bank" to "Lakeview Hospital, operating theatre 2". 2 units of red cells, cold box, receiver Dr. N. Rao, reference RH-5521, request SOS-0033, sent 12:10. Estimate 12:21–12:26.
- Rent checkout: two-person tent, Fri 26 Feb to Fri 5 Mar, 7 days. Rent ₹450 + delivery ₹29 + pickup ₹29 = ₹508. Deposit ₹1,800. Pay today ₹2,308, get ₹1,800 back.
- Rent in use: crutches, Tue 16 Feb to Tue 23 Feb, back by 20:00. 3 days left. Rent ₹200, paid ₹1,058, deposit ₹800. Extend by 3 days = 3 × ₹50 = ₹150. Pickup slot chosen: Tue 23 Feb, 17:00–19:00.
- Rent finished: BP monitor, 10 to 17 Feb. Received Wed 17 Feb 17:20, checked Thu 18 Feb 10:05, ₹800 refund sent Thu 18 Feb 10:06.
- Hub check-in: crutches asset CR-07 from another customer, booking RN-0112. Before photos 9 Feb, now 20 Feb. Rubber tip worn on one side.
- Damage decision: projector PJ-02, booking RN-0108, 2 days. Paid ₹4,658. Lens cracked, repair ₹2,500. Refund ₹1,500. Customer has 48 h to reply, until Mon 22 Feb 10:30.
- Rental items (day / week / deposit): BP monitor 40/150/800, crutches 50/200/800, scientific calculator 20/80/500, mini projector 300/1,200/4,000, hand-tool kit 50/200/800, two-person tent 100/450/1,800. Minimum rent ₹99.
- Price = whole weeks × week price + the smaller of (extra days × day price) and one week price, minimum ₹99.


Compute every total, date and count in code. Never type them.

## 2. Rental states and allowed moves

| Booking state | Meaning | Allowed next |
| --- | --- | --- |
| `reserved` | Dates held 15 min, matching today's unpaid limit [P: S5-BE-02] | paid, cancelled |
| `paid` | Webhook confirmed payment | checked_out, cancelled |
| `checked_out` | Hub scanned the asset and took photos | delivering, cancelled |
| `delivering` | Drone or rider on the way | in_use, delivery_failed |
| `delivery_failed` | Coming back to hub | delivering, inspecting |
| `in_use` | Customer has it | in_use (extended), return_booked, late, lost_review |
| `return_booked` | Pickup slot chosen | picked_up, in_use (cancelled), late |
| `late` | Past due plus grace | return_booked, picked_up, lost_review |
| `picked_up` | Code and photo recorded | inspecting |
| `inspecting` | Hub compares condition | settled, damage_review |
| `damage_review` | A person decides | settled |
| `lost_review` | A person contacts and decides | picked_up, settled |
| `settled` | Deposit released or partly kept | closed |
| `cancelled`, `closed` | Finished | none |

Cleaning belongs to the asset, so **the customer's refund never waits for cleaning**. Log every change with actor and reason.


## 3. Bulk synthetic data

| Data | Amount | Rules |
| --- | --- | --- |
| Rental units | about 60 across 3 hubs | Six demo items; tags such as CR-07; some in cleaning or repair |
| Bookings | 6 months | Rentals of 1 to 28 days, extensions, swaps to a rider in bad weather, missed pickups by us, cancellations |
| Problems | 12% late, 4% minor damage, 1% lost | Invented rates, not industry numbers. Say so in reports |
| Photo pairs | 200 staged or drawn | Include harmless scuffs. Split by physical unit |
| SOS requests | 200 simulated | All call choices, all outcomes, duplicates, cancels, weather and kite holds, nobody answering |
| Hospitals | 4 invented, 2 to 4 sites each | One pending, one suspended, two verified |

Keep the fixed records out of the random generator, so they never change.
