# SkyDrop: Stitch and Figma prompts

Every prompt below is complete and ready to paste into Stitch (stitch.withgoogle.com). The style text is already included at the start of each prompt, so all screens match.

## How to use

1. Start with **Step 1: design system**. Export it to Figma before making any screen.
2. Then make screens one prompt at a time. Pick **Mobile** in Stitch for the customer app, **Tablet** (landscape) for the hub app and **Web/Desktop** for the dashboard.
3. Refine with short follow-ups, for example "make the map taller" or "move the button to the bottom". Do not re-paste the whole prompt.
4. Export each screen to Figma and **name the frame with the ticket ref and screen name**, for example `S1-FE-05 Cart`. Developers and Claude Code find screens by this name.
5. In Figma, add loading, empty and error states for every customer screen (copy the frame and change it).
6. Put PNG exports in the repo at `docs/design/<ticket ref>.png` so Claude Code can match them.

## Figma file setup

| Page | Contents |
| --- | --- |
| 0 Design system | Colours, text styles, buttons, inputs, cards, status chips, map pins (from Step 1) |
| 1 Customer app | Customer screens in ticket order (390 x 844) |
| 2 Hub app | Hub and pharmacist screens (1194 x 834 landscape, plus phone versions where noted) |
| 3 Ops dashboard | Dashboard screens (1440 x 900) |
| 4 Prototype | The clickable demo path (S0-DS-05): login, drop point, home, cart, pay, tracking, collect code, dashboard live map with drones OFF switch, demand heatmap |

Colours, font and spacing must match `packages/shared/src/theme/tokens.json`: primary #0B6BCB, accent #FF8A1F, success #1F9D55, warning #F2A900, error #D64545, background #F7F9FC, text #0F1C2E, Inter font, 16 px card radius, 8 px grid, 48 px minimum tap target (56 px in the hub app).

## Step 1: design system (S0-DS-01)

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers. Create a design system board showing: colour palette, typography scale, primary/secondary/danger buttons, text inputs, product card, order status chips (Placed, Packing, In flight, Delivered, On hold), map pins for hub, drop point, drone and no-fly zone, and a bottom navigation bar.
```

## Customer app (mobile)

### MVP

#### S1-FE-01: Customer login with phone OTP and language choice

Sprint: SKY Sprint 1. Figma frame name: `S1-FE-01 Customer login with phone OTP and langua`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Welcome and login for SkyDrop. Top half: friendly flat illustration of a small delivery drone carrying a medicine box over Ahmedabad rooftops. Headline 'Medicines and essentials by drone in minutes'. Language chips: English, Gujarati, Hindi. Phone number field with fixed +91 prefix and placeholder '98765 43210'. Orange primary button 'Get OTP'. Below: small text 'We will send a 6-digit code by SMS'. Second state on same canvas: 6 separate OTP boxes, countdown 'Resend in 0:30', button 'Verify'.
```

#### S1-FE-02: Choose drop point on a map

Sprint: SKY Sprint 1. Figma frame name: `S1-FE-02 Choose drop point on a map`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Choose drop point. Full-width map of an Ahmedabad neighbourhood with the user's blue location dot and 3 orange drop point pins. Bottom sheet titled 'Choose where to collect' listing 3 cards: icon for type (society gate, locker, rooftop pad), name 'Shivalik Society Gate', '120 m walk', 'Locker: 4 slots free', one card selected with blue border. One greyed-out card with text 'Not available - airport zone'. Orange button 'Confirm drop point'.
```

#### S1-FE-03: Home screen with drop point header, categories and popular products

Sprint: SKY Sprint 1. Figma frame name: `S1-FE-03 Home screen with drop point header, cate`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Home. Top bar with location pin icon and 'Drop point: Shivalik Society Gate, 120 m' with a down arrow. Blue banner card: drone icon, 'Drone delivery in about 9 min' and small grey text 'Bike: about 27 min'. Search bar 'Search medicines and essentials'. Horizontal category chips with icons: Medicines, Baby care, First aid, Groceries. Section 'Popular near you' with 2-column grid of product cards (image, name, pack size, price Rs 32, MRP crossed out, orange '+' button). Sticky bottom cart bar '2 items | Rs 133 | View cart'. Bottom navigation: Home, Orders, Profile.
```

#### S1-FE-04: Search, product list and product detail

Sprint: SKY Sprint 1. Figma frame name: `S1-FE-04 Search, product list and product detail`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Search results. Search bar at top with text 'paracetamol' and clear button. Filter chips: All, Medicines, Baby care. List rows: square product image, name 'Paracetamol 650 mg', '15 tablets | 20 g', price Rs 32, small red tag 'Prescription needed' on one row, quantity stepper or orange 'Add' button. Second screen on same canvas: product detail with large image, name, price, MRP, pack size, weight, description, 'Max 5 per order', and 'Add to cart' button.
```

#### S1-FE-05: Cart with live payload meter and blocking messages

Sprint: SKY Sprint 1. Figma frame name: `S1-FE-05 Cart with live payload meter and blockin`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Cart. List of 3 items with image, name, price and quantity stepper, swipe to delete. Card 'Drone payload' with a horizontal meter bar showing '1.4 kg of 2.5 kg' in blue, and a second example state where the bar is red with text 'Too heavy for one drone - remove 0.3 kg'. Card 'Upload prescription' (dashed border, camera icon) shown only for medicines needing it. Price summary: Items Rs 104, Drone delivery Rs 29, Total Rs 133. Orange button 'Proceed to pay' at bottom.
```

#### S1-FE-06: Checkout and place order (demo payment until Sprint 5)

Sprint: SKY Sprint 1. Figma frame name: `S1-FE-06 Checkout and place order (demo payment u`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Checkout. Card 'Deliver to' with drop point name, type icon and small map thumbnail, link 'Change'. Card 'Arrives in about 9 min' with drone icon. Toggle row 'Priority medical delivery (+Rs 30)' with info icon. Payment options as radio cards: 'Card' (selected, generic card icon) and 'Demo payment' (for testing); disabled row 'Cash not available for drone delivery'. Notes field 'Note for hub (optional)'. Total Rs 133 and orange button 'Pay Rs 133'.
```

#### S2-FE-02: Customer live tracking screen with moving drone and ETA

Sprint: SKY Sprint 2. Figma frame name: `S2-FE-02 Customer live tracking screen with movin`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Live tracking. Large map (70% height) showing a blue curved route from a hub icon to a drop point pin, a drone icon midway, and a light red shaded no-fly area that the route bends around. Bottom card: status stepper with 5 steps (Packed, Loaded, In flight, Arriving, Delivered) with 'In flight' active, big text 'Arriving in 4 min', small row 'Drone Garud-3 | Battery 71% | 55 m high', link 'Call support'. Top left back arrow, top right 'Order #000123'.
```

#### S2-FE-03: Collect order screen with OTP, QR and rating

Sprint: SKY Sprint 2. Figma frame name: `S2-FE-03 Collect order screen with OTP, QR and ra`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Collect your order. Title 'Your order is at Shivalik Society Gate'. Very large 4-digit code '4 8 2 1' in separate boxes, below a QR code. Row 'Locker slot B3 | Code valid for 58 min'. Amber safety card with drone icon: 'Stay 5 m away until the drone leaves'. Second state on same canvas: green success tick, 'Collected in 11 minutes', 5 empty stars 'Rate your delivery', button 'Done'.
```

#### S2-FE-04: Order history screen with reorder

Sprint: SKY Sprint 2. Figma frame name: `S2-FE-04 Order history screen with reorder`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: My orders. Tabs 'Active' and 'Past'. Cards with date '1 Dec, 7:42 PM', '3 items | Rs 133', drop point name, green tag 'Delivered in 11 min' or blue tag 'In flight', and an outline button 'Reorder'. Empty state illustration with text 'No orders yet'. Bottom navigation with Orders selected.
```

#### S5-FE-11: Customer app: upload prescription, see read medicines and generic offer

Sprint: SKY Sprint 5. Figma frame name: `S5-FE-11 Customer app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Prescription read. Top: small thumbnail of the uploaded photo and status chip 'Waiting for pharmacist'. List of medicines read: name, strength, quantity, small grey text 'Pharmacist will confirm'. Green card: 'Cheaper generic available: Telmisartan 40 mg (Jan Aushadhi) - save 72%' with buttons 'Ask for generic' and 'Keep brand'. Info line: 'We do not give medical advice. Your pharmacist checks every prescription.' Orange button 'Add to cart' (disabled until approved).
```

#### S6-FE-01: Customer app: add address with pin warning and drop point suggestion

Sprint: SKY Sprint 6. Figma frame name: `S6-FE-01 Customer app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Add address. Text field with typed address 'B-402, Shivalik Heights, near Iskcon temple, Satellite'. Map below with the user's pin and a second suggested pin, dotted line between them. Amber warning card: 'Your pin is 430 m from the address you typed. Move the pin?' with buttons 'Use suggested place' and 'My pin is right'. Card 'Nearest drop point: Iskcon Cross Road Locker, 210 m walk'. Chips Home, Work, Other. Orange button 'Save address'.
```

### Later (Sprint 7 or backlog): design only when the sprint starts

#### S7-FE-02: Customer app: voice and chat ordering screen

Sprint: SKY Sprint 7. Figma frame name: `S7-FE-02 Customer app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Mobile screen: Talk to order. Chat bubbles: user bubble with a small waveform and Gujarati transcript, assistant bubble reply in Gujarati with a speaker icon. Above the input: horizontal cart strip showing 'Telma 40 x30 added'. Bottom: large round orange microphone button 'Hold to speak', small keyboard icon to type, language chips English / Gujarati / Hindi. One assistant bubble example: 'I can't give medical advice. Talk to our pharmacist?' with button 'Call pharmacist'.
```

## Hub app (tablet)

### MVP

#### S3-FE-01: Hub app: staff login and incoming orders board with live alerts

Sprint: SKY Sprint 3. Figma frame name: `S3-FE-01 Hub app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Tablet landscape screen for hub staff: Incoming orders at 'Navrangpura Hub'. Top tabs with counts: New (2), Packing (1), Ready (0), In flight (3). Grid of order cards: order #000123, '2 min ago', red 'PRIORITY' tag on one, '3 items | 1.42 kg', drop point name, drone chip 'Garud-3 | 96%' or grey 'Waiting for drone'. Buttons on each card: large green 'Accept' and outline 'Reject'. Top right: hub status toggle 'Open', clock, staff name.
```

#### S3-FE-02: Hub app: pick list and pack with weight check

Sprint: SKY Sprint 3. Figma frame name: `S3-FE-02 Hub app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Tablet screen: Pack order #000123. Left column: checklist of items with checkbox, product name, quantity 'x2', shelf badge 'A2-3', item weight. Right column: card 'Weight check' with expected '1,420 g (+/- 50 g)', number input 'Measured weight (g)', green state 'OK' and red example state '150 g too heavy'. Card 'Prescription' with thumbnail and 'View'. Bottom: big orange button 'Packed - ready for drone'.
```

#### S3-FE-03: Hub app: load drone by scanning box QR

Sprint: SKY Sprint 3. Figma frame name: `S3-FE-03 Hub app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Tablet screen: Load drone. Top card: drone 'Garud-3', battery 96%, 'Bay 2', status 'Ready'. Center: camera viewfinder frame with text 'Scan the QR on the box'. Link 'Enter code manually'. Bottom: disabled button 'Confirm loaded' that turns orange after scan. Success state: green check 'Drone launched - arrives in 9 min'.
```

#### S4-FE-01: Hub app: inventory with low-stock alerts, AI restock suggestion and requests

Sprint: SKY Sprint 4. Figma frame name: `S4-FE-01 Hub app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Tablet screen: Inventory at Navrangpura Hub. Search bar and toggle 'Low stock only'. Table rows: product name, category, Available 4, Reserved 2, Next 7 days 38, Days of cover 1.1, risk tag (red 'Stock-out risk', amber 'Low', green 'OK'), blue chip with sparkle icon 'AI suggests: restock 40 by Fri', checkbox. Bottom bar: '3 selected' and orange button 'Create restock request'. Side sheet example: 'Update stock' with number input and reason chips Received, Stock count, Damaged.
```

#### S5-FE-10: Hub app: pharmacist review screen (photo next to AI-read medicines)

Sprint: SKY Sprint 5. Figma frame name: `S5-FE-10 Hub app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Tablet landscape screen for a pharmacist: Prescription review. Left half: zoomable prescription photo. Right half: list of medicines read by AI, each row with raw text in grey ('Tab Telma 40 1-0-0 x 30d'), matched medicine 'Telma 40 (Telmisartan 40 mg)', quantity 30, confidence chip (green 88%, amber 54%), toggle 'Offer generic - saves 72%'. One red row 'Blocked: Schedule X - cannot be sold'. Bottom: field 'Pharmacist reg. no.', buttons 'Approve', 'Need info', 'Reject'. Top note: 'AI suggestions only. Pharmacist decides.'
```

### Later (Sprint 7 or backlog): design only when the sprint starts

#### S7-FE-04: Hub app: expiry alerts screen

Sprint: SKY Sprint 7. Figma frame name: `S7-FE-04 Hub app`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Tablet screen: Expiry alerts. Top counter 'Waste avoided this month: Rs 1,840'. Three sections: 'Move to another hub', 'Discount', 'Return to distributor'. Rows: product, batch PC2611A, quantity 3, expires 28 Dec, '20 days left' chip in amber, value Rs 96, action button.
```

## Ops dashboard (desktop web)

### MVP

#### S2-FE-05: Dashboard live map: hubs, drop points, moving drones and routes

Sprint: SKY Sprint 2. Figma frame name: `S2-FE-05 Dashboard live map`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web dashboard, 1440x900: Live operations. Left sidebar navigation (Live map selected, Orders, Demand, Peak time, Stock, Hubs, Compare, Fleet & safety, Airspace, Settings) with SkyDrop logo. Top bar with 4 KPI cards: 'Orders today 142', 'Avg delivery 11.4 min', 'Drones in flight 4', 'On hold 2'. Main area: full map of Ahmedabad with 3 hub markers, 6 drone icons in different status colours, thin blue route lines, a yellow ring around the airport and small red no-fly polygons, legend bottom left, layer toggles top right. Right panel 360px: selected drone 'Garud-3' with battery bar 71%, speed, altitude, order #000123, ETA 4 min, buttons 'Return to hub', 'Pause'.
```

#### S2-FE-06: Dashboard orders table with filters and detail drawer

Sprint: SKY Sprint 2. Figma frame name: `S2-FE-06 Dashboard orders table with filters and `

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: Orders and dispatch. Same sidebar (Orders selected). Filter bar: status multi-select chips with counts (Paid 2, Accepted 4, In flight 5, Delivered 120, On hold 1), hub dropdown, date range, search box. Data table with columns: Order, Created, Age, Status tag, Priority flag, Hub, Drop point, Weight, Drone, ETA. Right-side drawer open for order #000123 with a small map of the route, a vertical timeline (Placed 7:30, Paid 7:30, Accepted 7:31, In flight 7:34) and button 'Reassign drone'.
```

#### S2-FE-08: Locker simulator page for demo handoff

Sprint: SKY Sprint 2. Figma frame name: `S2-FE-08 Locker simulator page for demo handoff`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Tablet screen in landscape: Smart locker keypad at 'Shivalik Society Gate'. Left: big numeric keypad and 4 code boxes. Right: grid of 8 locker doors labelled A1-B4, door B3 highlighted. Large orange button 'Open'. Success state: door B3 shown open in green with text 'Slot B3 open - take your package'.
```

#### S3-FE-04: Dashboard demand screen: H3 hotspot heatmap with hour slider

Sprint: SKY Sprint 3. Figma frame name: `S3-FE-04 Dashboard demand screen`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: Demand insights. Sidebar with Demand selected. Main: map of Ahmedabad covered with hexagons coloured light to dark blue by order density, airport ring in yellow. Bottom over the map: hour slider 0 to 23 with play button and label '7 PM'. Top bar: date range 'Last 30 days', hub dropdown, grey badge 'Simulated data'. Right panel: 'Top 5 hotspots' ranked list (Navrangpura 6.1%, Satellite 5.4%, ...) with small bars, and a toggle 'Show clusters'. Legend bottom left 'Orders per hex'.
```

#### S3-FE-05: Dashboard peak-time screen: weekday x hour heatmap, 24h forecast and staffing

Sprint: SKY Sprint 3. Figma frame name: `S3-FE-05 Dashboard peak-time screen`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: Peak time forecast. Top: scope switch 'City | Navrangpura Hub', badge 'Simulated data', chips 'Model error 11.8% vs baseline 19.5%'. Left: heatmap grid with rows Mon-Sun and columns 0-23 hours, darker blue = more orders, evening columns darkest. Right: line chart 'Next 24 hours' with forecast line, light blue band for range, dots for actual past hours, current time marker. Bottom row: 6 cards for time blocks ('6 PM-10 PM: 78 orders, 6 drones, 2 operators').
```

#### S4-FE-02: Dashboard stock forecast screen

Sprint: SKY Sprint 4. Figma frame name: `S4-FE-02 Dashboard stock forecast screen`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: Stock forecast. Top: hub dropdown 'Navrangpura Hub', risk filter chips, badge 'Simulated data', chip 'Forecast error 22% vs baseline 31%', button 'Export CSV'. Left 60%: table with columns Product, Category, On hand, Next 7 days, Days of cover, Safety stock, Reorder point, Suggested restock, Risk tag. Right 40%: horizontal bar chart 'Top 10 products next 7 days'.
```

#### S4-FE-04: Dashboard: drones-off switch and before/after dispatch comparison

Sprint: SKY Sprint 4. Figma frame name: `S4-FE-04 Dashboard`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web dashboard: Live map in hybrid mode. Header with a large toggle 'Drones ON/OFF' and a small note 'Bikes take over when drones are off'. Map shows bike icons moving along streets with numbered stops (1, 2, 3) for batched routes and drone icons on straight paths. Right panel 'Dispatch today': donut chart Drone 48 / Bike 89 / Walk 5, cards 'On time 93% vs 81% simple dispatch', 'Cost per order Rs 38 vs Rs 45', 'CO2 per order 96 g vs 141 g', '31% of orders batched'. Tab 'Riders' with a list: name, status chip, orders on board, deliveries today.
```

#### S5-FE-05: Dashboard fleet and safety screen: drone table, weather, holds, kite mode

Sprint: SKY Sprint 5. Figma frame name: `S5-FE-05 Dashboard fleet and safety screen`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: Fleet and safety. Top left: table of drones (name, hub, status tag, battery bar, flights today, next maintenance date, health tag OK/Check/Fault). Top right: weather card 'Now: 34 C, wind 7 m/s, gusts 14 m/s (limit 13), rain 0 mm' with red status 'Flying paused - gusts high'. Bottom left: 'Active holds' list with type tags Weather/Manual/Kite and 'Add hold' button.
```

#### S5-FE-09: Dashboard: ETA accuracy screen (promised vs actual)

Sprint: SKY Sprint 5. Figma frame name: `S5-FE-09 Dashboard`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: ETA accuracy. Three cards: 'Average error 2.4 min vs 4.1 min simple average', 'Delivered within promise 91.5% vs 78%', 'Big ETA changes 0.12 per order'. Line chart by day of within-promise %, two lines (model blue, baseline grey). Bar chart 'Error by step': Pack, Wait, Travel, Handover. Filters: hub, mode (Drone/Bike/Walk). Badge 'Simulated data'.
```

### Later (Sprint 7 or backlog): design only when the sprint starts

#### S7-FE-01: Dashboard airspace layer and temporary zone editor

Sprint: SKY Sprint 7. Figma frame name: `S7-FE-01 Dashboard airspace layer and temporary z`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: Airspace. Map of Ahmedabad with airport rings (inner red, outer yellow bands labelled '5-8 km' and '8-12 km, max 60 m'), small red polygons, one hatched orange temporary zone. Left panel: list of zones with type tag, active time, lock icon on official ones, button '+ Draw temporary zone'. Bottom note in small grey text 'Zones are approximate. Always check the official Digital Sky airspace map.' Popup form example: name, start, end, note, 'Save zone', and message '2 flights will be re-routed'.
```

#### S7-FE-03: Dashboard: 'Ask your data' copilot panel and daily summary card

Sprint: SKY Sprint 7. Figma frame name: `S7-FE-03 Dashboard`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web: slide-out panel 'Ask your data' on the right of the dashboard. Question input 'Which hubs had more than 10% late orders yesterday when it rained?', suggested question chips, result table, bar chart, collapsible grey code box 'SQL used', a red example message 'Blocked: only read queries are allowed'. Main page top card 'Yesterday in one line: 93% on time; rain hold 18:10-18:40 caused 9 late orders'.
```

#### BL-FE-01: Dashboard drone vs bike comparison screen

Sprint: Backlog. Figma frame name: `BL-FE-01 Dashboard drone vs bike comparison scree`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: Drone vs bike. Three large comparison cards side by side: 'Delivery time 10.8 min vs 29.4 min', 'Cost per delivery Rs 36 vs Rs 44', 'CO2 per delivery 11 g vs 205 g', drone value in blue, bike in grey, savings in green. Below left: map showing one trip with a straight blue drone path and a winding grey road path. Below right: panel 'Assumptions' with editable number fields (Drone cost per km, Operator cost per hour, Drones per operator, Bike cost per delivery, Traffic factor at 7 PM) and button 'Recalculate'. Badge 'Simulated data'.
```

#### BL-FE-02: Dashboard hub placement planner screen

Sprint: Backlog. Figma frame name: `BL-FE-02 Dashboard hub placement planner screen`

```
App name: SkyDrop, a fast delivery app for medicines and daily essentials in Ahmedabad, India, delivered by bike riders and drones. Style: clean, modern, trustworthy, healthcare-friendly. Primary colour deep sky blue (#0B6BCB), accent warm orange (#FF8A1F) for main actions, success green (#1F9D55), warning amber (#F2A900), error red (#D64545), soft off-white background (#F7F9FC), dark navy text (#0F1C2E). Rounded cards with 16px radius, soft shadows, 8px spacing grid, large tap targets (min 48px), simple line icons. Font: Inter. Prices in rupees with the Rs symbol. Short, simple English labels for non-native readers.

Desktop web screen: Hub planner. Map with light demand hexagons, 3 solid blue existing hub markers and 2 dashed orange suggested hub markers each with a translucent range circle, airport zone rings in yellow and red. Left panel: slider 'Number of hubs: 5', 'Drone range 5 km', toggles 'Avoid yellow zones' and 'Keep existing hubs', orange button 'Run plan'. Results card: 'Demand covered 82%', 'Avg flight 6.1 min', '+14% vs today', list 'Not covered: Vatva, Naroda'.
```

## States to add in Figma for every customer screen

- **Loading:** grey skeleton blocks where content will appear.
- **Empty:** simple illustration + one line of text + one action button (for example "No orders yet" + "Start shopping").
- **Error:** red banner with a friendly message and "Try again". Messages come from the error-code list in `packages/shared`.
- **Gujarati/Hindi check:** duplicate one screen and paste Gujarati text to check that longer words still fit.
