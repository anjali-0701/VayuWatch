# VayuWatch 360 - Development Activity Log

| # | Time (IST) | Task | Files | Result | Status |
|---|---|---|---|---|---|
| 1 | 16-Dec 23:54 | Requirement analysis | - | Requirement checklist in README | Done |
| 2 | 16-Dec 23:55 | Environment check | - | Environment documented | Done |
| 3 | 16-Dec 23:56 | CPCB AQI module | ml/aqi_cpcb.py | Sub-indices verified at band edges | Done |
| 4 | 16-Dec 23:57 | ML pipeline | ml/pipeline.py | Pipeline ran end to end in 45 s | Done |
| 5 | 16-Dec 23:58 | Dataset acquisition | data/raw/city_day.csv | 29,531 rows x 16 cols, 26 cities, 2015-01-01 to 2020-07-01 | Done |
| 6 | 16-Dec 23:59 | First real run | outputs/* | Gradient Boosting best: R2 0.936, MAE 17.3 | Done |
| 7 | 17-Dec 00:01 | Unit audit fix | ml/pipeline.py | Combustion_Index now 4th in Shapley ranking | Done |
| 8 | 17-Dec 00:02 | RapidMiner process | rapidminer/make_rmp.py, deliverables/VayuWatch_Process.rmp | Valid XML, 34 connections, 0 broken | Done - verify in AI Studio |
| 9 | 17-Dec 00:03 | Charts | ml/charts.py, outputs/figures/*.png | All figures readable | Done |
| 10 | 17-Dec 00:05 | Presentation | deck/build_deck.js, deliverables/VayuWatch_PPT.pptx | All validations passed | Done |
| 11 | 17-Dec 00:07 | Workstation | frontend/template.html, frontend/build.py, frontend/index.html | 0 JS errors | Done |
| 12 | 17-Dec 00:10 | Intervention engine upgrade | frontend/template.html | Delhi winter: 30% PM2.5 cut moves Very Poor -> Poor | Done |
| 13 | 17-Dec 00:12 | High-DPI bug | frontend/template.html | Height stable at 1200 px | Done |
| 14 | 17-Dec 00:14 | Cleaned dataset | deliverables/VayuWatch_Dataset_Cleaned.csv | Identical metrics (reproducible, seed 42) | Done |
| 15 | 17-Dec 00:16 | Automated testing | tests/test_vayuwatch.py, tests/test_ui.py | 29/29 passed | Done |
| 16 | 17-Dec 00:20 | Documentation | docs/*, README.md | See deliverables | Done |

Full detail (purpose, tools, problems, fixes, tests) is in `VayuWatch_360_Development_Activity_Log.xlsx`.