## Hub app phone motions (add this section to docs/motion.md)

| # | Moment | Where | Spec | How to build |
| --- | --- | --- | --- | --- |
| HM-M1 | Tab switch | Hub phone bottom bar | Active pill slides to the new tab (200 ms standard); content cross-fades 150 ms. No slide between tabs | Reanimated shared value on the pill x |
| HM-M2 | Bottom sheets | Reject, Update stock (phone) | Sheet rises with the standard spring (#2); backdrop fades to 45%; drag down to close; keyboard pushes the sheet up | #2 sheet |
| HM-M3 | Status segments | Order board (phone) | Tapping New/Packing/Ready/In flight: selected segment fills ink (150 ms); the list slides 16 px in the direction of travel + fade (200 ms). Counts roll (S2-M1). A new order bumps the New count (Pop) and pops a toast above the tab bar | RollingNumber; layout animation |
| HM-M4 | Rx photo collapse | Rx review (phone) | Scrolling the medicine list shrinks the photo from 300 px to 0 (follows the finger) and shows a "Photo" button in the header; tapping it brings the photo back (250 ms). Pinch to zoom in full screen | Reanimated scroll handler |
| HM-M5 | Sticky action bar | Pack, Rx review (phone) | The bottom action bar stays fixed; when its main button becomes enabled it fades from grey to marigold (150 ms) with a light haptic | Animated colour |

All tablet motions (S3, S4-M1–M4, S5-M7) also run on the phone layout unchanged. Reduce motion: no slides or collapse animation (photo toggles instantly), 150 ms fades only.
