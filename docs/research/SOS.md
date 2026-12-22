# SOS delivery: research and recommendation

22 December 2026. **[S#]** = read on the web (list in section 11). **[K]** = SkyDrop's own documents. **(J)** = our judgement; no source confirmed it. Sections 2 to 9 are proposals (J) unless marked.

**In short:** SOS is an extra pair of hands, never emergency care. Calling 112 or 911 comes first. A drone and a rider set off together, a named hub person follows, and the app never promises a time.

## 1. What exists and what the evidence says

| Evidence | Finding | Meaning for us |
| --- | --- | --- |
| Drone AEDs, western Sweden, about 200,000 people [S1] | 55 suspected arrests had a drone AED delivered. The drone beat the ambulance in 37 (67%), by a median of 3 min 14 s | It can help, but often the ambulance was first |
| Same study [S1] | 18 were real cardiac arrests. Callers used the AED in 6 (33%). It advised a shock in 2. One patient survived | Arriving is not the same as being used. Too few cases to claim lives saved |
| Drone blood delivery, Rwanda [S2] | Over 12,000 deliveries: blood came 79 minutes sooner on average; waste fell by two-thirds | Hospital supply has the stronger case |
| UK 2025 guidance [S3] | Call handlers should coach CPR, public AED systems should link to registries, and AED cabinets should not be locked | Work with the emergency service. Do not put an AED behind a code |
| Nova Scotia AED Registry [S4] | Alerts volunteers. The medical dispatcher can tell a caller where the nearest AED is | A nearby AED may beat our drone |
| 112 India app [S5] | Calls 112, sends name, age and location to the state control room, and alerts nearby volunteers. Covers Gujarat | Point to it, do not copy it |

We found no confirmed recommendation for drone AEDs from a resuscitation body.

## 2. Who needs it

### Public flow

The user is frightened, beside someone hurt or ill, perhaps alone. They open SOS (no sign-in; if signed out, only a phone number is asked), call 112 or 911, choose an item, confirm the place and send. The hub sees it at once.

**Do not make a lone helper walk to a locker.** Today's handoff needs a drop point and a code [K: S2-BE-05]. For SOS, the rider comes to the person. The drone goes only to an approved drop point, and helps only if someone else can collect. No code is needed.

### Hospital flow

Trained staff choose the item, two known sites and a named receiver. The emergency-number notice shows but does not gate them. Both sites confirm handover. A time may show, labelled "estimate".

**What hospitals order urgently.** Drones carry blood products to hospitals [S2]; the source does not say how many orders were urgent. To check in interviews: antivenom, urgent samples, rare medicines and small devices.

**Verifying a hospital account:**
- Check its registration with the local regulator (which one is unconfirmed).
- Call back on its published switchboard number.
- Sign an agreement naming an accountable clinician or pharmacist.
- Give each person their own login; remove leavers the same day.
- Approve each pad and handover point in person. Review yearly.

## 3. Safe catalogue

A medical partner must approve every list before real use.

| Group | Items | Condition |
| --- | --- | --- |
| **Public, first version** | AED | **Flag: medical and device approval, maintenance plan, emergency-service agreement** |
| | Basic first-aid kit: dressings, bandages, gloves, tape | **Flag:** partner approves contents. No medicines inside |
| | Foil blanket, CPR face shield | **Flag:** partner approves |
| **Hospital only** | Blood products, samples, prescription medicines, antivenom, sterile supplies | **Flag:** licences, trained packers, temperature control and dangerous-goods review |
| **Refuse to the public in SOS** | Any medicine, including aspirin, adrenaline, naloxone, insulin, inhalers and glucose | Choosing one needs clinical judgement |
| | Oxygen, needles, tourniquets | Needs training or special handling. The partner may revisit |
| **Refuse to everyone** | Controlled drugs, unlabelled items, anything over payload | |

Example payload limit: 2,500 g [K: S1-BE-07]. Check the AED's packed weight.

**Wording that must come only from an approved source** (partner or resuscitation body, versioned and dated):
- CPR (when, how, rate, depth, breaths) and AED use, including on children, wet skin or in pregnancy
- bleeding, burns, choking, seizures, poisoning, allergic reactions
- moving a person, or giving food, drink or medicine

SkyDrop may write only "Call 112", "Follow what the call handler tells you" and delivery facts. The AI assistant never answers in SOS; an emergency described in chat gets the call button.

## 4. Safety rules

| Situation | Rule |
| --- | --- |
| **Call first** | Call button first. The request opens after "I've called", "Someone is calling" or "I can't call". Never claim a call connected; the app cannot know |
| **Cannot call** | Never block. Say "Ask anyone nearby to call" and offer the 112 India app in India. The request continues, and the hub rings back. Whether staff may call for them needs agreement. Do not offer text-to-911 (unconfirmed) |
| **No promised time** | No minutes and no countdown for the public. Show position and "last updated" |
| **Nothing can deliver** | Say within 10 seconds: "We can't bring this. Stay with 112." Keep the call button |
| **Drone grounded** | Weather, kite season, low battery or no-fly zone sends the rider only. SOS never loosens a flight limit. Kite-season allowed drop points still apply [K: S7-BE-02] |
| **No rider** | Drone only if someone can collect. Otherwise "can't bring" |
| **False alarm** | "Cancel request" is always visible, free and blame-free. If they called 112, say to stay on the line and explain |
| **Abuse** | Never auto-block, charge, rate-limit or ask for ID first. A person reviews misuse later. A flagged account can still send; the hub also rings back |
| **Duplicates** | Merge repeat taps from one phone. For nearby phones, a hub person decides |
| **Children** | No age gate. Short words. "Get an adult if one is near" never blocks |
| **Wrong location** | Show the address, a pin and the accuracy circle. Offer "I'm somewhere else". If accuracy is worse than 50 m (starting value), the hub calls |
| **Offline** | The call button works without data. The request shows "Not sent yet" and retries. After 10 minutes it asks before sending |
| **Language** | The app is English only [K: S5-FE-02]. For Ahmedabad, SOS needs human-translated Gujarati and Hindi before real use |
| **Accessibility** | Works with a screen reader, one hand, large text and no sound. Never hold, shake or drag as the only route. Ring-backs have a text alternative |

SkyDrop alerts no police. But 112 itself covers police, health and fire [S5], so say who the user is calling.

## 5. Dispatch

Drones fly themselves; people may only override [K: AUTONOMY].

1. **Start at once.** SOS skips payment, basket and normal queue. Today dispatch waits for "paid", then about 110 simulated seconds of hub steps [K: S2-BE-02]. SOS needs its own path and pre-packed kits.
2. **Send both.** Assign the best eligible drone and nearest rider together.
3. **Keep a reserve.** Per open hub: one charged drone, one rider, and one checked kit of each item. If short, the dashboard says "SOS reduced".
4. **Never divert a loaded drone.** Normal orders still on the ground can wait or go by bike. Rules already refuse reassignment in flight [K: S5-BE-04].
5. **Keep the safety check.** Documents disagree on battery reserve: 25% [K: AUTONOMY] and 20% [K: S7-BE-01]. Use 25% until settled.
6. **First to arrive wins; the second continues** until someone confirms the item is in hand. Then the rider is released; the drone finishes or returns by its own rules.
7. **Two requests, one drone.** Oldest first; the other gets a rider. SkyDrop does not rank patients. Hospitals cannot drain the public reserve without a supervisor's decision.

**Human follow-up.** One named hub person owns each request until closed. They see everything, can ring back and can send another rider; the supervisor can pause, return or land a drone.

**Timers (starting values to test):**

| Time without progress | Action |
| --- | --- |
| 0 s | Full-screen hub alert with repeating sound; automatic assignment begins |
| 15 s, then 30 s | Every hub device alerts; then supervisor and next hub |
| 60 s | User sees: "Nobody at SkyDrop has confirmed yet. Stay with 112" |
| 90 s, nothing moving | Hub calls the user; supervisor must act or say "can't bring" |
| Vehicle position 30 s old | User sees "Position not updating"; hub checks |

With nobody on duty, only the call button shows.

## 6. Screen findings

**Accidental activation.** Android once waited five seconds, then called automatically. After false calls flooded responders, the default became a three-second hold. Samsung uses a swipe, with an optional 10-second countdown [S6]. Self-acting timers are risky.

**Our choice (J): separate taps, no hold, no countdown.** Our request never starts from a locked phone, so pocket-dial risk is lower. Holding and sliding may be harder with shaking hands or a screen reader; test with users.

**Taps (5 from Home):** SOS → Call (plus the phone's dialler) → "I've called" → item, with place filled in → Send.

**First screen, top to bottom:**
1. **Call 112 now** (911 in Canada, set by location, changeable).
2. "SkyDrop is not an ambulance."
3. "I've called" · "Someone is calling" · "I can't call"

**Sizes.** The customer minimum is 48 px [K: TOKENS]. Make Call and Send full width, at least 72 px high, with 16 px gaps and 20 px text (J). Call is the one marigold fill, with dark text.

**Sound and haptics.** The user's phone stays silent (they may be on a call), with one firm haptic when the hub confirms. The hub alarm repeats until acknowledged: a deliberate exception to the rule that dashboard sound starts off.

**Waiting screen, always visible:**
- "Stay on the phone with 112. Do what they tell you."
- "Request received", then "Asha at the hub is following this" (only once a real person confirms).
- "A rider and a drone are on the way", with position and "Updated 5 seconds ago".
- "We can't promise when it will arrive. Don't wait for it."
- "Don't leave the person alone."
- Call 112 · Call the hub · Cancel request

Avoid "Help is on the way" and "You're safe".

## 7. Real use versus the demo

**All must be true before real use:**
- A medical partner owns catalogue, wording, training and incident review.
- EHS (Nova Scotia) and the 112 and ambulance operators (Gujarat) agree in writing.
- AEDs are registered and inspected.
- A local expert checks device, medicine, blood and hospital rules.
- Insurance covers flight, product, rider and failed delivery. Staff cover every advertised hour.
- **Legal advice on liability.** Nova Scotia's Act protects a "volunteer", defined as someone not paid fees, wages or salary, unless grossly negligent. AED keepers must take reasonable steps to maintain it [S7]. Paid riders and SkyDrop may therefore fall outside it (our reading). India's position is unconfirmed.

**Flight permission**

| | Confirmed | Still open |
| --- | --- | --- |
| Canada [S8] | Lower-risk flying beyond sight needs a Level 1 Complex pilot certificate and an operator certificate. Limits: uncontrolled airspace, below 122 m, away from airports. Small drones may cross sparsely populated areas | Dense Halifax appears to fall outside this route. Ask about special permission, dropping items and one supervisor for many drones |
| India [S9] | No permission is needed in green zones: up to 400 ft, or 200 ft at 8 to 12 km from an airport. The yellow zone reaches 12 km from an airport | Beyond-sight flight, medical exemptions, dropping items and current amendments. The source is a 2021 release |

No emergency shortcut confirmed in either country.

**The demo can honestly show** the full flow, fallbacks and timers with simulated vehicles. It must:
- show "Demonstration. No help will be sent" on every SOS screen
- never dial 112 or 911: the button opens a stand-in screen
- claim no lives saved or real response times

Any public build has SOS requests off and a working emergency-call button.

## 8. Metrics and tests

**Measure:** time from opening SOS to tapping Call; request to human acknowledgement; request to first vehicle moving; share arriving, share **used**, and share beating the ambulance (needs partner data); unfulfilled requests; reserve uptime. Report medians and slowest 10%.

**Safety-critical tests. Any failure blocks release:**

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

## 9. Privacy

**Collect:** phone number, place, item, call status, times and handover result. Landmark is optional. **Never:** diagnosis, photos, audio, contacts or patient name. Hospitals enter a reference.

**Who sees it:** hub owner and supervisor: the live request. Rider: place, item and call button until handover. Drone: drop point and weight. Hospital: its own requests. Analysts: counts.

Track location only while the request is open. Retention: exact place and phone 30 days, then removed; safety log without identity 1 year; longer only for an incident. Privacy law was not researched. No advertising, model training or fraud scoring.

## 10. Risks and questions

**Risks:** waiting for us instead of calling; leaving the patient alone; an AED that arrives unused or with dead pads; an empty reserve; a real person using the demo.

**Questions for the user:**
1. Can the first real version be hospital-only? We recommend it: trained users, known sites.
2. Who could be the medical partner in each city?
3. May Gujarati and Hindi return for SOS only?
4. Should hub staff call 112 or 911 for someone who cannot?
5. Is SOS free to the public? We recommend yes. Who pays?
6. Is one reserved drone and rider per hub affordable? Is the battery reserve 20% or 25%?

## 11. Sources

Read through a page-summary tool. Check figures against originals.

| | Source | Supports |
| --- | --- | --- |
| S1 | [Karolinska Institutet, 2023](https://news.ki.se/drones-enabled-the-use-of-defibrillators-before-ambulance-arrival) | Swedish AED results. University summary; the [paper](https://pubmed.ncbi.nlm.nih.gov/38000871/) did not load |
| S2 | [University of British Columbia, 2022](https://news.ubc.ca/2022/03/drones-get-blood-to-patients-faster-and-reduce-waste/) | Rwanda blood results. University summary |
| S3 | [Resuscitation Council UK, 2025](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/systems-saving-lives-guidelines) | CPR coaching, AED access |
| S4 | [EHS AED Registry](https://emci.ca/ehs-aed-registry/) | Registry use |
| S5 | [112 India app listing](https://apps.apple.com/in/app/112-india/id1441951304) | 112 services |
| S6 | [9to5Google, 2023](https://9to5google.com/2023/10/23/android-emergency-sos-accidental-calls-fix/) | Accidental calls. News, not a study |
| S7 | [Nova Scotia Volunteer Services Act](https://nslegislature.ca/sites/default/files/legc/statutes%20HTML/volunteer%20services.htm) | Volunteer and AED liability |
| S8 | [Transport Canada, 2025](https://tc.canada.ca/en/aviation/drone-safety/2025-summary-changes-canada-drone-regulations) | Canadian drone rules |
| S9 | [Government of India, 2021](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=1749154) | Indian airspace zones |

**Not confirmed:** India's good-Samaritan law; Indian AED registries; device rules; Indian beyond-sight rules; text-to-911; phone location accuracy; research on stress, dispatchers or emergency-screen accessibility; hospital orders beyond blood.
