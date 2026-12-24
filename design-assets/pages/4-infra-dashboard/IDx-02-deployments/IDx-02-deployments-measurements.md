# IDx-02 Infrastructure: deployments

| | |
|---|---|
| App | Infrastructure dashboard (separate from ops; React + Vite; measured at 1440×900) |
| Tickets | INFRA-2-07, INFRA-5-06 |
| Design source | `docs/screens/html/IDx-02.html` |
| Reference | `docs/screens/reference/IDx-02.png` (2×) |

**Notes:** All values are stamped Example. What runs now per environment, a week of deploys per service, then the list. A failed deploy sits above the Line because it never went live. The error row stays outlined until Prometheus is connected. Roll back opens the rollback workflow in GitHub and warns about migrations.

**Example values are never seeded into the app.** Until a source is connected the app shows the "Not connected yet" state from IDx-01, with the text in docs/infra/DASHBOARD-DATA-SOURCES.md. Panels without a drawn place (cost, inventory, load tests, app catalog, action dialogs) follow COMPONENTS-INFRA.md and docs/design/DESIGN-RULES.md; show the owner a screenshot before finishing.

## Text

| Text | x | y | w | h | Font | Size | Weight | Colour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Deployments | 224 | 19 | 127 | 25 | Jakarta | 20 | 700 | #E8EEF7 |
| Infrastructure | 58 | 21 | 110 | 22 | Jakarta | 17 | 700 | #E8EEF7 |
| Example | 365 | 23 | 50 | 18 | Inter | 12 | 600 | #C7D3E6 |
| 4f2c91a | 1164 | 23 | 77 | 25 | Jakarta | 20 | 600 | #E8EEF7 |
| Every value on this page is an example until GitHub Actions sends a run. | 438 | 24 | 443 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Example | 1359 | 27 | 50 | 18 | Inter | 12 | 600 | #C7D3E6 |
| Return days_left from the server clock | 1164 | 57 | 178 | 41 | Inter | 15 | 400 | #E8EEF7 |
| Staging is running | 224 | 64 | 119 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Demo is running | 700 | 64 | 108 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 4f2c91a | 224 | 82 | 185 | 61 | Jakarta | 48 | 600 | #E8EEF7 |
| 9ac3352 | 700 | 82 | 194 | 61 | Jakarta | 48 | 600 | #E8EEF7 |
| Overview | 58 | 85 | 63 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Deployments | 58 | 129 | 89 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Jira | 1164 | 129 | 25 | 17 | Inter | 14 | 400 | #9FB0C7 |
| SKY-214 | 1352 | 129 | 64 | 17 | Inter | 14 | 600 | #8FBAFF |
| Return days_left from the server clock | 224 | 147 | 294 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Add inventory_batches table | 700 | 147 | 220 | 20 | Inter | 16 | 600 | #E8EEF7 |
| Asha, API, 2 h 50 min ago | 224 | 171 | 170 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Asha, API, yesterday at 17:05, 1 deploy behind | 700 | 171 | 302 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Lint and types | 1164 | 171 | 94 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Passed | 1367 | 171 | 49 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Services | 58 | 173 | 57 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Tests | 1164 | 213 | 35 | 17 | Inter | 14 | 400 | #9FB0C7 |
| 212 passed | 1336 | 213 | 80 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Mobile builds | 58 | 217 | 88 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Sun | 356 | 222 | 22 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Mon | 464 | 222 | 25 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Tue | 572 | 222 | 21 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Wed | 680 | 222 | 26 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Thu | 788 | 222 | 22 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Fri | 896 | 222 | 14 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Today | 1004 | 222 | 35 | 15 | Inter | 12 | 400 | #E8EEF7 |
| Secret scan | 1164 | 255 | 79 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Clean | 1377 | 255 | 39 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Incidents | 58 | 261 | 60 | 17 | Inter | 14 | 400 | #9FB0C7 |
| API | 224 | 265 | 23 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Migration | 1164 | 297 | 62 | 17 | Inter | 14 | 400 | #9FB0C7 |
| None | 1380 | 297 | 36 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Connections | 58 | 305 | 83 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Dashboard | 224 | 311 | 74 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Started by | 1164 | 339 | 68 | 17 | Inter | 14 | 400 | #9FB0C7 |
| Merge to main | 1319 | 339 | 97 | 17 | Inter | 14 | 600 | #E8EEF7 |
| ML service | 224 | 357 | 74 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Open the log | 1164 | 381 | 86 | 17 | Inter | 14 | 600 | #8FBAFF |
| Simulator | 224 | 403 | 65 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Errors | 224 | 457 | 41 | 17 | Inter | 14 | 600 | #E8EEF7 |
| Not connected yet, needs PROMETHEUS_URL. Errors will line up under each deploy. | 366 | 458 | 517 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Going back | 1164 | 458 | 82 | 19 | Inter | 15 | 600 | #E8EEF7 |
| The deploy before this one ran a migration. Rolling back past it keeps the new table, so check with Asha first. | 1164 | 485 | 232 | 80 | Inter | 14 | 400 | #9FB0C7 |
| Commit | 224 | 513 | 44 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Change | 306 | 513 | 44 | 15 | Inter | 12 | 400 | #9FB0C7 |
| By | 582 | 513 | 15 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Service | 652 | 513 | 43 | 15 | Inter | 12 | 400 | #9FB0C7 |
| When | 756 | 513 | 33 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Took | 890 | 513 | 28 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Migration | 972 | 513 | 53 | 15 | Inter | 12 | 400 | #9FB0C7 |
| Result | 1052 | 513 | 35 | 15 | Inter | 12 | 400 | #9FB0C7 |
| 4f2c91a | 224 | 549 | 54 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Return days_left from the server clock | 306 | 549 | 233 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Asha | 582 | 549 | 31 | 16 | Inter | 13 | 400 | #9FB0C7 |
| API | 652 | 549 | 21 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Today 11:20 | 756 | 549 | 78 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 3 m 41 s | 890 | 549 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| None | 972 | 549 | 33 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Live | 1074 | 549 | 25 | 16 | Inter | 13 | 400 | #E8EEF7 |
| b81e07d | 224 | 591 | 58 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Expiry screen for tablets | 306 | 591 | 149 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Dev | 582 | 591 | 24 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Dashboard | 652 | 591 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Today 10:52 | 756 | 591 | 78 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 1 m 12 s | 890 | 591 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| None | 972 | 591 | 33 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Live | 1074 | 591 | 25 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Roll back in GitHub | 1215 | 597 | 128 | 17 | Inter | 14 | 600 | #E8EEF7 |
| 9ac3352 | 224 | 633 | 57 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Add inventory_batches table | 306 | 633 | 174 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Asha | 582 | 633 | 31 | 16 | Inter | 13 | 400 | #9FB0C7 |
| API | 652 | 633 | 21 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Yesterday 17:05 | 756 | 633 | 102 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 4 m 08 s | 890 | 633 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Ran | 972 | 633 | 23 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Done | 1074 | 633 | 32 | 16 | Inter | 13 | 400 | #E8EEF7 |
| e07d1f4 | 224 | 675 | 55 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Risk model v1 | 306 | 675 | 86 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Priya | 582 | 675 | 31 | 16 | Inter | 13 | 400 | #9FB0C7 |
| ML service | 652 | 675 | 68 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Yesterday 15:30 | 756 | 675 | 102 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 6 m 20 s | 890 | 675 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| None | 972 | 675 | 33 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Live | 1074 | 675 | 25 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Mobile builds | 1164 | 682 | 97 | 19 | Inter | 15 | 600 | #E8EEF7 |
| Not connected yet, needs an Expo token. App builds and over-the-air updates will show here. | 1164 | 709 | 228 | 59 | Inter | 14 | 400 | #9FB0C7 |
| c5518be | 224 | 717 | 57 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Hatch style on zones | 306 | 717 | 129 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Dev | 582 | 717 | 24 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Dashboard | 652 | 717 | 67 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Thu 18:44 | 756 | 717 | 64 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 1 m 09 s | 890 | 717 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| None | 972 | 717 | 33 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Done | 1074 | 717 | 32 | 16 | Inter | 13 | 400 | #E8EEF7 |
| 77a0b2c | 224 | 759 | 57 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Airspace zone editor | 306 | 759 | 127 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Asha | 582 | 759 | 31 | 16 | Inter | 13 | 400 | #9FB0C7 |
| API | 652 | 759 | 21 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Thu 16:10 | 756 | 759 | 64 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 2 m 55 s | 890 | 759 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Ran | 972 | 759 | 23 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Failed | 1074 | 759 | 37 | 16 | Inter | 13 | 600 | #FF9DA0 |
| Environment | 24 | 795 | 77 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 77a0b2c | 224 | 801 | 57 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Airspace zone editor, second try | 306 | 801 | 199 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Asha | 582 | 801 | 31 | 16 | Inter | 13 | 400 | #9FB0C7 |
| API | 652 | 801 | 21 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Thu 16:38 | 756 | 801 | 64 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 3 m 32 s | 890 | 801 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Ran | 972 | 801 | 23 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Done | 1074 | 801 | 32 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Staging | 24 | 820 | 48 | 16 | Inter | 13 | 600 | #E8EEF7 |
| 31f9d60 | 224 | 843 | 55 | 16 | Inter | 13 | 600 | #E8EEF7 |
| Battery curve per drone | 306 | 843 | 146 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Kabir | 582 | 843 | 32 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Simulator | 652 | 843 | 58 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Wed 12:15 | 756 | 843 | 68 | 16 | Inter | 13 | 400 | #9FB0C7 |
| 2 m 02 s | 890 | 843 | 54 | 16 | Inter | 13 | 400 | #9FB0C7 |
| None | 972 | 843 | 33 | 16 | Inter | 13 | 400 | #9FB0C7 |
| Live | 1074 | 843 | 25 | 16 | Inter | 13 | 400 | #E8EEF7 |
| Connect Expo | 1242 | 845 | 95 | 17 | Inter | 14 | 700 | #0E1B2C |
| Go to operations | 24 | 852 | 104 | 16 | Inter | 13 | 600 | #8FBAFF |

## Boxes

| Element | x | y | w | h | Fill | Border | Radius |
| --- | --- | --- | --- | --- | --- | --- | --- |
| InfrastructureOverviewDeploymentsService | 0 | 0 | 1440 | 900 | #0A1320 | – | 0px |
| Infrastructure | 0 | 0 | 200 | 900 | #111C2E | – | 0px |
| Deploy 4f2c91a | 1140 | 0 | 300 | 900 | #111C2E | – | 0px |
| – | 20 | 18 | 28 | 28 | #E8EEF7 | – | 8px |
| Example | 358 | 20 | 64 | 22 | – | 1px solid #C7D3E6 | 4px |
| Example | 1352 | 25 | 64 | 22 | – | 1px solid #C7D3E6 | 4px |
| Deployments | 12 | 116 | 176 | 44 | #24344D | – | 10px |
| JiraSKY-214 | 1164 | 116 | 252 | 42 | – | 1px solid #24344D | 0px |
| Lint and typesPassed | 1164 | 158 | 252 | 42 | – | 1px solid #24344D | 0px |
| Tests212 passed | 1164 | 200 | 252 | 42 | – | 1px solid #24344D | 0px |
| Secret scanClean | 1164 | 242 | 252 | 42 | – | 1px solid #24344D | 0px |
| MigrationNone | 1164 | 284 | 252 | 42 | – | 1px solid #24344D | 0px |
| Started byMerge to main | 1164 | 326 | 252 | 42 | – | 1px solid #24344D | 0px |
| Open the log | 1164 | 368 | 252 | 42 | – | 1px solid #24344D | 0px |
| Going backThe deploy before this one ran | 1164 | 440 | 252 | 127 | – | 1px solid #24344D | 0px |
| 4f2c91aReturn days_left from the server  | 200 | 536 | 940 | 42 | #24344D | – | 0px |
| Roll back in GitHub | 1164 | 584 | 252 | 44 | – | 1px solid #3A4E6C | 10px |
| Mobile buildsNot connected yet, needs an | 1164 | 664 | 252 | 106 | – | 1px solid #24344D | 0px |
| Connect Expo | 1164 | 832 | 252 | 44 | #FF9F1C | – | 10px |
