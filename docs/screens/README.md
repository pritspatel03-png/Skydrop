# Screens up to Sprint 2: index

Every screen the apps need up to Sprint 2, with its design source, reference picture and exact spec.

| Screen | Title | App | Sprint | Ticket | States | Spec |
|---|---|---|---|---|---|---|
| C01 | Splash | customer | 1 | S1-FE-01 | default | [spec/C01.md](spec/C01.md) |
| C02 | Welcome and language | customer | 1 | S1-FE-01 | default | [spec/C02.md](spec/C02.md) |
| C03 | Phone number | customer | 1 | S1-FE-01 | default | [spec/C03.md](spec/C03.md) |
| C04 | Enter code | customer | 1 | S1-FE-01 | default | [spec/C04.md](spec/C04.md) |
| C04b | Wrong code and expired | customer | 1 | S1-FE-01 | wrong-code, expired | [spec/C04b.md](spec/C04b.md) |
| S1x-01 | Your name (new user) | customer | 1 | S1-FE-01 | default | [spec/S1x-01.md](spec/S1x-01.md) |
| S1x-08 | Too many codes + code help | customer | 1 | S1-FE-01 | too-many-requests, didnt-get-code | [spec/S1x-08.md](spec/S1x-08.md) |
| C05 | Choose drop point | customer | 1 | S1-FE-02 | default | [spec/C05.md](spec/C05.md) |
| S1x-02 | Location permission + outside area | customer | 1 | S1-FE-02 | permission, outside-area | [spec/S1x-02.md](spec/S1x-02.md) |
| S1x-09 | Search area | customer | 1 | S1-FE-02 | default | [spec/S1x-09.md](spec/S1x-09.md) |
| C06 | Home | customer | 1 | S1-FE-03 | default | [spec/C06.md](spec/C06.md) |
| S1x-07 | Home loading | customer | 1 | S1-FE-03 | default | [spec/S1x-07.md](spec/S1x-07.md) |
| C07 | Product list | customer | 1 | S1-FE-04 | default | [spec/C07.md](spec/C07.md) |
| S1x-03 | Search results | customer | 1 | S1-FE-04 | default | [spec/S1x-03.md](spec/S1x-03.md) |
| S1x-04 | Product detail | customer | 1 | S1-FE-04 | default | [spec/S1x-04.md](spec/S1x-04.md) |
| S1x-06 | No results, empty cart, no internet | customer | 1 | S1-FE-03, S1-FE-04, S1-FE-05 | no-results, empty-cart, offline | [spec/S1x-06.md](spec/S1x-06.md) |
| C08 | Cart and payload meter | customer | 1 | S1-FE-05 | default | [spec/C08.md](spec/C08.md) |
| S1x-05 | Cart with problems | customer | 1 | S1-FE-05 | default | [spec/S1x-05.md](spec/S1x-05.md) |
| S1x-10 | Checkout (demo payment) | customer | 1 | S1-FE-06 | default | [spec/S1x-10.md](spec/S1x-10.md) |
| C09 | Checkout with card (Sprint 5) | customer | 5 | S5-FE-01 | default | [spec/C09.md](spec/C09.md) |
| C14 | Order placed | customer | 1 | S1-FE-06 | default | [spec/C14.md](spec/C14.md) |
| C11 | Tracking: bike | customer | 2 | S2-FE-02 | default | [spec/C11.md](spec/C11.md) |
| C12 | Tracking: drone | customer | 2 | S2-FE-02 | default | [spec/C12.md](spec/C12.md) |
| S2x-01 | Tracking states | customer | 2 | S2-FE-02 | packing, arrived, reconnecting | [spec/S2x-01.md](spec/S2x-01.md) |
| C13 | Collect code (QR + 4 digits) | customer | 2 | S2-FE-03 | default | [spec/C13.md](spec/C13.md) |
| S2x-02 | Collect states | customer | 2 | S2-FE-03 | code-not-ready, delivered-rating | [spec/S2x-02.md](spec/S2x-02.md) |
| S2x-03 | Order history, detail, cancel | customer | 2 | S2-FE-04 | list, detail, cancel-sheet | [spec/S2x-03.md](spec/S2x-03.md) |
| S2x-04 | Dashboard login | dashboard | 2 | S2-FE-01 | default | [spec/S2x-04.md](spec/S2x-04.md) |
| O01 | Live map + KPI bar | dashboard | 2 | S2-FE-05, S2-FE-07 | default | [spec/O01.md](spec/O01.md) |
| S2x-05 | Orders table + detail drawer | dashboard | 2 | S2-FE-06, S2-FE-07 | default | [spec/S2x-05.md](spec/S2x-05.md) |
| S2x-06 | Locker simulator | dashboard | 2 | S2-FE-08 | default | [spec/S2x-06.md](spec/S2x-06.md) |

Motion boards: `html/M01.html` (all apps), `html/M02.html` (Sprint 1). Sprint 2 motions are text-only in `docs/motion.md` (S2-M1..S2-M9).

Build order and prompts: see the kit's `prompts/README.md`.
