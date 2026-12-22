# Sprint 9 screens

| Screen | Title | Surface | Ticket | States | Spec |
|---|---|---|---|---|---|
| S9x-01 | Four tabs and Home | phone | S9-FE-01 | live-order, new-user | [spec](spec/S9x-01.md) |
| S9x-02 | SOS: call first, choose, confirm the place | phone | S9-FE-03 | call-first, choose-item, confirm-place | [spec](spec/S9x-02.md) |
| S9x-03 | SOS: follow the request | phone | S9-FE-04 | waiting, on-the-way, cant-bring | [spec](spec/S9x-03.md) |
| S9x-04 | SOS for hospitals | phone | S9-FE-05 | request, tracking | [spec](spec/S9x-04.md) |
| S9x-05 | Rent: browse, dates, checkout | phone | S9-FE-08 | browse, dates, checkout | [spec](spec/S9x-05.md) |
| S9x-06 | Rent: in use, book return, money back | phone | S9-FE-09 | in-use, book-return, money-back | [spec](spec/S9x-06.md) |
| S9x-07 | Profile and all orders | phone | S9-FE-02 | profile, orders | [spec](spec/S9x-07.md) |
| S9x-08 | Hub tablet: SOS alarm | hub-tablet | S9-FE-06 | default | [spec](spec/S9x-08.md) |
| S9x-09 | Hub phone: SOS alarm and rental pickup | hub-phone | S9-FE-06, S9-FE-10 | sos-alert, rider-pickup | [spec](spec/S9x-09.md) |
| S9x-10 | Hub tablet: rental check-in | hub-tablet | S9-FE-10 | default | [spec](spec/S9x-10.md) |
| S9x-11 | Dashboard: SOS board | dash | S9-FE-07 | default | [spec](spec/S9x-11.md) |
| S9x-12 | Dashboard: rentals board and damage | dash | S9-FE-11 | default | [spec](spec/S9x-12.md) |

# States not drawn

Build these in the same style and show them to the owner before finishing.

**Home:** no address yet and out of area; cart bar with an open SOS strip; two live orders; offline.

**SOS, public:** practice call screen; "I can’t call" variant with "Ask anyone nearby to call 112. The hub will ring you back" (shown in motion S9-M3); accuracy worse than 50 m (the hub calls); map pin being moved; offline "Not sent yet" with retry, and the question after 10 minutes; 60 s without an answer; "Position not updating" after 30 s; drone turned back while the rider continues; item in hand; cancel confirmation; nobody on duty (only the call button); 911 for Canada; public build with requests off.

**SOS, hospital:** account not verified; item picker; receiver code; receiver not there; estimate later than first shown; only the rider available.

**Rent:** item page; search with no result; no unit free for the dates; dates taken while paying (`DATES_TAKEN`); 15-minute hold running out; payment failed; delivery tracking; something wrong on arrival; late; damage message with both photos and a reply; lost item; locker return.

**Profile:** signed out; edit address; prescription list; privacy and delete data.

**Hub:** alert after someone else took it; kit shelf empty; drone cannot fly; tag does not match; part missing; customer not at the door; wrong code; check in with Dirty, Missing or Damaged.

**Dashboard:** no open request; many open requests; merge duplicates; confirm dialog for pause, return and land; "can’t bring" by the supervisor; rental board with nothing late; no free unit for a move; customer has replied.
