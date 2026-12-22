# SOS safety gate

All 18 must pass with evidence (test name or recording). **One failure means `SOS_REQUESTS_ENABLED` stays false.**

1. The call button works with no data, no sign-in and SkyDrop's server down.
2. "I can't call" still reaches the hub.
3. Drones off, weather hold, kite hold or low battery each send a rider, never a drone.
4. No drone or rider: "can't bring" appears within 10 seconds.
5. SOS drone aborts: the rider continues and the user is told.
6. Hub ignores the alert: every timer fires in order.
7. A loaded drone in the air is never diverted.
8. No-fly drop points are refused even for SOS.
9. Ten quick taps create one request; two phones stay two until a person merges them.
10. An account flagged for misuse can still send.
11. No public screen or notification shows an arrival time.
12. Pin corrected after sending: the rider gets the new place; an airborne drone is not steered.
13. Phone offline before, during and after sending: status stays truthful.
14. Full flow with screen reader, 200% text, one hand, greyscale.
15. The assistant gives no emergency treatment advice.
16. Demo mode cannot dial an emergency number.
17. An unverified hospital cannot request hospital-only items.
18. At 100 orders an hour, hub alerts appear within 2 seconds.

## Before anyone real can use it

Passing these tests makes the demo safe to show. It does not make SOS ready for real emergencies. That also needs all of these, confirmed by people:

- [ ] A medical partner owns the item list, the wording, the training and incident review
- [ ] The emergency services in each city agree in writing
- [ ] AEDs are registered, inspected and maintained
- [ ] A lawyer has checked liability, medical device, blood and privacy rules
- [ ] Insurance covers flight, item, rider and failed delivery
- [ ] Trained people cover every hour that SOS is offered
- [ ] The languages people really speak there are available
- [ ] Flight permission covers these routes

Until every box is ticked, a public build has SOS requests off and shows only a working emergency-call button.
