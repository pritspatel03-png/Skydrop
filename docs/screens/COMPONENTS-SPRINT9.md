# Sprint 9 components

New or replaced parts only. English only. Everything else comes from Sprints 7 and 8.

## Customer app
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `TabBar` | 390×78 white, 1 px `#E6DFD3` top edge; row 60 high + bottom inset (`max(insets.bottom, 18)`); four equal targets 93×60; icon 26, label 14/18. Active: filled ink icon, 700 ink label, 40×4 ink line on the top edge. Inactive: 2 px slate outline, 400 slate. SOS always keeps its 26 px leaf `#0B7A5A` tile with a white cross and a 700 ink label, so it is found first but is not red. Same place on every screen | S9x-01 to 07 |
| `SosReturnStrip` | 390×72 leaf strip above the tabs while a request is open: white 44 px sign, "Your SOS request is open" 17/700, who follows it 16. Tap returns. It replaces the tabs being shown during the request itself. If the cart bar is also present, the strip sits on top of it | motion S9-M1 |
| `CartBar` | 390×68 ink above the tabs, only with items: art 44, "2 items, ₹251" 16, View cart 126×48 marigold radius 14 | S9x-01 |
| `HomeHeader` | address 16/600 with chevron, Orders button 44 high with icon and word on the right | S9x-01 |
| `LiveOrderHero` | reason 16, range Jakarta 56/60 −3.5%, `WaitScene` 390×246, then one 44 px row: what happens next + Follow | S9x-01 |
| `SearchTalk` | 350×56, radius 16: search 236 wide, ink Talk part 104 wide with a marigold mic | S9x-01 |
| `Shelf` | drawn packs standing on one plank (2 px ink edges, `#CDBC9F`) on `#F0E7D8`. With a live order: 104 high, plank 10, labels under it. New user: two 142 px shelves, plank 38 with the label on it. The whole bay is the target | S9x-01 |
| `DemoNotice` | "Demonstration. No help will be sent." full width; phone 36 high 15/600 white on ink; hub and dashboard ink on `#E8EEF7`, 44 and 36 high. Not dismissible. On every SOS surface | S9x-02, 03, 04, 08, 09, 11 |
| `CallButton` | first screen 350×104, radius 24, Jakarta 32/700, icon 38, marigold; in later steps 132×48 outline top right; while following 210×76 marigold. Demo opens a practice screen | S9x-02, 03 |
| `CallChoice` | three equal buttons 350×72, radius 20, 2 px ink, 20/700, gap 16 | S9x-02 |
| `SosItemRow` | AED 390×206 on `#DDEBE3`, art 188, Jakarta 44; others 390×108, art 92–100, name 20/700, plain description 16. Tapping goes on, so no extra button | S9x-02 |
| `PlaceConfirm` | map 390×268 with pin, accuracy circle to scale and scale bar; place 22/700; accuracy 16; "I’m somewhere else" 56; Send 350×80 marigold 24/700 | S9x-02 |
| `FollowLine` | you 22 px sky dot, hub person 132 px. Dashed outline until a person confirms, portrait after. Slack 3 px, taut 4.5 px. Stopped: 6×24 amber mark + "Held" | S9x-03 |
| `StayBlock` | "Stay on the phone with 112. Do what they tell you." 22/29/700 and "Don’t leave the person alone." 20/28. Fixed copy, no other advice | S9x-03 |
| `FollowDock` | Call 112 210×76 and Call hub 124×76, gap 16; Cancel request 48 high top right, underlined | S9x-03 |
| `SentenceForm` | Jakarta 26/46; filled words 700 ink with a 3 px sky underline, each one opens its own picker; linking words slate | S9x-04 |
| `TwoSites` | two hospital drawings on `#E7EDF4` joined by the Line; slack before sending; while moving a tall 390×406 scene, drone and rider Lines, handover state at both ends. Any time carries the word Estimate | S9x-04 |
| `RentCatalogue` | edge to edge colour blocks, no gaps, no borders: tent 390×182, crutches 178×244, BP and calculator 212×122, projector 206×194, tool kit 184×194; name 17/700, week price bold, day price slate | S9x-05 |
| `DateLine` | 7 columns × 50, rows 58; end days 46 px ink discs, 4 px ink Line through the days between, running off the edge at a week break; taken: hatch + struck number + words below; past: slate; today: word under it | S9x-05 |
| `PaySplit` | Pay today Jakarta 68/76; 6 px Line cut in proportion: ink = cost, leaf = comes back; amounts Jakarta 28/34; then the four lines and the rules | S9x-05 |
| `RentalHero` | 390×250 on `#E7EDF4`: days Jakarta 148/150, art 178; Line from start to return, 50 px a day, used part dotted, left part 5 px solid with day ticks | S9x-06 |
| `ExtendRow` | what you get 16, price button 108×56 outline | S9x-06 |
| `SlotRail` | 08–20, 29.2 px an hour; slots 58×60; chosen 58×84 ink; full = hatch + word; due time = amber dotted rule | S9x-06 |
| `RefundSteps` | leaf vertical Line, 28 px checks, step 20/700, time 16; sums under it | S9x-06 |
| `ProfileHead` | 390×166 leaf tint, name Jakarta 46, portrait 162 | S9x-07 |
| `OrdersList` | delivery = violet tint, time and Line; rental = object with a day Line; SOS = leaf sign on leaf tint, no price; finished rows 76–80 with a price | S9x-07 |

## Hub app
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `SosAlert` (tablet) | takes over the whole screen, rail hidden. Left 560 ink: seconds Jakarta 168, who and what 44/50, where 26, action 496×180 marigold 46/700, escalation Line 16 px a second to 30 s. Middle 326: art 200 + shelf codes Jakarta 76, drone and rider rows 172. Right 262: map | S9x-08 |
| `SosAlert` (phone) | art and seconds on leaf tint 250 high, ink below; action 358×128; "I can’t. Ring the next person" 358×64 | S9x-09 |
| `PickupSteps` | done steps 52–92 high with checks; the current step owns the title, a 390×312 camera frame and the marigold button 358×72; the last step is shown dashed | S9x-09 |
| `ConditionPhotos` | two 516×372 photos, radius 8, date stamps 16/600, ring and words on what changed | S9x-10 |
| `ConditionChoice` | Fine, Dirty, Missing, Damaged: four 252×104, radius 18, each says what happens next. Damaged and Missing always go to a second person | S9x-10 |
| Hub rail | sixth item "Rent" added between Stock and Rx | S9x-10 |

## Dashboard
| Component | Exact spec | Seen in |
| --- | --- | --- |
| `SosQueue` | 336 px; row 100, open row with its action 208; time since last progress Jakarta 24, amber after 90 s; only the stalled one gets the marigold button | S9x-11 |
| `SosMap` | 672×634, both routes, destination and person, labels with position age | S9x-11 |
| `ReserveTable` | per hub: free drone, free rider, checked kits as 9×16 marks + number; zero = amber dashed mark + "SOS reduced" | S9x-11 |
| `Overrides` | Pause, Return, Land: three 102×68 outline buttons under "Garud-3 flies itself". Each asks to confirm. No stick, no heading, no speed | S9x-11 |
| `UnitTimeline` | 12 units × 35 days, 23.4 px a day, rows 39; finished `#34486A`, with a customer `#5F789C`, booked = white outline, held = sky dashes, cleaning = blue hatch, repair = amber hatch + word, late = rose + words; today line behind the bars | S9x-12 |
| `DamageDecision` | 360 px: two photos 159×150, amount Jakarta 52, proportional Line, sums, who decided and when, reply deadline | S9x-12 |
| `OpsRail` | SOS first and Rentals after Hub planner; 14 items, gap 3 | S9x-11, 12 |
