  88899# Sprint 2 — manual test guide (phones + dashboard)

How to test every Sprint 2 scenario by hand: the live drone flight, the customer
tracking/collect flow, and the ops dashboard. All data is **simulated**.

---

## 0. Environment (once)

**On your laptop (the server):**

```bash
cp .env.example .env          # if you haven't; keep OTP_DEV_MODE=true for demos
make up                       # db (local port 55432), redis, api:8000, ml, simulator
make migrate                  # prisma migrate deploy on the dev DB
npm run seed -w services/api  # hubs, drop points, products, inventory, DRONES
```

Check the API is healthy: open `http://localhost:8000/api/v1/health` → `status: ok`,
`db: ok`, `redis: ok`.

**Find your laptop's LAN IP** (phones talk to this, not localhost):
`ipconfig` (Windows) → the IPv4 like `192.168.1.23`. Laptop and phones must be on
the **same Wi-Fi**.

**Dashboard (web):**
```bash
npm run dev -w apps/dashboard      # http://localhost:5173
# optional, to open from another device: VITE_API_BASE_URL already defaults to :8000
```

**Customer app (phone):** Expo Go on the same Wi-Fi is enough — the app only uses
modules Expo Go bundles (svg/QR, secure-store, reanimated). No dev build needed
for these flows (the full MapLibre map on tracking is the one deferred piece).

```bash
cd apps/customer_app
EXPO_PUBLIC_API_BASE_URL=http://<LAN-IP>:8000 npx expo start   # scan the QR in Expo Go
```

**OTP in dev:** with `OTP_DEV_MODE=true`, the OTP is **returned in the response
and shown in the app's dev banner**, and the test phones in `TEST_PHONES` accept
`123456`. No real SMS is sent (that's the Go-Live step).

**Make drones fly fast (optional):** speed up simulated time ×20 so a flight takes
~15 s instead of ~5 min:
```bash
curl -X POST http://localhost:8000/... # not this — call the simulator directly:
curl -X POST http://localhost:8200/sim/v1/config \
  -H "X-Service-Token: $SIM_SERVICE_TOKEN" -H "Content-Type: application/json" \
  -d '{"speed_multiplier": 20}'
```
(or set `SIM_SPEED_MULTIPLIER=20` in `.env` before `make up`.)

---

## 1. Dashboard login (S2-FE-01)

| Device | Steps | Expect |
| --- | --- | --- |
| Browser | Open `:5173`, enter a **dispatcher/admin** phone, Send code, type the dev OTP | Lands on the live map; name + role in top bar |
| Browser | Log out, enter a **customer** phone | Error **"You do not have access"** (never reaches the map) |
| Browser | While logged in, **refresh the page** | Still logged in (refresh token in sessionStorage, same tab) |

> To make a staff phone: `npm run staff:add` arrives in Go-Live. For now the seed
> creates staff, or set a user's role in the DB. A dispatcher phone must be in
> `TEST_PHONES` to get OTP `123456` in dev.

## 2. Place an order and watch it fly (S2-FE-02, BE-02/03)

| Device | Steps | Expect |
| --- | --- | --- |
| Customer phone | Log in → pick a drop point → add items → cart → **checkout with "demo" payment** | Order placed; you're taken to tracking |
| Customer phone | Watch the tracking screen | Stepper advances Placed→Packed→In flight→Arriving; **ETA counts down**; 🚁 moves along the track; "Live" shows connected |
| Dashboard | Live map | A drone marker **moves** city-side in real time; click it → panel shows battery/speed/alt/order/ETA |
| Customer phone | Toggle **airplane mode on then off** | Tracking **resumes within ~10 s** (WS reconnect + refetch) |

> If the order stays `paid` and never flies: check the dashboard **fleet** — the
> hub needs `autoAccept` on and a drone with battery ≥ 60 %. With 2 drones and 3+
> orders, extra orders **queue** and fly when a drone returns (expected).

## 3. Collect with OTP + QR, then rate (S2-FE-03, BE-05, FE-08)

| Device | Steps | Expect |
| --- | --- | --- |
| Customer phone | Before "in flight", open Collect | "Code will appear when the drone is on the way" |
| Customer phone | Once **Arriving**, tap **Show collection code** | Big 4-digit OTP, QR, locker slot, "Stay 5 m away" |
| Dashboard | Open **Locker (demo)** → choose that drop point → type the OTP → Open | "Slot … open"; the order becomes delivered |
| Customer phone | — | Collect screen flips to **success within ~2 s**; shows a 5-star rating |
| Customer phone | Give stars → Send rating | Rating accepted; the control disappears (can't rate twice) |
| Dashboard | Locker: type a **wrong** OTP | "Wrong code — N attempts left"; 5 wrong → locked |

## 4. Order history + reorder (S2-FE-04)

| Device | Steps | Expect |
| --- | --- | --- |
| Customer phone | Orders tab | Newest first, status tag + delivery minutes; scrolls (infinite) |
| Customer phone | Tap an active order | Opens tracking |
| Customer phone | Tap **Reorder** on a past order | Items re-added to cart; if something is out of stock it's **skipped with a message**, rest added |

## 5. Dashboard orders table + KPIs (S2-FE-06, FE-07)

| Device | Steps | Expect |
| --- | --- | --- |
| Dashboard | Orders page → click the **in_flight** filter | Only in-flight orders; chip counts match |
| Dashboard | Copy the URL into a new tab | Same filters restored (state is in the URL) |
| Dashboard | Click a row | Drawer with status + full timeline |
| Dashboard | Top-bar KPIs while an order is delivered | Numbers update within ~10 s (Delivered, In flight, Avg min…) |

## 6. The core demo: 3 orders at once (S2-QA-01)

1. Set `speed_multiplier` 10–20 (section 0).
2. From 2–3 phones, place 3 demo-payment orders from 2 hubs within a minute.
3. Watch all three on the dashboard live map and each phone's tracking.
4. Collect each with its OTP at the **Locker (demo)** page.
5. Expect: **all 3 reach delivered**, no stuck statuses, no DB edits.

> The backend path of this is already covered by an automated end-to-end test
> (`services/api/test/dispatch.test.ts`): 3 orders / 2 drones → all delivered,
> queue drains. The phone run is the visual confirmation + the 2-minute video.

---

## Troubleshooting

- **Phone can't reach the API:** same Wi-Fi? Used the LAN IP (not localhost)? Is
  `EXPO_PUBLIC_API_BASE_URL` set when you ran `expo start`? Windows firewall may
  block :8000 — allow Node on private networks.
- **No OTP:** phone must be in `TEST_PHONES`; dev OTP is `123456` and also shown
  in the app banner. `OTP_DEV_MODE=true`?
- **WS not updating:** the app derives `ws://<LAN-IP>:8000` from the API URL;
  cleartext ws is fine on dev/LAN. Over the internet you need `wss://` (Go-Live).
- **Drone never launches:** see the note in section 2 (autoAccept + free drone).
