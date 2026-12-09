# API conventions

Every SkyDrop endpoint follows these rules so the apps and dashboard can rely on one contract. Interactive spec: `GET /api/v1/docs` (OpenAPI JSON at `/api/v1/openapi.json`).

## Base and headers

- **Base URL:** `/api/v1`.
- **Auth:** `Authorization: Bearer <jwt>` (access token, 15 min; our own OTP login — see [auth-design.md](auth-design.md)).
- **Language:** `Accept-Language: en | gu | hi` (default `en`).
- **Request ID:** send `X-Request-ID` to correlate logs; the API echoes it back and generates one if absent.
- **Body limit:** JSON only, 1 MB max.

## Units and formats

- **Money:** integer **paise** (`13300` = Rs 133.00).
- **Weight:** integer **grams**.
- **Distance:** kilometres.
- **Time:** ISO 8601, stored UTC, shown in IST in the apps.
- **Location:** `{"lat": 23.03, "lng": 72.58}`. GeoJSON coordinates are `[lng, lat]`.
- **IDs:** prefix + ULID, e.g. `ord_01J...`. Prefixes: `usr_`, `hub_`, `dp_`, `prd_`, `ord_`, `drn_`, `rdr_`, `flt_`, `zn_`, `hld_`, `rr_`, `rx_`, `adr_`.

## Pagination

Cursor-based: `?limit=20&cursor=<opaque>` → `{ "items": [], "next_cursor": null }`.

## Error format

Every error — including 404 and validation errors — uses:

```json
{ "error": { "code": "UPPER_SNAKE_CODE", "message": "Human readable text", "details": {} } }
```

- Validation failures → `400 VALIDATION_ERROR`, with `details.fields` mapping each bad field to a message.
- Unknown route → `404 NOT_FOUND`.
- ML service failure → `502 ML_SERVICE_ERROR`.

Business problems in a cart quote are **not** errors — they return in `blocking_reasons[]` (Sprint 1).

## HTTP status codes used

| Code | Meaning |
| --- | --- |
| 400 | Validation / bad request |
| 401 | Missing or invalid auth |
| 403 | Authenticated but not allowed (role/hub) |
| 404 | Not found |
| 409 | Conflict (e.g. idempotency, stock) |
| 422 | Semantically invalid |
| 423 | Locked (e.g. OTP locked out) |
| 429 | Rate limited |
| 500 | Internal error |
| 503 | Degraded (a dependency is down) |

## Roles

`customer`, `hub_staff` (optionally `is_pharmacist`), `dispatcher`, `admin`. Every route checks role; hub staff only see their own hub. (RBAC lands in S1-BE-04.)
