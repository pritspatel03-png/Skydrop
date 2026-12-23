# Motion on the redrawn pages

The motion ids stay the same as in docs/motion.md. Where this page and an older row disagree on timing or look, this page wins.

## Customer app

| Page | Motion ids from docs/motion.md | How they behave in the new design |
| --- | --- | --- |
| RC-01 Welcome | 1, 3, 4, 7, S1-M6 | S1-M6: the logo settles (`spring.settle`), then the Line draws from hub to home in `moment` 700 ms with `ease.enter`; drone and rider then stand still. Welcome to phone: the city zooms to the hub roof (`travel` 400 ms, `ease.move`); phone to code: it pans along the Line to the home. Wrong code (4): no shake; the six lines turn rose in `quick` 150 ms, error haptic. 3: `spring.tap` |
| RC-02 Place | 1, 2, 3, 9, S4-M8 | Tap a place: its marker grows with `spring.settle`, the dotted walk redraws in `base` 240 ms (`ease.enter`). Unavailable place: the hatch fades in (`ease.fade` 150 ms) before the reason. Move the pin: the blue pin stays, the grey pin travels the 430 m Line in `travel` 400 ms (`ease.move`), lands with `spring.land` |
| RC-03 Shop | 1, 3, 9, S1-M1, S1-M2, S1-M3 | Results replace each other in 150 ms (`ease.fade`), no stagger while typing. Add: the pack leaves the shelf for the cart bar with `spring.land`, light haptic at contact. Loading keeps the empty plank, no shimmer |
| RC-04 Cart | 1, 3, 6, S1-M2, S1-M4, S5-M5 | 6: the meter moves in `base` 240 ms (`ease.move`). Over the limit: the string goes loose with `spring.line`, the parcel comes down in 240 ms (`ease.exit`), then the title changes; taking one out plays it backwards. S5-M5: the scene cross-fades in 150 ms (`ease.fade`). Changed digits roll, totals never count up |
| RC-05 Prescription | 1, 2, 3, S5-M2, S5-M3, S5-M4 | S5-M2: the reading line moves down once per line that is really read, `linear`, and never loops back. S5-M3: each Line runs from handwriting to name, 240 ms (`ease.enter`), 30 ms apart; the amber dots fade in last. S5-M4: no banner; price and total cross-fade in 150 ms (`ease.fade`) |
| RC-06 Checkout | 1, 3, 7, S5-M1 | S5-M1: the Line hangs loose and one dot travels it, 1,200 ms `linear`, only while waiting. On `paid`: it goes tight with `spring.line`, success haptic, then tracking opens (`travel` 400 ms, `ease.move`). Declined: the amber mark appears in 150 ms (`ease.fade`), error haptic, no shake |
| RC-07 Tracking | 1, 2, 5, 10, S2-M1, S2-M2, S2-M3, S2-M6, S4-M8, S4-M9, S5-M6 | 5 and S2-M3: position `linear` between updates, no ring. The passed part of the Line turns to dots. Time: changed digits roll in 150 ms. S4-M9: the violet Line fades (`ease.fade`), the yellow one draws along the road in `travel` 400 ms (`ease.enter`). Why sheet: `spring.sheet`; the old range is there first, then the slack part and the new range draw in 400 ms |
| RC-08 Collect | 1, 3, 7, S2-M4, S2-M5 | S2-M4: the code fades in at 150 ms (`ease.fade`), no scale; brightness rises. Door open: the picture cross-fades on the real event, success haptic. S2-M5: stars fill 30 ms apart with `spring.tap`; the words follow in 150 ms |
| RC-09 Account | 1, 3, S1-M5 | S1-M5: when the network goes, the Line parts once with `spring.line` and stays; nothing loops. Back online: it joins again in `base` 240 ms (`ease.enter`), then the last screen returns. Keep bars and walks do not animate |

Reduce motion: every item becomes its final state with one 150 ms fade. Haptics stay. The words on each screen already say the state.

## Hub app

Uses the shared motion tokens from docs/screens/TOKENS.md, the same as the customer app and the dashboard. Reduce motion: final state with one 150 ms fade.

| Page | Motion ids from docs/motion.md | How they behave in the new design |
| --- | --- | --- |
| RH-01-Login | 1, 3, 4 | A typed digit appears at once. When the number is accepted it folds into the done line (240 ms `ease.move`) and the code boxes fade in (150 ms `ease.fade`). Wrong code: the six boxes shake once (motion 4) |
| RH-02-Orders | 3, S3-M1, S3-M2, S3-M3 | A new order enters at its place in time, not at the top: rows below move down (240 ms `ease.enter`) and the row holds a marigold edge for two 600 ms pulses (`ease.fade`). Accept: the row goes from white to cream (150 ms `ease.fade`). Once a minute the ink part gets shorter (240 ms `ease.move`) and the number changes with a 150 ms fade (`ease.fade`). A lead order overtaken by a priority one swaps places (240 ms `ease.move`). Cancelled: the word shows for 2 s, then the row closes |
| RH-03-Reject | 2, 3 | Fade and scale 0.96 to 1 (240 ms `ease.move`). Changing the reason changes the right side with a 150 ms fade (`ease.fade`). The order row leaves the board only after the server confirms |
| RH-04-Quiet | S1-M5 | The ink band slides down (240 ms `ease.move`). The Line ends at the mark; nothing blinks. Back online: the Line reaches the router (240 ms `ease.move`), the band turns leaf for 2 s and leaves |
| RH-05-Pack | 3, S3-M4, S3-M5 | Tick: the item drops into its cut-out (240 ms `ease.enter`) with a light haptic. New weight: the mark slides along the line (240 ms `ease.move`), never from zero. Too heavy: the scale display shakes once (motion 4 values) and the band opens (240 ms `ease.move`). Right weight: ground turns leaf tint (150 ms `ease.fade`) and Packed wakes up |
| RH-06-LoadScan | 3, S3-M6, S3-M8 | On a read the corners move 8 px inwards (150 ms `ease.fade`). Wrong box: ground and numbers change in one 150 ms fade (`ease.fade`), the rose mark pops once (motion 7), error haptic. No looping scan line in this state |
| RH-07-Launched | 3, 7, S3-M7 | Plays once on the real `in_flight` event: the drone rises from the pad (600 ms `ease.enter`), its shadow fades, the Line follows. Later opens show the final picture |
| RH-08-Stock | 3, 9, S4-M1, S4-M2, S4-M3 | Choosing a row changes the panel (150 ms `ease.fade`). Tick: row ground to white (150 ms `ease.fade`), the count in the button changes. Saved count: the day line moves to its new length (240 ms `ease.move`) |
| RH-09-Restock | 1, 3, S4-M4 | Stepper digits change in 150 ms. Sent: the request appears on top of Already sent (240 ms `ease.move`). Status change: the line extends to the next stop (240 ms `ease.move`) |
| RH-10-RxQueue | 3, 9, S5-M7 | A new prescription enters at its sorted place (240 ms `ease.move`). The large photo never swaps while someone looks at it; a new first item waits in the list |
| RH-11-RxReview | 3, S5-M7 | The uncertain line opens on load without moving afterwards; its frame pulses twice, 600 ms each (`ease.fade`). An answer closes it (240 ms `ease.move`) and the next uncertain line opens. Approved: stamp 1.2 to 1 once |
| RH-12-PhoneOrders | 1, 2, 3, 4, S3-M1, S3-M2, HM-M1, HM-M2, HM-M3 | As tablet. The sheet uses `spring.sheet`. The hero swaps with the next order by a 150 ms fade |
| RH-13-PhonePackLoad | 1, 3, S3-M4 to S3-M8, HM-M5 | Scan loop only while the camera is live and nothing is read; a still line with reduce motion. Match: corners turn leaf (150 ms `ease.fade`), then the latch step |
| RH-14-PhoneStockRx | 1, 2, 3, S4-M1 to S4-M4, S5-M7, HM-M4, HM-M5 | Photo moves to the next open line (240 ms `ease.move`) |

## Ops dashboard

| Page | Motion ids from docs/motion.md | How they behave in the new design |
| --- | --- | --- |
| RO-01 | 1, 3 | The scene is still. Page change is one 150 ms fade (`ease.fade`). Wrong code: the message fades in, the boxes do not shake on the web |
| RO-02 | 5, 10, S2-M3, S2-M8, S4-M7 | Markers glide 1 s `linear` between positions and turn to their heading. No pulse rings. An arrival dot moves along its bar (240 ms `ease.move`). A late order travels to the top row (`spring.settle`) |
| RO-03 | 8, S4-M6 | Sheet slides in 240 ms (`ease.enter`). After confirming: violet routes fade to 25% as each drone finishes, not at once; bike routes draw in 450 ms; the switch changes only after the server says yes |
| RO-04 | S5-M6, S5-M9, S7-M5 | Charge moves on real updates (400 ms `ease.move`). At 78% the slack Line goes taut (`spring.line`). Choosing another way moves the row tint 150 ms |
| RO-05 | S3-M9, S3-M11 | Play steps one hour a second, cells cross-fade 300 ms. Any touch pauses |
| RO-06 | S3-M10, S3-M11 | First load only: ranges fade in 150 ms, then counted dots. A new hour drops one dot (`spring.land`) |
| RO-07 | S3-M11, 9 | Run again: the leaf Line grows to each finished step (240 ms). On success dashed ranges become solid (150 ms) |
| RO-08 | S4-M5 | Sort moves rows (`spring.settle`). Lines do not grow on repeat visits |
| RO-09 | S5-M8, S5-M9 | The day grows at the now line. Confirm opens under the three buttons (240 ms). No shake on an empty reason; focus moves to the field |
| RO-10 | S5-M10 | Filter change: dots cross-fade 150 ms. No falling dots |
| RO-11 | S6-M7 | First view: signal steps appear left to right in 450 ms (`ease.enter`). Choosing a day changes them in 150 ms |
| RO-12 | S6-M8 | Choosing a claim cross-fades the slide 150 ms. Export: spinner, then a toast for 4 s |
| RO-13 | S6-M4, S6-M5, S6-M6 | The marker moves along the scene Line `linear` with the event stream. Reset ticks appear in order (150 ms each) |

Reduce motion: every item becomes its final state with one 150 ms fade. Markers update once a second without gliding.
