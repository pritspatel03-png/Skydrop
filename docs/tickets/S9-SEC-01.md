# [S9-SEC-01] Safety, abuse and privacy checks for Sprint 9

| Field | Value |
| --- | --- |
| Sprint | SKY Sprint 9 |
| Layer | Backend |
| App / surface | API |
| Epic | SOS delivery |
| Priority | Highest |
| Points | 3 |
| Owner | Backend dev |
| Depends on | S9-BE-04, S9-BE-08 |

### Goal
New features do not open new holes, and no protection ever blocks a real SOS.

### Details
- Object access tests for every new route: request, booking, organisation, photos. Signed-out SOS access uses a short-lived token for that one request.
- Public SOS is outside rate limiting that refuses, but has size limits, validation, a queue and an alert on unusual volume.
- No place, phone, item or hospital reference in logs, push text or analytics. No SOS data in ML training.
- Retention jobs for SOS and rental photos. Export and delete include the new tables, except the anonymous safety log.
- Update THREAT-MODEL.md and COVERAGE-MATRIX.md if the security kit is in the repo.

### Acceptance criteria
1. Every new route has an owner test and a role test.
1. A flood of 1,000 requests does not stop a genuine one from reaching the hub within 5 seconds (staging test).
1. Log scan finds no place or phone (test).

### Depends on
S9-BE-04, S9-BE-08

_English only. Names here are proposals: check the real code first and follow its conventions. Main API: Node/Express/Prisma. /ml/v1 = internal Python FastAPI service called only by the Node API with X-Service-Token._
