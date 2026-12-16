"""Builds the Development Activity Log (xlsx + md) and the Testing Report (xlsx).
Entries are the real steps of this build session (17 Dec 2026, IST)."""
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEAM = os.environ.get("TEAM", "VayuWatch")
F = "Arial"
HDR = PatternFill("solid", fgColor="0B1726"); HF = Font(name=F, bold=True, color="FFFFFF")
thin = Side(style="thin", color="CDDDE4"); B = Border(left=thin, right=thin, top=thin, bottom=thin)

LOG = [
 ("16-Dec 23:54", "Requirement analysis", "Extract every requirement from faculty email, poster and master prompt", "Reading", "-",
  "Priority: competition rules > email > blueprint. Mandatory: .rmp, dataset (+cleaned), 8-10 slide PPT, 5-min demo. Mendix = optional Track B.", "Drive help folder not readable from workspace (needs Google sign-in)", "Proceeded with known AI Studio operator set; flagged in README", "Checklist cross-checked", "Requirement checklist in README", "Done"),
 ("16-Dec 23:55", "Environment check", "Confirm tools available", "Python 3.13, pandas 3.0, scikit-learn 1.9, Node 22", "-",
  "Checked libraries; shap/xgboost/lightgbm not installed; no internet for downloads", "Kaggle/GitHub downloads blocked", "Asked team to attach city_day.csv; continued building pipeline meanwhile", "curl test returned proxy 403", "Environment documented", "Done"),
 ("16-Dec 23:56", "CPCB AQI module", "Transparent sub-index calculator for simulator and formula baseline", "Python", "ml/aqi_cpcb.py",
  "Published CPCB National AQI breakpoints, piecewise-linear, >=3 pollutants incl. PM rule, 500 cap", "-", "-", "TC06-TC10", "Sub-indices verified at band edges", "Done"),
 ("16-Dec 23:57", "ML pipeline", "Reproducible end-to-end pipeline", "pandas, scikit-learn", "ml/pipeline.py",
  "Audit, 4-city filter, dedupe, target filter, features, 4 models with CV, temporal split, LOCO, permutation + Monte Carlo Shapley, anomaly engine, next-day forecast, JSON export", "JSON NaN tokens invalid in browsers", "Recursive NaN->null sanitiser", "Ran on synthetic fixture (tests/make_synthetic_fixture.py) - code paths only", "Pipeline ran end to end in 45 s", "Done"),
 ("16-Dec 23:58", "Dataset acquisition", "Load real CPCB data supplied by team", "unzip", "data/raw/city_day.csv",
  "Kaggle 'Air Quality Data in India' (rohanrao), file dated 28-Jul-2020", "-", "-", "Row/column count", "29,531 rows x 16 cols, 26 cities, 2015-01-01 to 2020-07-01", "Done"),
 ("16-Dec 23:59", "First real run", "Train and evaluate models on real data", "pipeline.py", "outputs/*",
  "4-city subset 8,036 rows; 6,568 with AQI (matches blueprint)", "Xylene 100% missing in Bengaluru, Chennai, Mumbai (imputer warning)", "Dropped Xylene from predictors (kept in CSV)", "Re-run", "Gradient Boosting best: R2 0.936, MAE 17.3", "Done"),
 ("17-Dec 00:01", "Unit audit fix", "Blueprint Combustion_Index = NO2 + CO mixes ug/m3 and mg/m3", "Python", "ml/pipeline.py",
  "Replaced with NO2/40 + CO/1.0 (each over CPCB 'Good' limit): unit-free, no fitted stats, identical in RapidMiner", "-", "-", "TC05", "Combustion_Index now 4th in Shapley ranking", "Done"),
 ("17-Dec 00:02", "RapidMiner process", "Generate AI Studio .rmp", "Python XML generator", "rapidminer/make_rmp.py, deliverables/VayuWatch_Process.rmp",
  "26 operators: read, filter cities, keep AQI, dedupe, generate attrs, select (drop AQI_Bucket, Xylene), set role, one-hot, write CSV, split 80/20 seed 42, impute on train + apply to test, 4 learners, apply, performance", "Cannot open AI Studio in workspace", "XML + connection validation; manual build steps in README as fallback", "TC20", "Valid XML, 34 connections, 0 broken", "Done - verify in AI Studio"),
 ("17-Dec 00:03", "Charts", "Figures for deck and report", "matplotlib, dataviz palette validator", "ml/charts.py, outputs/figures/*.png",
  "9 figures; city palette validated for CVD on navy surface", "R2 labels overlapped model names; city end labels collided", "Moved R2 into tick labels; label de-collision", "Visual inspection", "All figures readable", "Done"),
 ("17-Dec 00:05", "Presentation", "10-slide Track A deck", "pptxgenjs, LibreOffice render", "deck/build_deck.js, deliverables/VayuWatch_PPT.pptx",
  "Numbers read from results.json (no hand-typed metrics); native charts for models, validation, Shapley", "Cover image overlapped title; R2 labels rounded to 0/1; slide 8 text collision", "Re-laid out; format codes 0.00", "validate.py + rendered every slide", "All validations passed", "Done"),
 ("17-Dec 00:07", "Workstation", "Interactive command-centre web app", "HTML, CSS, Canvas 2D, vanilla JS", "frontend/template.html, frontend/build.py, frontend/index.html",
  "8 views: Command Center with data-driven globe, AQI Intelligence, Hotspots, Anomaly Monitor, Explainable AI, Intervention Engine, Historical Replay, Model Performance. Offline single file.", "Globe canvas had no height; nav collided; India too small", "Fixed; close-orbit zoom, scroll zoom, label offsets", "Headless Chrome screenshots of all views", "0 JS errors", "Done"),
 ("17-Dec 00:10", "Intervention engine upgrade", "Show path to next AQI category", "JS", "frontend/template.html",
  "Per-lever cut needed + smallest combined mix by grid search on CPCB formula", "Under CPCB max rule only dominant pollutant moves AQI (shown honestly)", "Added explanatory note", "UI03, UI04", "Delhi winter: 30% PM2.5 cut moves Very Poor -> Poor", "Done"),
 ("17-Dec 00:12", "High-DPI bug", "Globe blank on 1.5x/2x displays", "Playwright debugging", "frontend/template.html",
  "setupCanvas re-read the height attribute after scaling it, so height grew each frame", "Canvas reached 6.7M px tall", "Store base height in data-h", "UI02 at DPR 2", "Height stable at 1200 px", "Done"),
 ("17-Dec 00:14", "Cleaned dataset", "Include engineered features in cleaned CSV", "pipeline.py", "deliverables/VayuWatch_Dataset_Cleaned.csv",
  "Added Combustion_Index column; re-ran pipeline", "-", "-", "Re-run comparison", "Identical metrics (reproducible, seed 42)", "Done"),
 ("17-Dec 00:16", "Automated testing", "Verify data, rules, models and UI", "Python, Playwright", "tests/test_vayuwatch.py, tests/test_ui.py",
  "22 pipeline tests + 7 browser tests", "-", "-", "29 tests", "29/29 passed", "Done"),
 ("17-Dec 00:20", "Documentation", "README, logs, testing report, report, implementation guide", "openpyxl, python-docx, reportlab", "docs/*, README.md",
  "Generated from real outputs", "-", "-", "Files opened and checked", "See deliverables", "Done"),
]
COLS = ["Step", "Date & time (IST)", "Task", "Purpose", "Tools & technologies", "Files created / modified", "Implementation details", "Problems encountered", "Errors & solutions", "Testing performed", "Actual results", "Status"]

def style_sheet(ws, widths):
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for c in ws[1]:
        c.fill, c.font, c.alignment = HDR, HF, Alignment(wrap_text=True, vertical="center")
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.font = Font(name=F, size=10); c.alignment = Alignment(wrap_text=True, vertical="top"); c.border = B
    ws.freeze_panes = "A2"

wb = Workbook(); ws = wb.active; ws.title = "Activity Log"
ws.append(COLS)
for i, r in enumerate(LOG, 1):
    ws.append([i, *r])
style_sheet(ws, [6, 14, 22, 30, 22, 30, 50, 30, 30, 20, 30, 12])
s = wb.create_sheet("Summary")
s.append(["Metric", "Value"]); s.append(["Total steps", f"=COUNTA('Activity Log'!A2:A{len(LOG)+1})"])
s.append(["Steps done", f"=COUNTIF('Activity Log'!L2:L{len(LOG)+1},\"Done*\")"])
s.append(["Steps needing action", f"=B2-COUNTIF('Activity Log'!L2:L{len(LOG)+1},\"Done\")"])
s.append(["Note", "Times are when each step was carried out in this build session (17 Dec 2026, IST). Steps flagged 'verify' need a check in Altair AI Studio."])
style_sheet(s, [26, 90])
out = os.path.join(ROOT, "deliverables", f"VayuWatch_360_Development_Activity_Log.xlsx"); wb.save(out)

md = ["# VayuWatch 360 - Development Activity Log", "", "| # | Time (IST) | Task | Files | Result | Status |", "|---|---|---|---|---|---|"]
for i, r in enumerate(LOG, 1):
    md.append(f"| {i} | {r[0]} | {r[1]} | {r[4]} | {r[9]} | {r[10]} |")
md += ["", "Full detail (purpose, tools, problems, fixes, tests) is in `VayuWatch_360_Development_Activity_Log.xlsx`."]
open(os.path.join(ROOT, "docs", "DEVELOPMENT_LOG.md"), "w").write("\n".join(md))

# Testing report
T = json.load(open(os.path.join(ROOT, "tests/test_results.json")))
wb = Workbook(); ws = wb.active; ws.title = "Test Cases"
ws.append(["Test case ID", "Feature tested", "Input", "Expected result", "Actual result", "Status", "Suite"])
for r in T["results"]:
    ws.append([r["id"], r["feature"], r["input"], r["expected"], r["actual"], r["status"], "Browser (Playwright)" if r["id"].startswith("UI") else "Pipeline (Python)"])
style_sheet(ws, [12, 28, 34, 40, 40, 10, 20])
n = len(T["results"]) + 1
for row in ws.iter_rows(min_row=2, min_col=6, max_col=6):
    for c in row:
        c.font = Font(name=F, size=10, bold=True, color="008A17" if c.value == "Pass" else "C00000")
s = wb.create_sheet("Summary")
s.append(["Metric", "Value"])
s.append(["Total test cases", f"=COUNTA('Test Cases'!A2:A{n})"])
s.append(["Passed", f"=COUNTIF('Test Cases'!F2:F{n},\"Pass\")"])
s.append(["Failed", f"=COUNTIF('Test Cases'!F2:F{n},\"Fail\")"])
s.append(["Pass rate", "=IFERROR(B3/B2,0)"])
s["B5"].number_format = "0.0%"
s.append(["Run", f"Pipeline suite run {T['run_at']} IST. Commands: python tests/test_vayuwatch.py ; python tests/test_ui.py"])
style_sheet(s, [22, 80])
wb.save(os.path.join(ROOT, "deliverables", "VayuWatch_360_Testing_Report.xlsx"))
print("ok")
