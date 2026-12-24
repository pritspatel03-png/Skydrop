# IDx-01 Infrastructure: overview, first run

| | |
|---|---|
| App | Infrastructure dashboard (separate from ops; React + Vite; measured at 1440×900) |
| Tickets | INFRA-1-07, then later dashboard tickets |
| Design source | `docs/screens/html/IDx-01.html` |
| Reference | `docs/screens/reference/IDx-01.png` (2×) |

**Notes:** First run. One of nine sources is connected and has sent nothing. Unknown is grey and empty: no zeros, no 100%, no green. Sources: API, ML, simulator, Postgres, Redis, GitHub Actions, Prometheus, EC2 host, Expo. The only marigold action connects the API health check.

**Example values are never seeded into the app.** Until a source is connected the app shows the "Not connected yet" state from IDx-01, with the text in docs/infra/DASHBOARD-DATA-SOURCES.md. Panels without a drawn place (cost, inventory, load tests, app catalog, action dialogs) follow COMPONENTS-INFRA.md and docs/design/DESIGN-RULES.md; show the owner a screenshot before finishing.

## Text

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Overview | 224 | 19 | 91 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| To connect, best first | 1164 | 19 | 194 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Infrastructure | 58 | 21 | 110 | 22 | Jakarta | 17 | 700 | #E8EEF7 |
| Staging, opened for the first time | 326 | 24 | 202 | 16 | Inter | 13 | 400 | #9FB0C7 |
| API health check | 1206 | 68 | 122 | 19 | Inter | 15 | 600 | #E8EEF7 |
| We can’t tell yet if SkyDrop is up | 224 | 69 | 700 | 61 | Jakarta | 48 | 600 | #E8EEF7 |
| 1 | 1173 | 72 | 9 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Overview | 58 | 85 | 64 | 17 | Inter | 14 | 600 | #E8EEF7 |
| GET /api/v1/health every minute | 1206 | 90 | 196 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Shows if SkyDrop is up | 1206 | 109 | 142 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Deployments | 58 | 129 | 87 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 1 of 9 sources is connected and it has sent nothing so far. Start with the API, four services hang from it. | 224 | 138 | 778 | 20 | Inter | 16 | 400 | #9FB0C7 |
| GitHub Actions | 1206 | 156 | 109 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Services | 58 | 173 | 57 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Connected at 14:02. Waiting for the first run | 1206 | 178 | 194 | 34 | Inter | 13 | 400 | #9FB0C7 |
| Mobile builds | 58 | 217 | 88 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Request path | 224 | 233 | 75 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Version | 676 | 233 | 43 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Last deploy | 774 | 233 | 65 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Requests | 880 | 233 | 52 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Errors | 968 | 233 | 34 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Slowest 5% | 1042 | 233 | 67 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Prometheus | 1206 | 244 | 88 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 3 | 1173 | 248 | 9 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Incidents | 58 | 261 | 60 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Needs PROMETHEUS_URL | 1206 | 266 | 164 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Customer and hub apps | 326 | 272 | 184 | 20 | Inter | 16 | 600 | #E8EEF7 |
| No data | 677 | 282 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 775 | 282 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 881 | 282 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 969 | 282 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 1043 | 282 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Shows errors and slow requests | 1206 | 285 | 197 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Not connected yet, needs an Expo build | 326 | 294 | 245 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Connections | 58 | 305 | 83 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Host metrics | 1206 | 332 | 92 | 19 | Inter | 15 | 600 | #E8EEF7 |
| 4 | 1173 | 336 | 9 | 17 | Inter | 14 | 700 | #E8EEF7 |
| Dashboard | 326 | 340 | 84 | 20 | Inter | 16 | 600 | #E8EEF7 |
| No data | 677 | 350 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 775 | 350 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 881 | 350 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 969 | 350 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 1043 | 350 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Needs the exporter on EC2 | 1206 | 354 | 166 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Not connected yet, needs its address | 326 | 362 | 229 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Shows memory and load | 1206 | 373 | 152 | 16 | Inter | 13 | 400 | #E8EEF7 |
| API | 326 | 408 | 26 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Connect the API health check | 837 | 419 | 202 | 17 | Inter | 14 | 700 | #0E1B2C |
| Not connected yet, needs the staging address | 326 | 430 | 283 | 16 | Inter | 13 | 400 | #9FB0C7 |
| What changed | 1164 | 449 | 136 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| ML service | 370 | 476 | 85 | 20 | Inter | 16 | 600 | #E8EEF7 |
| No data | 677 | 486 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 775 | 486 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 881 | 486 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 969 | 486 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 1043 | 486 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| GitHub Actions connected | 1196 | 497 | 178 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Not connected yet, needs the API first | 370 | 498 | 234 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 14:02, by Priya | 1196 | 518 | 91 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Postgres and PostGIS | 370 | 544 | 167 | 20 | Inter | 16 | 600 | #E8EEF7 |
| No data | 677 | 554 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 775 | 554 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 881 | 554 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 969 | 554 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 1043 | 554 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Not connected yet, needs DATABASE_URL | 370 | 566 | 260 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Your first deploy appears here | 1196 | 593 | 200 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Redis | 370 | 612 | 43 | 20 | Inter | 16 | 600 | #E8EEF7 |
| No data | 677 | 622 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 775 | 622 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 881 | 622 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 969 | 622 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 1043 | 622 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Not connected yet, needs REDIS_URL | 370 | 634 | 230 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Incidents appear here too, on the same line | 1196 | 679 | 194 | 37 | Inter | 14 | 400 | #9FB0C7 |
| Simulator | 370 | 680 | 74 | 20 | Inter | 16 | 600 | #E8EEF7 |
| No data | 677 | 690 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 775 | 690 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 881 | 690 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 969 | 690 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| No data | 1043 | 690 | 48 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Not connected yet, needs the API first | 370 | 702 | 234 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Not connected, so no value is shown | 252 | 783 | 226 | 16 | Inter | 13 | 400 | #E8EEF7 |
| A number will land here | 566 | 783 | 144 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Environment | 24 | 795 | 77 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Staging | 24 | 820 | 48 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Nothing here turns green until a real check answers. Zero and 100% are measurements, so they stay blank too. | 224 | 839 | 681 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Secrets are never shown. You only see Set or Missing. | 1164 | 839 | 238 | 34 | Inter | 13 | 400 | #9FB0C7 |
| Go to operations | 24 | 852 | 104 | 16 | Inter | 13 | 600 | #8FBAFF |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| InfrastructureOverviewDeploymentsService | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Infrastructure | 0 | 0 | 200 | 900 | #111C2E | – | 0px |
| Connect and changes | 1140 | 0 | 300 | 900 | #111C2E | – | 0px |
| – | 20 | 18 | 28 | 28 | #E8EEF7 | – | 8px |
| 1 | 1164 | 67 | 28 | 28 | – | 1px solid #7E92AD | 14px |
| Overview | 12 | 72 | 176 | 44 | #24344D | – | 10px |
| – | 1164 | 155 | 28 | 28 | #E8EEF7 | – | 14px |
| 3 | 1164 | 243 | 28 | 28 | – | 1px solid #7E92AD | 14px |
| No data | 676 | 280 | 84 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 774 | 280 | 92 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 880 | 280 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 968 | 280 | 60 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 1042 | 280 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| 4 | 1164 | 331 | 28 | 28 | – | 1px solid #7E92AD | 14px |
| No data | 676 | 348 | 84 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 774 | 348 | 92 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 880 | 348 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 968 | 348 | 60 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 1042 | 348 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| – | 200 | 398 | 940 | 60 | #18263B | – | 0px |
| Connect the API health check | 760 | 407 | 356 | 42 | #FF9F1C | – | 10px |
| No data | 676 | 484 | 84 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 774 | 484 | 92 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 880 | 484 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 968 | 484 | 60 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 1042 | 484 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 676 | 552 | 84 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 774 | 552 | 92 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 880 | 552 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 968 | 552 | 60 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 1042 | 552 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 676 | 620 | 84 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 774 | 620 | 92 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 880 | 620 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 968 | 620 | 60 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 1042 | 620 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 676 | 688 | 84 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 774 | 688 | 92 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 880 | 688 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 968 | 688 | 60 | 24 | – | 1px dashed #5C7294 | 5px |
| No data | 1042 | 688 | 74 | 24 | – | 1px dashed #5C7294 | 5px |
| Not connected, so no value is shownA num | 224 | 764 | 892 | 37 | – | 1px solid #24344D | 0px |
| – | 514 | 782 | 44 | 18 | – | 1px dashed #5C7294 | 4px |
