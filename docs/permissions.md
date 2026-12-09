# Permissions matrix (S1-BE-04)

Every route runs `requireAuth` first, then a role guard. Hub staff are scoped to
their own hub; customers are scoped to their own records.

| Endpoint | customer | hub_staff | dispatcher | admin |
| --- | --- | --- | --- | --- |
| `POST /auth/otp/*`, `/auth/refresh`, `/auth/logout` | ✅ | ✅ | ✅ | ✅ |
| `GET/PATCH /me` | ✅ (self) | ✅ (self) | ✅ (self) | ✅ (self) |
| `GET /drop-points/*` | ✅ | ✅ | ✅ | ✅ |
| `GET /catalog/*`, `/products/*` | ✅ | ✅ | ✅ | ✅ |
| `POST /cart/quote` | ✅ | — | — | ✅ |
| `POST /orders`, `GET /orders/:id` (own) | ✅ (own) | — | — | ✅ |
| `GET /ops/*` (live map, fleet, demand, …) | ❌ 403 | ❌ 403 | ✅ | ✅ |
| `GET/POST /hub/*` (packing, stock, prescriptions) | ❌ 403 | ✅ (own hub) | — | ✅ |
| order actions (accept/pack/ready) | ❌ | ✅ own hub (`WRONG_HUB` otherwise) | ✅ | ✅ |

Guards (`src/middleware/rbac.ts`):

- `requireRoles(...roles)` — 403 `FORBIDDEN` if the caller's role is not listed.
- `requireHubStaff` — hub_staff (with a hub) or admin only.
- `assertOrderAccess(user, order)` — in handlers: `NOT_YOUR_ORDER` for a customer
  reading someone else's order, `WRONG_HUB` for hub staff acting on another hub's order.
