# S7x-01 Talk to order: listening, cart filled, refusal

| | |
|---|---|
| App | Customer app (React Native, 390×844 phones; multi-phone frames are states side by side, 80 px apart) |
| Sprint / ticket | Sprint 7 · S7-FE-02 (API contract + acceptance criteria in `docs/tickets/<ticket>.md`) |
| Frame | 1330 × 844 px |
| States | listening, cart-filled, refusal |
| Design source | `docs/screens/html/S7x-01.html` |
| Reference picture | `docs/screens/reference/S7x-01.png` (2× scale) + one per state |
| Motion | S7-M1, S7-M2, S7-M3, S7-M4: spec in `docs/motion.md`, live preview in `docs/motion/preview-sprint7-8.html` |

**Notes:** Voice is a string on an ink ground, the order is a tray under it. Listening: live level only; the API returns `transcript` after sending, so no live words are drawn. Cart-filled: adding is instant with Undo for 6 s; Telmisartan ₹41 + 10 ORS × ₹21 = ₹251, delivery is added in the cart. Refusal: the pharmacist is the focus and the order is kept. Replies are silent by default because they can name a medicine. Not drawn: too noisy, no connection, too long, 5 s left.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Talk to order | 60 | 24 | 97 | 20 | Inter | 16 | 600 | #0E1B2C |
| Talk to order | 530 | 24 | 97 | 20 | Inter | 16 | 600 | #0E1B2C |
| Talk to order | 1000 | 24 | 97 | 20 | Inter | 16 | 600 | #0E1B2C |
| Silent | 333 | 25 | 37 | 17 | Inter | 14 | 400 | #4A5568 |
| Silent | 803 | 25 | 37 | 17 | Inter | 14 | 400 | #4A5568 |
| Silent | 1273 | 25 | 37 | 17 | Inter | 14 | 400 | #4A5568 |
| “my dad’s BP tablets, same as last month” | 628 | 73 | 212 | 41 | Inter | 15 | 400 | #4A5568 |
| Tell me what | 20 | 74 | 239 | 53 | Jakarta | 42 | 700 | #0E1B2C |
| “can I take 2 of these if my headache is bad?” | 1092 | 76 | 218 | 44 | Inter | 17 | 600 | #0E1B2C |
| you need | 20 | 120 | 182 | 53 | Jakarta | 42 | 700 | #0E1B2C |
| Added the same strip as your order on 25 Jan. | 490 | 127 | 250 | 41 | Inter | 15 | 400 | #4A5568 |
| That’s one for | 960 | 146 | 266 | 53 | Jakarta | 42 | 700 | #0E1B2C |
| Try “my dad’s BP tablets, same as last month”. | 20 | 188 | 256 | 44 | Inter | 16 | 400 | #4A5568 |
| “and 2 packs of ORS” | 642 | 190 | 198 | 23 | Inter | 19 | 600 | #0E1B2C |
| a pharmacist | 960 | 192 | 253 | 53 | Jakarta | 42 | 700 | #0E1B2C |
| Two packs added. Anything else? | 490 | 223 | 224 | 65 | Jakarta | 26 | 700 | #0E1B2C |
| I can’t advise on doses or symptoms. | 960 | 254 | 281 | 20 | Inter | 16 | 400 | #4A5568 |
| Kavya can. | 960 | 278 | 83 | 20 | Inter | 16 | 400 | #4A5568 |
| Hold to add more | 490 | 325 | 124 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Your order | 490 | 413 | 97 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Telmisartan 40 mg | 568 | 458 | 156 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹41 | 808 | 478 | 32 | 20 | Inter | 17 | 700 | #0E1B2C |
| 30 tablets. Uses your | 568 | 481 | 141 | 17 | Inter | 14 | 400 | #4A5568 |
| approved prescription | 568 | 501 | 146 | 17 | Inter | 14 | 400 | #4A5568 |
| Listening | 134 | 532 | 88 | 24 | Inter | 20 | 600 | #E8EEF7 |
| 0:04 | 232 | 532 | 44 | 24 | Inter | 20 | 400 | #9FB0C7 |
| Kavya J., pharmacist | 960 | 535 | 205 | 24 | Inter | 20 | 700 | #0E1B2C |
| ₹210 | 797 | 558 | 43 | 20 | Inter | 17 | 700 | #0E1B2C |
| ORS sachets | 568 | 560 | 105 | 20 | Inter | 17 | 700 | #0E1B2C |
| Usually replies in 5 min | 960 | 564 | 174 | 20 | Inter | 16 | 400 | #4A5568 |
| 2 packs, 10 sachets | 568 | 583 | 130 | 17 | Inter | 14 | 400 | #4A5568 |
| Undo | 804 | 584 | 36 | 17 | Inter | 14 | 600 | #1659D6 |
| Ask Kavya | 1107 | 622 | 88 | 20 | Inter | 17 | 700 | #FFFFFF |
| ₹251 | 777 | 655 | 63 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| Items | 490 | 666 | 41 | 20 | Inter | 16 | 400 | #0E1B2C |
| Delivery is added in your cart. You pay there. | 490 | 693 | 297 | 17 | Inter | 14 | 400 | #4A5568 |
| Let go to send | 137 | 700 | 116 | 20 | Inter | 17 | 600 | #E8EEF7 |
| 2 items kept in your order | 1060 | 700 | 181 | 19 | Inter | 15 | 400 | #0E1B2C |
| View | 1274 | 700 | 36 | 19 | Inter | 15 | 600 | #1659D6 |
| Up to 30 seconds. The recording is deleted | 52 | 725 | 286 | 17 | Inter | 14 | 400 | #9FB0C7 |
| once it becomes text. | 124 | 745 | 142 | 17 | Inter | 14 | 400 | #9FB0C7 |
| View cart, ₹251 | 602 | 774 | 127 | 20 | Inter | 17 | 700 | #0E1B2C |
| Hold to add more | 960 | 777 | 124 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Tap instead of hold | 20 | 796 | 138 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Type instead | 277 | 796 | 93 | 19 | Inter | 15 | 600 | #E8EEF7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius | Padding t/r/b/l |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Talk to orderSilent Tell me whatyou need | 0 | 0 | 1330 | 844 | #EFEAE1 | – | 0px | 0/0/0/0 |
| Listening | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Two items added | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| A question for a pharmacist | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px | 0/0/0/0 |
| Listening0:04 Let go to send Up to 30 se | 0 | 268 | 390 | 576 | #0E1B2C | – | 0px | 0/0/0/0 |
| Hold to add more | 470 | 308 | 390 | 84 | #0E1B2C | – | 0px | 0/0/0/0 |
| Hold to talk | 784 | 322 | 56 | 56 | #FAF8F4 | – | 50% | 0/0/0/0 |
| – | 470 | 392 | 390 | 452 | #FFFFFF | – | 0px | 0/0/0/0 |
| – | 114 | 539 | 10 | 10 | #FF6B6E | – | 5px | 0/0/0/0 |
| Recording. Let go to send | 151 | 594 | 88 | 88 | #FF9F1C | – | 50% | 0/0/0/0 |
| Ask Kavya | 960 | 604 | 350 | 56 | #0B7A5A | – | 16px | 0/0/0/0 |
| View cart, ₹251 | 490 | 756 | 350 | 56 | #FF9F1C | – | 16px | 0/0/0/0 |
| Hold to add more | 940 | 760 | 390 | 84 | #0E1B2C | – | 0px | 0/0/0/0 |
| Hold to talk | 1254 | 774 | 56 | 56 | #FAF8F4 | – | 50% | 0/0/0/0 |

## Done when

- `npm run visual -- --id S7x-01` passes for every state.
- Built from tokens and components only (COMPONENTS-SPRINT7.md and earlier).
- Motion matches docs/motion.md and the live preview (timings, easing), and reduced motion works.
