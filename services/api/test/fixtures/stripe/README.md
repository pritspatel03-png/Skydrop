# Stripe webhook fixtures (S5-DATA-00)

Test-mode event fixtures for the S5-BE-02 webhook tests. No live keys, no network.

| File | Use |
| --- | --- |
| `payment_intent.succeeded.json` | Happy path: marks `ord_test_0001` paid. |
| `payment_intent.succeeded.duplicate.json` | Same `event.id` as above — the webhook must ignore the replay (idempotent). |
| `payment_intent.payment_failed.json` | Declined card (`card_declined`); order must stay unpaid. |
| `bad_signature.json` | Raw body + a wrong `Stripe-Signature`; the webhook must reject 400 and not mark paid. |

Valid-signature tests compute the header from the raw body + the test webhook
secret with `stripe.webhooks.generateTestHeaderString`. Test cards:
`4242 4242 4242 4242` (success), `4000 0000 0000 0002` (decline).
