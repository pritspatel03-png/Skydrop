# Sprint 2 screen designs

Source files of the Claude Design canvas "SkyDrop Sprint 0 Screens (Patang)": https://claude.ai/artifact/Xs1HGz6xCBYDqS5E4yUSZT

Read the HTML for exact colours, sizes, spacing and text, then rebuild with React Native components and shared tokens. Do NOT copy the HTML into the app (it needs the canvas runtime).

| Screen | Design file | Tickets | Status |
| --- | --- | --- | --- |
| C11 Tracking: bike | `C11-Tracking-bike.html` | S2-FE-02 | ready |
| C12 Tracking: drone | `C12-Tracking-drone.html` | S2-FE-02 | ready |
| S2x-01 Tracking states: packing, arrived, reconnecting | `S2x-01-Tracking-states.html` | S2-FE-02 | ready |
| C13 Collect code (QR + 4 digits) | `C13-Collect-code.html` | S2-FE-03 | ready |
| S2x-02 Collect states: code not ready, delivered + rating | `S2x-02-Collect-states.html` | S2-FE-03 | ready |
| S2x-03 Order history, order detail, cancel sheet, reorder toast | `S2x-03-Order-history.html` | S2-FE-04 | ready |
| S2x-04 Dashboard login (no access + dev code) | `S2x-04-Dashboard-login.html` | S2-FE-01 | ready |
| O01 Live map, KPI bar, Drones ON/OFF | `O01-Live-map-and-Drones-ON-OFF.html` | S2-FE-05, S2-FE-07 | ready |
| S2x-05 Orders table, filters, detail drawer, KPI bar | `S2x-05-Orders-table.html` | S2-FE-06, S2-FE-07 | ready |
| S2x-06 Locker simulator | `S2x-06-Locker-simulator.html` | S2-FE-08 | ready |
| M01 Motion spec (all apps) | `M01-Motion-spec.html` | S2-FE-02, S2-FE-03, S2-FE-04, S2-FE-05, S2-FE-06, S2-FE-08 | ready |

## What each new Sprint 2 screen shows

- **S2x-01 Tracking states** (3 phones): (a) packing at hub, drone leaves in ~4 min, 5-step stepper, "code will appear when the drone is on the way"; (b) drone arrived, amber "Stay 5 m away until the drone leaves", main button "Show collection code" (opens C13); (c) reconnecting: ink top banner with pulsing dots, map dimmed, ETA grey "last update 20 s ago", "Try now".
- **S2x-02 Collect states** (2 phones): (a) code not ready yet (lock illustration, empty code boxes, "Track order"); (b) delivered: green check, "Delivered by drone in 19 min", 5-star rating (4 selected), reason chips, "Send rating". After sending, the card becomes "Thanks for rating" and cannot be sent again.
- **S2x-03 Orders** (3 phones): (a) My orders: active order card on top (violet, "Track"), past orders with status tag + delivery minutes + Reorder, toast "Added 2 items to cart. ORS sachet is out of stock."; (b) order detail (status Packing): vertical timeline, items, buttons Cancel order (rose outline) + Track order; (c) cancel sheet with reasons (ordered_by_mistake, too_slow, changed_mind, other), Keep order / Cancel order.
- **S2x-04 Dashboard login** (dark page): step 1 phone with rose "You do not have access" error for non-staff numbers; step 2 code with amber dev-mode banner "your code is 123456", 6 boxes, resend timer.
- **S2x-05 Orders table** (dark page): nav rail (Orders active), KPI bar (Active, In flight, Avg ETA, On time, On hold) + user and Log out, search, hub/date filters, status chips with counts, 11-column table (scrolls sideways on small screens), selected row, right drawer with mini route map, drone + ETA, timeline, "Open on live map".
- **S2x-06 Locker simulator** (dark page, tablet): drop point select, 4 big code digits, 3x4 keypad (72 px keys), "Paste QR text instead", big Open button; result: green "Slot B3 open" with locker grid (B3 highlighted), rose wrong-code card with attempts left, recent events log.

