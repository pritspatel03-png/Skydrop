# SkyDrop Rent: research and proposal

Researched 22 December 2026. **[S#]** = a web source read for this work (section 13). **[P: ticket]** = a SkyDrop ticket. **TEAM ASSUMPTION** and "Judgement" = not sourced.

**Recommendation:** build a small rental loop. A drone or rider delivers; **a rider collects by default**. Charge the deposit and refund it after inspection. Do not rely on a card hold. A person decides every damage charge.

## 1. What exists, what works, what failed

| Finding | What it means for us |
| --- | --- |
| Medifyhome lists Ahmedabad rentals "from" ₹899 (nebuliser), ₹1,000 (walker, BP machine) and ₹1,199 (wheelchair). It arranges pickup, but the page omits the price period and deposit [S1] | Local supply exists; clear totals could set us apart |
| Red Cross in Nova Scotia lends wheelchairs, walkers, crutches and canes. A health professional must fill in a form [S2] | In Halifax, point people there first |
| A 2025 study for Montgomery County, Maryland found yearly membership to be the usual lending model. Over half of the surveyed programmes run on $14,999 a year or less, and almost half have no paid staff [S3] | Lending often leans on volunteers; our price must cover handling |
| Baltimore ToolBank saw more misuse and lateness when tools were free [S3] | Some price or deposit helps |
| Takoma Park's tool library closed after a harder-to-reach site, shorter hours, no replacement budget and competition from a shop's rentals [S3] | Access and replacement money matter more than catalogue size |
| A county instrument library closed when funding and upkeep lapsed. DC's lost most of its stock to break-ins in 2024 [S3] | Fund repairs; lock and count assets |

**Gap:** I found no reliable loss or damage rate and no sourced reverse-logistics cost. Pilot both.

**Our own numbers show the problem.** The delivery fee is ₹29 [P: S1-BE-07], while a sample bike trip in the mode-choice ticket costs ₹41 [P: S4-ML-05]. A rental needs two trips. With ₹20 cleaning (TEAM ASSUMPTION), a one-day ₹40 rental brings in ₹98 and costs ₹102, before wear and staff time. So set a **minimum rent of ₹99 per booking** and favour week-long rentals.

## 2. First catalogue

The project limit is 2,500 g including a 150 g box, so **2,350 g for contents**, with no side over **300 mm** [P: S1-BE-07].

Published aircraft are similar: Wing's two models carry about 2.3–2.7 lb and 5–6.6 lb, Amazon's MK30 5 lb and Zipline's P2 8 lb [S4].

**All weights, sizes and prices below are TEAM ASSUMPTIONS. Weigh and measure real stock.** Size: S = fits the drone box; M = backpack; L = long or bulky. "Either" describes delivery only; section 4 covers return.

| Item | Weight | Size | Carrier | Cleaning | Day / week / deposit (₹) | Why |
| --- | --- | --- | --- | --- | --- | --- |
| **Health at home** | | | | | | |
| BP monitor, cuff | 0.6 kg | S | Either | Wipe; check cuff and reading | 40 / 150 / 800 | Short need |
| Crutches, pair | 1.8 kg | L | Rider | Wipe; check tips | 50 / 200 / 800 | Recovery |
| Folding walker | 2.7 kg | L | Rider | Wipe; check locks | 50 / 250 / 1,000 | Recovery |
| Walking stick | 0.5 kg | L | Rider | Wipe; check tip | 20 / 80 / 300 | Low risk |
| Shower chair | 3 kg | L | Rider | Wash, disinfect, dry | 40 / 180 / 800 | Recovery |
| Folding wheelchair | 15 kg | L | Rider with cargo vehicle | Wipe; check brakes, tyres | 100 / 450 / 2,500 | Add last |
| **Study and tech** | | | | | | |
| Scientific calculator | 0.25 kg | S | Either | Wipe; reset | 20 / 80 / 500 | Exams |
| Presentation clicker | 0.1 kg | S | Either | Wipe | 30 / 120 / 500 | Student talks |
| Mini projector, mains | 1.2 kg | S | Either | Dust, lens, lamp test | 300 / 1,200 / 4,000 | Costly to buy |
| Portable monitor | 0.9 kg | M | Rider | Wipe; pixel test | 120 / 500 / 3,000 | Projects |
| Drawing tablet, wired | 0.4 kg | S | Either | Wipe; test pen | 60 / 250 / 1,500 | Try before buying |
| **Tools** | | | | | | |
| Hand-tool kit | 2.2 kg | M | Rider | Wipe; count pieces | 50 / 200 / 800 | Moving home |
| Laser measure | 0.15 kg | S | Either | Wipe; accuracy check | 40 / 150 / 700 | Occasional use |
| Cordless drill | 1.8 kg | M | Rider | Clean; safety test | 100 / 400 / 2,000 | Occasional use |
| **Events and travel** | | | | | | |
| Bluetooth speaker | 1 kg | M | Rider | Wipe; sound test | 120 / 500 / 2,500 | Small events |
| Two-person tent | 2.4 kg | L | Rider | Dry fully; count poles | 100 / 450 / 1,800 | Trips |
| Suitcase | 3.5 kg | L | Rider | Vacuum, wipe | 60 / 300 / 1,200 | Travel |
| Shoe ice grips | 0.3 kg | S | Either | Wash, dry | 30 / 120 / 400 | Halifax winter only |

**Demo with six:** BP monitor, crutches, calculator, projector, hand-tool kit, tent.

Judgement: lithium-battery items go by rider until dangerous-goods rules for drones are checked. Halifax needs its own CAD prices.

**Exclude at first (judgement unless cited)**
- **Nebulisers, CPAP, oxygen, suction.** CDC puts respiratory therapy equipment in a group needing at least high-level disinfection [S5]. It does not name nebulisers, but our hub is not set up for that level. Sell new ones instead.
- **Patient monitors, pumps, ventilators, beds:** clinical setup or weight.
- **Commodes, mattresses, breast pumps, thermometers, in-ear audio:** hygiene.
- **Ladders, saws, gas stoves, helmets, child car seats:** injury risk or unseen damage.
- **Phones, laptops:** data, theft.

## 3. Rental lifecycle

Browsing is a screen, not a stored state. Keep three records: **booking**, **asset** (available, out, inspecting, cleaning, repair, retired, lost) and **money** (paid, deposit held by us, part refunded, refunded).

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

**Edge cases**
- **Late item, next customer waiting:** first move the next booking to another unit. If none is free, offer new dates or a full refund.
- **We miss the pickup:** freeze the due date from the booked slot. No late fee.
- **Faulty on arrival:** swap or full refund, with free pickup.
- **Early return:** v1 gives no rent refund. Say this before payment.
- **Kite mode or weather hold:** switch to a rider; dates start on actual delivery.
- **Hardship:** staff can pause fees.

## 4. Can a drone collect returns?

**Technically plausible, but not a credible default for this demo.** The aircraft I checked lower a parcel on a tether or drop it. The page says nothing about collecting from customers [S4]. That does not prove none can. Our simulator also models delivery only: a 30-second winch at the drop point, then flight home [P: S2-SIM-01].

| Method | View |
| --- | --- |
| Handing item to a landed drone | **No.** Propellers near people |
| Customer clips item to a winch line | **No for v1.** Tangling, pulling, unknown weight and contents |
| Customer uses a locker; a rider empties it | **Good second option.** No contact with the aircraft |
| Customer uses a locker; a machine loads the drone | **Possible later.** Show as "simulated concept" |
| Rider collects at the door | **Default.** Checks tag, counts parts, takes a photo, handles bulky items |

This table is judgement. Also, 11 of our 18 items are rider-only by size, weight or the battery rule.

Any shown drone return needs a drone-size item, weight check, matching QR, closed box, clear pad and enough battery. Otherwise send a rider. Today's locker code only opens a slot for collection [P: S2-BE-05], so **drop-off needs a new mode and code**.

## 5. Money

### Deposit method

| Method | Confirmed facts | Verdict |
| --- | --- | --- |
| **Card hold** | Online holds normally last 7 days, less for some merchant-started payments. Uncaptured money is then released [S6] | Too short: booking, rental, return and inspection must all fit |
| **Extended hold** | Up to 30 days, with no regional limits. It is offered to IC+ pricing accounts; others must ask. For most merchant types, Visa's version adds 0.08% and excludes healthcare transactions [S7] | Do not depend on it |
| **Saved card, charged later (India)** | Stripe applies India's rules to any charge made without the customer present. A mandate is needed, Stripe waits 26 hours on cards, and amounts above ₹15,000 need fresh authentication. Stripe now says to use Subscriptions, not PaymentIntents or SetupIntents, to manage these mandates [S8] | Not usable for surprise damage fees |
| **Charge now, refund later** | Reuses our PaymentIntent, webhook and refund work [P: S5-BE-02] | **Choose this** |

Not checked: Stripe's incremental authorisation and saved-card rules in Canada.

**Design:** one payment covers rent, delivery, pickup and deposit, listed separately. After inspection, refund the deposit less approved charges. Our webhook marks a payment `refunded` on any `charge.refunded` event [P: S5-BE-02]. **Change it to store refunded amounts**, or a deposit release will look like a cancelled order.

The downside: customers part with real money. Keep deposits low and never call them a "hold". Check refund times and whether Stripe keeps its fee.

### Rules (TEAM ASSUMPTIONS)
- Price = full weeks × week price, plus the smaller of (extra days × day price) and one week price. Minimum ₹99.
- Delivery ₹29 and pickup ₹29.
- Grace until 12:00 the next day. Then one day price per late day, **capped at five day prices**.
- Late plus damage charges can never exceed the deposit. No automatic extra charge.
- Free cancellation before dispatch. Once the item has left: refund the deposit and rent, keep the delivery fee.
- Seven days late: open `lost_review`. If lost, keep the item's current value, up to the deposit; no late fee on top.
- Settle clean returns within 24 hours, disputes within 3 working days.

**Damage:** hub staff compare photos and tag the issue. A second person picks normal wear, repair, missing part or replacement. The customer sees both photos, the reason and price, and has 48 hours to reply. Only then is money kept. Charge the real repair cost or the item's current value, whichever is lower. Normal wear is free.

### Worked examples

| Case | Paid | Kept | Refunded |
| --- | --- | --- | --- |
| BP monitor, 7 days, fine | 150 + 58 + 800 = **₹1,008** | ₹208 | **₹800** |
| Crutches, 7 days, 2 late days | 200 + 58 + 800 = **₹1,058** | 258 + 100 = ₹358 | **₹700** |
| Same crutches, 20 late days, returned | ₹1,058 | 258 + capped 250 = ₹508 | **₹550** |
| Projector, 2 days, repair agreed at ₹2,500 | 600 + 58 + 4,000 = **₹4,658** | 658 + 2,500 = ₹3,158 | **₹1,500** |
| BP monitor cancelled before dispatch | ₹1,008 | ₹0 | **₹1,008** |

Extending the BP monitor from 7 to 10 days adds 3 × ₹40 = **₹120**, paid in the app at that moment.

## 6. Availability

Use **one row per physical asset** (`rental_assets`: QR tag, condition, hub, status). Counts suit paracetamol; here each unit has its own dates, damage and cleaning. Keep these out of sale inventory and expiry batches.

Block the rental days **plus a buffer**. Judgement: 1 day for wiped items, 2 for washed or dried ones. Use half-open ranges, so touching dates are fine.

```sql
CREATE EXTENSION btree_gist;
CREATE TABLE rental_bookings (
  id text PRIMARY KEY,
  asset_id text NOT NULL,
  status text NOT NULL,
  blocked daterange NOT NULL CHECK (NOT isempty(blocked)),
  EXCLUDE USING gist (asset_id WITH =, blocked WITH &&)
    WHERE (status NOT IN ('cancelled','closed'))
);
```

**I ran this on PostgreSQL 16.15.** Overlaps were refused; touching dates and other assets were allowed. Cancelling freed the dates, and an extension into another booking failed. Of eight simultaneous requests for one unit, exactly one succeeded.

- Choose a free asset and insert. On conflict, try the next; if none is left, return `409 DATES_TAKEN`.
- A job cancels unpaid bookings after 15 minutes.
- Close a booking only when cleaning ends, or its buffer is freed early. Store repair blocks as rows in the same table, so one rule covers both.
- Late items need a job that lengthens `blocked` daily, **after** moving any conflicting booking.
- Add the constraint in a raw SQL migration. Test how Prisma reports the error.
- Decide days in the hub's time zone.

## 7. Hub work

1. **Check-out:** scan asset, tick parts, run the item test, take 2–4 set-angle photos, pack with a return bag and label.
2. **Check-in:** scan, count, repeat photos, choose Fine / Dirty / Missing / Damaged.
3. **Clean:** follow the item card, then record who and when. CDC lists crutches and BP cuffs as noncritical items, touching only intact skin, and says most reusable items of that kind can be cleaned where they are used [S5]. Follow maker instructions.
4. **Repair:** block dates, add cost, retest before release.
5. **Retire:** when unsafe, past the maker's limit, or when repair exceeds value.

Walkers, wheelchairs and drills need a trained checker, not just a photo.

## 8. What the customer must see

Judgement from our design rules; rental UI studies were not researched.

| Moment | Must show |
| --- | --- |
| Item | Day and week price, deposit, what is included, how it is cleaned, how it arrives |
| Dates | Start and end; taken days in words as well as colour; quick picks "3 days", "1 week"; return deadline |
| Checkout | **"Pay today ₹1,008. Get ₹800 back after return. Rental cost ₹208."** Late fee and cap beside it |
| Delivery | Tracking, contents, photos, "Something wrong?" |
| In use | **"4 days left. Return by Tue 16 March, 8 pm."** Extend; Book return |
| Return | Pickup slot, packing list, code, rider or locker |
| After | "Received", "Checked", "₹800 refund sent", each with a time |
| Problem | Two photos, reason, amount, reply button, deadline |

"The Line" fits: it can shorten as days pass, because it must encode something true. One marigold action per screen: Book return. Remind two days before, on the day and when late.

## 9. Fraud, trust, fairness and privacy

- Verify phone and address. Limit new users to one item; staff can make exceptions.
- Store no ID documents in v1.
- Photograph the item at the hub or doorway, not inside homes. Blur faces before saving, as the photo ticket requires [P: S8-ML-03].
- A crutch rental hints at someone's health. Use plain packaging, show riders only a size and handling note, and keep health rentals out of marketing.
- Delete photos after settlement plus a dispute period (suggest 90 days; legal check needed).
- Never set deposits or refuse service by neighbourhood, name, language or health item.
- Lower the deposit after good returns.

## 10. Data and ML: simple first

| Use | Baseline | Later | Limit |
| --- | --- | --- | --- |
| Demand per item | Average weekly bookings, plus failed date searches | Seasonal forecast | Suggest stock; a person buys |
| Late-return risk | Everyone gets the same reminders | Logistic model on rental length, past lateness, whether pickup is booked | **Extra reminder only**; never price, deposit or refusal |
| Condition compare | Before/after photos side by side | Image-difference highlight | A person decides; "unclear" is allowed |

**Synthetic data:** about 60 assets and 6 months of bookings. Include extensions, weather swaps, missed pickups, repairs and losses. Suggested settings: 12% late, 4% minor damage, 1% lost. **These are invented, not industry rates.** Stage about 200 photo pairs, including harmless scuffs. Split by physical item.

## 11. Metrics and tests

**Measure:** days rented per asset, on-time returns, missed pickups, hours to refund, damage and loss rates, profit after two trips.

**Must-pass tests**
1. Simultaneous requests for the last unit create one booking.
2. Cleaning days cannot be booked.
3. A repeated webhook neither pays nor refunds twice.
4. A deposit refund does not mark the rental cancelled.
5. Late plus damage never exceeds the deposit.
6. No damage charge without a named person, reason and photos.
7. Our missed pickup adds no late fee.
8. A 280 mm item can fly; a 310 mm item gets a rider.
9. Illegal state changes return 409.
10. All five money examples match to the paisa.

## 12. Risks and questions for the user

**Risks:** two trips erase profit; idle stock; poor cleaning; an unsafe walking aid injures someone.

**Legal checks not completed:** consumer rules on deposits, late fees and cancellation in Gujarat and Nova Scotia; medical-device rental; liability insurance; tax on rent; lithium batteries by drone.

**Questions**
1. Is Rent part of the spring demo, or shown as next? I suggest one full loop with six items.
2. Do you agree to rider pickup by default, with drone return only as a labelled concept?
3. Is a charged, refundable deposit acceptable?
4. Who owns the stock: SkyDrop, or local rental shops as partners?
5. Who can check walking aids safely?
6. Should Halifax focus on student and winter goods?

## 13. Sources

| # | Source | Supports |
| --- | --- | --- |
| S1 | [Medifyhome, Ahmedabad rental page](https://medifyhome.com/?p=236921) | Local items, "from" prices |
| S2 | [Canadian Red Cross, Nova Scotia short-term loans](https://redcross.ca/in-your-community/nova-scotia/health-equipment-loans/short-term-loan-program) | Items lent, referral form. No fee or period stated |
| S3 | [Hoffman, Montgomery County Council study, 2025](https://montgomerycountymd.gov/COUNCIL/Resources/Files/Summer_Fellows/2025/Hoffman.pdf) | Lending models, budgets, closures. About the first 80% read |
| S4 | [DroneXL aircraft tracker](https://dronexl.co/tracker/drone-delivery/aircraft/) | Payloads, drop methods. Trade site |
| S5 | [CDC, rational approach to disinfection](https://www.cdc.gov/infection-control/hcp/disinfection-sterilization/rational-approach.html) | Cleaning groups. For healthcare sites; 2008 guidance |
| S6 | [Stripe, place a hold](https://docs.stripe.com/payments/place-a-hold-on-a-payment-method) | Hold length and expiry |
| S7 | [Stripe, extended hold](https://docs.stripe.com/payments/extended-authorization?platform=web&ui=elements&locale=en-GB) | 30-day limits, pricing plan, exclusions |
| S8 | [Stripe, India off-session payments](https://docs.stripe.com/india-recurring-payments?integration=paymentIntents-setupIntents) | Mandates, waiting time, ₹15,000 rule |

S1–S5 were read through an automated page summary, so recheck figures before quoting them.
