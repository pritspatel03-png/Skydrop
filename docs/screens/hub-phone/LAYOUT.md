# Hub app on phones: layout rules and components

The hub app is **one app with two layouts**. Same screens, data, API calls, logic and tests; only the layout changes.

| Window width | Layout |
| --- | --- |
| ≥ 900 dp (tablet landscape) | **Tablet:** left nav rail and multi-column (the existing H01–H02, S3x, S4x and S5x hub designs) |
| < 900 dp (phones, small or portrait tablets) | **Phone:** bottom tab bar and single column (these HM designs). Above 600 dp, centre the content with a max width of 600 |

- Use `useWindowDimensions()` and one hook, `useHubLayout()`, that returns `'tablet' | 'phone'`. It updates on rotation and split screen.
- Screen components pick a layout component (`<BoardTablet/>` / `<BoardPhone/>`). Business logic lives in shared hooks (`useBoard()`, `usePack()`, …) so nothing is duplicated.
- The phone layout allows portrait and landscape; landscape phones still use the phone layout.

## Phone components (new)

| Component | Exact spec | Seen in |
| --- | --- | --- |
| `HubTabBar` | h80 (+ safe area), ink `#0E1B2C`, 5 equal tabs: Orders, Pack, Load, Stock, Rx. Icon 22 in a 56×32 pill (active: marigold pill, ink icon); label 12 (active 800 marigold, else 600 `#E8EEF7`). Badge 20 h, rose, white 11/800, at the pill's top right. Rx tab only for pharmacists | all |
| `HubTopBar` | padding 14/16/10; optional back 48×48 radius 14, 2 px ink border; title Jakarta 24/30 800 (ellipsis); sub 14 slate; right slot (status chip / button) | all |
| `StatusSegments` | grid of 4 (3 for Rx), gap 6; each h60 radius 14, 2 px border; selected = ink fill, white text; count 22/800 tabular, label 12/600 | HM-02, HM-08 |
| `OrderCardPhone` | radius 18, padding 14, 2 px `#D9D3C8` (new: 3 px marigold + `#FFF8EB`); id 20/700 + tag (NEW marigold / PRIORITY rose); line 16; chips; actions grid `1fr 120px`, h56 | HM-02 |
| `PhoneBigButton` | h56 radius 16: primary marigold 17/700 ink; secondary white + 2 px ink 16/700; disabled `#EFEAE1` slate | all |
| `PhoneToast` | 16 px from the sides, 96 px from the bottom (above the tab bar), h52 radius 16, ink | HM-02, HM-07 |
| `PickRow` | min h60 radius 14; done: leaf.tint + 30 px leaf check; to-do: 2 px sky border + empty box; shelf badge ink h30 radius 8 white 14/800 | HM-04 |
| `WeightBar` | sticky card above the actions: radius 18, 2 px border; value Jakarta 30/800; "✓ Weight OK" chip leaf. Error: 3 px rose border, value rose 40/800, keypad 3×4 keys h54 radius 12 | HM-04 |
| `ScanView` | camera h330 radius 20, marigold corner frame 200 with a scan line; "Type code" outline button | HM-05 |
| `LoadSteps` | 4 steps, 26 px circles (done leaf.tint ✓, current marigold, next `#EFEAE1`) | HM-05 |
| `StockCard` | radius 16, 2 px border (selected sky + sky.tint), checkbox 28, name 17/700, risk tag, meta 14 slate with bold "N left", AI line 14/600 violet | HM-06 |
| `SelectionBarPhone` | ink radius 16 above the tab bar; text 15/600 white; button h48 marigold | HM-06 |
| `RxPhoto` | h300 radius 16; zoom/rotate/full-screen buttons 48 square; collapses on scroll (HM-M4) | HM-08 |
| `ExtractedLinePhone` | radius 16, padding 10/12; raw text 13 italic; field h50 + qty 64×50; low confidence = amber 3 px | HM-08 |
| `StickyActions` | white bar with a top border, padding 8/16/12; grid `1fr 1fr 1.4fr` (Rx) or `1fr 130px` (Pack) | HM-04, HM-08 |

All colours, fonts and radii are tokens from `docs/screens/TOKENS.md`. English only.
