# RC-05 Prescription

| | |
|---|---|
| App | Customer app, 390×844 phones, states side by side, 80 px apart |
| Tickets it restyles | S5-FE-04, S5-FE-11 |
| Replaces designs | S5x-02, S5x-03 |
| States | needed, reading, read, approved, need-info |
| Design source | `docs/screens/html/RC-05.html` |
| Reference | `docs/screens/reference/RC-05.png` (2×) |

**Notes:** Intent: calm, honest reading; a pharmacist decides. States: needed, reading, read, approved, need-info. The app reads names and quantities only; it shows no doses and gives no advice. Line 4 is crossed out on the page: the app says it cannot read it, Kavya sees that it is crossed out. Generic ₹41 or brand ₹186 is the customer's choice, both approved; bars are to scale. ₹41 + ₹32 + ₹98 = ₹171, ₹145 less than ₹316 with the brand. These five states are the first time this prescription was used (before the 26 Dec order), so no date is shown. All prescription pages are drawn samples and stamped. Pantoprazole ₹98 and brand Telmisartan ₹186 come from the Sprint 5 pages.

## Drawings on this page

- needed: `prescription-photo-scene`, `strip`, `tablet-strip-15`
- reading: `prescription-page`
- read: `prescription-page`
- approved: `pharmacist-counter`
- need-info: `prescription-page`, `pharmacist-counter`

Files are in `docs/art/illustrations/`.

## Data the older tickets do not return

- upload progress event and lines_read while parsing
- parse lines[]: image bounding box, readable (boolean)
- customer prescription items[]: price_paise for brand and generic, both product ids
- line outcome: approved | left_out with a reason chosen from a list
- generic choice endpoint
- valid_until
- need-info reason code and the missing region

Use an existing field if there is one. If the data cannot be provided honestly, hide that part. Never invent a value.

## Text (exact copy, px from top-left)

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Your cart | 60 | 24 | 71 | 20 | Inter | 16 | 600 | #0E1B2C |
| 3 items | 315 | 24 | 55 | 20 | Inter | 16 | 400 | #4A5568 |
| Your prescription | 530 | 24 | 133 | 20 | Inter | 16 | 600 | #FFFFFF |
| Your prescription | 1000 | 24 | 133 | 20 | Inter | 16 | 600 | #0E1B2C |
| Your prescription | 1940 | 24 | 133 | 20 | Inter | 16 | 600 | #0E1B2C |
| We read 3 of 4 lines | 960 | 60 | 299 | 43 | Jakarta | 34 | 700 | #0E1B2C |
| The bottom of the page is missing | 1900 | 61 | 266 | 78 | Jakarta | 32 | 700 | #0E1B2C |
| Two of these need a prescription | 20 | 63 | 272 | 78 | Jakarta | 32 | 700 | #0E1B2C |
| Kavya, a pharmacist, checks them now. This usually takes 5 minutes. | 960 | 108 | 336 | 44 | Inter | 16 | 400 | #0E1B2C |
| Telmisartan 40 mg, 30 | 78 | 159 | 176 | 20 | Inter | 16 | 700 | #0E1B2C |
| Sample, drawn | 1898 | 162 | 101 | 17 | Inter | 14 | 600 | #0E1B2C |
| Sample, drawn | 956 | 178 | 101 | 17 | Inter | 14 | 600 | #0E1B2C |
| Needs a prescription | 78 | 181 | 151 | 19 | Inter | 15 | 600 | #8A5300 |
| Telmisartan 40 mg | 1146 | 191 | 156 | 20 | Inter | 17 | 700 | #0E1B2C |
| 30 tablets | 1146 | 214 | 71 | 19 | Inter | 15 | 400 | #0E1B2C |
| Pantoprazole 40 mg, 14 | 78 | 215 | 186 | 20 | Inter | 16 | 700 | #0E1B2C |
| Kavya approved 3 medicines | 1430 | 225 | 348 | 33 | Jakarta | 26 | 700 | #0E1B2C |
| Needs a prescription | 78 | 237 | 151 | 19 | Inter | 15 | 600 | #8A5300 |
| Line 4 is crossed out on your page, so it is not in the order. | 1430 | 261 | 348 | 43 | Inter | 16 | 400 | #0E1B2C |
| Paracetamol 650 mg, 15 | 78 | 271 | 192 | 20 | Inter | 16 | 700 | #0E1B2C |
| Paracetamol 650 mg | 1146 | 291 | 171 | 20 | Inter | 17 | 700 | #0E1B2C |
| No prescription needed | 78 | 293 | 167 | 19 | Inter | 15 | 400 | #4A5568 |
| 15 tablets | 1146 | 314 | 71 | 19 | Inter | 15 | 400 | #0E1B2C |
| Telmisartan 40 mg, 30 tablets | 1430 | 328 | 249 | 20 | Inter | 17 | 700 | #0E1B2C |
| Sample, drawn | 22 | 340 | 101 | 17 | Inter | 14 | 600 | #0E1B2C |
| Same salt and strength. Kavya approved both, you choose. | 1430 | 351 | 327 | 41 | Inter | 15 | 400 | #4A5568 |
| Pantoprazole 40 mg | 1146 | 391 | 167 | 20 | Inter | 17 | 700 | #0E1B2C |
| Generic | 1472 | 412 | 61 | 20 | Inter | 16 | 600 | #0E1B2C |
| 14 tablets | 1146 | 414 | 71 | 19 | Inter | 15 | 400 | #0E1B2C |
| ₹41 | 1732 | 419 | 40 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| Date and signature | 1999 | 437 | 147 | 20 | Inter | 16 | 700 | #8A5300 |
| go here | 2044 | 460 | 59 | 20 | Inter | 16 | 700 | #8A5300 |
| Sample, drawn | 524 | 476 | 101 | 17 | Inter | 14 | 600 | #0E1B2C |
| The brand on your page | 1472 | 480 | 184 | 20 | Inter | 16 | 600 | #0E1B2C |
| ₹186 | 1719 | 487 | 53 | 28 | Jakarta | 22 | 700 | #0E1B2C |
| We can’t read this | 1146 | 491 | 149 | 20 | Inter | 17 | 700 | #8A5300 |
| Kavya will look at line 4 | 1146 | 514 | 165 | 19 | Inter | 15 | 400 | #0E1B2C |
| “I can read the medicines, but not the date or who signed. Please send the whole page.” | 1970 | 520 | 283 | 68 | Inter | 16 | 400 | #0E1B2C |
| Reading line 2 | 490 | 530 | 217 | 43 | Jakarta | 34 | 700 | #FFFFFF |
| Paracetamol 650 mg, 15 | 1430 | 558 | 187 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹32 | 1751 | 558 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| This takes about 10 seconds. The app only reads. Kavya, a pharmacist, checks every line. | 490 | 583 | 324 | 72 | Inter | 17 | 400 | #E8EEF7 |
| Pantoprazole 40 mg, 14 | 1430 | 586 | 182 | 20 | Inter | 16 | 400 | #0E1B2C |
| ₹98 | 1751 | 586 | 29 | 20 | Inter | 16 | 400 | #0E1B2C |
| Kavya J., pharmacist | 1970 | 593 | 152 | 19 | Inter | 15 | 600 | #4A5568 |
| Nothing is packed before Kavya says yes. We don’t give medical advice. Ask Kavya about doses. | 960 | 604 | 316 | 68 | Inter | 16 | 400 | #0E1B2C |
| Lay the page flat and fit all four corners. A pharmacist checks it before we pack. | 20 | 626 | 318 | 44 | Inter | 16 | 400 | #0E1B2C |
| ₹171 | 1708 | 627 | 72 | 38 | Jakarta | 30 | 700 | #0E1B2C |
| Items | 1430 | 633 | 53 | 25 | Jakarta | 20 | 700 | #0E1B2C |
| Take the photo again | 2005 | 652 | 173 | 20 | Inter | 17 | 700 | #0E1B2C |
| ₹145 less than with the brand | 1430 | 665 | 216 | 19 | Inter | 15 | 600 | #0B7A5A |
| Photo sent, 1.2 MB | 490 | 698 | 146 | 20 | Inter | 16 | 600 | #FFFFFF |
| Take a photo | 158 | 702 | 106 | 20 | Inter | 17 | 700 | #0E1B2C |
| Ask Kavya | 1107 | 708 | 88 | 20 | Inter | 17 | 700 | #0E1B2C |
| Choose a file | 1930 | 720 | 108 | 20 | Inter | 17 | 700 | #0E1B2C |
| Ask Kavya | 2122 | 720 | 88 | 20 | Inter | 17 | 700 | #0E1B2C |
| Add to cart, ₹171 | 1537 | 722 | 135 | 20 | Inter | 17 | 700 | #0E1B2C |
| You can close the app. We send a message when it is checked. | 981 | 763 | 308 | 41 | Inter | 15 | 400 | #4A5568 |
| Choose a file | 141 | 766 | 108 | 20 | Inter | 17 | 700 | #0E1B2C |
| Use another photo | 588 | 770 | 153 | 20 | Inter | 17 | 700 | #FFFFFF |
| Your other items stay in the cart. | 1960 | 777 | 230 | 19 | Inter | 15 | 400 | #4A5568 |
| Ask Kavya a question | 1522 | 780 | 166 | 20 | Inter | 16 | 600 | #1659D6 |
| JPG, PNG or PDF, up to 5 MB | 98 | 809 | 193 | 17 | Inter | 14 | 400 | #4A5568 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Your cart3 items Two of these need a pre | 0 | 0 | 2270 | 844 | #EFEAE1 | – | 0px |
| Prescription needed | 0 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Reading | 470 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| – | 470 | 0 | 390 | 844 | #0E1B2C | – | 0px |
| Read | 940 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Approved | 1410 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| More information needed | 1880 | 0 | 390 | 844 | #FAF8F4 | – | 0px |
| Back | 1422 | 12 | 44 | 44 | #FFFFFF | – | 22px |
| Date and signaturego hereSample, drawn | 1880 | 150 | 390 | 354 | #E9DCC4 | – | 0px |
| Sample, drawn | 1890 | 160 | 117 | 22 | #FAF8F4 | – | 4px |
| Telmisartan 40 mg30 tabletsParacetamol 6 | 940 | 168 | 390 | 416 | #F0E7D8 | – | 0px |
| Sample, drawn | 948 | 176 | 117 | 22 | #FAF8F4 | – | 4px |
| Sample, drawn | 14 | 338 | 117 | 22 | #FAF8F4 | – | 4px |
| Generic₹41 | 1422 | 400 | 366 | 66 | #FFFFFF | 2px solid #0E1B2C | 16px |
| – | 1436 | 420 | 22 | 22 | #FFFFFF | 7px solid #0E1B2C | 11px |
| – | 1472 | 441 | 50 | 8 | #0B7A5A | – | 4px |
| Sample, drawn | 516 | 474 | 117 | 22 | #FAF8F4 | – | 4px |
| – | 1436 | 488 | 22 | 22 | #FFFFFF | 2px solid #4A5568 | 11px |
| – | 1472 | 509 | 226 | 8 | #A3B3C6 | – | 4px |
| Take the photo again | 1900 | 634 | 350 | 56 | #FF9F1C | – | 16px |
| Take a photo | 20 | 684 | 350 | 56 | #FF9F1C | – | 16px |
| Ask Kavya | 960 | 690 | 350 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Choose a file | 1900 | 702 | 168 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Ask Kavya | 2082 | 702 | 168 | 56 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Add to cart, ₹171 | 1430 | 704 | 350 | 56 | #FF9F1C | – | 16px |
| Choose a file | 20 | 752 | 350 | 48 | #FFFFFF | 2px solid #0E1B2C | 16px |
| Use another photo | 490 | 752 | 350 | 56 | – | 2px solid #9FB0C7 | 16px |
