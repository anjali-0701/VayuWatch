"""Renders the figures used in the deck and report from outputs/results.json + cleaned CSV."""
import json, os, sys
import numpy as np, pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = sys.argv[1] if len(sys.argv) > 1 else "outputs"
FIG = os.path.join(OUT, "figures"); os.makedirs(FIG, exist_ok=True)
R = json.load(open(os.path.join(OUT, "results.json")))
D = json.load(open(os.path.join(OUT, "dashboard_data.json")))
df = pd.read_csv([os.path.join(OUT, f) for f in os.listdir(OUT) if f.endswith("_Dataset_Cleaned.csv")][0], parse_dates=["Date"])

BG, PANEL, INK, INK2, GRID = "#0b1726", "#0b1726", "#e8f1f5", "#93a8b8", "#1f3346"
CITY = {"Delhi": "#e76624", "Bengaluru": "#00a888", "Mumbai": "#338ced", "Chennai": "#d28e05"}
ACC = "#22d3a6"
AQI_COL = {"Good": "#00b050", "Satisfactory": "#92d050", "Moderate": "#ffd800", "Poor": "#ff9900", "Very Poor": "#ff0000", "Severe": "#c00000"}
plt.rcParams.update({"figure.facecolor": BG, "axes.facecolor": PANEL, "axes.edgecolor": GRID, "axes.labelcolor": INK2,
                     "xtick.color": INK2, "ytick.color": INK2, "text.color": INK, "font.size": 12, "axes.grid": True,
                     "grid.color": GRID, "grid.linewidth": 0.6, "axes.spines.top": False, "axes.spines.right": False,
                     "font.family": "DejaVu Sans", "axes.titleweight": "bold", "axes.titlesize": 14, "axes.titlelocation": "left"})


def save(fig, name):
    fig.savefig(os.path.join(FIG, name), dpi=170, bbox_inches="tight", facecolor=BG)
    plt.close(fig)


# 1 model comparison
M = R["models"]; names = list(M)
fig, ax = plt.subplots(figsize=(8, 4.2))
y = np.arange(len(names)); h = 0.36
ax.barh(y - h / 2, [M[n]["test"]["MAE"] for n in names], h, color="#338ced", label="MAE")
ax.barh(y + h / 2, [M[n]["test"]["RMSE"] for n in names], h, color="#e76624", label="RMSE")
for i, n in enumerate(names):
    ax.text(M[n]["test"]["RMSE"] + 0.6, i + h / 2, f'{M[n]["test"]["RMSE"]:.1f}', va="center", fontsize=10, color=INK)
    ax.text(M[n]["test"]["MAE"] + 0.6, i - h / 2, f'{M[n]["test"]["MAE"]:.1f}', va="center", fontsize=10, color=INK)
    pass
ax.set_yticks(y, [f"{n}\nR² {M[n]['test']['R2']:.3f}" + ("  ★ best" if n == R["best_model"] else "") for n in names]); ax.invert_yaxis(); ax.set_xlabel("Error on held-out test set (AQI points, lower is better)")
ax.legend(frameon=False, loc="lower right"); ax.grid(axis="y", visible=False)
ax.set_xlim(left=0); ax.set_title("Model comparison - 80/20 split, n_test = %d" % M[names[0]]["test"]["n"])
save(fig, "model_comparison.png")

# 2 actual vs predicted
avp = pd.DataFrame(D["avp"])
fig, ax = plt.subplots(figsize=(6, 5.4))
ax.scatter(avp["a"], avp["p"], s=14, color="#338ced", alpha=0.55, edgecolor="none")
lim = [0, max(avp["a"].max(), avp["p"].max()) * 1.05]
ax.plot(lim, lim, color=INK2, lw=1.2, ls="--"); ax.text(lim[1] * 0.72, lim[1] * 0.78, "perfect estimate", color=INK2, fontsize=10, rotation=40)
ax.set_xlim(lim); ax.set_ylim(lim); ax.set_xlabel("Actual AQI"); ax.set_ylabel("Estimated AQI")
ax.set_title(f"{R['best_model']}: actual vs estimated (test sample)")
save(fig, "actual_vs_predicted.png")

# 3 Shapley importance
sh = R["shap_global_mean_abs"][:10][::-1]
fig, ax = plt.subplots(figsize=(7, 4.6))
ax.barh([s["feature"] for s in sh], [s["mean_abs"] for s in sh], color=ACC, height=0.6)
for i, s in enumerate(sh):
    ax.text(s["mean_abs"] + 0.5, i, f'{s["mean_abs"]:.1f}', va="center", fontsize=10)
ax.set_xlabel("Mean |Shapley value| (AQI points)"); ax.grid(axis="y", visible=False)
ax.set_title("What drives the AQI estimate")
save(fig, "shap_importance.png")

# 4 seasonal heatmap
seasons = ["Winter", "Summer", "Monsoon", "Post-monsoon"]; cities = ["Delhi", "Chennai", "Mumbai", "Bengaluru"]
S = np.array([[R["seasonal"][c][s] for s in seasons] for c in cities])
fig, ax = plt.subplots(figsize=(7, 3.6))
im = ax.imshow(S, cmap="YlOrRd", aspect="auto", vmin=50, vmax=380)
for i in range(len(cities)):
    for j in range(len(seasons)):
        ax.text(j, i, f"{S[i, j]:.0f}", ha="center", va="center", color="#111" if S[i, j] < 260 else "white", fontsize=12, fontweight="bold")
ax.set_xticks(range(4), seasons); ax.set_yticks(range(4), cities); ax.grid(False)
ax.set_title("Mean AQI by season (2015-2020)")
save(fig, "seasonal_heatmap.png")

# 5 monthly AQI trend
fig, ax = plt.subplots(figsize=(10, 4))
ends = []
for c in ["Delhi", "Chennai", "Mumbai", "Bengaluru"]:
    s = df[df.City == c].set_index("Date")["AQI"].resample("MS").mean()
    ax.plot(s.index, s.values, color=CITY[c], lw=2)
    ends.append([s.dropna().values[-1], c, s.dropna().index[-1]])
ends.sort(reverse=True)
for k in range(1, len(ends)):
    ends[k][0] = min(ends[k][0], ends[k - 1][0] - 22)
for v, c, d in ends:
    ax.text(d + pd.Timedelta(days=25), v, c, color=CITY[c], fontsize=10, va="center", fontweight="bold")
for lo, hi, nm in [(200, 300, "Poor"), (300, 400, "Very Poor")]:
    ax.axhspan(lo, hi, color=AQI_COL[nm], alpha=0.07)
ax.text(pd.Timestamp("2015-02-01"), 305, "Very Poor band", fontsize=9, color=INK2); ax.text(pd.Timestamp("2015-02-01"), 205, "Poor band", fontsize=9, color=INK2)
ax.set_ylabel("Monthly mean AQI"); ax.set_title("Monthly mean AQI by city")
save(fig, "aqi_trend.png")

# 6 anomaly timeline Delhi 2019-2020
s = D["series"]["Delhi"]; t = pd.DataFrame({"d": pd.to_datetime(s["d"]), "aqi": s["aqi"], "f": s["flag"]})
t = t[t.d >= "2018-10-01"]
fig, ax = plt.subplots(figsize=(10, 3.8))
ax.plot(t.d, t.aqi, color="#338ced", lw=1.4)
for sev, col, mk in [("Elevated", "#d28e05", "o"), ("High", "#e76624", "s"), ("Critical", "#ff4d4f", "D")]:
    q = t[t.f == sev]; ax.scatter(q.d, q.aqi, color=col, s=46, marker=mk, label=f"{sev} ({len(q)})", zorder=3, edgecolor=BG, linewidth=1.5)
ax.legend(frameon=False, ncol=3, loc="upper left"); ax.set_ylabel("Daily AQI")
ax.set_title("Early deterioration alerts - Delhi, Oct 2018 to Jul 2020")
save(fig, "anomaly_timeline_delhi.png")

# 7 missingness
mp = {k: v for k, v in R["audit_subset"]["missing_pct"].items() if k not in ("City", "Date", "AQI_Bucket")}
mp = dict(sorted(mp.items(), key=lambda kv: kv[1]))
fig, ax = plt.subplots(figsize=(7, 4.6))
ax.barh(list(mp), list(mp.values()), color=["#e76624" if v > 40 else "#338ced" for v in mp.values()], height=0.6)
for i, v in enumerate(mp.values()):
    ax.text(v + 0.8, i, f"{v:.0f}%", va="center", fontsize=10)
ax.set_xlabel("% missing (4-city subset, 8,036 rows)"); ax.grid(axis="y", visible=False)
ax.set_title("Missing values before cleaning")
save(fig, "missing_values.png")

# 8 validation robustness
labels = ["Random 80/20", "5-fold CV", "Out-of-time\n2019-20"] + [f"Unseen city:\n{c}" for c in R["leave_one_city_out"]]
vals = [M[R["best_model"]]["test"]["R2"], M[R["best_model"]]["cv5"]["R2"], R["temporal_split"]["R2"]] + [v["R2"] for v in R["leave_one_city_out"].values()]
fig, ax = plt.subplots(figsize=(10, 4))
cols = ["#00a888"] * 3 + ["#e76624"] * 4
ax.bar(range(len(vals)), vals, color=cols, width=0.6)
for i, v in enumerate(vals):
    ax.text(i, max(v, 0) + 0.02, f"{v:.2f}", ha="center", fontsize=11)
ax.set_xticks(range(len(vals)), labels, fontsize=10); ax.set_ylim(0, 1.08); ax.set_ylabel("R²"); ax.grid(axis="x", visible=False)
ax.set_title(f"How well does {R['best_model']} generalise?")
save(fig, "validation_robustness.png")

# 9 dominant pollutant share
dom = R["dominant_pollutant_share"]; pols = ["PM2.5", "PM10", "CO", "O3", "NO2"]; pc = ["#e76624", "#d28e05", "#338ced", "#00a888", "#9887ef"]
fig, ax = plt.subplots(figsize=(8, 3.6)); left = np.zeros(4); cs = ["Delhi", "Chennai", "Mumbai", "Bengaluru"]
for p, col in zip(pols, pc):
    v = np.array([dom[c].get(p, 0) for c in cs]); ax.barh(cs, v, left=left, color=col, label=p, height=0.6, edgecolor=BG, linewidth=2)
    for i, x in enumerate(v):
        if x > 8: ax.text(left[i] + x / 2, i, f"{x:.0f}%", ha="center", va="center", fontsize=10, color="white", fontweight="bold")
    left += v
ax.invert_yaxis(); ax.set_xlim(0, 100); ax.legend(frameon=False, ncol=5, loc="upper center", bbox_to_anchor=(0.5, -0.14)); ax.grid(False)
ax.set_title("Dominant pollutant (share of days, CPCB sub-index)")
save(fig, "dominant_pollutant.png")
print("figures:", sorted(os.listdir(FIG)))
