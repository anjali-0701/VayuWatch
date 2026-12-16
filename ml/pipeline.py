"""VayuWatch 360 - end-to-end ML pipeline (Python reference implementation).

Mirrors the Altair AI Studio (RapidMiner) process and produces every number used in the
deck, report and workstation. Nothing here is hand-entered: all outputs come from city_day.csv.

Usage:
    python ml/pipeline.py --data data/raw/city_day.csv --out outputs --team VayuWatch
"""
import argparse, json, os, sys, time
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import KFold, cross_validate, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeRegressor

sys.path.insert(0, os.path.dirname(__file__))
import aqi_cpcb as cp  # noqa: E402

SEED = 42
CITIES = ["Delhi", "Bengaluru", "Mumbai", "Chennai"]
POLL = ["PM2.5", "PM10", "NO", "NO2", "NOx", "NH3", "CO", "SO2", "O3", "Benzene", "Toluene", "Xylene"]
ENG = ["PM_Ratio", "Combustion_Index"]
# Xylene is 100% missing for Bengaluru, Chennai and Mumbai (72% overall in the 4-city subset),
# so it is excluded from predictors (kept in the cleaned CSV for transparency).
FEAT_POLL = [p for p in POLL if p != "Xylene"]
UNITS = {p: "ug/m3" for p in POLL}
UNITS["CO"] = "mg/m3"
# Real city-centre coordinates (city centroids, NOT individual monitoring stations).
CITY_COORDS = {"Delhi": (28.6139, 77.2090), "Bengaluru": (12.9716, 77.5946),
               "Mumbai": (19.0760, 72.8777), "Chennai": (13.0827, 80.2707)}
SEASON = {12: "Winter", 1: "Winter", 2: "Winter", 3: "Summer", 4: "Summer", 5: "Summer",
          6: "Monsoon", 7: "Monsoon", 8: "Monsoon", 9: "Monsoon", 10: "Post-monsoon", 11: "Post-monsoon"}
LOG = []


def log(msg):
    t = time.strftime("%Y-%m-%d %H:%M:%S")
    LOG.append({"time": t, "message": msg})
    print(f"[{t}] {msg}", flush=True)


def clean_nan(o):
    """Recursively replace NaN/inf with None so the JSON is valid for browsers."""
    if isinstance(o, dict):
        return {str(k): clean_nan(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [clean_nan(v) for v in o]
    if isinstance(o, (float, np.floating)):
        return None if not np.isfinite(o) else float(o)
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, np.bool_):
        return bool(o)
    return o


def metrics(y, p):
    return {"MAE": float(mean_absolute_error(y, p)), "RMSE": float(np.sqrt(mean_squared_error(y, p))),
            "R2": float(r2_score(y, p)), "n": int(len(y))}


# ---------------------------------------------------------------- 1. audit
def audit(df):
    a = {"rows": int(len(df)), "columns": list(df.columns), "dtypes": {c: str(t) for c, t in df.dtypes.items()},
         "cities": int(df["City"].nunique()), "city_list": sorted(df["City"].unique().tolist()),
         "date_min": str(df["Date"].min().date()), "date_max": str(df["Date"].max().date()),
         "duplicate_rows": int(df.duplicated().sum()),
         "duplicate_city_date": int(df.duplicated(["City", "Date"]).sum()),
         "missing_pct": {c: round(float(df[c].isna().mean() * 100), 2) for c in df.columns},
         "aqi_missing": int(df["AQI"].isna().sum()), "units": UNITS}
    return a


# ---------------------------------------------------------------- 2. clean + features
class CombustionIndex:
    """Unit-safe Combustion Index. Blueprint's NO2 + CO mixes ug/m3 with mg/m3 (CO would be
    ~1000x under-weighted). Each pollutant is divided by its CPCB 'Good' band upper limit
    (NO2 40 ug/m3, CO 1.0 mg/m3) -> dimensionless, no fitted statistics, so no leakage and
    identical in RapidMiner: Combustion_Index = [NO2]/40 + [CO]/1.0"""
    def fit(self, X):
        return self

    def transform(self, X):
        X = X.copy()
        X["Combustion_Index"] = X["NO2"] / 40.0 + X["CO"] / 1.0
        return X


def add_features(X):
    X = X.copy()
    X["PM_Ratio"] = X["PM2.5"] / (X["PM10"] + 1)
    X["Month"] = X["Date"].dt.month
    X["Season"] = X["Month"].map(SEASON)
    return X


def make_models():
    return {
        "Linear Regression": LinearRegression(),
        "Decision Tree": DecisionTreeRegressor(max_depth=10, min_samples_leaf=5, random_state=SEED),
        "Random Forest": RandomForestRegressor(n_estimators=300, min_samples_leaf=2, n_jobs=-1, random_state=SEED),
        "Gradient Boosting": HistGradientBoostingRegressor(max_iter=400, learning_rate=0.05, random_state=SEED),
    }


def build_pipe(model, num_cols, cat_cols):
    num = Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())])
    pre = ColumnTransformer([("num", num, num_cols),
                             ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols)])
    return Pipeline([("pre", pre), ("model", model)])


def feature_frame(train, test, use_city=True):
    ci = CombustionIndex().fit(train)
    tr, te = ci.transform(train), ci.transform(test)
    num = FEAT_POLL + ENG + ["Month"]
    cat = ["City"] if use_city else []
    return tr, te, num, cat


# ---------------------------------------------------------------- 3. anomaly engine
def anomalies(df, window=30, z_thr=2.0, abs_thr=30.0):
    """Rolling baseline of the previous `window` records (current excluded via shift(1)).
    Flag if z >= z_thr AND AQI - mean >= abs_thr. Records with < window history or std == 0
    are marked 'insufficient_history' / skipped safely."""
    out = []
    for city, g in df.sort_values("Date").groupby("City"):
        g = g.copy()
        s = g["AQI"]
        m = s.shift(1).rolling(window, min_periods=window).mean()
        sd = s.shift(1).rolling(window, min_periods=window).std()
        z = (s - m) / sd.replace(0, np.nan)
        g["baseline_mean"], g["baseline_std"], g["z"] = m, sd, z
        g["excess"] = s - m
        g["anomaly"] = (z >= z_thr) & (g["excess"] >= abs_thr)
        g["severity"] = np.select([g["anomaly"] & (z >= 4), g["anomaly"] & (z >= 3), g["anomaly"]],
                                  ["Critical", "High", "Elevated"], default="")
        g["insufficient_history"] = m.isna()
        out.append(g)
    return pd.concat(out)


def anomaly_drivers(row, base):
    """Which pollutants rose most vs their own 30-record baseline (explains WHY an alert fired)."""
    d = []
    for p in ["PM2.5", "PM10", "NO2", "CO", "SO2", "O3", "NH3"]:
        if pd.notna(row.get(p)) and pd.notna(base.get(p)) and base.get(p, 0) > 0:
            d.append((p, float((row[p] - base[p]) / base[p] * 100)))
    return sorted(d, key=lambda x: -x[1])[:3]


# ---------------------------------------------------------------- 4. explanations
def shapley_mc(predict, x_row, background, n_perm=64, rng=None):
    """Monte Carlo permutation Shapley values (Strumbelj & Kononenko 2014).
    Used because the `shap` package is unavailable offline. Model-agnostic, exact in expectation."""
    rng = rng or np.random.default_rng(SEED)
    cols = list(x_row.index)
    F = len(cols)
    phi = np.zeros(F)
    rows = []
    perms = []
    for _ in range(n_perm):
        perm = rng.permutation(F)
        z = background.iloc[rng.integers(len(background))].copy()
        chain = [z.copy()]
        for j in perm:
            z[cols[j]] = x_row[cols[j]]
            chain.append(z.copy())
        rows.extend(chain)
        perms.append(perm)
    preds = predict(pd.DataFrame(rows, columns=cols))
    k = 0
    for perm in perms:
        p = preds[k:k + F + 1]
        for i, j in enumerate(perm):
            phi[j] += p[i + 1] - p[i]
        k += F + 1
    return dict(zip(cols, (phi / n_perm).round(3)))


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True)
    ap.add_argument("--out", default="outputs")
    ap.add_argument("--team", default="VayuWatch")
    ap.add_argument("--fast", action="store_true", help="fewer trees/permutations (testing only)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    R = {"generated": time.strftime("%Y-%m-%d %H:%M:%S"), "source_file": os.path.basename(a.data)}

    raw = pd.read_csv(a.data, parse_dates=["Date"])
    log(f"Loaded {a.data}: {len(raw)} rows x {raw.shape[1]} cols")
    R["audit_full"] = audit(raw)

    df = raw[raw["City"].isin(CITIES)].copy()
    R["subset_rows_before_cleaning"] = int(len(df))
    log(f"4-city subset: {len(df)} rows")
    R["audit_subset"] = audit(df)
    n0 = len(df)
    df = df.drop_duplicates().drop_duplicates(["City", "Date"])
    R["duplicates_removed"] = int(n0 - len(df))
    n1 = len(df)
    df = df[df["AQI"].notna()].copy()
    R["rows_dropped_missing_target"] = int(n1 - len(df))
    df = df.sort_values(["City", "Date"]).reset_index(drop=True)
    df = add_features(df)
    R["modelling_rows"] = int(len(df))
    R["rows_per_city"] = df["City"].value_counts().to_dict()
    log(f"Modelling rows (AQI present): {len(df)}")

    # CPCB formula baseline (unit audit + sanity check of the dataset's AQI)
    cp_vals = df.apply(lambda r: cp.aqi_from_row(r)[0], axis=1)
    df["AQI_formula"] = cp_vals
    df["Dominant_Pollutant"] = df.apply(lambda r: cp.aqi_from_row(r)[1], axis=1)
    ok = df["AQI_formula"].notna()
    R["formula_vs_dataset"] = metrics(df.loc[ok, "AQI"], df.loc[ok, "AQI_formula"])
    R["formula_vs_dataset"]["coverage_pct"] = round(float(ok.mean() * 100), 1)
    log(f"CPCB formula vs dataset AQI: {R['formula_vs_dataset']}")

    # cleaned dataset (imputation NOT applied here, to avoid leaking test statistics; models impute on train)
    clean_cols = ["City", "Date"] + POLL + ["PM_Ratio", "Month", "Season", "AQI", "AQI_Bucket", "AQI_formula", "Dominant_Pollutant"]
    clean = CombustionIndex().transform(df)[clean_cols[:15] + ["Combustion_Index"] + clean_cols[15:]].copy()
    clean["Date"] = clean["Date"].dt.strftime("%Y-%m-%d")
    clean_path = os.path.join(a.out, f"{a.team}_Dataset_Cleaned.csv")
    clean.to_csv(clean_path, index=False)
    log(f"Wrote {clean_path}")

    # ---------- models: random 80/20 split
    X, y = df.drop(columns=["AQI", "AQI_Bucket"]), df["AQI"]   # AQI_Bucket removed: target leakage
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=SEED, stratify=X["City"])
    tr, te, num, cat = feature_frame(Xtr, Xte)
    models = make_models()
    if a.fast:
        models["Random Forest"].set_params(n_estimators=60)
        models["Gradient Boosting"].set_params(max_iter=100)
    res, fitted, preds = {}, {}, {}
    for name, m in models.items():
        t0 = time.time()
        pipe = build_pipe(m, num, cat)
        cv = cross_validate(pipe, tr[num + cat], ytr, cv=KFold(5, shuffle=True, random_state=SEED),
                            scoring=("neg_mean_absolute_error", "neg_root_mean_squared_error", "r2"), n_jobs=1)
        pipe.fit(tr[num + cat], ytr)
        p = pipe.predict(te[num + cat])
        res[name] = {"test": metrics(yte, p),
                     "cv5": {"MAE": float(-cv["test_neg_mean_absolute_error"].mean()),
                             "RMSE": float(-cv["test_neg_root_mean_squared_error"].mean()),
                             "R2": float(cv["test_r2"].mean()), "R2_std": float(cv["test_r2"].std())},
                     "seconds": round(time.time() - t0, 1)}
        fitted[name], preds[name] = pipe, p
        log(f"{name}: test {res[name]['test']} | cv5 R2 {res[name]['cv5']['R2']:.4f}")
    best = min(res, key=lambda k: res[k]["cv5"]["RMSE"])   # chosen on CV, not on the test set
    R["models"], R["best_model"] = res, best
    log(f"Best model by 5-fold CV RMSE: {best}")
    bp = preds[best]

    # error analysis by AQI category
    cats = yte.apply(cp.category)
    R["error_by_category"] = {c: metrics(yte[cats == c], bp[(cats == c).values]) for c in
                              ["Good", "Satisfactory", "Moderate", "Poor", "Very Poor", "Severe"] if (cats == c).sum() > 0}
    R["error_by_city"] = {c: metrics(yte[Xte["City"] == c], bp[(Xte["City"] == c).values]) for c in CITIES}
    # category accuracy of the regression output
    R["category_accuracy"] = float((cats.values == pd.Series(bp).apply(cp.category).values).mean())

    # ---------- temporal split (honest out-of-time test)
    tmask = X["Date"] < "2019-01-01"
    tr2, te2, _, _ = feature_frame(X[tmask], X[~tmask])
    p2 = build_pipe(make_models()[best], num, cat).fit(tr2[num + cat], y[tmask]).predict(te2[num + cat])
    R["temporal_split"] = {"train": "2015-2018", "test": "2019-2020", **metrics(y[~tmask], p2)}
    log(f"Temporal split ({best}): {R['temporal_split']}")

    # ---------- leave-one-city-out generalisation
    loco = {}
    for c in CITIES:
        m_ = X["City"] != c
        a_, b_, n_, _ = feature_frame(X[m_], X[~m_], use_city=False)
        pp = build_pipe(make_models()[best], n_, []).fit(a_[n_], y[m_]).predict(b_[n_])
        loco[c] = metrics(y[~m_], pp)
    R["leave_one_city_out"] = loco
    log(f"Leave-one-city-out: { {k: round(v['R2'], 3) for k, v in loco.items()} }")

    # ---------- importance
    bm = fitted[best]
    pi = permutation_importance(bm, te[num + cat], yte, n_repeats=5 if a.fast else 10, random_state=SEED, n_jobs=1)
    R["permutation_importance"] = sorted([{"feature": f, "r2_drop": float(v), "importance": float(v), "std": float(s)}
                                          for f, v, s in zip(num + cat, pi.importances_mean, pi.importances_std)],
                                         key=lambda d: -d["importance"])
    if hasattr(fitted["Random Forest"].named_steps["model"], "feature_importances_"):
        names = fitted["Random Forest"].named_steps["pre"].get_feature_names_out()
        R["rf_impurity_importance"] = sorted([{"feature": n.split("__")[1], "importance": float(v)} for n, v in
                                              zip(names, fitted["Random Forest"].named_steps["model"].feature_importances_)],
                                             key=lambda d: -d["importance"])[:15]
    lr = fitted["Linear Regression"]
    R["linear_coefficients_standardised"] = {n.split("__")[1]: float(c) for n, c in zip(
        lr.named_steps["pre"].get_feature_names_out(), lr.named_steps["model"].coef_)}

    # ---------- explanations (Monte Carlo Shapley) for best model
    rng = np.random.default_rng(SEED)
    cols = num + cat
    predict = lambda D: bm.predict(D)
    bg = tr[cols].sample(100, random_state=SEED)
    n_perm = 16 if a.fast else 48
    sample = te[cols].sample(min(60 if a.fast else 120, len(te)), random_state=SEED)
    glob = [shapley_mc(predict, r, bg, n_perm, rng) for _, r in sample.iterrows()]
    R["shap_global_mean_abs"] = sorted([{"feature": f, "mean_abs": float(np.mean([abs(g[f]) for g in glob]))} for f in cols],
                                       key=lambda d: -d["mean_abs"])
    R["shap_base_value"] = float(np.mean(predict(bg)))
    log("Monte Carlo Shapley explanations done")

    # ---------- anomaly engine on full modelling data
    an = anomalies(df)
    flagged = an[an["anomaly"]].copy()
    R["anomaly_summary"] = {"total_flags": int(len(flagged)),
                            "by_city": flagged["City"].value_counts().to_dict(),
                            "by_severity": flagged["severity"].value_counts().to_dict(),
                            "insufficient_history_records": int(an["insufficient_history"].sum()),
                            "rule": "z >= 2 AND AQI - mean30 >= 30; baseline = previous 30 records (current excluded)"}
    # persistent deterioration: 7-record rolling mean above city's 75th pct for >= 14 consecutive records
    log(f"Anomalies flagged: {len(flagged)}")

    # ---------- next-day forecasting (experimental, genuinely future-looking)
    fc = df[["City", "Date", "AQI"] + POLL].copy().sort_values(["City", "Date"])
    g = fc.groupby("City")
    fc["AQI_next"] = g["AQI"].shift(-1)
    fc["gap_days"] = (g["Date"].shift(-1) - fc["Date"]).dt.days
    # AQI_lag1 = today's AQI (known at forecast time), lag2 = yesterday, ...
    for L in (1, 2, 3, 7):
        fc[f"AQI_lag{L}"] = g["AQI"].shift(L - 1)
    fc["AQI_roll7"] = g["AQI"].transform(lambda s: s.rolling(7, min_periods=3).mean())
    fc["Month"] = fc["Date"].dt.month
    fc = fc[(fc["gap_days"] == 1) & fc["AQI_next"].notna()]
    fcols = FEAT_POLL + ["AQI_lag1", "AQI_lag2", "AQI_lag3", "AQI_lag7", "AQI_roll7", "Month"]
    ftr, fte = fc[fc["Date"] < "2019-01-01"], fc[fc["Date"] >= "2019-01-01"]
    fm = build_pipe(HistGradientBoostingRegressor(max_iter=300, learning_rate=0.05, random_state=SEED), fcols, ["City"])
    fm.fit(ftr[fcols + ["City"]], ftr["AQI_next"])
    fp = fm.predict(fte[fcols + ["City"]])
    R["forecast_next_day"] = {"model": metrics(fte["AQI_next"], fp),
                              "persistence_baseline": metrics(fte["AQI_next"], fte["AQI"]),
                              "train": "2015-2018", "test": "2019-2020",
                              "note": "Predicts tomorrow's AQI from today's observations and lags. Experimental."}
    log(f"Next-day forecast: {R['forecast_next_day']['model']} vs persistence {R['forecast_next_day']['persistence_baseline']}")

    # ---------- analytics
    R["correlation"] = df[POLL + ["AQI"]].corr().round(3).to_dict()
    R["seasonal"] = df.groupby(["City", "Season"])["AQI"].mean().round(1).unstack().to_dict(orient="index")
    R["yearly"] = df.groupby(["City", df["Date"].dt.year])["AQI"].mean().round(1).unstack().to_dict(orient="index")
    R["city_ranking"] = df.groupby("City")["AQI"].agg(["mean", "median", "max"]).round(1).sort_values("mean", ascending=False).reset_index().to_dict(orient="records")
    R["pct_days_poor_or_worse"] = df.assign(p=df["AQI"] > 200).groupby("City")["p"].mean().mul(100).round(1).to_dict()
    R["dominant_pollutant_share"] = (df.groupby("City")["Dominant_Pollutant"].value_counts(normalize=True).mul(100).round(1)
                                     .unstack(fill_value=0).to_dict(orient="index"))
    R["city_coords"] = CITY_COORDS

    with open(os.path.join(a.out, "results.json"), "w") as f:
        json.dump(clean_nan(R), f, indent=1, default=str)

    # ---------- dashboard data (compact)
    D = {"meta": {"generated": R["generated"], "best_model": best, "cities": CITIES, "units": UNITS,
                  "data_range": [str(df["Date"].min().date()), str(df["Date"].max().date())],
                  "integration": "Offline: verified exported results from pipeline.py (no live inference)"},
         "results": {k: R[k] for k in ["models", "best_model", "temporal_split", "leave_one_city_out", "permutation_importance",
                                       "shap_global_mean_abs", "shap_base_value", "error_by_category", "error_by_city", "category_accuracy",
                                       "anomaly_summary", "forecast_next_day", "correlation", "seasonal", "yearly", "city_ranking",
                                       "pct_days_poor_or_worse", "dominant_pollutant_share", "city_coords", "formula_vs_dataset",
                                       "modelling_rows", "rows_per_city", "subset_rows_before_cleaning", "duplicates_removed",
                                       "rows_dropped_missing_target"]},
         "audit": {"rows": R["audit_full"]["rows"], "cities": R["audit_full"]["cities"], "missing_pct": R["audit_subset"]["missing_pct"]}}
    series = {}
    for c, gg in an.groupby("City"):
        gg = gg.sort_values("Date")
        series[c] = {"d": gg["Date"].dt.strftime("%Y-%m-%d").tolist(), "aqi": gg["AQI"].round(0).tolist(),
                     **{p: gg[p].round(2).where(gg[p].notna(), None).tolist() for p in ["PM2.5", "PM10", "NO2", "CO", "SO2", "O3", "NH3"]},
                     "z": gg["z"].round(2).where(gg["z"].notna(), None).tolist(),
                     "flag": gg["severity"].tolist(), "dom": gg["Dominant_Pollutant"].fillna("").tolist()}
    D["series"] = series
    # actual vs predicted (test sample)
    idx = np.random.default_rng(SEED).choice(len(yte), min(600, len(yte)), replace=False)
    D["avp"] = [{"a": float(yte.iloc[i]), "p": round(float(bp[i]), 1), "c": Xte["City"].iloc[i]} for i in idx]
    # anomalies list with drivers
    alist = []
    for _, r in flagged.sort_values("z", ascending=False).iterrows():
        g_ = an[(an["City"] == r["City"]) & (an["Date"] < r["Date"])].tail(30)
        base = g_[["PM2.5", "PM10", "NO2", "CO", "SO2", "O3", "NH3"]].mean().to_dict()
        alist.append({"city": r["City"], "date": str(r["Date"].date()), "aqi": float(r["AQI"]), "mean30": round(float(r["baseline_mean"]), 1),
                      "z": round(float(r["z"]), 2), "severity": r["severity"], "drivers": anomaly_drivers(r, base)})
    D["anomalies"] = alist
    # latest record per city + Shapley explanation
    latest = {}
    for c in CITIES:
        rr = df[df["City"] == c].sort_values("Date").iloc[-1]
        row = CombustionIndex().fit(Xtr).transform(rr.to_frame().T)
        row = row[cols].iloc[0].astype(object)
        for k in num:
            row[k] = float(row[k]) if pd.notna(row[k]) else np.nan
        expl = shapley_mc(predict, row, bg, n_perm, rng)
        aq, dom, subs = cp.aqi_from_row(rr)
        latest[c] = {"date": str(rr["Date"].date()), "aqi": float(rr["AQI"]), "bucket": rr["AQI_Bucket"],
                     "estimated": round(float(predict(pd.DataFrame([row]))[0]), 1), "dominant": dom,
                     "pollutants": {p: (None if pd.isna(rr[p]) else float(rr[p])) for p in POLL},
                     "sub_indices": {k: (None if v != v else round(float(v), 1)) for k, v in subs.items()},
                     "shapley": expl}
    D["latest"] = latest
    # city typical profile per season (median pollutants) for the simulator
    prof = {}
    for (c, s), gg in df.groupby(["City", "Season"]):
        prof.setdefault(c, {})[s] = {p: (None if pd.isna(v) else round(float(v), 2)) for p, v in gg[POLL].median().items()}
    D["profiles"] = prof
    D["breakpoints"] = cp.BREAKPOINTS
    with open(os.path.join(a.out, "dashboard_data.json"), "w") as f:
        json.dump(clean_nan(D), f, separators=(",", ":"), default=str)
    with open(os.path.join(a.out, "pipeline_log.json"), "w") as f:
        json.dump(LOG, f, indent=1)
    log("Done.")


if __name__ == "__main__":
    main()
