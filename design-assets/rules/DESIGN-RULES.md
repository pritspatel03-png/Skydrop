# SkyDrop design rules (Sprints 7–8 and the infrastructure dashboard)

The drawn screens win over this page. Where a size here differs from docs/screens/TOKENS.md or a component file, use those.

## 2. Point of view: "The Line"

SkyDrop's job is to join a medicine to a person across a city. So every screen is built around one line: the path between where something is and where it must go.

Ahmedabad knows this line. It is the kite string. **Taut means moving. Slack means waiting. A break means stopped.** A drone flies a clean line; a bike follows a cornered one. Voice plucks it. Battery tightens it. Expiry shortens it. A diamond kite rides it for drones, a circle for bikes.

The Line is never decoration. Its length, shape, position or tension must always encode something true: distance, time, charge or sound. If a screen has no such fact, it has no Line.

Around it, stay calm: cream paper, ink type, large plain numbers, few boxes, one marigold action. Medicines are drawn as real objects (strips, bottles, pens), because people recognise packs faster than words. At night the same Line glows over a dark, quiet city.

The feeling: precise like an instrument, warm like a neighbourhood pharmacy.

## 3. Anti-slop list

A published frontend prompt guide says models drift to safe, average choices. It warns against default fonts, purple gradients and predictable layouts, and favours one strong colour, atmosphere and a single orchestrated moment. It also lists Inter as overused. Our fonts are fixed, so our distinction must come from scale, composition and drawing.

| Banned | Do instead |
| --- | --- |
| Border + radius + padding around every group | Separate by space first, then a hairline, then a tone change. A box only for: a thing you can pick up (sheet, dialog), a thing you can select, or a photo |
| Cards inside cards | One surface level per region |
| Row of 3–4 equal KPI tiles | One number at 2–3× size in a sentence; others as a small aligned table |
| Tinted paragraph boxes for advice | Make it the heading and the button: "Call before dispatch" |
| Pills for facts | Plain text with tabular numbers. Capsule = tappable, or one status word per row |
| Everything 600–800 weight | Bold for one thing per region. Size and position do the rest |
| Equal chips for normal and abnormal | Normal is quiet text. Only exceptions get colour |
| Icon in a tinted rounded square | A drawn object at 48–120 px, or no icon |
| Text glyphs and emoji (▾ ◆ ● ❄ 🔒 ✓) | Drawn SVG from one icon set |
| Purple gradients, glows, glass, blobs, sparkles for AI | Flat violet, only for drones. For AI, show evidence and source |
| Content at the top, void below | Compose the full canvas: anchor the hero, dock the action, use real density |
| Centred icon + title + paragraph empty state | Show the real layout as a quiet outline with the next action |
| Data shown twice (table + chart) | Put the bar inside the table row |
| Everything fades up in a stagger | One moment per screen; repeat visits get none |
| Fake precision, lorem data, impossible totals | One seeded dataset, computed values, one "today" |
| Same phone layout stretched to tablet | Different composition per surface |

**Slop test before hand-off:** (1) Blur to 20 px: is there one clear focal shape? (2) Hide the logo: could this be a banking app? If yes, redo. (3) Count bordered boxes: phone ≤ 3, tablet ≤ 4, dashboard ≤ 3 including the inspector. (4) Count marigold fills: one per screen, excluding the hub nav's active item. (5) Turn it grey: does status still read?

---

### 4.3 Colour
- **Ratio on cream:** about 80% cream/white, 14% ink, 5% mode or status, 1% marigold.
- **Marigold = your next action.** Exceptions already in the system: live voice, forecast highlights, demand scale. Do not add more. It is 1.94:1 on cream, so never use it for text or thin lines there.
- **Violet = drones only.** On cream use `#5B4BD6` for text (5.79:1); `#7C6CF2` is 3.75:1, shapes and large text only.
- **Dark panels:** `#111C2E` on `#0A1320` is only 1.09:1. The tone step alone barely shows, which is why every panel got a border. Use hairlines at region edges only, and put the hero straight on the page colour.
- In air traffic displays, an FAA study found that colour palettes not planned for layered data can hurt legibility and salience; another FAA report notes that colour helps workload but can also harm performance when used inconsistently. For us: base map in three close navy tones, no saturation. Then planned (dim) → live (bright) → exception (brightest, plus shape and word).
- Allow at most two saturated hues on a map at rest.

### 4.4 Depth
"Altitude" is our depth idea: things rise only when they are live or held.
- **Ground:** page and map. No shadow.
- **Low:** sheets and inspectors. Phone `0 -8 32 rgba(14,27,44,.10)`; dark uses a 1 px top highlight `rgba(232,238,247,.06)`.
- **In flight:** the moving drone only. Its shadow separates from it as it climbs: 2 px on the pad, 14 px and softer in cruise. A real, cheap 3D cue.
- No glows. No blur behind text.
- Concentric radii: inner radius = outer − padding. Do not use 20 everywhere: photos 8, controls 14–16, sheets 28, full-bleed 0.

### 4.5 Illustration and icons
Draw one small set, shared by all surfaces: **strip, bottle, sachet, injection pen, insulated box, ice pack, carry bag, locker, hub roof, drone (top and side), bike rider.**
- Flat ink outline 2 px, one tone fill, one highlight. Same 30° light, same corner logic. Sizes 48, 96, 200.
- Neutral packs with our label area. No real brand art, no pill colours that imply a certain product.
- **Never use a pack drawing as identification.** Name and strength always sit beside it.
- The drone always comes from the same diamond as the logo.
- Icons: lucide, 2 px. Label every hub icon (already done). Ops rail has nine unlabelled icons: add labels on hover/focus **and** an expandable 200 px rail.

### 6.1 Principles
1. **Motion follows tension.** Things pull taut, go slack or land. Nothing floats, wobbles or shimmers for show.
2. **Springs for movement, curves for colour.** Material separates spatial springs (position, size) from effects springs (colour, opacity), and lets only the first overshoot.
3. **No bounce by default.** Apple's talk treats zero bounce as the general-purpose choice. It describes about 15% as brisk, about 30% as clearly bouncy, and advises care above 0.4. This is a medicine app: stay at 0–0.22, plus one exception for the Line.
4. **Interruptible.** Springs keep velocity when a gesture hands over. Never lock input during motion.
5. **Frequency decides.** Seen 50 times a day = none or under 150 ms. Emil Kowalski advises staying mostly under 300 ms and dropping motion from often-repeated keyboard actions.
6. **One moment per screen, once per event.** Not replayed on return.

### 6.5 Choreography
- **Order:** cause → Line → object → number → action. The person sees why before what.
- Stagger 30 ms, at most 5 items, total 150 ms. Then everything appears at once.
- Overlap steps by about 40%. Do not queue them end to end.
- Things leave towards where they went: cart, other hub, bike.
- Numbers change with a short vertical roll of **changed digits only** (150 ms). No counting from 0: it shows false values on the way. For risk and money, cross-fade.
- Never delay data for an animation. If data arrives late, skip the animation.
- Loops only for live things (listening, flying). They stop off-screen.

### 6.6 Haptics and sound
| Event | Haptic (`expo-haptics`) | Sound |
| --- | --- | --- |
| Mic press / release | Impact light / selection | None while recording (it would be captured) |
| Item lands in order | Impact light, at contact frame | None |
| Drone lifts off | Impact soft, once | None by default |
| Batch action, box confirmed | Notification success | Hub: optional 120 ms soft tick, volume setting |
| Past date, cannot continue | Notification warning | None |
| Real error | Notification error | Hub: two low tones |
| Dashboard | – | Only for a new exception, off by default |

One haptic per event, fired at the visual contact, not at the start. Sound never carries meaning alone. Hub staff in noise or gloves need the visual state first.

### 6.7 Reduced motion
- Replace travel, scale, morph, sag and parallax with the final state plus a 150 ms fade. In Reanimated leave `reduceMotion` at System, its documented default. On web use `prefers-reduced-motion`, as Kowalski also recommends.
- Mic level becomes a five-step level bar updated at most 4 times a second, plus the word "Listening".
- Drone position still updates, in steps every 1 s, no glide. Haptics stay.
- State must never exist only in motion: slack or taut always has words ("Waiting", "On the way").

### 6.8 Performance limits
- Kowalski's rule for smooth web motion: animate transform and opacity. SVG `stroke-dashoffset` and path morphs repaint, so use them on at most 2 paths at once and under 700 ms.
- Budget: 16.7 ms a frame at 60 Hz, 8.3 ms at 120 Hz. Test on a mid-range Android phone in a release build.
- Mic: sample every 50 ms, smooth in a worklet, no React state per sample. Draw the Line as one path with 48 points or fewer (Skia if SVG drops frames).
- Collapse rows with layout transitions, not animated `height`.
- Maps: at most 30 updates a second for markers. Animate hexes with a GPU attribute or one opacity, never 120 DOM nodes.
- No animated blur, shadow or filter. Fake the drone shadow with a second element.
- Pause everything when the tab or app is hidden.
- Dashboard: CSS and WAAPI only (existing project rule). Use precomputed `linear()` easings if a spring is needed.

