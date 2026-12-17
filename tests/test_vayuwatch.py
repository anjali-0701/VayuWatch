"""Automated checks for VayuWatch 360. Run: python tests/test_vayuwatch.py
Writes tests/test_results.json (used to build the Testing Report)."""
import json, os, sys, time, xml.etree.ElementTree as ET
import numpy as np, pandas as pd
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "ml"))
import aqi_cpcb as cp
from pipeline import anomalies, CombustionIndex, FEAT_POLL

OUT = os.path.join(ROOT, "outputs")
R = json.load(open(os.path.join(OUT, "results.json")))
results = []


def test(tid, feature, inp, expected, fn):
    try:
        actual, ok = fn()
    except Exception as e:  # noqa
        actual, ok = f"ERROR: {e}", False
    results.append({"id": tid, "feature": feature, "input": inp, "expected": expected, "actual": str(actual), "status": "Pass" if ok else "Fail"})
    print(("PASS " if ok else "FAIL ") + tid, feature, "->", actual)


raw = pd.read_csv(os.path.join(ROOT, "data/raw/city_day.csv"))
clean = pd.read_csv(os.path.join(OUT, [f for f in os.listdir(OUT) if f.endswith("_Dataset_Cleaned.csv")][0]))
test("TC01", "Dataset load", "city_day.csv", "29,531 rows, 26 cities, 16 columns",
     lambda: ((len(raw), raw.City.nunique(), raw.shape[1]), (len(raw), raw.City.nunique(), raw.shape[1]) == (29531, 26, 16)))
test("TC02", "City filter + target filter", "4 cities, AQI present", "6,568 rows (blueprint expectation)",
     lambda: (len(clean), len(clean) == 6568))
test("TC03", "Duplicates", "cleaned CSV", "0 duplicate City+Date pairs",
     lambda: (int(clean.duplicated(["City", "Date"]).sum()), clean.duplicated(["City", "Date"]).sum() == 0))
test("TC04", "Target leakage", "model feature list", "AQI_Bucket and AQI not in predictors",
     lambda: (FEAT_POLL, "AQI_Bucket" not in FEAT_POLL and "AQI" not in FEAT_POLL))
test("TC05", "Unit-safe Combustion_Index", "NO2=40 ug/m3, CO=1.0 mg/m3", "2.0",
     lambda: (float(CombustionIndex().transform(pd.DataFrame({"NO2": [40.0], "CO": [1.0]}))["Combustion_Index"][0]),
              abs(CombustionIndex().transform(pd.DataFrame({"NO2": [40.0], "CO": [1.0]}))["Combustion_Index"][0] - 2) < 1e-9))
test("TC06", "CPCB sub-index", "PM2.5 = 60 ug/m3", "100 (top of Satisfactory)", lambda: (cp.sub_index("PM2.5", 60), abs(cp.sub_index("PM2.5", 60) - 100) < 1e-9))
test("TC07", "CPCB sub-index", "PM10 = 250 ug/m3", "200", lambda: (cp.sub_index("PM10", 250), abs(cp.sub_index("PM10", 250) - 200) < 1e-9))
test("TC08", "CPCB sub-index cap", "PM2.5 = 900 ug/m3", "500 (capped)", lambda: (cp.sub_index("PM2.5", 900), cp.sub_index("PM2.5", 900) == 500))
test("TC09", "CPCB AQI rule", "only 2 pollutants present", "AQI = NaN (needs >= 3 incl. PM)",
     lambda: (cp.aqi_from_row({"PM2.5": 50, "NO2": 30})[0], np.isnan(cp.aqi_from_row({"PM2.5": 50, "NO2": 30})[0])))
test("TC10", "AQI category", "AQI 201 / 400 / 401", "Poor / Very Poor / Severe", lambda: ([cp.category(x) for x in (201, 400, 401)], [cp.category(x) for x in (201, 400, 401)] == ["Poor", "Very Poor", "Severe"]))

# anomaly engine edge cases
d = pd.DataFrame({"City": "X", "Date": pd.date_range("2020-01-01", periods=40), "AQI": [100.0] * 35 + [200, 100, 100, 100, 100]})
a = anomalies(d)
test("TC11", "Anomaly: zero std baseline", "35 days AQI=100 then 200", "No crash; spike not flagged (std=0 -> z undefined)",
     lambda: (int(a["anomaly"].sum()), a["anomaly"].sum() == 0))
rng = np.random.default_rng(1); vals = list(100 + rng.normal(0, 5, 35)) + [180] + list(100 + rng.normal(0, 5, 4))
a2 = anomalies(pd.DataFrame({"City": "X", "Date": pd.date_range("2020-01-01", periods=40), "AQI": vals}))
test("TC12", "Anomaly: genuine spike", "noise ~N(100,5), day 36 = 180", "Day 36 flagged Critical",
     lambda: (a2.iloc[35][["anomaly", "severity"]].tolist(), bool(a2.iloc[35]["anomaly"]) and a2.iloc[35]["severity"] == "Critical"))
test("TC13", "Anomaly: insufficient history", "first 30 records", "All 30 marked insufficient, none flagged",
     lambda: (int(a2.iloc[:30]["insufficient_history"].sum()), a2.iloc[:30]["insufficient_history"].all() and not a2.iloc[:30]["anomaly"].any()))
spike = a2.iloc[35]; base = a2.iloc[5:35]["AQI"]
test("TC14", "Anomaly: current record excluded", "baseline of day 36", "mean of days 6-35 only",
     lambda: (round(spike["baseline_mean"], 3), abs(spike["baseline_mean"] - base.mean()) < 1e-9))
test("TC15", "Anomaly: 30-point rule", "z >= 2 but rise < 30", "not flagged",
     lambda: (lambda b: (int(b.iloc[35]["anomaly"]), not b.iloc[35]["anomaly"]))(anomalies(pd.DataFrame({"City": "X", "Date": pd.date_range("2020-01-01", periods=36), "AQI": list(100 + rng.normal(0, 2, 35)) + [115]}))))

# model results sanity
bm = R["models"][R["best_model"]]
test("TC16", "Model selection", "5-fold CV RMSE", "Best model has lowest CV RMSE",
     lambda: (R["best_model"], all(bm["cv5"]["RMSE"] <= m["cv5"]["RMSE"] for m in R["models"].values())))
test("TC17", "Model quality", "held-out test", "Best R2 > Linear Regression R2",
     lambda: ((round(bm["test"]["R2"], 3), round(R["models"]["Linear Regression"]["test"]["R2"], 3)), bm["test"]["R2"] > R["models"]["Linear Regression"]["test"]["R2"]))
test("TC18", "Out-of-time validation", "train 2015-18 / test 2019-20", "R2 reported and > 0.8",
     lambda: (round(R["temporal_split"]["R2"], 3), R["temporal_split"]["R2"] > 0.8))
test("TC19", "Forecast vs baseline", "next-day AQI", "Model MAE < persistence MAE",
     lambda: ((round(R["forecast_next_day"]["model"]["MAE"], 2), round(R["forecast_next_day"]["persistence_baseline"]["MAE"], 2)),
              R["forecast_next_day"]["model"]["MAE"] < R["forecast_next_day"]["persistence_baseline"]["MAE"]))

# deliverables
rmp = [f for f in os.listdir(os.path.join(ROOT, "deliverables")) if f.endswith(".rmp")][0]
def rmp_check():
    p = ET.parse(os.path.join(ROOT, "deliverables", rmp)).getroot().find("operator/process")
    names = {o.get("name") for o in p.findall("operator")} | {"Process"}
    bad = [c.get("from_op") for c in p.findall("connect") if c.get("from_op") not in names or (c.get("to_op") is not None and c.get("to_op") not in names)]
    bad += [c.get("from_op") for c in p.findall("connect") if c.get("to_op") is None and not c.get("to_port", "").startswith("result")]
    if p.find("operator[@name='10 Split 80-20']/enumeration[@key='partitions']") is None: bad.append("partitions not an enumeration")
    cls = {o.get("class") for o in p.findall("operator")}
    need = {"read_csv", "filter_examples", "generate_attributes", "select_attributes", "set_role", "split_data", "replace_missing_values", "performance_regression"}
    return (f"{len(names) - 1} operators, {len(p.findall('connect'))} connections, broken={bad}", not bad and need <= cls)
test("TC20", "RapidMiner process", rmp, "Valid XML, all connections resolve, required operators present", rmp_check)
def json_check():
    txt = open(os.path.join(OUT, "dashboard_data.json")).read()
    json.loads(txt); return ("valid, no NaN tokens" if "NaN" not in txt else "NaN found", "NaN" not in txt)
test("TC21", "Dashboard data", "dashboard_data.json", "Valid JSON for browsers (no NaN)", json_check)
html = os.path.join(ROOT, "frontend/index.html")
test("TC22", "Workstation build", "frontend/index.html", "Self-contained (data embedded, no external script src)",
     lambda: (lambda t: (f"{len(t)//1024} KB", '"series"' in t and "<script src=" not in t))(open(html).read()))

json.dump({"run_at": time.strftime("%Y-%m-%d %H:%M:%S"), "results": results}, open(os.path.join(ROOT, "tests/test_results.json"), "w"), indent=1)
print(f"\n{sum(r['status'] == 'Pass' for r in results)}/{len(results)} passed")
