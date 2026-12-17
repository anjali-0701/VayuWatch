// VayuWatch 360 - Track A deck (10 slides). All numbers read from outputs/results.json.
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const { applyTheme } = require("./vendor/apply_theme.js");

const ROOT = path.resolve(__dirname, "..");
const TEAM = process.argv[2] || "VayuWatch";
const R = JSON.parse(fs.readFileSync(path.join(ROOT, "outputs/results.json")));
const D = JSON.parse(fs.readFileSync(path.join(ROOT, "outputs/dashboard_data.json")));
const FIG = (f) => path.join(ROOT, "outputs/figures", f);
const f1 = (x) => x.toFixed(1), f3 = (x) => x.toFixed(3), n0 = (x) => Math.round(x).toLocaleString("en-US");

const THEME = {
  name: "VayuWatch Night", headFontFace: "Arial", bodyFontFace: "Calibri",
  colors: { dk1: "0B1726", lt1: "E8F1F5", dk2: "12263A", lt2: "93A8B8",
    accent1: "22D3A6", accent2: "338CED", accent3: "E76624", accent4: "D28E05", accent5: "00A888", accent6: "FF4D4F",
    hlink: "22D3A6", folHlink: "93A8B8" },
};
const HEX = THEME.colors;
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "VayuWatch 360"; pres.author = TEAM;
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: "TITLE_ONLY", background: { color: HEX.dk1 },
  objects: [{ text: { text: `VayuWatch 360  ·  AI Datathon 2026  ·  ${TEAM}`, options: { x: 0.6, y: 7.02, w: 8, h: 0.3, fontSize: 10, color: C.background2, fontFace: "Calibri" } } }],
  slideNumber: { x: 12.3, y: 7.02, w: 0.5, h: 0.3, fontSize: 10, color: C.background2, align: "right" },
  placeholders: [],
});
pres.defineSlideMaster({ title: "COVER", background: { color: HEX.dk1 }, objects: [] });

const card = (s, x, y, w, h, name) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: C.text2 }, line: { color: "1F3346", width: 0.75 }, objectName: name });
const title = (s, t, sub) => {
  s.addText(t, { x: 0.6, y: 0.4, w: 12.1, h: 0.75, fontSize: 32, bold: true, color: C.background1, fontFace: "Arial", isTextBox: true, margin: 0, objectName: "Title" });
  if (sub) s.addText(sub, { x: 0.6, y: 1.12, w: 12.1, h: 0.45, fontSize: 16, color: C.background2, isTextBox: true, margin: 0, objectName: "Subtitle" });
};
const kicker = (s, t) => s.addText(t.toUpperCase(), { x: 0.6, y: 0.12, w: 8, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 3, isTextBox: true, margin: 0 });
const stat = (s, x, y, w, big, label, color) => {
  card(s, x, y, w, 1.55, "Stat card");
  s.addText(big, { x: x + 0.25, y: y + 0.15, w: w - 0.5, h: 0.8, fontSize: 36, bold: true, color: color || C.accent1, fontFace: "Arial", isTextBox: true, margin: 0 });
  s.addText(label, { x: x + 0.25, y: y + 0.92, w: w - 0.5, h: 0.55, fontSize: 13, color: C.background2, isTextBox: true, margin: 0, valign: "top" });
};
const bullets = (s, items, x, y, w, h, size = 15) =>
  s.addText(items.map((t, i) => {
    const runs = Array.isArray(t) ? t : [{ text: t }];
    return runs.map((r, j) => ({ text: r.text, options: { bold: !!r.b, color: r.c || C.background1, bullet: j === 0 ? { indent: 18 } : undefined, breakLine: j === runs.length - 1 && i < items.length - 1, paraSpaceAfter: 8 } }));
  }).flat(), { x, y, w, h, fontSize: size, valign: "top", isTextBox: true, margin: 0 });
const axisOpts = () => ({ catAxisLabelColor: HEX.lt2, valAxisLabelColor: HEX.lt2, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
  catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, valGridLine: { color: "1F3346", size: 0.75 }, catGridLine: { style: "none" },
  catAxisLineShow: false, valAxisLineShow: false, dataLabelColor: HEX.lt1, dataLabelFontSize: 11, dataLabelFontFace: "+mn-lt",
  titleColor: HEX.lt1, titleFontFace: "+mn-lt", titleFontSize: 14, legendColor: HEX.lt2, legendFontFace: "+mn-lt", legendFontSize: 12 });

const best = R.best_model, BM = R.models[best];
const A = R.audit_full;
const dropBucket = "AQI_Bucket";

// ---------------- 1 Cover
pres.addSection({ title: "Opening" });
let s = pres.addSlide({ masterName: "COVER", sectionTitle: "Opening" });
const cov = path.join(ROOT, "outputs/figures/workstation.png");
s.addImage(fs.existsSync(cov) ? { path: cov, x: 7.9, y: 1.2, w: 4.9, h: 2.76, objectName: "Workstation preview" } : { path: FIG("aqi_trend.png"), x: 7.9, y: 1.4, w: 4.9, h: 1.96, objectName: "Trend preview" });
s.addText("AI DATATHON 2026  ·  TRACK A  ·  AIR QUALITY INDEX", { x: 0.7, y: 0.7, w: 9, h: 0.35, fontSize: 13, bold: true, color: C.accent1, charSpacing: 3, isTextBox: true, margin: 0 });
s.addText("VayuWatch 360", { x: 0.7, y: 1.6, w: 8, h: 1.2, fontSize: 60, bold: true, color: C.background1, fontFace: "Arial", isTextBox: true, margin: 0 });
s.addText("Don't just show pollution. Explain it, investigate it, simulate it.", { x: 0.7, y: 2.85, w: 6.9, h: 0.9, fontSize: 22, italic: true, color: C.background2, isTextBox: true, margin: 0 });
s.addText("Machine-learning AQI estimation, explainable drivers, early deterioration alerts and a policy simulator for Delhi, Bengaluru, Mumbai and Chennai.", { x: 0.7, y: 4.2, w: 6.6, h: 1.0, fontSize: 16, color: C.background1, isTextBox: true, margin: 0 });
s.addText([{ text: `Team ${TEAM}`, options: { bold: true, breakLine: true } }, { text: "Dept. of CSBS, BMSCE  ·  Altair AI Studio (RapidMiner) + Python + interactive web workstation" }],
  { x: 0.7, y: 6.0, w: 10, h: 0.8, fontSize: 14, color: C.background2, isTextBox: true, margin: 0 });
s.addNotes("Open with the tagline. 5-minute demo: 1 min problem/data, 1.5 min models and validation, 1 min explainability and alerts, 1.5 min live workstation.");

// ---------------- 2 Problem
pres.addSection({ title: "Problem and data" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Problem and data" });
kicker(s, "The problem");
title(s, "A single AQI number is not enough", "Authorities need to know what drives it, where it is getting worse, and what would help");
const P = R.pct_days_poor_or_worse;
stat(s, 0.6, 1.95, 2.9, `${f1(P.Delhi)}%`, "of Delhi's recorded days were Poor or worse (AQI > 200)", C.accent3);
stat(s, 3.7, 1.95, 2.9, n0(R.city_ranking[0].max), "highest daily AQI in Delhi (Severe band)", C.accent6);
stat(s, 6.8, 1.95, 2.9, `${f1(R.seasonal.Delhi["Post-monsoon"] / R.seasonal.Delhi.Monsoon)}×`, "Delhi post-monsoon vs monsoon mean AQI", C.accent4);
stat(s, 9.9, 1.95, 2.85, `${R.anomaly_summary.total_flags}`, "sudden-deterioration days our alert engine finds", C.accent1);
card(s, 0.6, 3.85, 12.15, 2.35, "Questions card");
s.addText("Six questions VayuWatch 360 answers", { x: 0.9, y: 4.0, w: 11, h: 0.45, fontSize: 18, bold: true, color: C.accent1, isTextBox: true, margin: 0 });
bullets(s, ["What is the AQI, and which pollutant dominates it?", "Which cities are persistent hotspots, and in which season?", "Is today's reading abnormal for this city?"], 0.9, 4.6, 5.6, 2.0);
bullets(s, ["Which indicators drive the model's estimate?", "What could happen under a pollution-control intervention?", "Which city and pollutant should be acted on first?"], 6.8, 4.6, 5.7, 2.0);
s.addNotes("Every number on this slide is computed from city_day.csv by our pipeline.");

// ---------------- 3 Data
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Problem and data" });
kicker(s, "Dataset");
title(s, "CPCB daily air quality, 2015 to 2020", "city_day.csv (Kaggle: Vopani / rohanrao, sourced from CPCB). Audited before any modelling.");
s.addImage({ path: FIG("missing_values.png"), x: 7.0, y: 1.75, w: 5.75, h: 3.94, objectName: "Missing values chart" });
const flow = [[n0(A.rows), `rows, ${A.cities} cities, ${A.date_min} to ${A.date_max}`], [n0(R.subset_rows_before_cleaning), "rows for Delhi, Bengaluru, Mumbai, Chennai"],
  [n0(R.modelling_rows), `rows with a recorded AQI (${n0(R.rows_dropped_missing_target)} dropped, ${R.duplicates_removed} duplicates)`]];
flow.forEach(([big, lab], i) => {
  const y = 1.85 + i * 1.3;
  card(s, 0.6, y, 6.0, 1.1, "Funnel step");
  s.addText(big, { x: 0.85, y: y + 0.15, w: 1.9, h: 0.8, fontSize: 30, bold: true, color: [C.background2, C.accent2, C.accent1][i], isTextBox: true, margin: 0, valign: "middle" });
  s.addText(lab, { x: 2.8, y: y + 0.15, w: 3.6, h: 0.8, fontSize: 14, color: C.background1, isTextBox: true, margin: 0, valign: "middle" });
});
bullets(s, [[{ text: "Units: ", b: true }, { text: "µg/m³ for all pollutants except CO (mg/m³)" }],
  [{ text: "Rows per city: ", b: true }, { text: Object.entries(R.rows_per_city).map(([k, v]) => `${k} ${n0(v)}`).join(" · ") }],
  [{ text: "Xylene: ", b: true }, { text: "100% missing in 3 of 4 cities, so excluded from predictors" }]], 0.6, 5.85, 12.1, 1.1, 14);

// ---------------- 4 Cleaning
pres.addSection({ title: "Method" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Method" });
kicker(s, "Data cleaning and features");
title(s, "A leak-free pipeline in Altair AI Studio", "Same steps reproduced in Python so every number is cross-checked");
const steps = ["Read CSV", "Filter 4 cities", "Keep rows with AQI", "Remove duplicates", "Engineer features", "Drop AQI_Bucket", "Set AQI as label", "One-hot City", "Split 80/20 (seed 42)", "Impute on train only", "Train 4 models", "Evaluate on test"];
steps.forEach((t, i) => {
  const col = i % 6, row = Math.floor(i / 6), x = 0.6 + col * 2.04, y = 1.85 + row * 1.05;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 1.88, h: 0.85, rectRadius: 0.1, fill: { color: i >= 9 ? C.accent5 : C.text2 }, line: { color: "1F3346", width: 0.75 }, objectName: "Step" });
  s.addText([{ text: `${i + 1}`, options: { bold: true, color: i >= 9 ? C.text1 : C.accent1, breakLine: true, fontSize: 11 } }, { text: t, options: { color: i >= 9 ? C.text1 : C.background1, fontSize: 13, bold: i >= 9 } }],
    { x: x + 0.12, y, w: 1.66, h: 0.85, valign: "middle", isTextBox: true, margin: 0 });
});
const dec = [["Target leakage", `${dropBucket} is the AQI's own category, so it is removed from predictors`],
  ["Imputation leakage", "Missing values filled with training-split statistics only, then applied to test"],
  ["Unit audit", "Blueprint's NO2 + CO mixes µg/m³ with mg/m³. We use NO2/40 + CO/1.0 (each over its CPCB 'Good' limit)"],
  ["PM_Ratio", "PM2.5 / (PM10 + 1): share of fine particles, a combustion vs dust signal"]];
dec.forEach(([h, b], i) => {
  const x = 0.6 + (i % 2) * 6.1, y = 4.15 + Math.floor(i / 2) * 1.35;
  card(s, x, y, 5.95, 1.2, "Decision card");
  s.addText(h, { x: x + 0.25, y: y + 0.1, w: 5.5, h: 0.4, fontSize: 15, bold: true, color: C.accent1, isTextBox: true, margin: 0 });
  s.addText(b, { x: x + 0.25, y: y + 0.5, w: 5.5, h: 0.65, fontSize: 13, color: C.background1, isTextBox: true, margin: 0, valign: "top" });
});
s.addNotes("This is the RapidMiner process (VayuWatch_Process.rmp). Highlight the leakage decisions: judges reward this.");

// ---------------- 5 Models
pres.addSection({ title: "Results" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Results" });
kicker(s, "Models compared");
const AIS = JSON.parse(fs.readFileSync(path.join(ROOT, "outputs/aistudio_results.json"))).models;
const aisNames = Object.keys(AIS);
const pyName = { "Linear Regression": "Linear Regression", "Decision Tree": "Decision Tree", "Random Forest": "Random Forest", "Gradient Boosted Trees": "Gradient Boosting" };
title(s, "Gradient Boosting wins in both tools", `Same-day AQI estimation · 80/20 test split · Altair AI Studio results, cross-checked in Python (test n = ${n0(BM.test.n)})`);
s.addChart(pres.charts.BAR, [
  { name: "MAE", labels: aisNames, values: aisNames.map((n) => +f1(AIS[n].MAE)) },
  { name: "RMSE", labels: aisNames, values: aisNames.map((n) => +f1(AIS[n].RMSE)) }],
  { x: 0.6, y: 1.8, w: 6.5, h: 4.95, barDir: "bar", barGrouping: "clustered", chartColors: [HEX.accent2, HEX.accent3], showValue: true, dataLabelFormatCode: "0.0", dataLabelPosition: "outEnd",
    showLegend: true, legendPos: "b", showTitle: true, title: "Altair AI Studio test error (AQI points, lower is better)", catAxisOrientation: "maxMin", barGapWidthPct: 60, ...axisOpts(), objectName: "Model error chart" });
const rows = [["Model", "AI Studio RMSE", "AI Studio sq. corr.", "Python RMSE", "Python R²"]].concat(aisNames.map((n) =>
  [n, f1(AIS[n].RMSE), f3(AIS[n].squared_correlation), f1(R.models[pyName[n]].test.RMSE), f3(R.models[pyName[n]].test.R2)]));
const isBest = (r) => r[0] === "Gradient Boosted Trees";
s.addTable(rows.map((r, i) => r.map((v) => ({ text: v, options: { bold: i === 0 || isBest(r), color: i === 0 ? HEX.lt2 : (isBest(r) ? HEX.accent1 : HEX.lt1), fill: { color: i === 0 ? HEX.dk1 : HEX.dk2 }, fontSize: 12, valign: "middle" } }))),
  { x: 7.35, y: 1.85, w: 5.4, colW: [1.75, 0.95, 1.0, 0.85, 0.85], rowH: 0.45, border: { type: "solid", color: "1F3346", pt: 0.75 }, objectName: "Metrics table" });
card(s, 7.35, 4.6, 5.4, 1.85, "Insight card");
s.addText([{ text: "Why trees win", options: { bold: true, color: C.accent1, breakLine: true, fontSize: 15 } },
  { text: "AQI is the maximum of pollutant sub-indices, a non-linear rule that straight-line regression cannot represent. ", options: { fontSize: 13, color: C.background1, breakLine: true } },
  { text: "Both tools rank Gradient Boosting first; small differences come from each tool's own implementation and imputation.", options: { fontSize: 13, color: C.background2 } }],
  { x: 7.6, y: 4.72, w: 4.95, h: 1.65, valign: "top", isTextBox: true, margin: 0 });
s.addNotes(`AI Studio numbers come from the team's run of VayuWatch_Process.rmp in Altair AI Studio 2026.1.1. Python cross-check uses the same split ratio and seed. Squared correlation (AI Studio) is close to, but not the same as, R².`);

// ---------------- 6 Validation
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Results" });
kicker(s, "Validation");
title(s, "Robust over time, honest about unseen cities", "We tested beyond one random split");
const vl = ["Random 80/20", "5-fold CV", "Out-of-time 2019-20", ...Object.keys(R.leave_one_city_out).map((c) => `Unseen: ${c}`)];
const vv = [BM.test.R2, BM.cv5.R2, R.temporal_split.R2, ...Object.values(R.leave_one_city_out).map((v) => v.R2)].map((x) => +x.toFixed(2));
s.addChart(pres.charts.BAR, [{ name: "R²", labels: vl, values: vv }], { x: 0.6, y: 1.8, w: 7.6, h: 4.95, barDir: "col", chartColors: [HEX.accent5, HEX.accent5, HEX.accent5, HEX.accent3, HEX.accent3, HEX.accent3, HEX.accent3],
  showValue: true, dataLabelFormatCode: "0.00", dataLabelPosition: "outEnd", showLegend: false, showTitle: true, title: `R² of ${best} under each test`, valAxisMinVal: 0, valAxisMaxVal: 1, barGapWidthPct: 45, catAxisLabelFontSize: 11, ...axisOpts(), catAxisLabelFontSize: 10, objectName: "Validation chart" });
bullets(s, [[{ text: "Trained on 2015-18, tested on 2019-20: ", b: true }, { text: `R² ${f3(R.temporal_split.R2)}, MAE ${f1(R.temporal_split.MAE)}. Holds up on future data.` }],
  [{ text: "Leave-one-city-out drops sharply: ", b: true }, { text: "each city has its own pollution signature, so a model needs local training data before use in a new city." }],
  [{ text: "Category accuracy: ", b: true }, { text: `${f1(R.category_accuracy * 100)}% of test days placed in the correct AQI band.` }],
  [{ text: "Experimental next-day forecast: ", b: true }, { text: `MAE ${f1(R.forecast_next_day.model.MAE)} vs ${f1(R.forecast_next_day.persistence_baseline.MAE)} for 'tomorrow = today'.` }]], 8.5, 1.9, 4.25, 4.9, 14);

// ---------------- 7 Explainability
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Results" });
kicker(s, "Explainable AI");
title(s, "Fine particles drive the estimate", "Shapley values: average contribution of each feature to a prediction, in AQI points");
const sh = R.shap_global_mean_abs.slice(0, 8);
s.addChart(pres.charts.BAR, [{ name: "Mean |Shapley|", labels: sh.map((d) => d.feature), values: sh.map((d) => +d.mean_abs.toFixed(1)) }],
  { x: 0.6, y: 1.8, w: 6.4, h: 4.95, barDir: "bar", chartColors: [HEX.accent1], showValue: true, dataLabelFormatCode: "0.0", dataLabelPosition: "outEnd", showLegend: false, showTitle: true, title: "Mean |Shapley value| (AQI points)", catAxisOrientation: "maxMin", barGapWidthPct: 40, ...axisOpts(), objectName: "Shapley chart" });
s.addImage({ path: FIG("dominant_pollutant.png"), x: 7.3, y: 1.8, w: 5.45, h: 2.6, objectName: "Dominant pollutant chart" });
bullets(s, [[{ text: "PM2.5 dominates ", b: true }, { text: `(${f1(sh[0].mean_abs)} pts), then PM10 and City context.` }],
  [{ text: "Delhi and Chennai: ", b: true }, { text: "fine-particle (PM2.5) days. Mumbai and Bengaluru: mostly coarse dust (PM10) days." }],
  [{ text: "Importance is not causation: ", b: true }, { text: "it shows what the model relies on. Sources must be confirmed on the ground." }]], 7.3, 4.6, 5.45, 2.2, 14);
s.addNotes("Shapley values estimated by Monte Carlo permutation sampling (Strumbelj and Kononenko), since the shap package was unavailable offline.");

// ---------------- 8 Hotspots
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Results" });
kicker(s, "Hotspot intelligence");
title(s, "Delhi is a persistent, seasonal hotspot", "Mean AQI by city and season · CPCB bands: 101-200 Moderate, 201-300 Poor, 301-400 Very Poor");
s.addImage({ path: FIG("seasonal_heatmap.png"), x: 0.6, y: 1.8, w: 6.9, h: 3.55, objectName: "Seasonal heatmap" });
const rk = R.city_ranking;
rk.forEach((r, i) => {
  const y = 1.85 + i * 1.25;
  card(s, 7.9, y, 4.85, 1.1, "Rank card");
  s.addText(`#${i + 1}`, { x: 8.1, y, w: 0.8, h: 1.1, fontSize: 26, bold: true, color: i === 0 ? C.accent3 : C.background2, isTextBox: true, margin: 0, valign: "middle" });
  s.addText([{ text: r.City, options: { bold: true, fontSize: 17, color: C.background1, breakLine: true } }, { text: `mean AQI ${f1(r.mean)} · ${f1(P[r.City])}% days Poor or worse`, options: { fontSize: 13, color: C.background2 } }],
    { x: 8.95, y, w: 3.7, h: 1.1, valign: "middle", isTextBox: true, margin: 0 });
});
s.addText(`Winter and post-monsoon peaks repeat every year in Delhi (${n0(R.seasonal.Delhi["Post-monsoon"])} post-monsoon) and Mumbai (${n0(R.seasonal.Mumbai.Winter)} winter). Coordinates shown in the workstation are city centres, not station locations.`,
  { x: 0.6, y: 5.6, w: 6.9, h: 1.0, fontSize: 13, color: C.background2, isTextBox: true, margin: 0, valign: "top" });

// ---------------- 9 Anomalies
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Results" });
kicker(s, "Early deterioration detection");
title(s, "Alerts when a city breaks from its own baseline", "z = (AQI today − mean of previous 30 records) / std · flag if z ≥ 2 and the rise is ≥ 30 AQI points");
s.addImage({ path: FIG("anomaly_timeline_delhi.png"), x: 0.6, y: 1.8, w: 8.1, h: 3.08, objectName: "Anomaly timeline" });
const sev = R.anomaly_summary.by_severity;
[["Elevated", "z 2-3", sev.Elevated, C.accent4], ["High", "z 3-4", sev.High, C.accent3], ["Critical", "z ≥ 4", sev.Critical, C.accent6]].forEach(([n, r, v, col], i) => {
  card(s, 9.0, 1.85 + i * 1.05, 3.75, 0.9, "Severity card");
  s.addText(`${v}`, { x: 9.2, y: 1.85 + i * 1.05, w: 1.2, h: 0.9, fontSize: 28, bold: true, color: col, isTextBox: true, margin: 0, valign: "middle" });
  s.addText([{ text: n, options: { bold: true, breakLine: true, color: C.background1 } }, { text: r, options: { color: C.background2 } }], { x: 10.5, y: 1.85 + i * 1.05, w: 2.1, h: 0.9, fontSize: 14, valign: "middle", isTextBox: true, margin: 0 });
});
const ch = D.anomalies.find((a) => a.city === "Chennai" && a.date === "2019-10-27");
card(s, 0.6, 5.1, 12.15, 1.7, "Case card");
s.addText([{ text: "Case: Chennai, 27 Oct 2019 (Deepavali)   ", options: { bold: true, color: C.accent1 } },
  { text: ch ? `AQI ${n0(ch.aqi)} against a 30-day baseline of ${n0(ch.mean30)} (z = ${ch.z.toFixed(1)}). Drivers vs baseline: ${ch.drivers.map((d) => `${d[0]} +${n0(d[1])}%`).join(", ")}. The alert explains itself.` : "", options: { color: C.background1 } }],
  { x: 0.85, y: 5.2, w: 11.7, h: 0.8, fontSize: 15, isTextBox: true, margin: 0, valign: "top" });
s.addText(`Current record is excluded from its own baseline. The first 30 records per city (${R.anomaly_summary.insufficient_history_records} total) are marked 'insufficient history', and zero-variance windows are skipped.`,
  { x: 0.85, y: 6.0, w: 11.7, h: 0.7, fontSize: 13, color: C.background2, isTextBox: true, margin: 0, valign: "top" });

// ---------------- 10 Workstation + insights
pres.addSection({ title: "Close" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Close" });
kicker(s, "Workstation and key insights");
title(s, "From numbers to decisions", "VayuWatch 360 workstation: Command Center, AQI Intelligence, Hotspots, Anomaly Monitor, Explainable AI, Policy Simulator");
const shot = path.join(ROOT, "outputs/figures/workstation.png");
if (fs.existsSync(shot)) s.addImage({ path: shot, x: 0.6, y: 1.8, w: 6.9, h: 3.88, objectName: "Workstation screenshot" });
else card(s, 0.6, 1.8, 6.9, 3.88, "Screenshot slot");
s.addText("Policy simulator: cut traffic, fine-PM, dust or industrial pollutants by a chosen % and the AQI is recomputed with the published CPCB sub-index formula. It is a transparent sensitivity estimate, not a guaranteed outcome.",
  { x: 0.6, y: 5.85, w: 6.9, h: 1.0, fontSize: 13, color: C.background2, isTextBox: true, margin: 0, valign: "top" });
bullets(s, [[{ text: "Best model: ", b: true }, { text: `Gradient Boosting: AI Studio RMSE ${f1(AIS["Gradient Boosted Trees"].RMSE)}, Python R² ${f3(BM.test.R2)}.` }],
  [{ text: "Act on PM2.5 first ", b: true }, { text: "in Delhi and Chennai; road dust (PM10) in Mumbai and Bengaluru." }],
  [{ text: "Plan for the season: ", b: true }, { text: "Delhi's post-monsoon and winter peaks recur every year." }],
  [{ text: "Alert on change, not only level: ", b: true }, { text: "the 30-record z-score caught festival and episode spikes in every city." }],
  [{ text: "Next: ", b: true }, { text: "hourly station data with weather, and the Mendix app for Track B." }]], 7.9, 1.9, 4.85, 5.0, 14);

(async () => {
  const out = path.join(ROOT, "deliverables", `${TEAM}_PPT.pptx`);
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();
