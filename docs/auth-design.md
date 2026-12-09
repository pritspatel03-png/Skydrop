# Auth design — our own phone OTP login

Design only (no code in Sprint 0). Built in Sprint 1, ticket **S1-BE-03**. No Firebase or third-party login.

## Flow

1. **Request OTP** — `POST /api/v1/auth/otp/request` `{ "phone": "+9199..." }`
   - Generate a 6-digit OTP. Store **only** its HMAC hash: `HMAC_SHA256(OTP_PEPPER, phone + otp)`.
   - Expiry 5 minutes. Max 5 verify attempts per OTP.
   - Send via the SMS provider interface. In dev (`SMS_PROVIDER=console`) print to the API log; when `OTP_DEV_MODE=true` also return `dev_otp` in the response.
   - Test phones (`TEST_PHONES`) always accept a fixed OTP for demos.
2. **Verify OTP** — `POST /api/v1/auth/otp/verify` `{ "phone", "otp" }`
   - Compare HMAC in constant time. On success issue tokens; on failure count the attempt.
   - Returns `{ access_token, refresh_token, user }`.
3. **Refresh** — `POST /api/v1/auth/refresh` `{ "refresh_token" }`
   - Rotate: issue a new refresh token, invalidate the old one. **Reuse detection:** if a already-used refresh token is presented, revoke the whole token family and force re-login.
4. **Me / profile** — `GET /api/v1/auth/me` (Bearer access token).

## Tokens

- **Access JWT:** 15 minutes. Claims: `sub` (user id), `role`, `iat`, `exp`.
- **Refresh token:** 30 days, random opaque value, stored hashed, rotated on every use.

## Rate limits

- OTP request: per phone (e.g. 1 / 30 s, 5 / hour) and per IP. Exceeding → `429 RATE_LIMITED`.
- Verify: 5 attempts per OTP, then `423 LOCKED` until a new OTP is requested.

## SMS provider interface

```
interface SmsProvider { send(phone: string, message: string): Promise<void> }
```

- `console` (dev): log the message.
- MSG91 / Twilio (later): real Indian SMS needs **DLT registration** (sender id + template approval). Keep provider behind the interface so it is switchable by env.

## Security notes

- Never log OTPs, tokens or Authorization headers (enforced by the logger redaction).
- Mask phone numbers in staff/ops views (last 4 digits).
- Use only synthetic data.
