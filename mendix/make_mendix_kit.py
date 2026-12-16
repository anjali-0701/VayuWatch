"""Generates Mendix expressions for the CPCB sub-indices (same logic as ml/aqi_cpcb.py)
and verifies them by evaluating an identical Python mirror on a dense grid."""
import sys, os, json, numpy as np
sys.path.insert(0, "ml"); import aqi_cpcb as cp
ATTR = {"PM2.5": "PM25", "PM10": "PM10", "NO2": "NO2", "O3": "O3", "CO": "CO", "SO2": "SO2", "NH3": "NH3"}
g = lambda x: f"{x:g}"
def mx_expr(p):
    a = f"$AQICheck/{ATTR[p]}"; parts = []; ph, pi = 0.0, 0.0
    for lc, hc, li, hi in cp.BREAKPOINTS[p]:
        band = f"{g(li)} + ({a} - {g(lc)}) * {g(hi-li)} div {g(round(hc-lc,4))}"
        if lc > ph:
            gap = f"{g(pi)} + ({a} - {g(ph)}) * {g(li-pi)} div {g(round(lc-ph,4))}"
            parts.append((f"{a} < {g(lc)}", gap))
        parts.append((f"{a} <= {g(hc)}", band)); ph, pi = hc, hi
    e = "500"
    for cond, val in reversed(parts): e = f"if {cond} then {val}\nelse {e}"
    return f"if {a} = empty then -1\nelse if {a} < 0 then -1\nelse " + e
def py_mirror(p, c):
    ph, pi = 0.0, 0.0
    for lc, hc, li, hi in cp.BREAKPOINTS[p]:
        if lc > ph and c < lc: return pi + (c - ph) * ((li - pi) / (lc - ph))
        if c <= hc: return li + (c - lc) * ((hi - li) / (hc - lc))
        ph, pi = hc, hi
    return 500
worst = 0
for p in ATTR:
    for c in np.linspace(0, cp.BREAKPOINTS[p][-1][1] * 1.3, 20000):
        worst = max(worst, abs(py_mirror(p, c) - cp.sub_index(p, c)))
print("max abs diff vs pipeline:", worst)
out = {ATTR[p]: mx_expr(p) for p in ATTR}
json.dump(out, open("mendix/subindex_expressions.json", "w"), indent=1)
# test cases from real seasonal medians
D = json.load(open("outputs/dashboard_data.json"))
cases = []
for c, s in [("Delhi", "Winter"), ("Delhi", "Monsoon"), ("Mumbai", "Winter"), ("Bengaluru", "Summer"), ("Chennai", "Post-monsoon")]:
    pr = D["profiles"][c][s]; inp = {k: round(pr[k], 1) if pr[k] is not None else None for k in ATTR}
    a, dom, subs = cp.aqi_from_row(inp)
    cases.append({"name": f"{c} {s} median", "input": inp, "aqi": round(a, 1), "category": cp.category(a), "dominant": dom})
json.dump(cases, open("mendix/test_cases.json", "w"), indent=1)
for x in cases: print(x)
print(out["PM25"])
