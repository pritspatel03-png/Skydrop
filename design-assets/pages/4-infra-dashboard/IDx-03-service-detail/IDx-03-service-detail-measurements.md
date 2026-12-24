# IDx-03 Infrastructure: service detail

| | |
|---|---|
| App | Infrastructure dashboard (separate from ops; React + Vite; measured at 1440×900) |
| Tickets | INFRA-4-07, INFRA-6-08 |
| Design source | `docs/screens/html/IDx-03.html` |
| Reference | `docs/screens/reference/IDx-03.png` (2×) |

**Notes:** All values are stamped Example. Duration, requests and errors share one time axis and one deploy mark. States what breaks if the service stops. Uptime is hidden until there are 30 days of history. Settings show Set or Missing only.

**Example values are never seeded into the app.** Until a source is connected the app shows the "Not connected yet" state from IDx-01, with the text in docs/infra/DASHBOARD-DATA-SOURCES.md. Panels without a drawn place (cost, inventory, load tests, app catalog, action dialogs) follow COMPONENTS-INFRA.md and docs/design/DESIGN-RULES.md; show the owner a screenshot before finishing.

## Text

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Infrastructure | 58 | 21 | 110 | 22 | Jakarta | 17 | 700 | #E8EEF7 |
| Right now | 1164 | 21 | 92 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Services | 224 | 23 | 55 | 16 | Inter | 13 | 600 | #8FBAFF |
| Example | 1359 | 25 | 50 | 18 | Inter | 12 | 600 | #C7D3E6 |
| ML service | 224 | 41 | 166 | 43 | Jakarta | 34 | 600 | #E8EEF7 |
| Example | 423 | 55 | 50 | 18 | Inter | 12 | 600 | #C7D3E6 |
| Health check | 1164 | 71 | 81 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Answered 20 s ago | 1294 | 71 | 122 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Overview | 58 | 85 | 63 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Up. Half of requests take about 0.2 s or less. One short slowdown followed Friday’s deploy at 15:30. | 224 | 92 | 751 | 20 | Inter | 16 | 400 | #9FB0C7 |
| Version | 1164 | 107 | 46 | 16 | Inter | 13 | 400 | #9FB0C7 |
| e07d1f4 | 1362 | 107 | 55 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Deployments | 58 | 129 | 87 | 17 | Inter | 14 | 400 | #9FB0C7 |
| How long requests take, in milliseconds | 224 | 134 | 267 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Fri 19 Feb, all day | 1010 | 135 | 106 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Model files | 1164 | 143 | 67 | 16 | Inter | 13 | 400 | #9FB0C7 |
| eta_v2, risk_v1 | 1324 | 143 | 92 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Deploy e07d1f4, 15:30 | 685 | 170 | 127 | 15 | Inter | 12 | 600 | #E8EEF7 |
| Services | 58 | 173 | 59 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Host | 1164 | 179 | 29 | 16 | Inter | 13 | 400 | #9FB0C7 |
| EC2, t4g.small | 1325 | 179 | 91 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 600 | 247 | 180 | 23 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Owner | 1164 | 215 | 41 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Priya | 1384 | 215 | 32 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Mobile builds | 58 | 217 | 88 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Slowest 5% start here | 291 | 235 | 138 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 400 | 247 | 247 | 23 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 3 days of history. Uptime is shown after 30 days. | 1164 | 254 | 243 | 34 | Inter | 13 | 400 | #9FB0C7 |
| Incidents | 58 | 261 | 60 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Connections | 58 | 305 | 83 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 200 | 248 | 313 | 22 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Settings on the host | 1164 | 324 | 184 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Half of requests are faster than this | 468 | 356 | 221 | 16 | Inter | 13 | 600 | #E8EEF7 |
| ML_SERVICE_TOKEN | 1164 | 372 | 129 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Set | 1395 | 372 | 21 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 0 | 262 | 380 | 8 | 15 | Inter | 12 | 400 | #E8EEF7 |
| DATABASE_URL | 1164 | 408 | 98 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Set | 1395 | 408 | 21 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Requests a minute, 26 at the evening peak | 280 | 413 | 265 | 16 | Inter | 13 | 600 | #E8EEF7 |
| MODEL_DIR | 1164 | 444 | 74 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Set | 1395 | 444 | 21 | 16 | Inter | 13 | 600 | #E8EEF7 |
| SENTRY_DSN | 1164 | 480 | 85 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Missing | 1367 | 480 | 49 | 16 | Inter | 13 | 600 | #FFC24D |
| Errors, 6 in a day | 280 | 515 | 105 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Values are never shown here. Without SENTRY_DSN the errors above come from the log only. | 1164 | 519 | 233 | 52 | Inter | 13 | 400 | #9FB0C7 |
| 00:00 | 280 | 572 | 34 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 06:00 | 472 | 572 | 34 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 12:00 | 683 | 572 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 18:00 | 892 | 572 | 31 | 15 | Inter | 12 | 400 | #E8EEF7 |
| 24:00 | 1083 | 572 | 33 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Add SENTRY_DSN | 1228 | 605 | 125 | 17 | Inter | 14 | 700 | #0E1B2C |
| If this stops | 224 | 635 | 105 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Orders still work. The API answers | 224 | 668 | 227 | 17 | Inter | 14 | 400 | #E8EEF7 |
| API calls it | 564 | 685 | 64 | 16 | Inter | 13 | 400 | #E8EEF7 |
| ML service | 792 | 685 | 69 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Postgres, reads | 1020 | 685 | 96 | 16 | Inter | 13 | 400 | #E8EEF7 |
| ML_SERVICE_ERROR | 224 | 689 | 141 | 17 | Inter | 14 | 700 | #E8EEF7 |
| and uses the rule based delivery time. | 224 | 689 | 259 | 38 | Inter | 14 | 400 | #E8EEF7 |
| Recent errors, personal data removed | 224 | 756 | 255 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 15:34 | 224 | 790 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| TimeoutError in /ml/v1/risk/score, model still loading | 288 | 790 | 321 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 3 times | 1071 | 790 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Environment | 24 | 795 | 77 | 16 | Inter | 13 | 400 | #9FB0C7 |
| What to do when it is down | 1164 | 815 | 182 | 17 | Inter | 14 | 600 | #8FBAFF |
| Staging | 24 | 820 | 48 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 15:51 | 224 | 824 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ValidationError in /ml/v1/coldchain/risk, outside_c missing | 288 | 824 | 355 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 2 times | 1071 | 824 | 45 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Open /ml/v1/health | 1164 | 851 | 129 | 17 | Inter | 14 | 600 | #8FBAFF |
| Go to operations | 24 | 852 | 104 | 16 | Inter | 13 | 600 | #8FBAFF |
| 07:30 | 224 | 858 | 37 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ConnectionError to Postgres | 288 | 858 | 174 | 16 | Inter | 13 | 400 | #E8EEF7 |
| once | 1086 | 858 | 30 | 16 | Inter | 13 | 400 | #9FB0C7 |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| InfrastructureOverviewDeploymentsService | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Infrastructure | 0 | 0 | 200 | 900 | #111C2E | – | 0px |
| Service facts | 1140 | 0 | 300 | 900 | #111C2E | – | 0px |
| – | 20 | 18 | 28 | 28 | #E8EEF7 | – | 8px |
| Example | 1352 | 23 | 64 | 22 | – | 1px solid #C7D3E6 | 4px |
| Example | 416 | 52 | 64 | 22 | – | 1px solid #C7D3E6 | 4px |
| Health checkAnswered 20 s ago | 1164 | 60 | 252 | 36 | – | 1px solid #24344D | 0px |
| Versione07d1f4 | 1164 | 96 | 252 | 36 | – | 1px solid #24344D | 0px |
| Model fileseta_v2, risk_v1 | 1164 | 132 | 252 | 36 | – | 1px solid #24344D | 0px |
| Services | 12 | 160 | 176 | 44 | #24344D | – | 10px |
| HostEC2, t4g.small | 1164 | 168 | 252 | 36 | – | 1px solid #24344D | 0px |
| OwnerPriya | 1164 | 204 | 252 | 36 | – | 1px solid #24344D | 0px |
| 3 days of history. Uptime is shown after | 1164 | 240 | 252 | 49 | – | 1px solid #24344D | 0px |
| ML_SERVICE_TOKENSet | 1164 | 361 | 252 | 36 | – | 1px solid #24344D | 0px |
| DATABASE_URLSet | 1164 | 397 | 252 | 36 | – | 1px solid #24344D | 0px |
| MODEL_DIRSet | 1164 | 433 | 252 | 36 | – | 1px solid #24344D | 0px |
| SENTRY_DSNMissing | 1164 | 469 | 252 | 36 | – | 1px solid #24344D | 0px |
| Values are never shown here. Without SEN | 1164 | 505 | 252 | 67 | – | 1px solid #24344D | 0px |
| Add SENTRY_DSN | 1164 | 592 | 252 | 44 | #FF9F1C | – | 10px |
| 15:34TimeoutError in /ml/v1/risk/score,  | 224 | 780 | 892 | 34 | – | 1px solid #24344D | 0px |
| What to do when it is downOpen /ml/v1/he | 1164 | 795 | 252 | 83 | – | 1px solid #24344D | 0px |
| 15:51ValidationError in /ml/v1/coldchain | 224 | 814 | 892 | 34 | – | 1px solid #24344D | 0px |
| 07:30ConnectionError to Postgresonce | 224 | 848 | 892 | 34 | – | 1px solid #24344D | 0px |
