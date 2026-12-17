// VayuWatch 360 - scrapbook-style deck (10 slides). Numbers read from results.json / aistudio_results.json.
const pptxgen = require("pptxgenjs"), fs = require("fs"), path = require("path");
const { applyTheme } = require("../vendor/apply_theme.js");
const A = (f) => path.join(__dirname, "assets", f);
const SZ = JSON.parse(fs.readFileSync(path.join(__dirname, "sizes.json")));
const R = JSON.parse(fs.readFileSync(path.join(__dirname, "../../outputs/results.json")));
const AIS = JSON.parse(fs.readFileSync(path.join(__dirname, "../../outputs/aistudio_results.json"))).models;
const TEAM = process.argv[2] || "VayuWatch";
const f1 = (x) => (+x).toFixed(1), f3 = (x) => (+x).toFixed(3), n0 = (x) => Math.round(x).toLocaleString("en-US");
const BM = R.models[R.best_model];

const THEME = { name: "VayuWatch Scrapbook", headFontFace: "Cambria", bodyFontFace: "Calibri",
  colors: { dk1: "2B2B2B", lt1: "FFFFFF", dk2: "1E1E1E", lt2: "E9E9E7", accent1: "C9566B", accent2: "5B7FA8", accent3: "8FB3A3", accent4: "B3A4DC", accent5: "D9B26A", accent6: "E07A3C", hlink: "5B7FA8", folHlink: "6B6B6B" } };
const H = THEME.colors;
const pres = new pptxgen(); pres.layout = "LAYOUT_WIDE"; pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };
pres.title = "VayuWatch 360"; pres.author = "Anjali, Anuhya G, Avlokita Pathania";
pres.defineSlideMaster({ title: "BOARD", background: { path: A("bg_fabric.jpg") }, slideNumber: { x: 12.55, y: 7.08, w: 0.5, h: 0.3, fontSize: 10, color: "9A9A9A", align: "right" } });
const SCRIPT = "Segoe Script", SERIF = "Cambria";

// ---------- helpers
const img = (s, file, x, y, w, h, rot = 0, name) => s.addImage({ path: A(file), x, y, w, h: h ?? w * SZ[file][1] / SZ[file][0], rotate: rot, objectName: name || file });
const shadow = (s, x, y, w, h, rot = 0) => s.addShape(pres.shapes.RECTANGLE, { x: x + 0.07, y: y + 0.1, w, h, rotate: rot, fill: { color: "000000", transparency: 55 }, line: { type: "none" }, objectName: "Shadow" });
const sheet = (s, file, x, y, w, h, rot = 0) => { shadow(s, x, y, w, h, rot); img(s, file, x, y, w, h, rot, "Paper sheet"); };
const holes = (s, x, y0, y1, n) => { for (let i = 0; i < n; i++) img(s, "hole.png", x, y0 + (y1 - y0) * i / (n - 1), 0.2, 0.2, 0, "Punch hole"); };
const tape = (s, x, y, w, rot = 0, file = "tape.png") => img(s, file, x, y, w, undefined, rot, "Washi tape");
const clip = (s, x, y, h = 0.95, rot = 0) => img(s, "clip.png", x, y, h * 70 / 230, h, rot, "Paper clip");
const script = (s, t, x, y, w, h, rot = 0, size = 15, color = "2B2B2B") => s.addText(t, { x, y, w, h, fontFace: SCRIPT, fontSize: size, color, rotate: rot, align: "center", valign: "middle", isTextBox: true, margin: 0 });
const ticket = (s, file, t, x, y, w, rot = 0, size = 14) => { img(s, file, x, y, w, w / 2, rot, "Ticket"); script(s, t, x + w * 0.22, y + w * 0.08, w * 0.7, w * 0.34, rot, size); };
const title = (s, t, x, y, w, h = 1.0, size = 40) => s.addText(t, { x, y, w, h, fontFace: SERIF, fontSize: size, color: H.dk1, isTextBox: true, margin: 0, valign: "top", objectName: "Title" });
const text = (s, t, x, y, w, h, o = {}) => s.addText(t, { x, y, w, h, fontFace: "Calibri", fontSize: 15, color: "333333", isTextBox: true, margin: 0, valign: "top", paraSpaceAfter: 6, ...o });
const photo = (s, file, x, y, w, rot = 0) => { const h = w * SZ[file][1] / SZ[file][0]; shadow(s, x, y, w, h, rot); img(s, file, x, y, w, h, rot, "Photo"); return h; };
const chartTxt = () => ({ catAxisLabelColor: "555555", valAxisLabelColor: "777777", catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 12, valAxisLabelFontSize: 10,
  valGridLine: { color: "D5D5D0", size: 0.5 }, catGridLine: { style: "none" }, catAxisLineShow: false, valAxisLineShow: false, dataLabelColor: "333333", dataLabelFontFace: "+mn-lt", dataLabelFontSize: 11,
  legendColor: "555555", legendFontFace: "+mn-lt", legendFontSize: 11, titleColor: "333333", titleFontFace: "+mj-lt", titleFontSize: 14 });

const sea = R.seasonal.Delhi, P = R.pct_days_poor_or_worse;
const arrow = (s, x, y, w) => s.addShape(pres.shapes.RIGHT_ARROW, { x, y, w, h: 0.32, fill: { color: "C9566B" }, line: { type: "none" }, objectName: "Arrow" });

// ================= 1 TITLE
let s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.55, 0.42, 5.35, 6.7);
img(s, "spiral.png", 0.12, 0.5, 0.72, 6.55, 0, "Spiral binding");
title(s, "VayuWatch\n360", 1.25, 0.85, 4.5, 2.3, 58);
s.addText("Urban Atmospheric Risk & Intervention Workstation", { x: 1.25, y: 3.15, w: 4.4, h: 0.75, fontFace: SERIF, fontSize: 17, italic: true, color: "555555", isTextBox: true, margin: 0 });
ticket(s, "ticket_pink.png", "estimate · diagnose\nalert · simulate", 1.5, 4.0, 2.8, -4, 12);
tape(s, 1.2, 5.2, 3.2, 2);
script(s, "Altair AI Studio 2026.1 + Mendix", 1.25, 5.27, 3.1, 0.55, 2, 12);
text(s, [{ text: "Team ACube: Anjali · Anuhya G · Avlokita Pathania", options: { bold: true, breakLine: true } }, { text: "Dept. of CSBS, BMSCE · AI Datathon 2026", options: { fontSize: 12, color: "666666" } }], 1.25, 6.2, 4.5, 0.7, { fontSize: 15 });
sheet(s, "paper_grey.jpg", 6.05, 1.25, 6.85, 5.45, -1.2);
photo(s, "p_command.jpg", 6.45, 1.6, 6.05, 1.0);
tape(s, 6.0, 1.35, 1.6, -18);
sheet(s, "paper_lined.jpg", 10.55, 0.25, 2.45, 1.75, 2);
clip(s, 12.45, 0.12, 0.95, 4);
s.addText([{ text: "AI DATATHON", options: { breakLine: true, bold: true } }, { text: "2026", options: { fontSize: 30, fontFace: SERIF } }], { x: 10.7, y: 0.45, w: 1.9, h: 1.2, fontSize: 12, color: "2B2B2B", rotate: 2, isTextBox: true, margin: 0, align: "center" });
script(s, "Track A · AI Studio   ·   Track B · Mendix (live)", 6.4, 6.72, 6.2, 0.45, -1, 13, "E9E9E7");
s.addNotes("(0:00–0:15) Good morning. We are presenting VayuWatch 360: an Altair AI Studio pipeline, a decision workstation and a live Mendix app that turn raw Indian air-quality data into actionable urban interventions.");

// ================= 2 PROBLEM
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.4, 0.35, 12.5, 6.8);
holes(s, 0.57, 0.8, 6.6, 7);
title(s, "Why a single daily AQI number is not enough", 1.05, 0.7, 11.3, 0.8, 34);
const pillars = [["Blind cause", "AQI 350 doesn't say whether to restrict diesel traffic, stop construction dust or regulate industrial stacks.", "Sub-indices + emission signature name the pollutant behind it", "ticket_pink.png"],
  ["Late alert", "Without a rolling baseline, sudden deterioration is noticed only after people are exposed.", "30-record z-score alerts flag abnormal days automatically", "ticket_lilac.png"],
  ["Guesswork policy", "Officials can't test how cutting PM or traffic emissions would change the risk category.", "What-if simulator recomputes AQI with the CPCB formula", "ticket_sage.png"]];
pillars.forEach(([h, b, a, t], i) => {
  const x = 1.05 + i * 3.95;
  sheet(s, "paper_white.jpg", x, 1.75, 3.35, 3.15, [-1.5, 1, -0.8][i]);
  s.addText(`0${i + 1}.`, { x: x + 0.3, y: 1.95, w: 1, h: 0.45, fontFace: SERIF, fontSize: 20, color: "888888", isTextBox: true, margin: 0 });
  s.addText(h, { x: x + 0.3, y: 2.4, w: 2.9, h: 0.5, fontFace: SERIF, fontSize: 22, color: "2B2B2B", isTextBox: true, margin: 0 });
  text(s, b, x + 0.3, 2.95, 2.85, 1.3, { fontSize: 13, color: "444444" });
  text(s, [{ text: "VayuWatch: ", options: { bold: true, color: "C9566B" } }, { text: a }], x + 0.3, 4.05, 2.85, 0.8, { fontSize: 12.5, color: "2B2B2B" });
  if (i < 2) arrow(s, x + 3.42, 3.2, 0.45);
});
[[`${f1(P.Delhi)}%`, "of Delhi's recorded days were Poor or worse"], [n0(R.city_ranking[0].max), "Delhi's highest daily AQI (Severe+)"], [String(R.anomaly_summary.total_flags), "abnormal deterioration days found, 2015–2020"]].forEach(([b, l], i) => {
  const x = 1.25 + i * 3.95;
  s.addText(b, { x, y: 5.3, w: 1.7, h: 0.7, fontFace: SERIF, fontSize: 34, color: i === 0 ? "C9566B" : "2B2B2B", isTextBox: true, margin: 0 });
  text(s, l, x + 1.75, 5.38, 1.9, 0.7, { fontSize: 12.5, color: "555555" });
});
s.addNotes("(0:15–0:45) Cities publish one daily AQI score, but officials can't tell what caused a spike or what action will fix it. VayuWatch 360 answers with pollutant diagnostics, automatic anomaly alerts and a live what-if simulator.");

// ================= 3 DATA & CLEANING
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.45, 0.45, 6.2, 6.6, -0.6);
title(s, "Dataset audit, leakage control\n& feature engineering", 0.9, 0.8, 5.6, 1.4, 28);
[[n0(R.audit_full.rows), "raw CPCB records · 26 cities · 2015–2020 (city_day.csv)"], [n0(R.subset_rows_before_cleaning), "rows for Delhi, Bengaluru, Mumbai, Chennai"], [n0(R.modelling_rows), "clean rows with a recorded AQI (below AI Studio's 10k-row licence cap)"]].forEach(([b, l], i) => {
  const y = 2.45 + i * 1.12, w = 5.3 - i * 0.55;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.9 + i * 0.27, y, w, h: 0.92, rectRadius: 0.08, fill: { color: ["E9E4D8", "DCE6E1", "F3D7DD"][i] }, line: { type: "none" }, objectName: "Funnel step" });
  s.addText(b, { x: 1.05 + i * 0.27, y: y + 0.08, w: 1.75, h: 0.75, fontFace: SERIF, fontSize: 27, color: i === 2 ? "C9566B" : "2B2B2B", valign: "middle", isTextBox: true, margin: 0 });
  text(s, l, 2.85 + i * 0.27, y + 0.14, w - 2.05, 0.7, { fontSize: 12, color: "444444", valign: "middle" });
});
text(s, "Source: Central Pollution Control Board (via Kaggle). µg/m³ for all pollutants, CO in mg/m³.", 0.9, 6.05, 5.6, 0.6, { fontSize: 11.5, color: "777777" });
sheet(s, "paper_grey.jpg", 6.95, 0.65, 5.95, 6.4, 1);
clip(s, 7.15, 0.45, 1.0, -6);
const cards = [["Leakage control", "AQI_Bucket removed (it is the answer as a label); Date removed so models learn pollutants, not calendars."],
  ["Hygiene", "Pollutant columns parsed as numbers; duplicates removed; missing values imputed with training-split statistics only."],
  ["Engineered features", "PM_Ratio = PM2.5 / (PM10 + 1): fine smoke vs coarse dust.\nCombustion_Index = NO2/40 + CO/1.0: unit-safe (µg/m³ and mg/m³ can't be added raw)."]];
cards.forEach(([h, b], i) => {
  s.addText(h, { x: 7.45, y: 1.0 + i * 1.5, w: 5.1, h: 0.4, fontFace: SERIF, fontSize: 18, color: "2B2B2B", rotate: 1, isTextBox: true, margin: 0 });
  text(s, b, 7.45, 1.42 + i * 1.5, 5.1, 1.05, { fontSize: 12.5, color: "444444", rotate: 1 });
});
ticket(s, "ticket_lilac.png", "Chennai PM10: 84% missing\n→ relies on imputation", 7.55, 5.45, 2.9, -4, 10);
ticket(s, "ticket_sage.png", "Xylene: 100% missing\nin 3 cities → dropped", 10.1, 5.6, 2.6, 5, 10);
s.addNotes("(0:45–1:15) We cleaned 29,531 CPCB rows to 6,568 across four metros, removed AQI_Bucket and Date to prevent leakage, filled gaps using training data only, and engineered PM_Ratio and a unit-safe Combustion_Index. Chennai's PM10 is 84% missing, so we flag it openly.");

// ================= 4 AI STUDIO PIPELINE
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.4, 0.35, 12.5, 6.8);
holes(s, 12.55, 0.8, 6.6, 7);
title(s, "Altair AI Studio 2026.1 machine-learning workflow", 0.95, 0.65, 11, 0.8, 30);
text(s, "TeamName_Process.rmp · runs end to end with every operator green", 0.95, 1.38, 9, 0.4, { fontSize: 13, italic: true, color: "666666" });
photo(s, "p_aistudio.jpg", 0.95, 1.95, 7.6, -0.6);
tape(s, 0.75, 1.75, 1.4, -20, "tape2.png");
tape(s, 7.4, 1.8, 1.3, 25, "tape2.png");
const st = [["Read & parse", "CSV in; pollutants parsed as numbers"], ["Filter", "4 cities, AQI present, no duplicates"], ["Features", "PM_Ratio, Combustion_Index; drop AQI_Bucket, Date"], ["Encode & label", "City one-hot; AQI = label"], ["Split 80/20", "Shuffled, seed 42; cleaned CSV written"], ["Impute on train", "Statistics applied to test"], ["4 learners", "Linear, Decision Tree, Random Forest, GBT"], ["Evaluate", "RMSE, MAE, squared correlation"]];
st.forEach(([h, b], i) => {
  const y = 1.95 + i * 0.6;
  s.addText(`${i + 1}`, { x: 8.95, y, w: 0.38, h: 0.38, shape: pres.shapes.OVAL, fill: { color: "2B2B2B" }, color: "FFFFFF", fontSize: 11, bold: true, align: "center", valign: "middle", margin: 0 });
  s.addText([{ text: h + "  ", options: { bold: true, color: "2B2B2B" } }, { text: b, options: { color: "555555" } }], { x: 9.45, y: y - 0.04, w: 3.0, h: 0.55, fontSize: 11.5, isTextBox: true, margin: 0, valign: "top" });
});
script(s, "reproducible · leak-free · seed 42", 1.4, 6.35, 5.5, 0.5, -1, 15);
s.addNotes("(1:15–1:40) This is our real AI Studio process: data prep and cleaned-CSV export on top, then an 80/20 split, imputation learned on the training rows, and four regression models trained in parallel and scored on unseen data.");

// ================= 5 MODELS
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.4, 0.4, 6.9, 6.7, -0.5);
title(s, "Regression benchmark on\nthe unseen 20% holdout", 0.9, 0.75, 6, 1.4, 30);
const N = Object.keys(AIS), short = { "Linear Regression": "Linear Reg.", "Decision Tree": "Decision Tree", "Random Forest": "Random Forest", "Gradient Boosted Trees": "Gradient Boost" };
s.addChart(pres.charts.BAR, [{ name: "MAE", labels: N.map((n) => short[n]), values: N.map((n) => +f1(AIS[n].MAE)) }, { name: "RMSE", labels: N.map((n) => short[n]), values: N.map((n) => +f1(AIS[n].RMSE)) }],
  { x: 0.75, y: 2.2, w: 6.25, h: 4.65, barDir: "bar", barGrouping: "clustered", chartColors: ["8FB3A3", "C9566B"], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0",
    showLegend: true, legendPos: "b", showTitle: true, title: "Altair AI Studio · test error in AQI points (lower is better)", catAxisOrientation: "maxMin", barGapWidthPct: 55, valAxisMaxVal: 45, ...chartTxt(), objectName: "AI Studio error chart" });
sheet(s, "paper_white.jpg", 7.6, 0.6, 5.3, 6.45, 1);
clip(s, 7.75, 0.4, 0.95, -5);
s.addText("Gradient Boosting wins in both tools", { x: 7.95, y: 0.9, w: 4.7, h: 0.45, fontFace: SERIF, fontSize: 17, color: "2B2B2B", isTextBox: true, margin: 0 });
const pyN = { "Linear Regression": "Linear Regression", "Decision Tree": "Decision Tree", "Random Forest": "Random Forest", "Gradient Boosted Trees": "Gradient Boosting" };
const rows = [["Model", "AI Studio\nRMSE", "AI Studio\nsq. corr.", "Python\nRMSE", "Python\nR²"], ...N.map((n) => [short[n], f1(AIS[n].RMSE), f3(AIS[n].squared_correlation), f1(R.models[pyN[n]].test.RMSE), f3(R.models[pyN[n]].test.R2)])];
s.addTable(rows.map((r, i) => r.map((v) => ({ text: v, options: { fontSize: 11.5, bold: i === 0 || r[0] === "Gradient Boost", color: r[0] === "Gradient Boost" ? "C9566B" : (i === 0 ? "555555" : "2B2B2B"), fill: { color: i === 0 ? "EFEDE6" : "FFFFFF" }, valign: "middle" } }))),
  { x: 7.95, y: 1.45, w: 4.65, colW: [1.35, 0.85, 0.85, 0.8, 0.8], rowH: 0.42, border: { type: "solid", color: "D8D6CF", pt: 0.75 }, objectName: "Results table" });
s.addText("Validated beyond one split (Python)", { x: 7.95, y: 3.85, w: 4.7, h: 0.4, fontFace: SERIF, fontSize: 15, color: "2B2B2B", isTextBox: true, margin: 0 });
s.addText([{ text: `5-fold CV R² ${f3(BM.cv5.R2)}`, options: { bullet: true, breakLine: true } }, { text: `Future years (2019–20) R² ${f3(R.temporal_split.R2)}, MAE ${f1(R.temporal_split.MAE)}`, options: { bullet: true, breakLine: true } },
  { text: `${f1(R.category_accuracy * 100)}% of days in the right CPCB category`, options: { bullet: true, breakLine: true } }, { text: "Unseen cities: weak (R² 0.01–0.58), so each city needs local data", options: { bullet: true } }],
  { x: 7.95, y: 4.3, w: 4.7, h: 1.6, fontSize: 12, color: "333333", paraSpaceAfter: 4, isTextBox: true, margin: 0, valign: "top" });
ticket(s, "ticket_pink.png", "GBT: lowest error\nRMSE 27.9", 10.0, 5.85, 2.5, -4, 11);
s.addNotes("(1:40–2:10) On our 20% test set in AI Studio, Gradient Boosted Trees has the lowest error, RMSE 27.9, about 9 AQI points better than Linear Regression. Python with the same split agrees, and the model holds up on future years with R² 0.94.");

// ================= 6 KEY INSIGHTS
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.4, 0.4, 6.5, 6.7, -0.6);
holes(s, 0.57, 0.85, 6.6, 7);
title(s, "Analytical findings &\ncross-city hotspots", 1.05, 0.75, 5.6, 1.4, 30);
const cr = Object.entries(R.correlation.AQI).filter(([k]) => !["AQI", "Xylene", "Benzene", "Toluene", "NOx", "NO"].includes(k)).map(([k, v]) => [k, Math.abs(v)]).sort((a, b) => b[1] - a[1]);
s.addChart(pres.charts.BAR, [{ name: "|r| with AQI", labels: cr.map((d) => d[0]), values: cr.map((d) => +d[1].toFixed(2)) }], { x: 0.95, y: 2.2, w: 5.7, h: 3.35, barDir: "bar", chartColors: ["C9566B"],
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00", showLegend: false, showTitle: true, title: "Correlation with AQI, |r|", catAxisOrientation: "maxMin", valAxisMaxVal: 1, barGapWidthPct: 40, ...chartTxt(), objectName: "Correlation chart" });
s.addText([{ text: "Particulates dominate: ", options: { bold: true } }, { text: `PM10 (${f3(Math.abs(R.correlation.AQI.PM10)).slice(0, 4)}) and PM2.5 (${f3(Math.abs(R.correlation.AQI["PM2.5"])).slice(0, 4)}); Shapley values agree.`, options: { breakLine: true } },
  { text: "Why trees win: ", options: { bold: true } }, { text: "CPCB AQI is the max of piecewise-linear sub-indices; trees model those threshold jumps." }],
  { x: 1.05, y: 5.6, w: 5.6, h: 1.3, fontSize: 12.5, color: "2B2B2B", paraSpaceAfter: 5, isTextBox: true, margin: 0, valign: "top" });
sheet(s, "paper_white.jpg", 7.2, 0.6, 5.7, 6.45, 1);
s.addText("Hotspot contrast: mean AQI by season", { x: 7.55, y: 0.9, w: 5.0, h: 0.45, fontFace: SERIF, fontSize: 17, color: "2B2B2B", rotate: 1, isTextBox: true, margin: 0 });
img(s, "c_heat.png", 7.5, 1.45, 5.1, undefined, 1, "Seasonal heatmap");
s.addText([{ text: "Delhi: ", options: { bold: true } }, { text: `Severe on 12% of days; post-monsoon mean ${f1(sea["Post-monsoon"])}, winter ${f1(sea.Winter)}.`, options: { breakLine: true } },
  { text: "Bengaluru: ", options: { bold: true } }, { text: "59% Satisfactory, 33% Moderate days.", options: { breakLine: true } },
  { text: "Source signature: ", options: { bold: true } }, { text: "Delhi & Chennai fine-PM (combustion); Mumbai & Bengaluru coarse PM10 (dust)." }],
  { x: 7.6, y: 4.3, w: 5.0, h: 1.6, fontSize: 12.5, color: "2B2B2B", rotate: 1, paraSpaceAfter: 5, isTextBox: true, margin: 0, valign: "top" });
ticket(s, "ticket_lilac.png", "importance is\nnot causation", 10.55, 5.95, 2.1, -6, 10);
s.addNotes("(2:10–2:40) PM10 and PM2.5 dominate AQI; tree models excel because CPCB breakpoints step sharply across severity bands. Delhi is a persistent winter and post-monsoon hotspot, while Bengaluru stays mostly Satisfactory or Moderate.");

// ================= 7 LIVE DEMO
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.45, 0.4, 6.4, 6.7, -0.4);
title(s, "VayuWatch 360 workstation:\nlive demonstration", 0.95, 0.75, 5.6, 1.4, 28);
const demo = [["Delhi peak & anomaly", "3 Nov 2019: AQI 659 vs a 283 baseline, z = 3.14 alert; PM2.5 +296% vs its own 30-day average."],
  ["Emission signature", "PM2.5 / PM10 = 0.82: fine smoke and combustion, not road dust."],
  ["What-if simulation", "Delhi winter: cut fine particles 30% → 337.8 to 294.1, Very Poor becomes Poor; an SO2 cut changes nothing."],
  ["Hotspot contrast", "Switch to Bengaluru: same day, Satisfactory air (AQI 89)."]];
demo.forEach(([h, b], i) => {
  const y = 2.3 + i * 1.12;
  s.addText(`0${i + 1}.`, { x: 0.95, y, w: 0.6, h: 0.42, fontFace: SERIF, fontSize: 19, color: "888888", isTextBox: true, margin: 0 });
  s.addText([{ text: h, options: { fontFace: SERIF, fontSize: 16, color: "2B2B2B", breakLine: true } }, { text: b, options: { fontSize: 12, color: "555555" } }], { x: 1.55, y: y - 0.02, w: 5.0, h: 1.05, isTextBox: true, margin: 0, valign: "top" });
});
script(s, "backup screenshots →", 4.3, 6.55, 2.4, 0.4, -2, 12);
sheet(s, "paper_grey.jpg", 7.1, 0.55, 5.8, 6.5, 1);
photo(s, "p_globe.jpg", 7.45, 0.85, 2.9, -3);
tape(s, 7.3, 0.75, 1.1, -25, "tape2.png");
s.addText("Delhi 659, Severe (3 Nov 2019)", { x: 10.45, y: 1.3, w: 2.2, h: 1.0, fontFace: SCRIPT, fontSize: 12, color: "2B2B2B", rotate: 3, isTextBox: true, margin: 0 });
photo(s, "p_sim.jpg", 7.45, 3.75, 5.1, 1.5);
clip(s, 12.3, 3.5, 0.95, 8);
text(s, "Offline single-file workstation · 8 views", 7.6, 6.45, 5.0, 0.4, { fontSize: 11.5, color: "666666", rotate: 1 });
s.addNotes("(2:40–4:20) Switch to the workstation (frontend/index.html). Historical Replay → 3 Nov 2019: Delhi 659. Anomaly Monitor shows the alert and its drivers. AQI Intelligence: PM2.5 dominates. Policy Simulator: Delhi, Winter, Fine particles 30% → Poor; Industry 50% → no change. Select Bengaluru to contrast.");

// ================= 8 TRACK B MENDIX
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "kraft.jpg", 0.45, 0.45, 6.5, 6.6, -0.6);
title(s, "Track B: Mendix app,\nlive today", 0.9, 0.8, 5.8, 1.4, 30);
s.addText("vayuwatch-sandbox.mxapps.io", { x: 0.9, y: 2.15, w: 5.6, h: 0.4, fontSize: 15, bold: true, color: "1F4E79", isTextBox: true, margin: 0 });
text(s, "VayuWatch 360 Lite: enter today's readings → CPCB AQI, category, dominant pollutant, health note and what to act on.", 0.9, 2.6, 5.6, 0.8, { fontSize: 13, color: "333333" });
photo(s, "p_mendix.jpg", 0.9, 3.5, 5.6, -1);
clip(s, 0.75, 3.25, 0.95, -8);
text(s, [{ text: "Verified: ", options: { bold: true } }, { text: "Delhi winter readings → 337.84, Very Poor, PM2.5, the same as the workstation and Python." }], 0.9, 5.55, 5.6, 0.8, { fontSize: 12.5, color: "2B2B2B" });
sheet(s, "paper_grey.jpg", 7.25, 0.6, 5.65, 6.45, 1);
s.addText("Phase 2 operational architecture", { x: 7.6, y: 0.9, w: 5.0, h: 0.45, fontFace: SERIF, fontSize: 18, color: "2B2B2B", rotate: 1, isTextBox: true, margin: 0 });
const ents = ["City", "DailyReading", "Prediction", "Anomaly", "Intervention", "User"];
ents.forEach((e, i) => s.addText(e, { x: 7.65 + (i % 3) * 1.65, y: 1.55 + Math.floor(i / 3) * 0.62, w: 1.5, h: 0.46, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: "FFFFFF" }, line: { color: "9A9A9A", width: 0.75 }, fontSize: 11.5, color: "2B2B2B", align: "center", valign: "middle", margin: 0 }));
const flow = ["Scheduled CPCB ingestion", "AI Studio REST scoring", "Anomaly rule fires", "Officer task + citizen advisory"];
flow.forEach((f, i) => {
  const y = 3.05 + i * 0.72;
  s.addText(f, { x: 8.2, y, w: 3.9, h: 0.5, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: ["F3D7DD", "DCE6E1", "E6E0F5", "E9E4D8"][i] }, line: { type: "none" }, fontSize: 12.5, color: "2B2B2B", align: "center", valign: "middle", margin: 0 });
  if (i < 3) s.addShape(pres.shapes.DOWN_ARROW, { x: 10.03, y: y + 0.5, w: 0.25, h: 0.22, fill: { color: "9A9A9A" }, line: { type: "none" }, objectName: "Arrow" });
});
text(s, "Roles: city officers run simulations and approve actions; citizens see public health advisories.", 7.65, 6.05, 5.0, 0.7, { fontSize: 11.5, color: "555555", rotate: 1 });
s.addNotes("(4:20–4:40) For Track B, our Mendix app is already live: officers enter readings and get the CPCB AQI with advice. Phase 2 adds scheduled CPCB ingestion, REST scoring against our AI Studio model, and anomaly alerts routed to officers.");

// ================= 9 LIMITS & FUTURE
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.45, 0.42, 6.2, 6.7, -0.4);
img(s, "spiral.png", 0.05, 0.5, 0.72, 6.55, 0, "Spiral binding");
title(s, "Honest limitations", 1.15, 0.8, 5.2, 0.8, 30);
["Same-day AQI estimation, not a next-day weather forecast", "Daily averages miss night-time inversions (official AQI uses hourly data)", "Simulator is a CPCB-formula sensitivity test; dispersion is an assumption", "Weak transfer to unseen cities; Chennai PM10 is mostly imputed", "City-centre coordinates, no weather data yet"].forEach((t, i) => {
  s.addText([{ text: `0${i + 1}.  `, options: { fontFace: SERIF, color: "888888", fontSize: 16 } }, { text: t, options: { fontSize: 13.5, color: "333333" } }], { x: 1.15, y: 1.85 + i * 0.95, w: 5.2, h: 0.8, isTextBox: true, margin: 0, valign: "top" });
});
sheet(s, "paper_grey.jpg", 6.95, 0.6, 5.95, 6.45, 1);
s.addText("Roadmap", { x: 7.35, y: 0.9, w: 5.0, h: 0.55, fontFace: SERIF, fontSize: 28, color: "2B2B2B", rotate: 1, isTextBox: true, margin: 0 });
const road = [["Today", "Daily estimation, alerts, simulator, live Mendix app", "ticket_sage.png"], ["Next", "Hourly station data + wind, humidity, boundary layer → 24–72 h forecasts", "ticket_lilac.png"], ["Then", "Live Mendix operations: CPCB API ingestion, REST scoring, officer workflows", "ticket_pink.png"]];
road.forEach(([h, b, t], i) => {
  const y = 1.75 + i * 1.6;
  img(s, t, 7.4, y, 1.7, 0.85, [-4, 3, -2][i], "Ticket");
  script(s, h, 7.75, y + 0.12, 1.2, 0.55, [-4, 3, -2][i], 14);
  text(s, b, 9.35, y + 0.1, 3.2, 1.2, { fontSize: 13, color: "333333", rotate: 1 });
  if (i < 2) s.addShape(pres.shapes.DOWN_ARROW, { x: 8.1, y: y + 0.95, w: 0.25, h: 0.5, fill: { color: "9A9A9A" }, line: { type: "none" }, objectName: "Arrow" });
});
s.addNotes("(4:40–5:00) We are transparent about scope: today VayuWatch estimates same-day AQI. Next we add hourly telemetry and weather for true 24–72 hour forecasting, then put the Mendix workflow into live operation.");

// ================= 10 THANK YOU
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.5, 0.45, 7.3, 6.6, -0.8);
s.addShape(pres.shapes.OVAL, { x: 1.4, y: 0.8, w: 0.25, h: 0.25, fill: { color: "1A1A1A" }, line: { type: "none" }, objectName: "Hole" });
s.addShape(pres.shapes.OVAL, { x: 6.6, y: 0.75, w: 0.25, h: 0.25, fill: { color: "1A1A1A" }, line: { type: "none" }, objectName: "Hole" });
s.addText("Thank you", { x: 1.1, y: 1.5, w: 6.3, h: 1.2, fontFace: SERIF, fontSize: 60, color: "2B2B2B", isTextBox: true, margin: 0 });
s.addText("Questions?", { x: 1.15, y: 2.75, w: 5.5, h: 0.6, fontFace: SERIF, fontSize: 26, italic: true, color: "555555", isTextBox: true, margin: 0 });
s.addText([{ text: "Team ACube: Anjali · Anuhya G · Avlokita Pathania", options: { bold: true, breakLine: true } }, { text: "Dept. of CSBS, BMSCE · AI Datathon 2026", options: { breakLine: true } },
  { text: "Code: github.com/anjali-0701/VayuWatch", options: { breakLine: true, color: "1F4E79" } }, { text: "Mendix app: vayuwatch-sandbox.mxapps.io", options: { color: "1F4E79" } }],
  { x: 1.15, y: 3.7, w: 6.2, h: 1.6, fontSize: 15, color: "333333", paraSpaceAfter: 5, isTextBox: true, margin: 0 });
text(s, "Data: CPCB city_day.csv (Kaggle) · Tools: Altair AI Studio 2026.1, Python, Mendix", 1.15, 5.7, 6.2, 0.5, { fontSize: 11.5, color: "777777" });
sheet(s, "kraft.jpg", 8.2, 0.85, 4.7, 5.9, 2);
clip(s, 12.3, 0.65, 0.95, 6);
s.addText("Key takeaways", { x: 8.55, y: 1.2, w: 4.0, h: 0.5, fontFace: SERIF, fontSize: 20, color: "2B2B2B", rotate: 2, isTextBox: true, margin: 0 });
["Act on PM2.5 first in Delhi and Chennai; dust in Mumbai and Bengaluru", "Plan for Delhi's post-monsoon and winter peaks", "Alert on change, not only level", "Gradient Boosting: AI Studio RMSE 27.9"].forEach((t, i) =>
  s.addText([{ text: `0${i + 1}. `, options: { fontFace: SERIF, color: "6B5A3E" } }, { text: t }], { x: 8.6, y: 1.9 + i * 0.95, w: 3.9, h: 0.85, fontSize: 13.5, color: "2B2B2B", rotate: 2, isTextBox: true, margin: 0, valign: "top" }));
ticket(s, "ticket_pink.png", "explain · investigate\n· simulate", 9.3, 5.65, 2.8, -5, 11);
s.addNotes("Thank the judges and invite questions. Likely questions: is predicting AQI from pollutants circular? (Yes in same-day mode; it gives imputation when sensors drop out and powers the simulator; forecasting is Phase 2.) Why drop AQI_Bucket? (It is the target as a label.)");

(async () => {
  const out = path.join(__dirname, `${TEAM}_PPT.pptx`);
  await pres.writeFile({ fileName: out }); await applyTheme(out, THEME); console.log("wrote", out);
})();
