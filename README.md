<div align="center">

# VayuWatch 360

### Air quality intelligence for Indian cities

**Estimate AQI · Explain what drives it · Detect deterioration early · Simulate interventions**

[![Live App](https://img.shields.io/badge/Live_App-Mendix-0FA3A3?style=for-the-badge)](https://vayuwatch-sandbox.mxapps.io)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![scikit--learn](https://img.shields.io/badge/scikit--learn-ML-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)
![Altair AI Studio](https://img.shields.io/badge/Altair_AI_Studio-Workflow-5B2C83?style=for-the-badge)
![Tests](https://img.shields.io/badge/tests-29%2F29_passing-2EA44F?style=for-the-badge)

<img src="outputs/figures/workstation.png" alt="VayuWatch 360 workstation" width="900">

</div>

---

## Overview

Most air quality dashboards tell you *what* the AQI is. VayuWatch 360 is built to answer the questions that come next: **why** it is high, **when** it started getting worse, and **what** would bring it down.

The system covers four major Indian cities (Delhi, Bengaluru, Mumbai, Chennai) using five years of CPCB monitoring data. It combines four parts:

| | Component | What it does |
|---|---|---|
| 🧠 | **ML pipeline** | Leak-free regression pipeline that estimates AQI from pollutant readings, with cross-validation, out-of-time and cross-city validation |
| 🔍 | **Explainability** | Shapley-value attribution and dominant-pollutant analysis that show which pollutant is driving each reading |
| 🚨 | **Anomaly engine** | Rolling z-score detector that flags sudden deterioration against each city's own recent baseline |
| 🎛️ | **Policy simulator** | Recomputes AQI with the official CPCB formula under "what-if" pollutant reductions |

It ships as an **offline analytics workstation** (a single HTML file), a reproducible **Altair AI Studio process**, and a **published Mendix web app**.

---

## Key results

<table>
<tr>
<td align="center"><h2>0.936</h2>R² on held-out test set</td>
<td align="center"><h2>17.3</h2>Mean absolute error (AQI points)</td>
<td align="center"><h2>0.937</h2>R² on unseen years (2019–20)</td>
<td align="center"><h2>79.8%</h2>AQI category accuracy</td>
</tr>
</table>

### Model comparison

Four models trained on 6,568 city-days, evaluated on a 20% hold-out and 5-fold cross-validation. The best model was selected on cross-validated RMSE.

| Model | Test R² | Test MAE | Test RMSE | 5-fold CV R² |
|---|:---:|:---:|:---:|:---:|
| Linear Regression | 0.890 | 23.8 | 34.9 | 0.881 |
| Decision Tree | 0.897 | 22.4 | 33.8 | 0.890 |
| Random Forest | 0.935 | 17.4 | 26.9 | 0.927 |
| **Gradient Boosting** | **0.936** | **17.3** | **26.6** | **0.928** |

The same workflow, rebuilt in **Altair AI Studio**, gives the same model ranking: Gradient Boosted Trees came out best with RMSE 27.9 and squared correlation 0.931.

<p align="center">
<img src="outputs/figures/model_comparison.png" width="48%">
<img src="outputs/figures/actual_vs_predicted.png" width="48%">
</p>

### Robustness checks

| Test | Setup | Result |
|---|---|---|
| Out-of-time | Train 2015–2018 → test 2019–2020 | R² **0.937**, MAE 14.9 |
| Next-day forecast (experimental) | Tomorrow's AQI from today's readings | MAE **16.9** vs 18.9 for the "tomorrow = today" baseline |
| Leave-one-city-out | Train on 3 cities, test on the 4th | R² 0.04–0.57. Each city needs its own training data |

---

## Insights from the data

**Delhi is in a different league.** Its mean AQI is 259.5, against 94–115 in the other three cities, and **65% of Delhi's days** are rated *Poor* or worse. In Bengaluru it is 2%.

**Particulates drive the index.** PM10 (r = 0.92) and PM2.5 (r = 0.89) correlate most strongly with AQI. PM2.5 is also the most important feature in the Shapley analysis.

**Winter is the danger season.** Every city peaks between November and January, when emissions combine with poor dispersion.

**Anomalies line up with real events.** The engine flagged 393 alert days (56 of them *Critical*). Two examples:
- **Chennai, 27 Oct 2019 (Deepavali):** AQI 306 against a baseline of 93 (z = 9.5)
- **Delhi, 3 Nov 2019:** AQI 659 during the post-harvest smog episode. The PM2.5/PM10 ratio was 0.82, which points to combustion. Bengaluru was at 89 on the same day.

**Targeting matters more than volume.** In the simulator, a 30% PM2.5 cut brings Delhi's winter AQI from 338 down to 294. An SO₂ cut changes nothing, because AQI is set by the *worst* pollutant.

<p align="center">
<img src="outputs/figures/seasonal_heatmap.png" width="48%">
<img src="outputs/figures/shap_importance.png" width="48%">
</p>
<p align="center">
<img src="outputs/figures/anomaly_timeline_delhi.png" width="97%">
</p>

---

## Methodology

```
CPCB city_day.csv ─► City filter ─► Clean & de-duplicate ─► Feature engineering ─► Train/test split
   29,531 rows        4 cities        drop missing AQI,         PM_Ratio,                80 / 20
                                      drop Xylene               Combustion_Index         seed 42
                                                                                            │
     Dashboard ◄── Anomalies ◄── Shapley explanations ◄── 4 regressors ◄── Imputation (train-only)
```

**Data.** Central Pollution Control Board daily city records, 2015–2020. The 4-city subset has 8,036 rows, of which 6,568 have a recorded AQI.

**Preventing leakage.**
- `AQI_Bucket` and `Date` are excluded from the predictors.
- Missing-value imputation is fitted on the training split only.
- Xylene is dropped because it is 100% missing in three of the four cities.

**Engineered features.**
- `PM_Ratio = PM2.5 / (PM10 + 1)` separates combustion-dominated pollution from dust-dominated pollution.
- `Combustion_Index = NO2/40 + CO/1.0` normalises each gas by its CPCB *Good* limit so the units are comparable.

**AQI computation.** `ml/aqi_cpcb.py` implements the CPCB National AQI sub-index breakpoints. The Mendix app and the simulator use the same logic, and the Mendix expressions are checked against it.

**Anomaly detection.** Each day is compared with a rolling 30-record baseline that excludes the current day. A day is flagged when z ≥ 2 and AQI has risen by at least 30 points. Alerts are graded *Elevated*, *High* or *Critical*.

---

## The workstation

A fully offline, single-file analytics app. Open `frontend/index.html` in Chrome or Edge; there is nothing to install.

| View | Purpose |
|---|---|
| **Command Center** | Interactive 3D globe with live city status |
| **AQI Intelligence** | Trends, seasonality and city comparisons |
| **Hotspots** | Ranking of worst periods and dominant pollutants |
| **Anomaly Monitor** | Alert timeline with severity and baseline context |
| **Explainable AI** | Shapley attribution for any prediction |
| **Policy Simulator** | What-if pollutant reductions with live CPCB recomputation |
| **Historical Replay** | Step through any city's history day by day |
| **Model Performance** | Metrics, residuals and validation results |

<p align="center"><img src="outputs/figures/workstation_simulator.png" width="85%"></p>

A 44-page illustrated guide to every feature is in [`deliverables/VayuWatch_360_Workstation_User_Guide.pdf`](deliverables/VayuWatch_360_Workstation_User_Guide.pdf).

## The web app

**[vayuwatch-sandbox.mxapps.io](https://vayuwatch-sandbox.mxapps.io)** is built with Mendix. Enter a city's pollutant readings to get the CPCB AQI, its category, the dominant pollutant and health guidance. The theme and all 41 sub-index expressions are in [`mendix/kit/`](mendix/kit).

---

## Getting started

```bash
git clone https://github.com/anjali-0701/VayuWatch.git
cd VayuWatch
pip install -r requirements.txt
```

| Step | Command |
|---|---|
| Run the ML pipeline (~1 min) | `python ml/pipeline.py --data data/raw/city_day.csv --out outputs` |
| Generate figures | `python ml/charts.py outputs` |
| Build the AI Studio process | `python rapidminer/make_rmp.py --csv city_day.csv --out deliverables/VayuWatch_Process.rmp` |
| Build the workstation | `python frontend/build.py` |
| Run the tests | `python tests/test_vayuwatch.py` |

A fixed random seed (42) is used throughout, so every run reproduces the same metrics.

**VS Code users:** open the folder and press **Ctrl+Shift+B** to run the whole build. Tasks, debug configurations and recommended extensions are in `.vscode/`.

**Altair AI Studio:**
1. Go to **File → Import Process** and choose `deliverables/ACube_Process.rmp`.
2. Point the *Read CSV* operator at `city_day.csv`.
3. Click **Run**. You get performance results for all four models.

---

## Project structure

```
VayuWatch/
├── data/raw/            CPCB source dataset
├── ml/                  AQI calculator, ML pipeline, chart generation
├── rapidminer/          Altair AI Studio process generator
├── frontend/            Workstation source and build script
├── mendix/              Web app theme, expressions, build guide
├── deck/                Presentation builders
├── docs/                Report, guides and development log
├── tests/               22 pipeline tests + 7 browser tests
├── outputs/             Metrics (JSON), dashboard data, figures
└── deliverables/        Final process, datasets, report, guides
```

## Documentation

| Document | Description |
|---|---|
| [Final Report](deliverables/VayuWatch_360_Final_Report.pdf) | Full methodology, results and discussion |
| [Implementation Guide](deliverables/VayuWatch_360_Implementation_Guide.pdf) | How the system is put together |
| [Workstation User Guide](deliverables/VayuWatch_360_Workstation_User_Guide.pdf) | Feature walkthrough with screenshots |
| [Mendix App Guide](deliverables/VayuWatch_Mendix_App_Guide.pdf) | Building the web app step by step |
| [Testing Report](deliverables/VayuWatch_360_Testing_Report.xlsx) | Test cases and results |

---

## Limitations

- Daily averages approximate the official AQI, which uses hourly 24-hour and 8-hour windows (formula vs reported AQI: R² 0.83).
- City-centre coordinates are used, not individual monitoring stations. No weather data is included.
- Shapley values are estimated by Monte Carlo permutation sampling.
- The simulator is a sensitivity analysis on seasonal median profiles, not a causal policy model.
- Mumbai has fewer records (775), so its estimates are less certain.

## Roadmap

- Merge meteorological data (wind, humidity, boundary-layer height)
- Station-level coverage and real-time CPCB feeds
- Multi-day forecasting with uncertainty bands
- Live model inference in the workstation and the web app

---

## Team

Built by **Team ACube**: **Anjali**, **Anuhya G** and **Avlokita Pathania**, Department of Computer Science and Business Systems, B.M.S. College of Engineering, Bengaluru.

**Data source:** Central Pollution Control Board, via [Air Quality Data in India](https://www.kaggle.com/datasets/rohanrao/air-quality-data-in-india) (Kaggle).
