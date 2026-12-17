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

// ================= 1 COVER
let s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.55, 0.42, 5.35, 6.7);
img(s, "spiral.png", 0.12, 0.5, 0.72, 6.55, 0, "Spiral binding");
title(s, "VayuWatch\n360", 1.25, 0.95, 4.5, 2.3, 58);
s.addText("Air-quality intelligence for Indian cities", { x: 1.25, y: 3.25, w: 4.4, h: 0.45, fontFace: SERIF, fontSize: 17, italic: true, color: "555555", isTextBox: true, margin: 0 });
ticket(s, "ticket_pink.png", "explain it,\ninvestigate it", 1.55, 3.95, 2.7, -4, 13);
tape(s, 1.2, 5.25, 2.9, 2);
script(s, "simulate it", 1.3, 5.3, 2.7, 0.55, 2, 15);
text(s, [{ text: "Anjali · Anuhya G · Avlokita Pathania", options: { bold: true, breakLine: true } }, { text: "Dept. of CSBS, BMSCE · AI Datathon 2026", options: { fontSize: 12, color: "666666" } }], 1.25, 6.2, 4.5, 0.7, { fontSize: 15 });
sheet(s, "paper_grey.jpg", 6.05, 1.25, 6.85, 5.45, -1.2);
const hc = photo(s, "p_command.jpg", 6.45, 1.6, 6.05, 1.0);
tape(s, 6.0, 1.35, 1.6, -18);
sheet(s, "paper_lined.jpg", 10.55, 0.25, 2.45, 1.75, 2);
clip(s, 12.45, 0.12, 0.95, 4);
s.addText([{ text: "AI DATATHON", options: { breakLine: true, bold: true } }, { text: "2026", options: { fontSize: 30, fontFace: SERIF } }], { x: 10.7, y: 0.45, w: 1.9, h: 1.2, fontSize: 12, color: "2B2B2B", rotate: 2, isTextBox: true, margin: 0, align: "center" });
script(s, "Track A · AI Studio   ·   Track B · Mendix", 6.6, 6.72, 5.8, 0.45, -1, 13, "E9E9E7");
s.addNotes("Hi, we are Anjali, Anuhya and Avlokita. VayuWatch 360 turns CPCB air-quality data into decisions: it explains the AQI, investigates abnormal days and simulates interventions. Built in Altair AI Studio (Track A), a web workstation, and a Mendix app (Track B).");

// ================= 2 PROBLEM
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.45, 0.4, 7.8, 6.7);
holes(s, 0.62, 0.8, 6.6, 7);
title(s, "A single AQI number\nis not enough", 1.15, 0.8, 6.8, 1.6, 38);
const P = R.pct_days_poor_or_worse, sea = R.seasonal.Delhi;
[[`${f1(P.Delhi)}%`, "of Delhi's recorded days were\nPoor or worse (AQI > 200)"], [n0(R.city_ranking[0].max), "highest daily AQI in Delhi,\nfar beyond 'Severe'"],
 [`${f1(sea["Post-monsoon"] / sea.Monsoon)}×`, "Delhi's post-monsoon air vs\nmonsoon air"], [String(R.anomaly_summary.total_flags), "sudden-deterioration days\nour alert engine found"]].forEach(([b, l], i) => {
  const x = 1.15 + (i % 2) * 3.45, y = 2.75 + Math.floor(i / 2) * 2.05;
  s.addText(b, { x, y, w: 3.2, h: 0.85, fontFace: SERIF, fontSize: 44, color: ["C9566B", "2B2B2B", "2B2B2B", "5B7FA8"][i], isTextBox: true, margin: 0 });
  text(s, l, x, y + 0.88, 3.2, 0.8, { fontSize: 14, color: "555555" });
});
sheet(s, "kraft.jpg", 8.6, 0.75, 4.35, 6.1, 1.5);
s.addText("What officials need to know", { x: 8.95, y: 1.15, w: 3.8, h: 0.5, fontFace: SERIF, fontSize: 20, color: "2B2B2B", rotate: 1.5, isTextBox: true, margin: 0 });
["Which pollutant drives the AQI?", "Is today abnormal for this city?", "Where and when is it worst?", "Why did the model say so?", "What would an intervention change?", "Can we trust the numbers?"].forEach((q, i) => {
  s.addText([{ text: `0${i + 1}.   `, options: { fontFace: SERIF, fontSize: 15 } }, { text: q, options: { fontSize: 14 } }], { x: 9.0, y: 1.85 + i * 0.62, w: 3.8, h: 0.5, color: "2B2B2B", rotate: 1.5, isTextBox: true, margin: 0, valign: "middle" });
});
ticket(s, "ticket_lilac.png", "every breath\ntells a story", 10.2, 5.65, 2.3, -8, 12);
s.addNotes("Every number here is computed from the CPCB data. The AQI alone hides the cause, the timing and the abnormality. These six questions drive the whole project.");

// ================= 3 DATA
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.45, 0.45, 6.4, 6.6, -0.6);
title(s, "CPCB daily air quality,\n2015 – 2020", 0.95, 0.85, 5.6, 1.5, 34);
[[n0(R.audit_full.rows), `records · ${R.audit_full.cities} cities · city_day.csv`], [n0(R.subset_rows_before_cleaning), "records for Delhi, Bengaluru, Mumbai, Chennai"], [n0(R.modelling_rows), `clean rows with a recorded AQI (${n0(R.rows_dropped_missing_target)} without AQI removed)`]].forEach(([b, l], i) => {
  const y = 2.55 + i * 1.12;
  s.addText(`0${i + 1}.`, { x: 0.95, y, w: 0.7, h: 0.5, fontFace: SERIF, fontSize: 22, color: "888888", isTextBox: true, margin: 0 });
  s.addText(b, { x: 1.65, y: y - 0.08, w: 2.0, h: 0.6, fontFace: SERIF, fontSize: 30, color: i === 2 ? "C9566B" : "2B2B2B", isTextBox: true, margin: 0 });
  text(s, l, 3.65, y + 0.02, 2.9, 0.75, { fontSize: 13, color: "555555" });
});
text(s, [{ text: "Source: ", options: { bold: true } }, { text: "Central Pollution Control Board (via Kaggle). Units µg/m³, CO in mg/m³. Rows per city: " + Object.entries(R.rows_per_city).map(([k, v]) => `${k} ${n0(v)}`).join(", ") + "." }], 0.95, 5.95, 5.6, 0.9, { fontSize: 12, color: "555555" });
sheet(s, "paper_grey.jpg", 7.15, 0.75, 5.75, 6.2, 1.2);
clip(s, 7.35, 0.55, 1.0, -6);
s.addText("Missing values, before cleaning", { x: 7.6, y: 1.05, w: 5.0, h: 0.45, fontFace: SERIF, fontSize: 18, color: "2B2B2B", rotate: 1.2, isTextBox: true, margin: 0 });
img(s, "c_missing.png", 7.75, 1.6, 4.7, undefined, 1.2, "Missing values chart");
ticket(s, "ticket_sage.png", "Xylene: 100% missing\nin 3 cities → dropped", 9.35, 5.55, 3.1, -5, 11);
s.addNotes("We audited the file before modelling: counts, duplicates, missing values and units. Xylene is completely missing for three cities, so it cannot help a model.");

// ================= 4 PIPELINE (AI Studio)
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.4, 0.35, 12.5, 6.8);
holes(s, 12.55, 0.8, 6.6, 7);
title(s, "How our data took shape in Altair AI Studio", 0.95, 0.7, 11, 0.8, 32);
tape(s, 9.6, 0.25, 2.6, 3);
[["Read & parse", "CPCB CSV loaded; pollutant columns converted to numbers (blank cells had made them text)"], ["Filter & dedupe", "4 cities kept, rows without AQI removed, one row per City + Date"],
 ["Engineer features", "PM_Ratio = PM2.5 ÷ (PM10 + 1)\nCombustion_Index = NO2/40 + CO/1.0"], ["Split & impute", "80 / 20 split (seed 42); missing values filled using training data only"]].forEach(([h, b], i) => {
  const x = 0.95 + i * 2.95;
  s.addText(`0${i + 1}.`, { x, y: 1.6, w: 1, h: 0.45, fontFace: SERIF, fontSize: 22, color: "2B2B2B", isTextBox: true, margin: 0 });
  s.addText(h, { x, y: 2.05, w: 2.7, h: 0.4, fontFace: SERIF, fontSize: 17, color: "2B2B2B", isTextBox: true, margin: 0 });
  text(s, b, x, 2.5, 2.7, 1.0, { fontSize: 12.5, color: "555555" });
});
photo(s, "p_aistudio.jpg", 0.95, 3.75, 6.6, -0.8);
tape(s, 0.75, 3.55, 1.4, -20, "tape2.png");
sheet(s, "paper_lined.jpg", 8.05, 3.7, 4.3, 3.05, 1.5);
clip(s, 11.85, 3.45, 0.95, 6);
s.addText("Leak-free by design", { x: 8.35, y: 3.9, w: 3.6, h: 0.45, fontFace: SERIF, fontSize: 18, color: "2B2B2B", rotate: 1.5, isTextBox: true, margin: 0 });
s.addText([{ text: "AQI_Bucket removed: it is the answer written as a label", options: { bullet: true, breakLine: true } },
  { text: "Imputation learned on training rows only", options: { bullet: true, breakLine: true } },
  { text: "Unit audit: NO2 (µg/m³) + CO (mg/m³) cannot be added raw", options: { bullet: true, breakLine: true } },
  { text: "Xylene dropped (100% missing in 3 cities)", options: { bullet: true } }], { x: 8.35, y: 4.4, w: 3.8, h: 2.2, fontSize: 12.5, color: "333333", rotate: 1.5, paraSpaceAfter: 5, isTextBox: true, margin: 0, valign: "top" });
s.addNotes("This is our actual AI Studio process (VayuWatch_Process.rmp): read, parse numbers, filter, dedupe, engineer features, drop AQI_Bucket, split 80/20, impute on train only, then four learners and four performance operators.");

// ================= 5 MODELS
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.4, 0.4, 6.9, 6.7, -0.5);
title(s, "Gradient Boosting\nwins in both tools", 0.9, 0.75, 6, 1.4, 34);
const N = Object.keys(AIS), short = { "Linear Regression": "Linear Reg.", "Decision Tree": "Decision Tree", "Random Forest": "Random Forest", "Gradient Boosted Trees": "Gradient Boost" };
s.addChart(pres.charts.BAR, [{ name: "MAE", labels: N.map((n) => short[n]), values: N.map((n) => +f1(AIS[n].MAE)) }, { name: "RMSE", labels: N.map((n) => short[n]), values: N.map((n) => +f1(AIS[n].RMSE)) }],
  { x: 0.75, y: 2.25, w: 6.25, h: 4.6, barDir: "bar", barGrouping: "clustered", chartColors: ["8FB3A3", "C9566B"], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0",
    showLegend: true, legendPos: "b", showTitle: true, title: "Altair AI Studio · test error in AQI points (lower is better)", catAxisOrientation: "maxMin", barGapWidthPct: 55, valAxisMaxVal: 45, ...chartTxt(), objectName: "AI Studio error chart" });
sheet(s, "paper_white.jpg", 7.6, 0.6, 5.3, 4.65, 1);
clip(s, 7.75, 0.4, 0.95, -5);
s.addText("Both tools agree", { x: 7.95, y: 0.9, w: 4.6, h: 0.45, fontFace: SERIF, fontSize: 19, color: "2B2B2B", rotate: 1, isTextBox: true, margin: 0 });
const pyN = { "Linear Regression": "Linear Regression", "Decision Tree": "Decision Tree", "Random Forest": "Random Forest", "Gradient Boosted Trees": "Gradient Boosting" };
const rows = [["Model", "AI Studio\nRMSE", "AI Studio\nsq. corr.", "Python\nRMSE", "Python\nR²"], ...N.map((n) => [short[n], f1(AIS[n].RMSE), f3(AIS[n].squared_correlation), f1(R.models[pyN[n]].test.RMSE), f3(R.models[pyN[n]].test.R2)])];
s.addTable(rows.map((r, i) => r.map((v) => ({ text: v, options: { fontSize: 11.5, bold: i === 0 || r[0] === "Gradient Boost", color: r[0] === "Gradient Boost" ? "C9566B" : (i === 0 ? "555555" : "2B2B2B"), fill: { color: i === 0 ? "EFEDE6" : "FFFFFF" }, valign: "middle" } }))),
  { x: 7.95, y: 1.5, w: 4.65, colW: [1.35, 0.85, 0.85, 0.8, 0.8], rowH: 0.42, border: { type: "solid", color: "D8D6CF", pt: 0.75 }, objectName: "Results table" });
s.addText([{ text: "Why trees win", options: { fontFace: SERIF, fontSize: 17, breakLine: true } }, { text: "The AQI is the maximum of the pollutant sub-indices, a non-linear rule a straight line cannot capture. Tree models can.", options: { fontSize: 12.5, color: "444444" } }],
  { x: 7.95, y: 3.75, w: 4.6, h: 1.25, color: "2B2B2B", rotate: 1, isTextBox: true, margin: 0, valign: "top" });
ticket(s, "ticket_pink.png", "lowest error:\nGBT RMSE 27.9", 8.2, 5.25, 3.1, -4, 12);
tape(s, 11.2, 5.5, 1.6, 30, "tape2.png");
s.addNotes("AI Studio results from our own run: Gradient Boosted Trees RMSE 27.9, best of four. Python cross-check with the same split agrees. Random Forest differs because AI Studio's defaults prune trees more.");

// ================= 6 VALIDATION
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.45, 0.4, 6.25, 6.7, -0.4);
sheet(s, "paper_white.jpg", 6.65, 0.4, 6.25, 6.7, 0.4);
for (const y of [1.3, 3.75, 6.1]) s.addShape(pres.shapes.OVAL, { x: 6.42, y, w: 0.5, h: 0.22, fill: { type: "none" }, line: { color: "6E6E6E", width: 2.5 }, objectName: "Binder ring" });
title(s, "Tested beyond\none split", 0.95, 0.75, 5.3, 1.4, 34);
const vl = ["Random 80/20", "5-fold CV", "Future years", "Unseen: Delhi", "Unseen: Bengaluru", "Unseen: Mumbai", "Unseen: Chennai"];
const vv = [BM.test.R2, BM.cv5.R2, R.temporal_split.R2, ...["Delhi", "Bengaluru", "Mumbai", "Chennai"].map((c) => Math.max(0, R.leave_one_city_out[c].R2))].map((x) => +x.toFixed(2));
s.addChart(pres.charts.BAR, [{ name: "R²", labels: vl, values: vv }], { x: 0.75, y: 2.2, w: 5.7, h: 4.6, barDir: "bar", chartColors: ["8FB3A3", "8FB3A3", "8FB3A3", "E07A78", "E07A78", "E07A78", "E07A78"],
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00", showLegend: false, showTitle: true, title: "R² of Gradient Boosting (Python)", catAxisOrientation: "maxMin", valAxisMinVal: 0, valAxisMaxVal: 1.05, barGapWidthPct: 40, ...chartTxt(), objectName: "Validation chart" });
[["Future years", `Trained on 2015–18, tested on 2019–20: R² ${f3(R.temporal_split.R2)}, MAE ${f1(R.temporal_split.MAE)}. It holds up on data it never saw.`],
 ["Unseen cities", "Train on three cities, test the fourth: accuracy drops sharply. Each city has its own pollutant signature, so it needs local data."],
 ["Right category", `${f1(R.category_accuracy * 100)}% of test days land in the correct CPCB category (Good … Severe).`],
 ["Next-day forecast (experimental)", `MAE ${f1(R.forecast_next_day.model.MAE)} vs ${f1(R.forecast_next_day.persistence_baseline.MAE)} for 'tomorrow = today', kept separate from same-day estimation.`]].forEach(([h, b], i) => {
  s.addText(h, { x: 7.3, y: 0.95 + i * 1.5, w: 5.2, h: 0.42, fontFace: SERIF, fontSize: 19, color: i === 1 ? "C9566B" : "2B2B2B", isTextBox: true, margin: 0 });
  text(s, b, 7.3, 1.4 + i * 1.5, 5.2, 0.95, { fontSize: 13.5, color: "444444" });
});
ticket(s, "ticket_sage.png", "honest\ntesting", 10.85, 6.15, 1.7, -6, 10);
s.addNotes("Judges: we did not stop at one split. Future years work; unseen cities do not, and we say so. Category accuracy and an experimental forecast are also reported.");

// ================= 7 DRIVERS
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.4, 0.4, 6.6, 6.7, -0.6);
holes(s, 0.57, 0.85, 6.6, 7);
title(s, "Fine particles drive\nthe AQI", 1.05, 0.75, 5.6, 1.4, 34);
const sh = R.shap_global_mean_abs.slice(0, 8);
s.addChart(pres.charts.BAR, [{ name: "Mean |Shapley|", labels: sh.map((d) => d.feature), values: sh.map((d) => +d.mean_abs.toFixed(1)) }], { x: 0.95, y: 2.25, w: 5.8, h: 4.6, barDir: "bar", chartColors: ["C9566B"],
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", showLegend: false, showTitle: true, title: "Average push on each prediction (AQI points)", catAxisOrientation: "maxMin", barGapWidthPct: 45, ...chartTxt(), objectName: "Shapley chart" });
sheet(s, "kraft.jpg", 7.35, 0.6, 5.55, 6.45, 1.2);
s.addText("Which pollutant leads, by city", { x: 7.7, y: 0.95, w: 4.9, h: 0.45, fontFace: SERIF, fontSize: 19, color: "2B2B2B", rotate: 1.2, isTextBox: true, margin: 0 });
sheet(s, "paper_white.jpg", 7.7, 1.55, 4.9, 2.6, -1);
img(s, "c_dom.png", 7.85, 1.7, 4.6, undefined, -1, "Dominant pollutant chart");
tape(s, 9.4, 1.35, 1.5, -2, "tape2.png");
s.addText([{ text: "Delhi, Chennai: ", options: { bold: true } }, { text: "fine particles (PM2.5): combustion and burning", options: { breakLine: true } },
  { text: "Mumbai, Bengaluru: ", options: { bold: true } }, { text: "coarse dust (PM10): roads and construction", options: { breakLine: true } },
  { text: "Shapley values, permutation importance and correlation all rank PM2.5 first." }], { x: 7.75, y: 4.4, w: 4.8, h: 1.6, fontSize: 13, color: "2B2B2B", rotate: 1.2, paraSpaceAfter: 6, isTextBox: true, margin: 0, valign: "top" });
ticket(s, "ticket_lilac.png", "importance is not\ncausation", 9.95, 5.85, 2.6, -6, 11);
s.addNotes("Explainable AI: Shapley values split each prediction into feature contributions. PM2.5 dominates. Importance tells officials where to look; source studies confirm the cause.");

// ================= 8 HOTSPOTS & ALERTS
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.4, 0.4, 6.15, 6.7, -0.8);
title(s, "Where and when\nair turns bad", 0.9, 0.75, 5.3, 1.4, 34);
img(s, "c_heat.png", 0.8, 2.3, 5.45, undefined, -0.8, "Seasonal heatmap");
text(s, `Mean AQI by season. Delhi is Very Poor every winter (${f1(sea.Winter)}) and post-monsoon (${f1(sea["Post-monsoon"])}): a persistent hotspot. Mumbai turns Moderate–Poor in winter.`, 0.9, 5.3, 5.3, 1.3, { fontSize: 13, color: "444444" });
sheet(s, "paper_grey.jpg", 6.8, 0.6, 6.1, 6.45, 0.8);
clip(s, 12.35, 0.4, 0.95, 8);
s.addText("Early deterioration alerts", { x: 7.25, y: 0.95, w: 5.0, h: 0.45, fontFace: SERIF, fontSize: 20, color: "2B2B2B", rotate: 0.8, isTextBox: true, margin: 0 });
text(s, "Alert when today's AQI is at least 2 standard deviations and 30 points above the city's own previous 30 records.", 7.25, 1.45, 5.3, 0.75, { fontSize: 12.5, color: "555555", rotate: 0.8 });
img(s, "c_anom.png", 7.15, 2.25, 5.5, undefined, 0.8, "Chennai 2019 alerts chart");
s.addText([{ text: "Chennai, Deepavali 2019: ", options: { bold: true } }, { text: "AQI 306 vs a normal 93. PM2.5 rose 392%, PM10 261%. The alert explains itself." }], { x: 7.25, y: 4.75, w: 5.3, h: 0.9, fontSize: 13.5, color: "2B2B2B", rotate: 0.8, isTextBox: true, margin: 0 });
ticket(s, "ticket_pink.png", `${R.anomaly_summary.total_flags} alert days\nacross 4 cities`, 9.95, 5.75, 2.5, -5, 11);
s.addNotes("Hotspots are persistent (Delhi) or seasonal (Mumbai winter). The anomaly engine flags sudden jumps relative to each city's own baseline and lists the pollutants behind them.");

// ================= 9 PRODUCT
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_grey.jpg", 0.4, 0.4, 6.4, 6.7, -0.5);
title(s, "From numbers\nto decisions", 0.9, 0.75, 5.5, 1.4, 34);
s.addText("VayuWatch 360 workstation · Policy Simulator", { x: 0.9, y: 2.15, w: 5.6, h: 0.4, fontFace: SERIF, fontSize: 16, italic: true, color: "555555", isTextBox: true, margin: 0 });
photo(s, "p_sim.jpg", 1.0, 2.75, 5.0, -1.5);
tape(s, 5.2, 2.75, 1.2, 35, "tape2.png");
s.addText([{ text: "Delhi winter: cut fine particles by 30% → AQI 337.8 → 294.1, Very Poor becomes Poor.", options: { breakLine: true } },
  { text: "Cut industrial SO2 by 50% → no change: the worst pollutant sets the AQI.", options: { breakLine: true } },
  { text: "8 views: globe, AQI intelligence, hotspots, alerts, explainable AI, simulator, replay, model checks.", options: { color: "666666" } }], { x: 0.95, y: 5.45, w: 5.5, h: 1.55, fontSize: 12.5, color: "2B2B2B", paraSpaceAfter: 5, isTextBox: true, margin: 0, valign: "top" });
sheet(s, "kraft.jpg", 7.1, 0.65, 5.8, 6.4, 1);
s.addText("Track B · Mendix app", { x: 7.5, y: 1.0, w: 5.0, h: 0.5, fontFace: SERIF, fontSize: 22, color: "2B2B2B", rotate: 1, isTextBox: true, margin: 0 });
text(s, "VayuWatch 360 Lite: enter today's readings, get the CPCB AQI, category, dominant pollutant, a health note and what to act on.", 7.5, 1.55, 5.0, 0.9, { fontSize: 13, color: "333333", rotate: 1 });
photo(s, "p_mendix.jpg", 7.45, 2.65, 5.1, 1.5);
clip(s, 7.35, 2.35, 0.95, -8);
s.addText([{ text: "Delhi winter readings → ", options: {} }, { text: "AQI 337.84 · Very Poor · PM2.5", options: { bold: true } }, { text: ", the same engine as the workstation and our Python pipeline.", options: {} }], { x: 7.5, y: 4.55, w: 5.0, h: 0.9, fontSize: 13, color: "2B2B2B", rotate: 1, isTextBox: true, margin: 0 });
ticket(s, "ticket_sage.png", "enter values,\nsee the result", 9.9, 5.55, 2.6, -5, 11);
s.addNotes("Live demo: open the workstation's Policy Simulator (Delhi, Winter, fine particles 30%), then the Mendix app with the Delhi winter example.");

// ================= 10 INSIGHTS + THANKS
s = pres.addSlide({ masterName: "BOARD" });
sheet(s, "paper_white.jpg", 0.55, 0.42, 6.2, 6.7);
img(s, "spiral.png", 0.12, 0.5, 0.72, 6.55, 0, "Spiral binding");
title(s, "What we learned", 1.25, 0.8, 5.2, 0.8, 34);
[["Act on PM2.5 first", "in Delhi and Chennai; road dust (PM10) in Mumbai and Bengaluru."], ["Plan for the season", "Delhi's post-monsoon and winter peaks return every year."],
 ["Alert on change, not only level", "a city's own 30-day baseline catches festival and episode spikes."], ["Trust needs honest tests", "great on future years, but every new city needs its own data."]].forEach(([h, b], i) => {
  s.addText(`0${i + 1}.`, { x: 1.25, y: 1.85 + i * 1.22, w: 0.6, h: 0.45, fontFace: SERIF, fontSize: 20, color: "888888", isTextBox: true, margin: 0 });
  s.addText([{ text: h, options: { fontFace: SERIF, fontSize: 17, breakLine: true, color: "2B2B2B" } }, { text: b, options: { fontSize: 13, color: "555555" } }], { x: 1.9, y: 1.82 + i * 1.22, w: 4.5, h: 1.1, isTextBox: true, margin: 0, valign: "top" });
});
sheet(s, "paper_grey.jpg", 7.1, 0.65, 5.8, 6.3, 1.2);
s.addShape(pres.shapes.OVAL, { x: 7.75, y: 0.95, w: 0.25, h: 0.25, fill: { color: "1A1A1A" }, line: { type: "none" }, objectName: "Hole" });
s.addShape(pres.shapes.OVAL, { x: 12.05, y: 1.05, w: 0.25, h: 0.25, fill: { color: "1A1A1A" }, line: { type: "none" }, objectName: "Hole" });
s.addText("Thank you", { x: 7.6, y: 1.55, w: 5.0, h: 1.1, fontFace: SERIF, fontSize: 54, color: "2B2B2B", rotate: 1.2, isTextBox: true, margin: 0 });
s.addText("Questions?", { x: 7.65, y: 2.7, w: 5.0, h: 0.6, fontFace: SERIF, fontSize: 26, italic: true, color: "555555", rotate: 1.2, isTextBox: true, margin: 0 });
s.addText([{ text: "Anjali · Anuhya G · Avlokita Pathania", options: { bold: true, breakLine: true } }, { text: "Dept. of CSBS, BMSCE · AI Datathon 2026", options: { breakLine: true } }, { text: "github.com/anjali-0701/VayuWatch", options: { color: "5B7FA8" } }],
  { x: 7.65, y: 3.65, w: 5.0, h: 1.2, fontSize: 14, color: "333333", rotate: 1.2, paraSpaceAfter: 4, isTextBox: true, margin: 0 });
ticket(s, "ticket_pink.png", "explain · investigate\n· simulate", 8.0, 5.1, 3.0, -4, 12);
tape(s, 10.9, 5.6, 1.8, 22);
s.addNotes("Close with the four insights, then thank the judges. Data: CPCB via Kaggle. Tools: Altair AI Studio, Python, Mendix.");

(async () => {
  const out = path.join(__dirname, `${TEAM}_PPT.pptx`);
  await pres.writeFile({ fileName: out }); await applyTheme(out, THEME); console.log("wrote", out);
})();
