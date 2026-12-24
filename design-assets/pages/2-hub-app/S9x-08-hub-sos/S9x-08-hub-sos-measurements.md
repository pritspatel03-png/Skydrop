# S9x-08 Hub tablet: SOS alarm

| | |
|---|---|
| App | Hub app, tablet (1194×834) |
| Ticket | S9-FE-06 |
| States | default |
| Design source | `docs/screens/html/S9x-08.html` |
| Reference | `docs/screens/reference/S9x-08.png` (2×) |
| Motion | S9-M8: `docs/motion.md`, live in `docs/motion/preview-sprint9.html` |

**Notes:** Frozen at 11:42:17, 9 s after the request. Drone and rider are already assigned; the person takes ownership with one tap. Copy says "asks for", because the person who sends the request is often not the patient. Two AEDs are needed because both vehicles carry one. Battery reserve is 25% until the owner decides. The alarm repeats until someone taps; 15 s and 30 s steps are on the Line.

## Data this screen needs

- request: id, sent_at, item, caller_first_name, place_label, accuracy_m, call_status
- server_time
- kits[]: shelf, checked_at, item
- assigned_drone: name, pad, battery_pct, predicted_landing_pct
- assigned_rider: name, status
- escalation steps[]: after_s, target
- POST /sos/requests/:id/ack

If the real API cannot give one of these, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. | 440 | 11 | 313 | 21 | Inter | 18 | 600 | #0E1B2C |
| Then take both AEDs | 584 | 68 | 267 | 35 | Jakarta | 28 | 700 | #0E1B2C |
| SOS-0031 | 100 | 81 | 109 | 26 | Inter | 22 | 700 | #FFFFFF |
| 9 s | 26 | 104 | 192 | 211 | Jakarta | 168 | 700 | #FFFFFF |
| You | 1137 | 110 | 33 | 21 | Inter | 18 | 600 | #0E1B2C |
| S1 | 792 | 120 | 77 | 96 | Jakarta | 76 | 700 | #0E1B2C |
| S2 | 792 | 198 | 92 | 96 | Jakarta | 76 | 700 | #0E1B2C |
| since the request | 290 | 208 | 163 | 24 | Inter | 20 | 400 | #E8EEF7 |
| at 11:42:08 | 290 | 236 | 112 | 24 | Inter | 20 | 400 | #E8EEF7 |
| Shelves by the front door, packed and checked this morning. | 584 | 310 | 287 | 47 | Inter | 18 | 400 | #0E1B2C |
| Meena asks for an AED | 32 | 311 | 458 | 56 | Jakarta | 44 | 700 | #FFFFFF |
| Law Garden, Ellisbridge | 32 | 375 | 296 | 31 | Inter | 26 | 600 | #FFFFFF |
| Garud-3, pad 1 | 696 | 394 | 157 | 26 | Inter | 22 | 700 | #0E1B2C |
| Someone there is calling 112. GPS is within 12 m. | 32 | 414 | 433 | 23 | Inter | 19 | 400 | #E8EEF7 |
| 1.1 km | 1115 | 423 | 48 | 20 | Inter | 17 | 600 | #0E1B2C |
| 88% charged. Lands back with more than 25%. | 696 | 425 | 211 | 44 | Inter | 17 | 400 | #0E1B2C |
| Ready, gets S1 | 726 | 501 | 119 | 20 | Inter | 17 | 600 | #0B7A5A |
| I’ve got this | 156 | 517 | 247 | 58 | Jakarta | 46 | 700 | #0E1B2C |
| Imran, at the bench | 696 | 566 | 207 | 26 | Inter | 22 | 700 | #0E1B2C |
| Asha, Navrangpura hub | 166 | 579 | 228 | 24 | Inter | 20 | 600 | #0E1B2C |
| Rides straight to Meena. | 696 | 597 | 194 | 20 | Inter | 17 | 400 | #0E1B2C |
| Ready, gets S2 | 726 | 673 | 122 | 20 | Inter | 17 | 600 | #0B7A5A |
| Meena | 967 | 712 | 59 | 21 | Inter | 18 | 600 | #0E1B2C |
| 15 s, every device | 208 | 716 | 143 | 20 | Inter | 17 | 400 | #E8EEF7 |
| 30 s, supervisor | 400 | 716 | 130 | 20 | Inter | 17 | 400 | #E8EEF7 |
| Both are assigned already. The drone plans its own flight once S1 is loaded. | 584 | 736 | 318 | 47 | Inter | 18 | 400 | #0E1B2C |
| in this hub | 239 | 740 | 83 | 20 | Inter | 17 | 400 | #E8EEF7 |
| and Satellite hub | 397 | 740 | 134 | 20 | Inter | 17 | 400 | #E8EEF7 |
| East gate | 1061 | 783 | 76 | 20 | Inter | 17 | 600 | #0E1B2C |
| The alarm repeats until someone taps. | 32 | 788 | 308 | 20 | Inter | 17 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Demonstration. No help will be sent. SOS | 0 | 0 | 1194 | 834 | #FAF8F4 | – | 0px |
| Demonstration. No help will be sent. | 0 | 0 | 1194 | 44 | #E8EEF7 | – | 0px |
| – | 0 | 44 | 560 | 790 | #0E1B2C | – | 0px |
| Garud-3, pad 188% charged. Lands back wi | 584 | 376 | 326 | 172 | – | 1px solid #E6DFD3 | 0px |
| I’ve got thisAsha, Navrangpura hub | 32 | 472 | 496 | 180 | #FF9F1C | – | 32px |
| Imran, at the benchRides straight to Mee | 584 | 548 | 326 | 172 | – | 1px solid #E6DFD3 | 0px |
