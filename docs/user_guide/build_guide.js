// VayuWatch 360 Workstation User Guide -> docx (converted to PDF)
const fs = require("fs"), path = require("path");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, Footer, PageNumber, PageBreak, LevelFormat, BorderStyle } = require("docx");
const S = (f) => path.join(__dirname, "shots", f);
const R = JSON.parse(fs.readFileSync("/home/claude/VayuWatch360/outputs/results.json"));
const T = JSON.parse(fs.readFileSync(path.join(__dirname, "texts.json")));
const f1 = (x) => (+x).toFixed(1), f3 = (x) => (+x).toFixed(3);
const W = 9026, NAVY = "0B1726", TEAL = "0A7F66";

const run = (t) => (typeof t === "string" ? new TextRun(t) : new TextRun(t));
const P = (t, o = {}) => new Paragraph({ children: (Array.isArray(t) ? t : [t]).map(run), spacing: { after: 120, line: 290 }, ...o });
const B = (t) => ({ text: t, bold: true });
const H1 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_1, pageBreakBefore: true });
const H2 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_2 });
const H3 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_3 });
const BL = (t) => new Paragraph({ children: (Array.isArray(t) ? t : [t]).map(run), numbering: { reference: "b", level: 0 }, spacing: { after: 60, line: 280 } });
let stepRef = 0;
const STEPS = (items) => { const ref = "n" + (++stepRef); NUMREFS.push(ref); return items.map((t) => new Paragraph({ children: (Array.isArray(t) ? t : [t]).map(run), numbering: { reference: ref, level: 0 }, spacing: { after: 60, line: 280 } })); };
const NUMREFS = [];
const BOX = (label, t, fill = "E6F6F1", col = TEAL) => new Paragraph({ children: [new TextRun({ text: label + "  ", bold: true, color: col }), ...(Array.isArray(t) ? t : [t]).map(run)],
  shading: { type: ShadingType.CLEAR, fill }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: col, space: 8 } }, spacing: { before: 120, after: 160, line: 290 }, indent: { left: 160, right: 160 } });
const SAY = (t) => BOX("Say this in the demo:", { text: `"${t}"`, italics: true }, "EAF2FB", "1D5FA8");
const WHY = (t) => BOX("How this supports VayuWatch 360:", t);
const TIP = (t) => BOX("Tip:", t, "FFF6E0", "9A6B00");
let fig = 0;
function IMG(file, caption, wIn = 6.3) {
  const buf = fs.readFileSync(S(file)), w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  let px = wIn * 96, ph = px * h / w; const maxH = 8.2 * 96; if (ph > maxH) { px = px * maxH / ph; ph = maxH; }
  fig++;
  return [new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 40 }, children: [new ImageRun({ type: "png", data: buf, transformation: { width: px, height: ph }, altText: { title: caption, description: caption, name: file } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: `Figure ${fig}. ${caption}`, italics: true, size: 18, color: "4D6676" })] })];
}
function TAB(head, rows, widths, fills) {
  const mk = (r, hdr, ri) => new TableRow({ tableHeader: hdr, children: r.map((t, i) => new TableCell({ width: { size: widths[i], type: WidthType.DXA },
    shading: hdr ? { type: ShadingType.CLEAR, fill: NAVY } : (fills && fills[ri] && i === 0 ? { type: ShadingType.CLEAR, fill: fills[ri] } : undefined),
    margins: { top: 70, bottom: 70, left: 110, right: 110 }, children: [new Paragraph({ children: [new TextRun({ text: String(t), bold: hdr || (fills && i === 0), color: hdr ? "FFFFFF" : (fills && i === 0 && fills[ri] && ["C00000", "FF0000"].includes(fills[ri]) ? "FFFFFF" : undefined), size: 19 })] })] })) });
  return [new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths, rows: [mk(head, true), ...rows.map((r, i) => mk(r, false, i))] }), new Paragraph({ text: "", spacing: { after: 120 } })];
}
const C = [];
// ---------------- COVER
C.push(new Paragraph({ text: "", spacing: { before: 1800 } }),
  new Paragraph({ children: [new TextRun({ text: "AI DATATHON 2026 · BMSCE · TRACK A", bold: true, color: TEAL, size: 22 })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun("VayuWatch 360")], spacing: { before: 160, after: 120 } }),
  P({ text: "Workstation User Guide", size: 36, bold: true }),
  P({ text: "Every feature, what it means, how to use it, and how it supports the project, with screenshots.", size: 24, italics: true, color: "4D6676" }),
  ...IMG("01_command.png", "The Command Center: the first screen you see", 6.3),
  P({ text: "For team members and anyone presenting the demo. No coding knowledge needed.", color: "4D6676" }));
// ---------------- CONTENTS
C.push(H1("Contents"), ...["1. What VayuWatch 360 is (and why it exists)", "2. How to open the workstation", "3. Finding your way around the screen", "4. Key ideas you need to know (2-minute read)",
  "5. Command Center", "6. AQI Intelligence", "7. Pollution Hotspots", "8. Anomaly Monitor (Early Deterioration)", "9. Explainable AI", "10. Policy Simulator (Intervention Intelligence Engine)",
  "11. Historical Replay", "12. Model Performance", "13. The 5-minute demo script", "14. Questions judges may ask, with answers", "15. Honest limitations (say these confidently)", "16. Troubleshooting", "17. One-page cheat sheet"].map((t) => P(t, { spacing: { after: 60 } })));
// ---------------- 1
C.push(H1("1. What VayuWatch 360 is"),
  P("Most air-quality apps show one number: the AQI. VayuWatch 360 starts from a simple idea: a single AQI number is not enough. A city official needs to know which pollutant is causing it, whether today is abnormal, where and when the problem is worst, and what would actually bring it down."),
  P(["VayuWatch 360 is an ", B("environmental intelligence workstation"), " built on real Central Pollution Control Board (CPCB) data for ", B("Delhi, Bengaluru, Mumbai and Chennai"), ", 2015 to 2020. It combines a machine-learning model, explainable AI, an anomaly detector and a policy simulator in one screen."]),
  P(B("Our tagline: Don't just show pollution. Explain it, investigate it, simulate it.")),
  H2("The questions it answers, and where"),
  ...TAB(["Question a decision-maker asks", "Where to find the answer"], [
    ["What is the air quality, and which pollutant is responsible?", "Command Center, AQI Intelligence"],
    ["Which cities are the worst, and in which season?", "Pollution Hotspots"],
    ["Is today's reading abnormal for this city?", "Anomaly Monitor"],
    ["Why did the model give this number?", "AQI Intelligence, Explainable AI"],
    ["If we cut a pollutant, how much would AQI improve?", "Policy Simulator"],
    ["How did pollution change over the years?", "Historical Replay"],
    ["Can we trust the model?", "Model Performance"]], [5600, 3426]),
  H2("Where the numbers come from"),
  BL(["Data: CPCB ", B("city_day.csv"), " (Kaggle), 29,531 daily records; 6,568 used for our 4 cities after cleaning."]),
  BL(["Model: ", B("Gradient Boosting"), `, which beat Linear Regression, Decision Tree and Random Forest in both Altair AI Studio (RMSE 27.9) and Python (R² ${f3(R.models[R.best_model].test.R2)}).`]),
  BL(["AQI formula: the official ", B("CPCB National AQI"), " breakpoint tables."]),
  BL(["Everything is ", B("historical data, not a live feed"), ". The status badge at the top right says so. Never call it 'live' in the demo."]));
// ---------------- 2
C.push(H1("2. How to open the workstation"),
  P("The workstation is a single file. Nothing to install, no internet needed, so it is safe in the lab."),
  ...STEPS([["Open the project folder (e.g. ", B("Desktop\\VayuWatch"), ")."], ["Open the ", B("frontend"), " folder."], ["Double-click ", B("index.html"), ". It opens in your browser."],
    ["If it opens in Notepad or VS Code instead: right-click ", B("index.html → Open with → Google Chrome"), " (or Microsoft Edge)."]]),
  TIP(["Open ", B("index.html"), ", not template.html. The template has no data and shows an empty page."]),
  P(["You should see a dark screen titled ", B("VayuWatch 360"), ", a row of tabs and a globe with four glowing city markers."]),
  TIP("On demo day, open it on the presenting laptop before your turn, click through every tab once, and keep it in a browser tab beside AI Studio and the slides. Switch with Alt+Tab."));
// ---------------- 3
C.push(H1("3. Finding your way around the screen"),
  ...IMG("00_header.png", "The top bar: logo, tabs, city selector and status badge", 6.5),
  ...TAB(["Part of the top bar", "What it does"], [
    ["Tabs (Command Center … Model Performance)", "Switch between the 8 views. The active tab is highlighted green. Each tab has its own web address (e.g. …index.html#sim), so you can bookmark a view."],
    ["City selector (top right)", "Changes the city for every view. The choice is remembered next time you open the file."],
    ["Status badge", "'Offline · verified pipeline results': numbers come from our tested ML pipeline, not live sensors."]], [3200, 5826]),
  P(["Everywhere in the app, AQI colours follow the ", B("official CPCB colour scale"), " (section 4), so green is always clean air and dark red is always severe."]),
  P(["Hover over any chart to see exact values in a small pop-up. Motion (rotation, count-up numbers) switches off automatically if the computer has 'reduce motion' turned on."]));
// ---------------- 4
C.push(H1("4. Key ideas you need to know"),
  H2("AQI and its categories"),
  P("The Air Quality Index turns pollutant concentrations into one number on a 0–500 scale. CPCB groups it into six categories:"),
  ...TAB(["Category", "AQI range", "Meaning"], [["Good", "0–50", "Minimal impact"], ["Satisfactory", "51–100", "Minor breathing discomfort for sensitive people"], ["Moderate", "101–200", "Discomfort for people with lung or heart disease, children, older adults"],
    ["Poor", "201–300", "Breathing discomfort for most people on prolonged exposure"], ["Very Poor", "301–400", "Respiratory illness on prolonged exposure"], ["Severe", "401+", "Affects healthy people; serious impact on those with disease"]],
    [2000, 1600, 5426], ["00B050", "92D050", "FFD800", "FF9900", "FF0000", "C00000"]),
  P("(Some days in the CPCB dataset exceed 500, e.g. Delhi in November 2019. We show the values as recorded.)", { children: [new TextRun({ text: "(Some days in the CPCB dataset exceed 500, e.g. Delhi in November 2019. We show the values as recorded.)", italics: true, size: 19, color: "4D6676" })] }),
  H2("Sub-index and dominant pollutant"),
  P(["Each pollutant (PM2.5, PM10, NO2, O3, CO, SO2, NH3) gets its own score, its ", B("sub-index"), ". The AQI is the ", B("highest"), " sub-index, and that pollutant is the ", B("dominant pollutant"), ". This 'take the maximum' rule explains two things you will see: tree models predict AQI better than straight-line models, and in the simulator only cutting the dominant pollutant lowers the AQI."]),
  H2("Estimation vs forecasting"),
  P(["Our main model does ", B("same-day estimation"), ": given today's pollutant readings, what is today's AQI? It is not a forecast. A separate, clearly labelled experimental model predicts tomorrow's AQI (Model Performance tab)."]),
  H2("z-score (used for alerts)"),
  P(["How unusual today is compared with the city's previous 30 records: z = (today − average) ÷ normal spread. z = 2 means far above normal; z = 4 means extremely unusual."]),
  H2("Shapley values (used for explanations)"),
  P(["A fair way to split one prediction among the features: \"PM2.5 added +40 AQI points, the City added +7…\". The pieces add up to the prediction. It comes from game theory."]),
  H2("Model scores"),
  ...TAB(["Score", "Plain meaning", "Good when"], [["MAE", "On average, how many AQI points the model is off", "Lower"], ["RMSE", "Like MAE, but big mistakes count extra", "Lower"], ["R² / squared correlation", "How much of AQI's ups and downs the model explains (1 = perfect)", "Closer to 1"]], [2200, 5000, 1826]));
// ---------------- 5 COMMAND CENTER
C.push(H1("5. Command Center"),
  P(["The home screen. In ", B("ten seconds"), " it tells you the selected city's air quality, what is driving it, whether something abnormal happened, and how the four cities compare."]),
  ...IMG("01_command.png", "Command Center for Delhi"),
  H2("5.1 The 3D globe"),
  ...IMG("02_globe.png", "Data-driven globe: marker size and colour follow AQI on the selected date", 4.8),
  P(["Each marker sits at a real city-centre location. ", B("Size and colour"), " show the AQI on the date in the top-right corner (CPCB colours). The ", B("haze particles"), " around a city grow with its AQI, so a polluted city looks visibly smoggy. Animated arcs link the four cities, and a dashed box marks the India study region."]),
  H3("How to use it"),
  ...STEPS([[B("Drag"), " to rotate the globe."], [B("Scroll"), " to zoom in and out."], [B("Hover"), " over a city to see its AQI, category, dominant pollutant and any alert that day."], [B("Click"), " a city to select it. The whole dashboard switches to that city."],
    ["Change the date in ", B("Historical Replay"), " and the globe follows it (see the November 2019 example in chapter 11)."]]),
  TIP("Markers show city centres, not individual monitoring stations. If asked, say exactly that."),
  H2("5.2 Headline cards"),
  ...IMG("03_kpi_aqi.png", "AQI card with its CPCB category badge", 3.2),
  ...TAB(["Card", "What it shows (Delhi example)"], [
    ["AQI (latest record)", `${T.kaqi}, Moderate, on ${T.kdate}, the last date in the dataset`],
    ["Dominant pollutant", `${T.kdom}: the pollutant with the highest sub-index that day`],
    ["Model estimate", `What our Gradient Boosting model estimated from that day's pollutants. ${T.kest}`],
    ["30-day trend", `Sparkline of the last 30 records. ${T.ktrend}. A green ▼ means improving, a red ▲ means worsening`]], [2600, 6426]),
  H2("5.3 Active warnings"),
  ...IMG("04_warnings.png", "Most recent deterioration alerts for Delhi, with the pollutants that drove them", 5.2),
  P(["The three most recent alerts from the Anomaly Monitor. Each shows the severity, date, AQI against the city's normal level (baseline), the z-score, and the ", B("drivers"), ": which pollutants rose most compared with their own recent averages. The newest one pulses to draw attention."]),
  H2("5.4 City comparison cards"),
  ...IMG("05_citycards.png", "All four cities side by side. Click a card to switch city", 6.3),
  P("Latest AQI and category, the 2015–2020 average, and the share of days that were Poor or worse. Clicking a card selects that city."),
  H2("5.5 Key insights and recommendations"),
  ...IMG("06_insights.png", "Key insights computed from the data", 5.6),
  ...IMG("07_recs.png", "Recommendations linked to actual observations", 5.6),
  P(["Recommendations are ", B("rule-based and tied to real readings"), ": a pollutant above its CPCB 24-hour standard triggers a targeted suggestion (e.g. high PM10 → check road dust and construction). The second recommendation uses the city's long-term dominant pollutant."]),
  WHY("This is the 'single AQI is not enough' idea in one screen: AQI plus its cause, its trend, its abnormality and a suggested action."),
  SAY("In ten seconds you see Delhi's AQI, what is driving it, whether today is abnormal, and what to look into. Drag the globe, click a city, and the whole dashboard follows."));
// ---------------- 6 AQI INTELLIGENCE
C.push(H1("6. AQI Intelligence"),
  P(["Answers ", B("why"), " the AQI is what it is, two ways: the official formula (sub-indices) and our ML model's explanation (Shapley values)."]),
  ...IMG("10_aqi_top.png", "AQI Intelligence for Delhi"),
  H2("6.1 Pollutant sub-indices (official CPCB formula)"),
  ...IMG("11_subidx.png", "Sub-index of each pollutant for the latest record", 5.0),
  P(["Bars are sorted from highest to lowest and coloured by category. The top bar is the dominant pollutant. For Delhi's latest record, ", B("PM10 = 119.4"), " sets the AQI. Below the bars are the actual concentrations (µg/m³, CO in mg/m³)."]),
  TIP("The formula AQI (119.4) differs from the dataset AQI (101) because official CPCB AQI uses hourly 24-hour averages and we only have daily values. This is expected; say it if asked."),
  H2("6.2 Why the model estimated this value (Shapley)"),
  ...IMG("12_shapley.png", "Per-prediction explanation: red pushes AQI up, green pulls it down", 5.0),
  P([`The model starts from its average prediction (${f1(R.shap_base_value)}) and each feature adds or subtracts points. Here, `, B("PM2.5 pulled the estimate down by about 22 points"), " (PM2.5 was lower than usual), while ", B("City = Delhi added about 7"), " (Delhi's baseline is high). Together they give the estimate (122.9)."]),
  H2("6.3 Daily AQI and pollutant history"),
  ...IMG("13_history.png", "Full daily history with pollutant overlays (PM2.5, PM10 and NO2 ticked)", 6.3),
  ...STEPS([["Tick or untick pollutants (PM2.5, PM10, NO2, CO, SO2, O3, NH3) to overlay them on the AQI line."], ["Hover anywhere to read every value for that date."], ["Gaps are days with no recorded AQI."], ["CO is shown ×100 so it is visible on the same scale (it is measured in mg/m³)."]]),
  WHY("Covers 'Which pollutants are contributing?' and 'Explainable predictions'. The judge sees the formula and the model agree on which pollutant matters."),
  SAY("The highest sub-index sets the AQI, so for this record PM10 is the driver. And here the model explains its own estimate: PM2.5 pulled it down, Delhi's city context pushed it up."));
// ---------------- 7 HOTSPOTS
C.push(H1("7. Pollution Hotspots"),
  P(["Which cities are the worst, ", B("when"), ", and ", B("whether the problem is persistent or occasional"), "."]),
  ...IMG("20_hot_top.png", "Pollution Hotspots overview"),
  H2("7.1 City ranking"), ...IMG("21_rank.png", "Mean AQI 2015–2020 by city", 5.2),
  P([`Delhi averages ${f1(R.city_ranking[0].mean)}, far above the other three. The note underneath shows each city's worst day.`]),
  H2("7.2 Seasonal heatmap"), ...IMG("22_heat.png", "Mean AQI by city and season, in CPCB colours", 5.2),
  P([`Read across a row to see a city's seasons. Delhi is Very Poor in winter (${f1(R.seasonal.Delhi.Winter)}) and post-monsoon (${f1(R.seasonal.Delhi["Post-monsoon"])}) and much cleaner in the monsoon (${f1(R.seasonal.Delhi.Monsoon)}). Mumbai turns into a winter hotspot (${f1(R.seasonal.Mumbai.Winter)}).`]),
  H2("7.3 Dominant pollutant share"), ...IMG("23_domshare.png", "Share of days each pollutant was dominant", 5.2),
  P(["Delhi and Chennai are mostly ", B("PM2.5"), " (fine particles: combustion and burning). Mumbai and Bengaluru are mostly ", B("PM10"), " (coarse dust: roads and construction). So the right intervention differs by city."]),
  H2("7.4 Persistent vs temporary"), ...IMG("24_persist.png", "Persistent problem (% Poor+ days) vs temporary spikes (alert days)", 5.2),
  P(["Persistent = share of days Poor or worse. Temporary = number of sudden spikes from the Anomaly Monitor. A city can be ", B("persistently bad"), " (Delhi), or mostly fine with ", B("occasional spikes"), " (Chennai's festival days)."]),
  H2("7.5 Yearly trend"), ...IMG("25_yearly.png", "Yearly mean AQI per city (hover for values)", 6.3),
  WHY("Covers 'Pollution Hotspot Intelligence': rankings, seasonal comparison, persistent vs temporary hotspots and city-specific insight."),
  SAY("Delhi is a persistent hotspot. It is Poor or worse on about two-thirds of days and peaks every post-monsoon and winter. Mumbai becomes a winter hotspot. And the cause differs: fine particles in Delhi and Chennai, dust in Mumbai and Bengaluru."));
// ---------------- 8 ANOMALY
C.push(H1("8. Anomaly Monitor (Early Deterioration)"),
  P(["Flags days when a city's air ", B("suddenly gets much worse than its own recent normal"), ", even if the absolute AQI isn't record-breaking."]),
  BOX("The rule:", ["Compare today's AQI with the average of the ", B("previous 30 records"), " for that city (today itself is excluded). Raise an alert when ", B("z ≥ 2 AND the rise is at least 30 AQI points"), ". Severity: Elevated (z 2–3), High (z 3–4), Critical (z ≥ 4). The first 30 records of each city are skipped as 'insufficient history'."], "EEF3F6", "333333"),
  ...IMG("30_anom_top.png", "Anomaly Monitor for Chennai"),
  ...IMG("31_anom_kpis.png", "Alert counts by severity", 6.3),
  ...IMG("32_anom_chart.png", "Daily AQI with alert markers: amber = Elevated, orange = High, red = Critical", 6.3),
  ...IMG("33_anom_table.png", "Alert table: date, severity, AQI vs baseline, z, and the pollutants that drove it", 6.3),
  H2("How to use it"),
  ...STEPS([["Choose a city in the top-right selector (Chennai is a great example)."], ["Hover over the timeline; alert days show the severity and z-score."], ["Read the table: the top rows are the most extreme events."], ["Look at the ", B("drivers"), " column to see why the alert fired."]]),
  H2("A real example to show"),
  P(["Chennai, ", B("27 October 2019 (Deepavali)"), ": AQI 306 against a 30-day baseline of 93 (z = 9.5, Critical). Drivers: ", B("PM2.5 +392%, PM10 +261%, SO2 +119%"), ", the fingerprint of fireworks. Chennai's October 2017 Deepavali shows the same pattern."]),
  WHY("Covers 'Early Deterioration Detection': rolling baselines, z-scores, severity levels, safe handling of short history, and alerts that explain themselves."),
  SAY("We don't just alert on high AQI. We alert when a city breaks from its own normal. On Deepavali 2019, Chennai jumped from about 93 to 306, and the alert tells you why: PM2.5 up nearly 400%."));
// ---------------- 9 XAI
C.push(H1("9. Explainable AI"),
  P("Shows what the model relies on overall, measured three ways, and how to interpret it responsibly."),
  ...IMG("40_xai_top.png", "Explainable AI overview"),
  H2("9.1 Global Shapley importance"), ...IMG("41_gshap.png", "Average size of each feature's contribution (AQI points)", 5.2),
  P([`PM2.5 contributes on average about ${f1(R.shap_global_mean_abs[0].mean_abs)} AQI points per prediction, more than any other feature, followed by PM10 and City.`]),
  H2("9.2 Permutation importance"), ...IMG("42_perm.png", "Drop in R² when one feature is randomly shuffled", 5.2),
  P("Shuffle one column and see how much the model's accuracy drops. A big drop means the model depends on it. Same winner: PM2.5."),
  H2("9.3 Correlation with AQI"), ...IMG("43_corr.png", "Pearson correlation of each pollutant with AQI", 5.2),
  H2("9.4 How to read it"), ...IMG("44_notes.png", "Interpretation notes shown in the app", 5.2),
  WHY("Covers 'Explainable Pollution Intelligence' and clearly separates correlation, model importance and physical causation. Judges value this honesty."),
  SAY("Three different methods agree that PM2.5 drives AQI the most. But importance isn't causation: it tells officials where to look, and source studies confirm the cause."));
// ---------------- 10 SIMULATOR
C.push(H1("10. Policy Simulator: Intervention Intelligence Engine"),
  P(["Our ", B("signature feature"), ". Pick a city and season, try cutting pollution sources, and see how the AQI would change. It also ranks which intervention helps most and calculates the smallest cut needed to move to a better category."]),
  ...IMG("50_sim_default.png", "Policy Simulator: Delhi, Winter, before any intervention"),
  H2("10.1 How it works (transparent, no invented numbers)"),
  BL(["Starts from the city's ", B("typical (median) pollutant levels for that season"), " from real data."]),
  BL(["Applies your cuts to the pollutants each lever controls."]),
  BL(["Recomputes AQI with the ", B("official CPCB formula"), ". No made-up coefficients."]),
  ...TAB(["Lever", "What it reduces"], [["Traffic emissions", "NO2, NO, NOx, CO, benzene, toluene"], ["Fine particulates (PM2.5)", "PM2.5, and therefore the PM2.5 part of PM10"], ["Road dust and construction", "Only the coarse part of PM10 (PM10 − PM2.5)"], ["Industrial emissions", "SO2"], ["Dispersion assumption", "All pollutants: weather (wind or stagnant air), not a policy"]], [3000, 6026]),
  ...IMG("51_levers.png", "The intervention sliders", 4.6),
  H2("10.2 Step by step"),
  ...STEPS([["Select ", B("Delhi"), " (top right) and Season ", B("Winter"), `. Baseline AQI is ${T.sim_base} (Very Poor).`], ["Drag ", B("Fine particulates"), " to 30%. The simulated bar animates down to ", B(T.sim_after), " and the category changes to ", B("Poor"), "."], ["Drag ", B("Industrial emissions"), " to 50% with everything else at 0: no change. SO2 isn't the dominant pollutant, so under the max rule it can't move the AQI."], ["Click ", B("Apply top-ranked mix"), " to auto-apply the best levers, or ", B("Apply"), " under 'Path to the next category'."], ["Click ", B("Save current scenario"), " to compare up to six scenarios side by side."], [B("Reset"), " sets every slider back to 0."]]),
  ...IMG("54_gauge_after.png", "After a 30% fine-particle cut: Very Poor → Poor", 5.6),
  H2("10.3 Intervention priorities"), ...IMG("52_prio.png", "Ranking: AQI drop from a 20% cut of each lever alone", 5.6),
  P(["For Delhi in winter, cutting fine particulates is #1 (−25.9 for a 20% cut); other levers show 0 because they don't touch the pollutant that sets the AQI. This tells a policymaker to ", B("focus on the binding pollutant first"), "."]),
  H2("10.4 Path to the next category"), ...IMG("53_path.png", "The smallest cut needed to move Delhi winter from Very Poor to Poor", 5.6),
  P(["For each lever it finds the smallest cut that reaches the next better category, plus the ", B("smallest combined mix"), " (searched in 5% steps). For Delhi winter: ", B("a 30% PM2.5 cut alone"), " moves Very Poor → Poor."]),
  H2("10.5 Scenario comparison"), ...IMG("55_scenarios.png", "Saved scenarios side by side", 5.6),
  TIP("Try Mumbai in winter: there PM10 is dominant, so road dust becomes the top lever. A great way to show the engine adapts to each city."),
  WHY("Covers the Policy Intervention Simulator and the signature 'Intervention Intelligence Engine': analyse, identify dominant pollutants, suggest, simulate, compare and rank."),
  BOX("Be honest:", "It is a transparent sensitivity estimate on typical seasonal levels using the official formula, not a guarantee of real-world policy outcomes. Real results also depend on weather and atmospheric chemistry.", "FDECEC", "B00020"),
  SAY("Delhi's winter baseline is Very Poor. Cut fine particulates by 30% and it becomes Poor. Cut industrial SO2 by half and nothing changes, because AQI is set by the worst pollutant. So the engine tells you which lever actually matters."));
// ---------------- 11 REPLAY
C.push(H1("11. Historical Replay"),
  P("Travel through 2015–2020 and see all four cities on any single day."),
  ...IMG("60_replay.png", "Historical Replay on 3 November 2019"),
  ...STEPS([["Drag the ", B("date slider"), " or press ", B("Play"), " to animate through time (press again to Pause)."], ["The four cards show each city's AQI, category, dominant pollutant and any alert on that day."], ["The chart below shades 60 days around the selected date."], ["Go back to ", B("Command Center"), ": the globe now shows the same date."]]),
  ...IMG("61_globe_nov2019.png", "The globe on 3 Nov 2019: Delhi's marker is huge and red with dense haze", 4.8),
  P(["On ", B("3 November 2019"), " Delhi's recorded AQI was ", B("659 (Severe)"), " while Bengaluru, Mumbai and Chennai were Satisfactory, which makes the contrast dramatic."]),
  WHY("Covers 'Historical Pollution Replay': AQI changes, anomalies, seasonal patterns and comparisons across cities and dates."),
  SAY("Let's go back to November 2019. Delhi hits 659, Severe, while the other three cities are Satisfactory. The globe shows it as a red, hazy hotspot."));
// ---------------- 12 MODEL
const BM = R.models[R.best_model];
C.push(H1("12. Model Performance"),
  P("Shows how well the model works and how honestly we tested it."),
  ...IMG("70_model_top.png", "Model Performance overview"),
  H2("12.1 Model comparison"), ...IMG("71_mtab.png", "Four models compared on the held-out test set", 6.0),
  P([`Gradient Boosting has the lowest error (MAE ${f1(BM.test.MAE)}, R² ${f3(BM.test.R2)}). The CV column shows the 5-fold cross-validation average, which we used to choose the model fairly.`]),
  H2("12.2 Actual vs estimated"), ...IMG("72_avp.png", "Each dot is a test day; dots on the dashed line are perfect estimates", 4.6),
  H2("12.3 Generalisation"), ...IMG("73_gen.png", "Green: tests passed well. Orange: cities the model never saw", 5.4),
  BL([B("Out-of-time test"), `: trained on 2015–18, tested on 2019–20. R² ${f3(R.temporal_split.R2)}, so it works on future data.`]),
  BL([B("Unseen city test"), ": train on three cities, test on the fourth. Accuracy drops a lot. Honest finding: each city needs its own training data."]),
  H2("12.4 Error by AQI category"), ...IMG("74_ecat.png", "Average error per AQI category", 5.4),
  H2("12.5 Experimental next-day forecast"), ...IMG("75_fc.png", "Tomorrow's AQI vs the naive 'tomorrow = today' guess", 5.4),
  H2("12.6 Data audit"), ...IMG("76_audit.png", "How the dataset was cleaned", 5.4),
  WHY("Covers 'Model Performance and Validation': multiple metrics, cross-validation, residuals by category, and generalisation across time and cities."),
  SAY("We didn't stop at one test. The model holds up on future years with R² 0.94. We also show where it fails, on cities it has never seen, because that's what a real deployment would need to know."));
// ---------------- 13 DEMO
C.push(H1("13. The 5-minute demo script"),
  ...TAB(["Time", "Show", "Say (short)"], [
    ["0:00–0:45", "Slides 1–3", "Problem: one AQI number isn't enough. Data: CPCB, 4 cities, 6,568 days."],
    ["0:45–1:45", "Altair AI Studio: process + results", "Clean, leak-free pipeline; 4 models; Gradient Boosted Trees RMSE 27.9."],
    ["1:45–2:15", "Slides 5–6", "Gradient Boosting wins in both tools; validated on future years."],
    ["2:15–2:45", "Workstation → Command Center", "Drag the globe, click Delhi: AQI, driver, warnings in 10 seconds."],
    ["2:45–3:45", "Policy Simulator", "Delhi winter Very Poor → 30% PM2.5 cut → Poor. SO2 cut does nothing (max rule)."],
    ["3:45–4:20", "Anomaly Monitor → Chennai", "Deepavali 2019: 93 → 306, PM2.5 +392%."],
    ["4:20–5:00", "Slide 10", "Key insights; thank the judges; questions."]], [1300, 3200, 4526]),
  TIP("Practise once with a timer. If time runs short, skip Hotspots and Replay, but never skip the Policy Simulator."));
// ---------------- 14 FAQ
C.push(H1("14. Questions judges may ask"),
  ...[["Is this live data?", "No. It is historical CPCB data, 2015–2020. The status badge says 'Offline · verified pipeline results'. The design could take a live feed in future."],
    ["Why did tree models beat linear regression?", "AQI is the maximum of pollutant sub-indices, a non-linear rule. Straight-line models can't represent a maximum; tree models can."],
    ["Did you avoid data leakage?", "Yes. We removed AQI_Bucket (it is the answer as a label), filled missing values using training data only, and chose the model by cross-validation, not by the test set."],
    ["Why do AI Studio and Python numbers differ slightly?", "The tools implement the models differently (default settings, and mean vs median imputation). Both rank Gradient Boosting first."],
    ["Is the simulator a real policy prediction?", "No. It is a transparent sensitivity estimate on typical seasonal levels using the official CPCB formula. Real outcomes depend on weather and chemistry too."],
    ["Why does the model fail on unseen cities?", "Each city has its own pollutant mix and baseline. We report that honestly: deploying to a new city needs local data."],
    ["Are the map markers monitoring stations?", "No. They are city-centre coordinates. Station-level data is future work."],
    ["What is a Shapley value?", "A fair split of one prediction among its inputs, from game theory. The pieces add up to the prediction."],
    ["Why does the dataset AQI differ from the formula AQI?", "Official AQI uses hourly 24-hour and 8-hour averages; the dataset gives daily values, so a small gap is expected."],
    ["What would you add next?", "Hourly station data with weather (wind, humidity, rain), multi-day forecasting, a live data feed and a Mendix field app."]]
    .flatMap(([q, a]) => [P([B("Q: " + q)], { spacing: { before: 120, after: 40 } }), P(["A: " + a])]));
// ---------------- 15 LIMITS
C.push(H1("15. Honest limitations (say these confidently)"),
  BL("Historical daily data, not live, and not the hourly averages official AQI uses."), BL("City-centre coordinates, not station locations; no weather data merged."),
  BL("The simulator is a sensitivity analysis, not a causal model."), BL("The model does not transfer to cities it has never seen."),
  BL("Mumbai has fewer records (775), so its results are less certain."), BL("Shapley values are estimated by sampling (accurate on average, not exact)."),
  TIP("Judges trust teams that know their limits. State them briefly and pair each with the planned fix."));
// ---------------- 16 TROUBLE
C.push(H1("16. Troubleshooting"),
  ...TAB(["Problem", "Fix"], [["Page is blank", "You opened template.html. Open frontend/index.html."], ["Opens in Notepad/VS Code", "Right-click index.html → Open with → Chrome or Edge."], ["Globe not visible", "Use a recent Chrome or Edge. Make the window wider, or zoom out with Ctrl and −."],
    ["Globe isn't rotating", "The computer has 'reduce motion' turned on. Drag to rotate manually."], ["City choice keeps coming back", "It is remembered on purpose; pick another city from the selector."], ["Saved scenarios disappeared", "They are stored in the browser; a different browser or private window starts empty."], ["Text too small on the projector", "Press Ctrl and + to zoom in; the layout adapts."]], [3200, 5826]),
  ...IMG("80_mobile.png", "The workstation also works on a phone", 2.4));
// ---------------- 17 CHEAT SHEET
C.push(H1("17. One-page cheat sheet"),
  ...TAB(["Tab", "Use it to…", "Best example"], [
    ["Command Center", "See AQI, driver, trend, alerts, comparison", "Drag globe, click Delhi"], ["AQI Intelligence", "See why the AQI is what it is", "PM10 sub-index sets Delhi's latest AQI"],
    ["Hotspots", "Find the worst cities and seasons", "Delhi post-monsoon " + f1(R.seasonal.Delhi["Post-monsoon"])], ["Anomaly Monitor", "Spot sudden deterioration", "Chennai Deepavali 2019: 93 → 306"],
    ["Explainable AI", "See what the model relies on", "PM2.5 #1 in all three methods"], ["Policy Simulator", "Test interventions", "Delhi winter, PM2.5 −30% → Poor"],
    ["Historical Replay", "Travel through time", "3 Nov 2019: Delhi 659"], ["Model Performance", "Prove the model is trustworthy", "Out-of-time R² " + f3(R.temporal_split.R2)]], [2300, 3600, 3126]),
  P(B("Key numbers to remember")),
  BL(`6,568 cleaned days · 4 cities · 2015–2020`), BL(`Best model: Gradient Boosting · AI Studio RMSE 27.9 · Python R² ${f3(BM.test.R2)}, MAE ${f1(BM.test.MAE)}`),
  BL(`393 alert days found · Delhi Poor-or-worse on ${f1(R.pct_days_poor_or_worse.Delhi)}% of days`), BL("Tagline: Don't just show pollution. Explain it, investigate it, simulate it."));

const doc = new Document({ creator: "VayuWatch 360", title: "VayuWatch 360 Workstation User Guide", features: { updateFields: false },
  styles: { default: { document: { run: { font: "Calibri", size: 22 } },
    title: { run: { font: "Arial", size: 64, bold: true, color: NAVY } },
    heading1: { run: { font: "Arial", size: 34, bold: true, color: NAVY }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true } },
    heading2: { run: { font: "Arial", size: 26, bold: true, color: TEAL }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true } },
    heading3: { run: { font: "Arial", size: 22, bold: true, color: NAVY }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true } } } },
  numbering: { config: [{ reference: "b", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
    ...NUMREFS.map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] }))] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "VayuWatch 360 · Workstation User Guide · Page ", size: 16, color: "4D6676" }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "4D6676" })] })] }) },
    children: C }] });
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(path.join(__dirname, "VayuWatch_360_Workstation_User_Guide.docx"), b); console.log("ok figs", fig); });
