# VayuWatch 360 · Team ACube

**Team ACube:** Anjali · Anuhya G · Avlokita Pathania (Dept. of CSBS, BMSCE)

**Live Mendix app (Track B):** https://vayuwatch-sandbox.mxapps.io

**An integrated ML framework and urban decision-support workstation for air quality estimation, hotspot diagnostics, early deterioration detection and policy intervention simulation.**
AI Datathon 2026 · Dept. of CSBS, BMSCE · Track A (Altair AI Studio / RapidMiner) · Problem: Air Quality Index

> Don't just show pollution. Explain it, investigate it, simulate it.

## Results at a glance (all computed from `city_day.csv`)

| Item | Value |
|---|---|
| Dataset | CPCB `city_day.csv`: 29,531 rows, 26 cities, 2015-01-01 to 2020-07-01 |
| Modelling subset | Delhi, Bengaluru, Mumbai, Chennai: 8,036 rows → **6,568** with AQI |
| Best model (chosen on 5-fold CV RMSE) | **Gradient Boosting**: test R² 0.936, MAE 17.3, RMSE 26.6 (Python) |
| Altair AI Studio run (2026.1.1) | GBT RMSE 27.9 · DT 33.3 · RF 34.1 · LR 36.9 (squared correlation 0.931 / 0.903 / 0.918 / 0.881) |
| Out-of-time test (train 2015–18, test 2019–20) | R² 0.937, MAE 14.9 |
| Leave-one-city-out | R² 0.01–0.58 (a city needs its own training data) |
| AQI category accuracy | 79.8 % |
| Anomaly engine | 393 alert days (241 Elevated, 96 High, 56 Critical) |
| Experimental next-day forecast | MAE 16.9 vs 18.9 for "tomorrow = today" |
| Tests | 29 / 29 passed (22 pipeline, 7 browser) |

## Submission files (`deliverables/`)

Final submitted files are named `ACube_*` (`ACube_Process.rmp`, `ACube_Dataset.csv`, `ACube_Dataset_Cleaned.csv`, `ACube_PPT.pptx`). `VayuWatch_*` copies are kept for reference.

| Email requirement | File | Status |
|---|---|---|
| 1. RapidMiner / AI Studio process (.rmp) | `VayuWatch_Process.rmp` | Generated and validated as XML. **Open it in AI Studio once before submitting** (see below) |
| 2. Dataset used, incl. cleaned version | `VayuWatch_Dataset.csv` (original), `VayuWatch_Dataset_Cleaned.csv` | Done |
| 3. 8–10 slides (PPT or PDF): problem, cleaning, models, results, insights | `VayuWatch_PPT.pptx` (10 slides) + `VayuWatch_PPT.pdf` | Done |
| 4. Track B (optional): Mendix app link | https://vayuwatch-sandbox.mxapps.io | Built in Mendix Studio Pro 11 and published (calculator, CPCB AQI, calm 3D theme) |
| Team selection, Google sign-in, upload by team leader | – | Team leader must do this in the form |
| Deadline Thu 17 Dec 2026, 6:00 PM; demo Fri 18 Dec, 10 AM, CSBS Lab | – | 5-minute demo script in deck speaker notes |
| Extra | Workstation (`frontend/index.html`), activity log, testing report | Done |

### Instruction conflicts and how they were resolved
* **Master prompt wants a React/Three.js app; the competition asks for AI Studio + dataset + slides.** The mandatory Track A items were built first. The workstation is a single offline HTML file using vanilla JS and Canvas, because the build machine had no npm access and the lab may have no internet. It opens by double-click.
* **Blueprint's `Combustion_Index = NO2 + CO`** mixes µg/m³ and mg/m³. It was replaced by `NO2/40 + CO/1.0`, each divided by its CPCB "Good" limit.
* **"Next-day forecasting"**: the main model is same-day *estimation*. A separate, clearly labelled experimental next-day model is reported against a persistence baseline.

## Repository layout
```
vayuwatch360/
├── data/raw/city_day.csv          # original CPCB data (Kaggle: rohanrao/air-quality-data-in-india)
├── ml/aqi_cpcb.py                 # CPCB National AQI sub-index calculator
├── ml/pipeline.py                 # full ML pipeline -> outputs/
├── ml/charts.py                   # figures for deck/report
├── rapidminer/make_rmp.py         # generates the AI Studio process
├── frontend/template.html         # workstation source
├── frontend/build.py              # embeds outputs/dashboard_data.json -> frontend/index.html
├── deck/scrapbook/build2.js       # final 10-slide scrapbook deck (blueprint structure)
├── deck/build_deck.js             # builds the PPTX from results.json (deck/vendor: Apache-2.0 theme helper)
├── mendix/                        # Track B: build guide, kit (theme, 41 verified expressions), generator
├── .vscode/                       # tasks, debug configs, recommended extensions
├── tests/test_vayuwatch.py        # 22 pipeline tests
├── tests/test_ui.py               # 7 browser tests (Playwright + Chrome)
├── docs/                          # log generator, DEVELOPMENT_LOG.md
├── outputs/                       # results.json, dashboard_data.json, figures/
└── deliverables/                  # everything to submit
```

## Open in VS Code
1. Unzip, then **File → Open Folder… → `VayuWatch360`**. Click **Install** when VS Code suggests the recommended extensions (Python, Pylance, Rainbow CSV, Live Server).
2. **Terminal → Run Task… → `1. Setup: create venv + install`** (once), then pick the `.venv` interpreter when VS Code asks.
3. **Ctrl+Shift+B** runs everything: pipeline → charts → .rmp → workstation → tests.
4. Open `frontend/index.html` in Chrome (or right-click → *Open with Live Server*).
5. Debug the pipeline with **F5 → "Debug: ML pipeline"**.

The repository is already a git repo with a clean commit history (`git log --oneline`). To put it on GitHub:
```bash
git remote add origin https://github.com/<your-username>/VayuWatch360.git
git branch -M main
git push -u origin main
```
To set your own name on future commits: `git config user.name "Your Name"` and `git config user.email "you@example.com"`.

## Reproduce
```bash
pip install pandas numpy scikit-learn matplotlib openpyxl          # Python 3.10+
python ml/pipeline.py --data data/raw/city_day.csv --out outputs --team VayuWatch   # ~1 min
python ml/charts.py outputs
python rapidminer/make_rmp.py --team VayuWatch --csv city_day.csv --out deliverables/VayuWatch_Process.rmp
python frontend/build.py                                          # -> frontend/index.html
npm install pptxgenjs && node deck/build_deck.js VayuWatch        # optional: rebuild deck
python tests/test_vayuwatch.py                                    # tests
```
Seed 42 throughout; re-running gives identical metrics.

## Altair AI Studio: open and run the process
1. File → Import Process… → `VayuWatch_Process.rmp`.
2. Click **01 Read city_day.csv** and set *csv file* to where `VayuWatch_Dataset.csv` (or `city_day.csv`) is on your PC.
3. Run. The Results tab shows 4 *PerformanceVector*s: Linear Regression, Decision Tree, Random Forest, Gradient Boosted Trees.
4. Save (Ctrl+S) and export again as `TeamName_Process.rmp`. This re-saves it in your installed version's format.

**If any operator shows red (version differences)**, rebuild it with these exact steps. Operator names are in the Operators panel search box:

| # | Operator | Key settings |
|---|---|---|
| 1 | Read CSV | file = city_day.csv, separator `,`, first row as names |
| 2 | Filter Examples | condition: expression `City=="Delhi" \|\| City=="Bengaluru" \|\| City=="Mumbai" \|\| City=="Chennai"` |
| 3 | Filter Examples | expression `!missing(AQI)` |
| 4 | Remove Duplicates | attributes City, Date |
| 5 | Generate Attributes | `PM_Ratio = [PM2.5]/([PM10]+1)`, `Combustion_Index = [NO2]/40+[CO]/1.0` |
| 6 | Select Attributes | subset: City, PM2.5, PM10, NO, NO2, NOx, NH3, CO, SO2, O3, Benzene, Toluene, PM_Ratio, Combustion_Index, AQI (**no AQI_Bucket, Date, Xylene**) |
| 7 | Set Role | AQI → label |
| 8 | Nominal to Numerical | attribute City, dummy coding |
| 9 | Write CSV | cleaned output (optional) |
| 10 | Split Data | ratios 0.8 / 0.2, shuffled, local seed 42 |
| 11 | Replace Missing Values | on partition 1 (train), average; connect its *preprocessing model* to an **Apply Model** on partition 2 (test) |
| 12 | Multiply ×2 | copy train and test into 4 outputs each |
| 13 | Linear Regression · Decision Tree (least_square, depth 10) · Random Forest (300 trees) · Gradient Boosted Trees (400 trees, lr 0.05, depth 5) | train on train copies |
| 14 | Apply Model ×4 | model + test copy |
| 15 | Performance (Regression) ×4 | RMSE, absolute error, squared correlation |

AI Studio's numbers will be close to, but not identical with, the Python ones (different implementations and imputation: mean vs median). Quote whichever you demo, and say which tool produced it.

## Workstation
Open `frontend/index.html` in Chrome or Edge (works offline). Also created as a private claude.ai artifact.
Views: Command Center (interactive globe; drag, scroll and click), AQI Intelligence, Hotspots, Anomaly Monitor, Explainable AI, Policy Simulator (Intervention Intelligence Engine), Historical Replay, Model Performance.
**Integration status:** offline. It shows verified exported results from `pipeline.py`; there is no live model inference. The simulator recomputes AQI live with the CPCB formula.

## Honest limitations
* Daily averages approximate the official AQI, which uses hourly 24-h and 8-h windows (formula vs dataset R² 0.83).
* Coordinates are city centres, not monitoring stations. No weather data was merged, since none with compatible daily city keys was available offline.
* Shapley values come from Monte Carlo permutation sampling (the `shap` package was unavailable).
* The simulator is a sensitivity analysis on median seasonal profiles, not a causal policy model.
* Mumbai has only 775 AQI records (data starts late), so its metrics are less certain.

## Mendix (Track B, optional)
Build kit: `mendix/MENDIX_BUILD_GUIDE.md` (about 45–60 minutes in Studio Pro 10). It covers the domain model, a 5-step microflow with copy-paste CPCB sub-index expressions (generated by `mendix/make_mendix_kit.py` and verified against `ml/aqi_cpcb.py`), pages, test cases with expected AQI values, and publishing for the submission link.

## Troubleshooting
* Globe blank: use a recent Chrome or Edge. The page draws with Canvas 2D; no WebGL needed.
* `pipeline.py` warns about Xylene: expected. It is dropped because it is 100 % missing in 3 cities.
* AI Studio cannot find the file: re-point Read CSV (step 2 above).
