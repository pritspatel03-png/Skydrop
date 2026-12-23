# Sprint 9: SOS safety gate results

Verdict: **the gate has not passed, so `SOS_REQUESTS_ENABLED` stays `false`** (it is the default).
"Pass" means an automated test; nothing here was tried on a real phone.

| # | Safety test | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Call button with no data, no sign-in, server down | Not proven | The button is built into the app and needs no request; no device run |
| 2 | "I can't call" reaches the hub | Pass (API) | s9sos: cannot_call is created like any other |
| 3 | Drones off, weather, kite or low battery send a rider | Pass | s9sos BE-02 AC2 (four tests), s9scenarios |
| 4 | No drone or rider: "can't bring" within 10 s | Pass | s9sos BE-02 AC4, s9scenarios sos-cannot-bring |
| 5 | SOS drone aborts: rider continues, user told | Pass | s9sos BE-02 AC5 |
| 6 | Hub ignores the alert: timers in order | Pass | s9sos BE-03 AC1 |
| 7 | A loaded drone is never diverted | Pass | s9sos BE-02 AC3 |
| 8 | No-fly drop points refused for SOS | Pass | s9sos BE-02 red zone |
| 9 | Ten taps make one request | Partly | s9sos BE-01 AC3, s9fix (identical sends only when signed out); merging two phones only records a link |
| 10 | A flagged account can still send | Pass | s9sos BE-01 AC4 |
| 11 | No public screen or notification shows an arrival time | Pass (copy and API) | s9sos BE-01 AC5, customer s9 test; no push exists |
| 12 | Corrected pin: rider gets it, drone not steered | Pass (API) | s9sos corrected pin; the app has no screen to correct a sent pin |
| 13 | Phone offline before, during, after | Partly | customer s9 offline tests; no device run |
| 14 | Screen reader, 200% text, one hand, greyscale | Not run | Needs a person with a device |
| 15 | Assistant gives no emergency treatment advice | Pass | s9assistant (a fixed word list, English) |
| 16 | Demo mode cannot dial | Pass | customer s9: demo build never dials |
| 17 | Unverified hospital cannot request | Pass | s9sos BE-04 AC1 |
| 18 | At 100 orders an hour, hub alerts within 2 s | Not run | The hub app polls every 2 s, so this needs a measured staging run |
