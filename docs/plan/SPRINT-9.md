# Sprint 9 plan: four tabs, SOS delivery and Rent

Goal: the customer app gets four tabs (Home, SOS, Rent, Profile). A person or a hospital can ask for urgent supplies, and people can rent things that a drone or rider delivers and a rider collects.

## Decisions (change any of them before you start)
| # | Decision | Why |
|---|---|---|
| 1 | Tabs are Home, SOS, Rent, Profile, in this order | The owner's request |
| 2 | Cart is a bar above the tabs, shown only when it has items. The live order is on Home. All orders and rentals are in Profile, and a header button on Home opens orders | Cart and Orders lost their tabs but must stay one tap away |
| 3 | SOS: call 112 / 911 first. "I can't call" never blocks | Research, SOS section 4 |
| 4 | SOS is free, needs no payment and no prescription, and offers the public no medicines | Choosing a medicine needs clinical judgement |
| 5 | A drone and a rider go together. The first to arrive wins; the other continues until someone confirms the item is in hand. Each carries its own kit, so a hub needs two AEDs. Blood travels once, in one vehicle | A drone can be refused by weather or airspace |
| 6 | The public never sees an arrival time. Hospitals see one marked "estimate" | A promise could delay real help |
| 7 | The hospital view needs a verified account and lives in the same tab | The owner's request: hospitals and people in need |
| 8 | The demo says "Demonstration. No help will be sent." on every SOS screen and never dials. A public build has SOS requests OFF and a working emergency-call button | Someone could rely on it for real |
| 9 | Rent: rider collects by default. Locker return is later. Drone return is not built | A person handing things to a drone is unsafe |
| 10 | The deposit is charged and refunded after inspection, not held | Stripe online card holds normally end after 7 days |
| 11 | Late and damage charges never exceed the deposit. A named person decides every damage charge | Fair and simple |
| 12 | First six rental items: BP monitor, crutches, calculator, projector, hand-tool kit, tent | Small loop that works |

## Questions only the owner can answer
1. Who is the medical partner? Real SOS cannot start without one.
2. Should the first real version be hospital-only? (Recommended.)
3. May Gujarati and Hindi come back for SOS only? The app is English only today, which is a safety problem for a real public SOS in Ahmedabad.
4. May hub staff call 112 or 911 for someone who cannot?
5. Battery reserve: `AUTONOMY.md` says 25%, S7-BE-01 says 20%. SOS uses the higher one until you decide.
6. Who owns the rental stock, and who may check walking aids?

## One dataset (all screens)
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

## Screens
| Id | File | States | Surface |
|---|---|---|---|
| S9x-01 | S9x-01-Home | live-order, new-user | phone |
| S9x-02 | S9x-02-SosAsk | call-first, choose-item, confirm-place | phone |
| S9x-03 | S9x-03-SosFollow | waiting, on-the-way, cant-bring | phone |
| S9x-04 | S9x-04-SosHospital | request, tracking | phone |
| S9x-05 | S9x-05-RentBrowse | browse, dates, checkout | phone |
| S9x-06 | S9x-06-RentMine | in-use, book-return, money-back | phone |
| S9x-07 | S9x-07-Profile | profile, orders | phone |
| S9x-08 | S9x-08-HubSos | default | hub tablet |
| S9x-09 | S9x-09-HubPhone | sos-alert, rider-pickup | hub phone |
| S9x-10 | S9x-10-HubCheckIn | default | hub tablet |
| S9x-11 | S9x-11-SosBoard | default | dashboard |
| S9x-12 | S9x-12-RentalBoard | default | dashboard |

## Motions
| Id | Moment |
|---|---|
| S9-M1 | Switch tabs |
| S9-M2 | Cart bar arrives, total changes |
| S9-M3 | SOS: after the call choice, the item step opens |
| S9-M4 | SOS sent, waiting: the Line reaches the hub, slack |
| S9-M5 | A real person confirms: the Line goes taut, name appears |
| S9-M6 | Drone and rider set off together on live positions |
| S9-M7 | Can't bring: calm, instant, no failure animation |
| S9-M8 | Hub alarm until acknowledged |
| S9-M9 | Rent: pick dates, the Line stretches between two days |
| S9-M10 | Rent: days pass, the Line shortens; extend lengthens it |
| S9-M11 | Return checked, deposit goes back |
| S9-M12 | Boards: a booking moves to another unit; photo compare |
