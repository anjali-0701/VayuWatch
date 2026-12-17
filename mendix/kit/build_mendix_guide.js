// Builds VayuWatch_Mendix_App_Guide.docx (then converted to PDF)
const fs = require("fs"), path = require("path");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, Footer, PageNumber, LevelFormat, BorderStyle } = require("docx");
const K = __dirname, W = 9026, NAVY = "1F3A4D", TEAL = "1F7A70";
const C = JSON.parse(fs.readFileSync(path.join(K, "..", "test_cases.json")));
const run = (t) => new TextRun(typeof t === "string" ? { text: t } : t);
const P = (t, o = {}) => new Paragraph({ children: (Array.isArray(t) ? t : [t]).map(run), spacing: { after: 120, line: 290 }, ...o });
const B = (t) => ({ text: t, bold: true });
const M = (t) => ({ text: t, font: "Courier New", size: 19, color: "1F3A4D" });
const H1 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_1, pageBreakBefore: true });
const H2 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_2 });
const BL = (t) => new Paragraph({ children: (Array.isArray(t) ? t : [t]).map(run), numbering: { reference: "b", level: 0 }, spacing: { after: 60, line: 280 } });
const REFS = []; let rn = 0;
const STEPS = (items) => { const r = "n" + (++rn); REFS.push(r); return items.map((t) => new Paragraph({ children: (Array.isArray(t) ? t : [t]).map(run), numbering: { reference: r, level: 0 }, spacing: { after: 70, line: 280 } })); };
const BOX = (label, t, fill = "E6F6F1", col = TEAL) => new Paragraph({ children: [new TextRun({ text: label + "  ", bold: true, color: col }), ...(Array.isArray(t) ? t : [t]).map(run)], shading: { type: ShadingType.CLEAR, fill }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: col, space: 8 } }, spacing: { before: 120, after: 160, line: 290 }, indent: { left: 160, right: 160 } });
const TIP = (t) => BOX("Tip:", t, "FFF6E0", "9A6B00");
const CODE = (t) => t.split("\n").map((l, i, a) => new Paragraph({ children: [new TextRun({ text: l || " ", font: "Courier New", size: 18 })], shading: { type: ShadingType.CLEAR, fill: "EEF3F6" }, spacing: { after: i === a.length - 1 ? 140 : 0 } }));
let fig = 0;
const IMG = (f, cap, wIn = 6.3) => { const buf = fs.readFileSync(path.join(K, f)), w = buf.readUInt32BE(16), h = buf.readUInt32BE(20); let px = wIn * 96, ph = px * h / w; if (ph > 8 * 96) { px *= 8 * 96 / ph; ph = 8 * 96; } fig++;
  return [new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 100, after: 40 }, children: [new ImageRun({ type: "png", data: buf, transformation: { width: px, height: ph }, altText: { title: cap, description: cap, name: f } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 180 }, children: [new TextRun({ text: `Figure ${fig}. ${cap}`, italics: true, size: 18, color: "5B7486" })] })]; };
const TAB = (head, rows, widths) => [new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths, rows: [head, ...rows].map((r, ri) => new TableRow({ tableHeader: ri === 0, children: r.map((t, i) => new TableCell({ width: { size: widths[i], type: WidthType.DXA }, shading: ri === 0 ? { type: ShadingType.CLEAR, fill: NAVY } : undefined, margins: { top: 60, bottom: 60, left: 100, right: 100 },
  children: [new Paragraph({ children: [new TextRun({ text: String(t), bold: ri === 0, color: ri === 0 ? "FFFFFF" : undefined, size: 19, font: ri > 0 && i === 0 && /^[A-Z][A-Za-z0-9_]+$/.test(t) ? "Courier New" : undefined })] })] })) })) }), new Paragraph({ text: "", spacing: { after: 100 } })];
const FILE = (f) => M(`expressions/${f}`);
const X = [];
// ---------- cover
X.push(new Paragraph({ text: "", spacing: { before: 1200 } }), new Paragraph({ children: [new TextRun({ text: "AI DATATHON 2026 · TRACK B (MENDIX)", bold: true, color: TEAL, size: 22 })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun("VayuWatch 360 Lite")], spacing: { before: 120, after: 100 } }),
  P({ text: "Step-by-step guide to build the Mendix app: calm design, 3D effects, AQI calculator and what-if simulator", size: 28, bold: true }),
  ...IMG("mx_home.png", "The finished home page (design preview)"),
  P({ text: "Time: about 2 hours including install. Needs: Mendix Studio Pro 10 (Windows) and a free Mendix account. Everything to paste is in the kit folder (VayuWatch_Mendix_Kit.zip).", color: "5B7486" }));
// ---------- 0 overview
X.push(H1("0. What you are building"),
  P("A small web app that a city officer or student can try on a phone or laptop:"),
  BL([B("Home page"), ": a calm sky-and-teal design with a floating 3D air orb, glass cards that tilt in 3D when you hover, and a history of past checks."]),
  BL([B("AQI calculator"), ": type 7 pollutant readings, or click an example, and get the CPCB AQI in a colour-coded ring, the category, the dominant pollutant, a health note, what to act on, and animated sub-index bars."]),
  BL([B("What-if simulator"), ": enter % cuts for traffic, fine particles, road dust and industry; see the AQI before and after, side by side."]),
  ...IMG("mx_calc.png", "Calculator page with a Delhi winter result"), ...IMG("mx_sim.png", "What-if simulator: a 30% fine-particle cut moves Delhi from Very Poor to Poor"),
  BOX("Why it fits Track B:", "Track B asks for 'a simple app users can try: enter values, see the result'. This app does exactly that, using the same CPCB AQI engine as the main VayuWatch 360 workstation, so both tracks tell one story."),
  H2("Kit contents (unzip VayuWatch_Mendix_Kit.zip)"),
  ...TAB(["File", "Use"], [["main.scss", "The whole design: paste into the app's theme (step 2)"], ["expressions/01…13", "Formulas to paste into microflows (one file each, open in Notepad, Ctrl+A, Ctrl+C)"], ["expressions/20…23", "Dynamic class formulas for the ring, bars and category pill"], ["examples.txt", "Values for the 'Load example' buttons"], ["mx_*.png", "Design previews"]], [3000, 6026]),
  TIP("Every AQI formula was generated from the project's tested CPCB calculator and checked against it, so the app gives the same numbers as the workstation."));
// ---------- 1 create
X.push(H1("1. Install and create the app (25 min)"),
  ...STEPS([["Sign up free at ", B("mendix.com"), " (use your college email)."], ["Install ", B("Mendix Studio Pro 10"), " (the Datathon help files folder may have it; otherwise mendix.com → Download Studio Pro)."], ["Open Studio Pro and sign in → ", B("Create New App"), " → ", B("Blank Web App"), " → name ", M("VayuWatch360Lite"), " → Create app."],
    ["Wait until the ", B("Home_Web"), " page opens. Press ", B("F5 (Run Locally)"), " once to check the blank app runs, then stop it."]]));
// ---------- 2 theme
X.push(H1("2. Add the calm 3D theme (5 min)"),
  ...STEPS([["In Studio Pro: menu ", B("App → Show App Directory in Explorer"), "."], ["Open ", M("theme\\web\\main.scss"), " in Notepad or VS Code."], ["Scroll to the ", B("end"), " of the file and paste the entire contents of the kit's ", M("main.scss"), ". Keep what was already there."], ["Save. Studio Pro recompiles the theme the next time you run the app."]]),
  P("The theme adds these classes. You set them on widgets in Studio Pro under Properties → Appearance → Class (fixed) or Dynamic classes (formula):"),
  ...TAB(["Class", "What it looks like"], [["vw-page", "Calm gradient background with slowly drifting light blobs (outer container of each page)"], ["vw-card", "Frosted-glass card with soft shadow"], ["vw-tilt", "Add to a card: it tilts in 3D on hover"],
    ["vw-title / vw-eyebrow / vw-lead / vw-h2 / vw-accent", "Headline, small label above it, intro text, section title, teal highlight"], ["vw-orb-wrap, vw-orb, vw-ring3d r1/r2/r3, vw-dot d1/d2/d3", "The 3D air orb with orbiting rings"],
    ["vw-ring (dynamic)", "Colour-coded AQI ring filled in proportion to AQI"], ["vw-pill (dynamic)", "Category badge in CPCB colour"], ["vw-bar-row / vw-bar-track / vw-bar-fill (dynamic)", "Animated sub-index bars"], ["vw-advice", "Soft teal 'what to act on' box"], ["vw-chip", "Small round button (for the examples)"]], [3800, 5226]),
  TIP("All motion switches off automatically for users with 'reduce motion' turned on."));
// ---------- 3 domain
X.push(H1("3. Data model (10 min)"),
  H2("3.1 Enumeration"), P(["App Explorer → right-click ", B("MyFirstModule"), " → Add other → ", B("Enumeration"), " → name ", M("City"), ". Values: ", M("Delhi, Bengaluru, Mumbai, Chennai, Other"), "."]),
  H2("3.2 Entity AQICheck"), P(["Open ", B("Domain model"), " → add entity ", M("AQICheck"), " (persistable) with:"]),
  ...TAB(["Attribute", "Type", "Notes"], [["City", "Enumeration (City)", ""], ["PM25, PM10, NO2, CO, SO2, O3, NH3", "Decimal", "Clear the Default value so blanks stay empty. CO in mg/m³, rest µg/m³"],
    ["SI_PM25, SI_PM10, SI_NO2, SI_CO, SI_SO2, SI_O3, SI_NH3", "Decimal", "Calculated sub-indices (−1 = not entered)"], ["PollutantsAvailable", "Integer", ""], ["AQI", "Decimal", "Clear default"], ["Category", "String (30)", ""], ["Dominant", "String (10)", ""], ["Advice", "String (300)", ""], ["HealthNote", "String (200)", ""],
    ["CutTraffic, CutFine, CutDust, CutIndustry", "Integer", "Default 0. Simulator % cuts (0–90)"], ["SimAQI", "Decimal", "Clear default"], ["SimCategory", "String (30)", ""], ["SimDominant", "String (10)", ""], ["SimChange", "Decimal", ""]], [3600, 1900, 3526]),
  P("Keep System members → createdDate ticked (used by the history list)."),
  TIP("Optional validation: on each Cut attribute add a validation rule 'Range 0 to 90' so nobody enters 150%."));
// ---------- 4 calculate microflow
X.push(H1("4. Microflow: ACT_AQICheck_Calculate (25 min)"),
  P(["Right-click MyFirstModule → Add microflow → ", M("ACT_AQICheck_Calculate"), ". Add a ", B("parameter"), " of type AQICheck named ", M("AQICheck"), "."]),
  P(["Add these activities in a row. Each ", B("Change object"), " is on AQICheck with Commit = No, Refresh in client = No. For each member: click New → choose the attribute → paste the formula from the file."]),
  ...TAB(["#", "Activity", "Members and formula files"], [["1", "Change object", "SI_PM25 ← 01_SI_PM25.txt, SI_PM10 ← 01_SI_PM10.txt, SI_NO2, SI_O3, SI_CO, SI_SO2, SI_NH3 (matching 01_ files)"], ["2", "Change object", "PollutantsAvailable ← 02_PollutantsAvailable.txt"], ["3", "Change object", "AQI ← 03_AQI.txt"], ["4", "Change object", "Category ← 04_Category.txt, Dominant ← 05_Dominant.txt, HealthNote ← 07_HealthNote.txt"], ["5", "Change object", "Advice ← 06_Advice.txt"], ["6", "Commit object(s)", "AQICheck, Refresh in client = Yes"]], [500, 2000, 6526]),
  BOX("Why separate activities:", "each step uses values written by the step before (AQI needs the sub-indices, Category needs AQI, Advice needs Dominant).", "EEF3F6", "333333"),
  P("Example: the beginning of 01_SI_PM25.txt:"), ...CODE(fs.readFileSync(path.join(K, "expressions", "01_SI_PM25.txt"), "utf8").split("\n").slice(0, 6).join("\n") + "\n…"));
// ---------- 5 simulate
X.push(H1("5. Microflow: ACT_AQICheck_Simulate (20 min)"),
  P(["New microflow ", M("ACT_AQICheck_Simulate"), ", parameter ", M("AQICheck"), " (type AQICheck). Activities in order:"]),
  ...TAB(["#", "Activity", "Details"], [["1", "Call microflow", "ACT_AQICheck_Calculate (pass AQICheck). Makes sure the baseline is fresh"],
    ["2–8", "Create variable ×7 (Decimal)", "Names AdjPM25, AdjPM10, AdjNO2, AdjCO, AdjSO2, AdjO3, AdjNH3 ← files 08_var_Adj….txt"],
    ["9–15", "Create variable ×7 (Decimal)", "Names SimSI_PM25, SimSI_PM10, SimSI_NO2, SimSI_CO, SimSI_SO2, SimSI_O3, SimSI_NH3 ← files 09_var_SimSI_….txt"],
    ["16", "Change object", "SimAQI ← 10_SimAQI.txt"], ["17", "Change object", "SimCategory ← 11_SimCategory.txt, SimDominant ← 12_SimDominant.txt, SimChange ← 13_SimChange.txt"], ["18", "Commit object(s)", "AQICheck, Refresh in client = Yes"]], [700, 2600, 5726]),
  BOX("How the simulator works:", "Fine-particle cuts reduce PM2.5 and the PM2.5 part of PM10; road-dust cuts reduce only the coarse part of PM10; traffic cuts reduce NO2 and CO; industry cuts reduce SO2. AQI is then recomputed with the same CPCB formula. Same logic as the workstation's Policy Simulator."),
  TIP("Variable names must match exactly (AdjPM25, SimSI_PM25…), because the formulas refer to them as $AdjPM25, $SimSI_PM25."));
// ---------- 6 examples
X.push(H1("6. 'Load example' microflows (10 min)"),
  P(["Make three tiny microflows, each with parameter AQICheck: ", M("ACT_Load_DelhiWinter"), ", ", M("ACT_Load_MumbaiWinter"), ", ", M("ACT_Load_BengaluruSummer"), "."]),
  ...STEPS([["Change object AQICheck: set City and the 7 pollutants to the values in ", M("examples.txt"), "."], ["Call microflow ACT_AQICheck_Calculate."]]),
  ...TAB(["Example", "PM2.5", "PM10", "NO2", "CO", "SO2", "O3", "NH3"], C.filter((c) => ["Delhi Winter median", "Mumbai Winter median", "Bengaluru Summer median"].includes(c.name)).map((c) => [c.name.replace(" median", ""), c.input["PM2.5"], c.input.PM10, c.input.NO2, c.input.CO, c.input.SO2, c.input.O3, c.input.NH3]), [2626, 900, 900, 900, 900, 900, 900, 1000]),
  P("These are real median readings for that city and season (CPCB 2015–2020), so judges see realistic results with one click."));
// ---------- 7 home page
X.push(H1("7. Home page (Home_Web) (15 min)"), ...IMG("mx_home.png", "Target look", 5.8),
  P("Build this widget tree. 'Container' = the Container widget from the Toolbox; set its Class in Properties → Appearance."),
  ...CODE(`Container  [class: vw-page]
├─ Layout grid (2 columns, 6 + 6)
│   ├─ Column 1
│   │   ├─ Text "AI DATATHON 2026 · TRACK B"            [class: vw-eyebrow]
│   │   ├─ Text "Breathe easier with clear air answers" [class: vw-title]
│   │   ├─ Text "Enter today's pollutant readings…"     [class: vw-lead]
│   │   └─ Action button "New AQI check" (Primary)
│   │        On click: Create object → AQICheck → page AQICheck_NewEdit
│   └─ Column 2
│       └─ Container [vw-orb-wrap]
│           ├─ Container [vw-ring3d r2]
│           ├─ Container [vw-ring3d r1]
│           │    └─ Container [vw-dot d1]
│           ├─ Container [vw-orb]
│           └─ Container [vw-ring3d r3]
│                ├─ Container [vw-dot d2]
│                └─ Container [vw-dot d3]
├─ Layout grid (3 columns, 4 + 4 + 4)
│   ├─ Container [vw-card vw-tilt vw-stat]: Text "7" [vw-stat-num] + Text "pollutants scored with CPCB breakpoints" [vw-stat-lab]
│   ├─ Container [vw-card vw-tilt vw-stat]: "6" + "AQI categories, Good to Severe"
│   └─ Container [vw-card vw-tilt vw-stat]: "1 click" + "what-if simulation of interventions"
└─ Container [vw-card]
    ├─ Text "Recent checks" [vw-h2]
    └─ Data grid 2 (AQICheck, database): columns createdDate, City, AQI, Category, Dominant
         sort createdDate descending; On click row: Show page AQICheck_NewEdit`),
  TIP("The orb containers are empty. That's fine: the CSS gives them size, colour and 3D motion. If Studio Pro warns 'empty container', ignore it."));
// ---------- 8 calculator page
X.push(H1("8. Calculator and simulator page (AQICheck_NewEdit) (30 min)"), ...IMG("mx_calc.png", "Target look: calculator", 5.8),
  P(["Right-click module → Add page → template ", B("Blank"), " (layout Atlas_Default) → name ", M("AQICheck_NewEdit"), ". Add a ", B("Data view"), " with data source = page parameter AQICheck. Inside it:"]),
  ...CODE(`Container [vw-page]
├─ Text "NEW AQI CHECK" [vw-eyebrow]  +  Text "Air quality check" [vw-title]
└─ Layout grid (2 columns, 6 + 6)
    ├─ Column 1: Container [vw-card]
    │   ├─ Text "Readings" [vw-h2]
    │   ├─ Text "Load example:" [vw-muted] + 3 Action buttons [btn-default vw-chip]
    │   │     "Delhi winter" → microflow ACT_Load_DelhiWinter (same for the other two)
    │   ├─ Drop-down: City
    │   ├─ Text boxes: PM25 "PM2.5 (µg/m³)", PM10 "PM10 (µg/m³)", NO2 "NO2 (µg/m³)",
    │   │     CO "CO (mg/m³)", SO2 "SO2 (µg/m³)", O3 "O3 (µg/m³)", NH3 "NH3 (µg/m³)"
    │   └─ Action button "Calculate AQI" (Primary) → microflow ACT_AQICheck_Calculate
    └─ Column 2: Container [vw-card vw-tilt]   Visible if: $currentObject/AQI != empty
        ├─ Text "Result" [vw-h2]
        ├─ Container  Dynamic class ← 20_class_AQIRing.txt
        │    ├─ Text "{1}" (param AQI, Fixed 1 decimal) [vw-ring-num]
        │    └─ Text "AQI" [vw-ring-lab]
        ├─ Text "{1}" (Category)   Dynamic class ← 23_class_CategoryPill.txt
        ├─ Text "Dominant pollutant: {1}" (Dominant)
        ├─ Text "{1}" (HealthNote) [vw-muted]
        ├─ Container [vw-advice]: Text "What to act on" [vw-advice-head] + Text "{1}" (Advice)
        └─ Text "Sub-indices" [vw-h2], then for EACH pollutant (PM25 shown):
             Container [vw-bar-row]
               ├─ Text "PM2.5"
               ├─ Container [vw-bar-track]
               │    └─ Container  Dynamic class ← 22_class_bar_PM25.txt
               └─ Text "{1}" (SI_PM25, Fixed 1 decimal)`),
  TIP("Build one bar row, then copy and paste it 6 times and change the label, the dynamic class file and the attribute. Order: PM25, PM10, NO2, CO, SO2, O3, NH3."));
X.push(H2("8.1 Simulator section (same page, below the grid)"), ...IMG("mx_sim.png", "Target look: simulator", 5.8),
  ...CODE(`Layout grid (2 columns, 6 + 6)        Visible if: $currentObject/AQI != empty
├─ Column 1: Container [vw-card]
│   ├─ Text "What-if: interventions (% cut)" [vw-h2]
│   ├─ Text boxes: CutTraffic "Traffic (NO2, CO)", CutFine "Fine particles (PM2.5)",
│   │              CutDust "Road dust (coarse PM10)", CutIndustry "Industry (SO2)"
│   ├─ Action button "Simulate" (Primary) → microflow ACT_AQICheck_Simulate
│   └─ Text "AQI is recomputed with the official CPCB formula. A sensitivity estimate, not a guaranteed outcome." [vw-muted]
└─ Column 2: Container [vw-card vw-tilt]   Visible if: $currentObject/SimAQI != empty
    ├─ Layout grid (6 + 6)
    │   ├─ Text "Now" [vw-muted] + Container (dyn. 20_class_AQIRing.txt) with Text {AQI} [vw-ring-num] + Text {Category} [vw-ring-lab]
    │   └─ Text "After cuts" [vw-muted] + Container (dyn. 21_class_SimRing.txt) with Text {SimAQI} [vw-ring-num] + Text {SimCategory} [vw-ring-lab]
    └─ Container [vw-advice]: Text "{1} AQI points · {2} → {3}" (SimChange, Category, SimCategory)`),
  TIP("Optional extra: add the same Data view's 'Save'/'Close' buttons at the bottom so users can return to Home."));
// ---------- 9 test
X.push(H1("9. Run and test (10 min)"),
  P("Press F5 → View App. Check these results; they match the project's Python pipeline:"),
  ...TAB(["Test", "Inputs", "Expected"], [
    ...C.map((c) => [c.name.replace(" median", ""), `PM2.5 ${c.input["PM2.5"]} · PM10 ${c.input.PM10} · NO2 ${c.input.NO2} · CO ${c.input.CO} · SO2 ${c.input.SO2} · O3 ${c.input.O3} · NH3 ${c.input.NH3}`, `${c.aqi} · ${c.category} · ${c.dominant}`]),
    ["Simulator", "Delhi winter, then Fine particles = 30, Simulate", "294.2 · Poor (change −43.6)"], ["Simulator (max rule)", "Delhi winter, Industry = 50 only", "337.8 · no change"], ["Missing data", "PM2.5 50, NO2 30, rest blank", "−1 · Insufficient data"]], [2000, 4626, 2400]),
  BOX("Max-rule check:", "cutting SO2 in Delhi changes nothing because AQI is set by the worst pollutant (PM2.5). That's correct behaviour and a great demo point.", "EEF3F6", "333333"));
// ---------- 10 publish
X.push(H1("10. Publish and submit the link (5 min)"),
  ...STEPS([["Click ", B("Publish"), " (top right in Studio Pro) → choose the free cloud environment."], ["Wait for 'Your application is published' (about 3–5 minutes) → click ", B("View App"), "."], ["Copy the address (like https://vayuwatch360lite-sandbox.mxapps.io)."], ["Paste it into the submission form under ", B("Track B: link to your Mendix app"), "."], ["Open it in a private window to check it loads without sign-in."]]),
  TIP("Free apps go to sleep when idle. Open the link about 5 minutes before the demo to wake it up."),
  H2("Demo line (30 seconds)"),
  BOX("Say:", { text: "\"Our Mendix app puts the VayuWatch engine in anyone's hands. Load Delhi winter: 337.8, Very Poor, driven by PM2.5. Now simulate a 30% cut in fine particles: it drops to Poor. Cut industrial SO2 instead and nothing changes, because AQI is set by the worst pollutant.\"", italics: true }, "EAF2FB", "1D5FA8"));
// ---------- 11 trouble
X.push(H1("11. Troubleshooting"),
  ...TAB(["Problem", "Fix"], [["'max' is unknown", "Older Mendix: replace max(a, b, …) with nested ifs: if a >= b then a else b"], ["Error on 'div'", "Use ':' instead of 'div' (both divide)"], ["Formula error mentioning empty", "Check you cleared the Default value of the pollutant attributes (step 3.2)"],
    ["Ring or bars show no colour", "Check the dynamic class formula is on the container (not the text) and main.scss was pasted at the end of theme/web/main.scss; re-run with F5"],
    ["No 3D/animation", "The computer has 'reduce motion' on, or the browser is old; the app still works"], ["Font looks different", "The Manrope font loads from Google Fonts online; offline it falls back to Open Sans"],
    ["Result card not visible", "Visibility must be 'Based on expression' with $currentObject/AQI != empty, and the microflow must commit with Refresh in client = Yes"],
    ["Simulate shows old values", "Make sure activity 1 of ACT_AQICheck_Simulate calls ACT_AQICheck_Calculate"]], [3000, 6026]));

const doc = new Document({ title: "VayuWatch 360 Lite: Mendix App Guide", styles: { default: { document: { run: { font: "Calibri", size: 22 } }, title: { run: { font: "Arial", size: 60, bold: true, color: NAVY } },
  heading1: { run: { font: "Arial", size: 32, bold: true, color: NAVY }, paragraph: { spacing: { before: 0, after: 180 }, keepNext: true } }, heading2: { run: { font: "Arial", size: 25, bold: true, color: TEAL }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true } } } },
  numbering: { config: [{ reference: "b", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }, ...REFS.map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] }))] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "VayuWatch 360 Lite · Mendix App Guide · Page ", size: 16, color: "5B7486" }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "5B7486" })] })] }) }, children: X }] });
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(path.join(K, "VayuWatch_Mendix_App_Guide.docx"), b); console.log("ok", fig); });
