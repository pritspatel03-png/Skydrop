# SkyDrop staging go-live checklist

Work top to bottom. Run the smoke test (`npx tsx services/api/scripts/smoke-staging.ts
https://<API_DOMAIN>/api/v1 +91XXXXXXXXXX`) once the stack is up.

## Secrets & config
- [ ] No secret in git: `git log -p | grep -iE "sk_|auth_token|secret|password"` shows nothing real
- [ ] `deploy/.env.prod` exists **only on the server**, `chmod 600`
- [ ] `OTP_DEV_MODE=false`, `TEST_PHONES` empty, `SMS_PROVIDER=verifynow` (API refuses to start otherwise)
- [ ] `JWT_SECRET` and `OTP_PEPPER` are ≥32 random chars, not the example values

## Auth & OTP
- [ ] A real OTP arrives on 2 different phones in under 30 s
- [ ] Wrong code ×5 locks the request (423); the rate limit blocks rapid re-requests

## Transport & access
- [ ] HTTPS padlock on the API domain; `wss://` live tracking works on **mobile data** (not only Wi-Fi)
- [ ] Dashboard (Vercel) login with a staff phone works; a customer phone gets "You do not have access"
- [ ] Redis is NOT reachable from outside: `nc -zv <public-ip> 6379` fails

## Full flow
- [ ] On 2 real phones: order → live drone over wss → collect with the locker simulator → rating
- [ ] Smoke test prints a passing table (health, ready, config, catalog, OTP, order, in_flight, collection code)

## Observability
- [ ] Sentry receives a test error from the API, the app and the dashboard — with phone numbers masked (`+91******1234`)

## Soak (after ~1 day)
- [ ] VM memory & CPU healthy (`docker stats`); Neon storage fine; Oracle bill ₹0
- [ ] Rollback tried once (`./deploy.sh <previous-sha>` on the VM)

## First command on a fresh VM
```bash
ssh ubuntu@<vm-ip> 'bash -s' < deploy/server-setup.sh
```
Then follow [`ORACLE-STAGING.md`](ORACLE-STAGING.md) §Commands in order.
