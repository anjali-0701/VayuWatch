"""VayuWatch 360 Lite (Mendix) kit generator: expressions (one file each) + theme CSS.
All AQI logic mirrors ml/aqi_cpcb.py; the simulator mirrors the workstation's Policy Simulator."""
import os, sys, json
sys.path.insert(0, "ml"); import aqi_cpcb as cp
OUT = "mendix/kit"; EX = os.path.join(OUT, "expressions")
ATTR = {"PM2.5": "PM25", "PM10": "PM10", "NO2": "NO2", "O3": "O3", "CO": "CO", "SO2": "SO2", "NH3": "NH3"}
ORDER = ["PM10", "PM25", "NO2", "O3", "CO", "SO2", "NH3"]          # same tie order as the pipeline
LAB = {"PM25": "PM2.5"}
g = lambda x: f"{x:g}"
def si_expr(p, ref):
    a = ref; parts = []; ph, pi = 0.0, 0.0
    for lc, hc, li, hi in cp.BREAKPOINTS[p]:
        if lc > ph: parts.append((f"{a} < {g(lc)}", f"{g(pi)} + ({a} - {g(ph)}) * {g(li-pi)} div {g(round(lc-ph,4))}"))
        parts.append((f"{a} <= {g(hc)}", f"{g(li)} + ({a} - {g(lc)}) * {g(hi-li)} div {g(round(hc-lc,4))}")); ph, pi = hc, hi
    e = "500"
    for c_, v in reversed(parts): e = f"if {c_} then {v}\nelse {e}"
    return f"if {a} = empty then -1\nelse if {a} < 0 then -1\nelse " + e
files = {}
inv = {v: k for k, v in ATTR.items()}
for k in ORDER: files[f"01_SI_{k}.txt"] = si_expr(inv[k], f"$AQICheck/{k}")
files["02_PollutantsAvailable.txt"] = " +\n".join(f"(if $AQICheck/SI_{k} >= 0 then 1 else 0)" for k in ORDER)
files["03_AQI.txt"] = f"if $AQICheck/PollutantsAvailable >= 3 and ($AQICheck/SI_PM25 >= 0 or $AQICheck/SI_PM10 >= 0)\nthen max({', '.join('$AQICheck/SI_'+k for k in ORDER)})\nelse -1"
def cat(ref): return (f"if {ref} < 0 then 'Insufficient data'\nelse if {ref} <= 50 then 'Good'\nelse if {ref} <= 100 then 'Satisfactory'\n"
                      f"else if {ref} <= 200 then 'Moderate'\nelse if {ref} <= 300 then 'Poor'\nelse if {ref} <= 400 then 'Very Poor'\nelse 'Severe'")
files["04_Category.txt"] = cat("$AQICheck/AQI")
files["05_Dominant.txt"] = "if $AQICheck/AQI < 0 then '-'\n" + "".join(f"else if $AQICheck/AQI = $AQICheck/SI_{k} then '{LAB.get(k,k)}'\n" for k in ORDER) + "else '-'"
REC = {"PM10": "Coarse dust leads: check road dust, construction sites and unpaved surfaces (water sprinkling, covered transport, site controls).",
       "PM2.5": "Fine particles lead: check biomass and waste burning, vehicle exhaust and industrial combustion.",
       "NO2": "Traffic and combustion lead: review congestion hotspots, diesel vehicles and signal timing.",
       "O3": "Ozone leads: it forms from NOx and VOCs in sunlight; target precursor emissions on hot afternoons.",
       "CO": "Incomplete combustion leads: check traffic idling, generator use and open burning.",
       "SO2": "Industrial and fuel-sulphur sources lead: review stacks, power plants and fuel quality.",
       "NH3": "Agricultural and waste sources lead: review fertiliser use and waste sites."}
files["06_Advice.txt"] = "if $AQICheck/AQI < 0 then 'Enter at least 3 pollutants, including PM2.5 or PM10.'\n" + "".join(f"else if $AQICheck/Dominant = '{k}' then '{v}'\n" for k, v in REC.items()) + "else ''"
files["07_HealthNote.txt"] = ("if $AQICheck/AQI < 0 then ''\nelse if $AQICheck/AQI <= 50 then 'Minimal impact.'\nelse if $AQICheck/AQI <= 100 then 'Minor breathing discomfort for sensitive people.'\n"
  "else if $AQICheck/AQI <= 200 then 'Breathing discomfort for people with lung or heart disease, children and older adults.'\n"
  "else if $AQICheck/AQI <= 300 then 'Breathing discomfort for most people on prolonged exposure.'\n"
  "else if $AQICheck/AQI <= 400 then 'Respiratory illness on prolonged exposure.'\nelse 'Affects healthy people; serious impact on people with existing disease.'")
# ---- simulator: adjusted concentrations as microflow variables, then sub-indices on them
k = lambda cut: f"(1 - $AQICheck/{cut} div 100)"
adj = {
 "AdjPM25": f"if $AQICheck/PM25 = empty then empty\nelse $AQICheck/PM25 * {k('CutFine')}",
 "AdjPM10": f"if $AQICheck/PM10 = empty then empty\nelse if $AQICheck/PM25 = empty then $AQICheck/PM10 * {k('CutDust')}\n"
            f"else $AQICheck/PM25 * {k('CutFine')} + (if $AQICheck/PM10 > $AQICheck/PM25 then $AQICheck/PM10 - $AQICheck/PM25 else 0) * {k('CutDust')}",
 "AdjNO2": f"if $AQICheck/NO2 = empty then empty\nelse $AQICheck/NO2 * {k('CutTraffic')}",
 "AdjCO":  f"if $AQICheck/CO = empty then empty\nelse $AQICheck/CO * {k('CutTraffic')}",
 "AdjSO2": f"if $AQICheck/SO2 = empty then empty\nelse $AQICheck/SO2 * {k('CutIndustry')}",
 "AdjO3":  "$AQICheck/O3", "AdjNH3": "$AQICheck/NH3"}
for i, (n, e) in enumerate(adj.items()): files[f"08_var_{n}.txt"] = e
for kk in ORDER: files[f"09_var_SimSI_{kk}.txt"] = si_expr(inv[kk], f"$Adj{kk}")
cnt = " +\n".join(f"(if $SimSI_{kk} >= 0 then 1 else 0)" for kk in ORDER)
files["10_SimAQI.txt"] = f"if ({cnt}) >= 3 and ($SimSI_PM25 >= 0 or $SimSI_PM10 >= 0)\nthen max({', '.join('$SimSI_'+kk for kk in ORDER)})\nelse -1"
files["11_SimCategory.txt"] = cat("$AQICheck/SimAQI")
files["12_SimDominant.txt"] = "if $AQICheck/SimAQI < 0 then '-'\n" + "".join(f"else if $AQICheck/SimAQI = $SimSI_{kk} then '{LAB.get(kk,kk)}'\n" for kk in ORDER) + "else '-'"
files["13_SimChange.txt"] = "if $AQICheck/AQI < 0 or $AQICheck/SimAQI < 0 then 0\nelse $AQICheck/SimAQI - $AQICheck/AQI"
# ---- dynamic classes
cls = lambda ref: (f"if {ref} < 0 then 'cat-none'\nelse if {ref} <= 50 then 'cat-good'\nelse if {ref} <= 100 then 'cat-sat'\nelse if {ref} <= 200 then 'cat-mod'\n"
                   f"else if {ref} <= 300 then 'cat-poor'\nelse if {ref} <= 400 then 'cat-vp'\nelse 'cat-sev'")
files["20_class_AQIRing.txt"] = ("'vw-ring p' + toString(round((if $currentObject/AQI < 0 then 0 else if $currentObject/AQI > 500 then 500 else $currentObject/AQI) div 5)) + ' ' +\n(" + cls("$currentObject/AQI") + ")")
files["21_class_SimRing.txt"] = files["20_class_AQIRing.txt"].replace("/AQI", "/SimAQI")
for kk in ORDER:
    r = f"$currentObject/SI_{kk}"
    files[f"22_class_bar_{kk}.txt"] = (f"'vw-bar-fill w' + toString(round((if {r} < 0 then 0 else if {r} > 500 then 500 else {r}) div 5)) + ' ' +\n(" + cls(r) + ")")
files["23_class_CategoryPill.txt"] = "'vw-pill ' + (" + cls("$currentObject/AQI") + ")"
for n, e in files.items(): open(os.path.join(EX, n), "w").write(e + "\n")
print(len(files), "expression files")
# ---- theme CSS (plain CSS, valid SCSS)
css = open("mendix/kit/theme_base.css").read()
css += "\n/* ---- generated: ring fill (0-100%) and bar widths, in 2% steps of 0-500 AQI ---- */\n"
css += "".join(f".vw-ring.p{i}{{--p:{i}}}\n" for i in range(101))
css += "".join(f".vw-bar-fill.w{i}{{width:{i}%}}\n" for i in range(101))
open("mendix/kit/main.scss", "w").write(css)
print("main.scss", len(css), "bytes")
