"""CPCB National AQI (2014) sub-index calculation.

Breakpoints are the published CPCB National Air Quality Index tables.
Units: all pollutants in ug/m3 except CO in mg/m3 (same units as city_day.csv).

Important limitation: the official AQI uses 24-hour averages (8-hour maxima for CO and O3)
computed from hourly data. city_day.csv gives daily values, so this calculator is a
transparent approximation, used for the policy simulator and as a formula baseline.
It is not a replacement for the official AQI value.
"""
import numpy as np

# (concentration low, conc high, index low, index high)
BREAKPOINTS = {
    "PM10":  [(0, 50, 0, 50), (51, 100, 51, 100), (101, 250, 101, 200), (251, 350, 201, 300), (351, 430, 301, 400), (431, 600, 401, 500)],
    "PM2.5": [(0, 30, 0, 50), (31, 60, 51, 100), (61, 90, 101, 200), (91, 120, 201, 300), (121, 250, 301, 400), (251, 380, 401, 500)],
    "NO2":   [(0, 40, 0, 50), (41, 80, 51, 100), (81, 180, 101, 200), (181, 280, 201, 300), (281, 400, 301, 400), (401, 520, 401, 500)],
    "O3":    [(0, 50, 0, 50), (51, 100, 51, 100), (101, 168, 101, 200), (169, 208, 201, 300), (209, 748, 301, 400), (749, 1000, 401, 500)],
    "CO":    [(0, 1.0, 0, 50), (1.1, 2.0, 51, 100), (2.1, 10, 101, 200), (10.1, 17, 201, 300), (17.1, 34, 301, 400), (34.1, 50, 401, 500)],
    "SO2":   [(0, 40, 0, 50), (41, 80, 51, 100), (81, 380, 101, 200), (381, 800, 201, 300), (801, 1600, 301, 400), (1601, 2000, 401, 500)],
    "NH3":   [(0, 200, 0, 50), (201, 400, 51, 100), (401, 800, 101, 200), (801, 1200, 201, 300), (1201, 1800, 301, 400), (1801, 2400, 401, 500)],
}
POLLUTANTS = list(BREAKPOINTS)

CATEGORIES = [(50, "Good"), (100, "Satisfactory"), (200, "Moderate"), (300, "Poor"), (400, "Very Poor"), (10**9, "Severe")]


def sub_index(pollutant, c):
    """Piecewise-linear sub-index. Gaps between published bands (e.g. 50 -> 51) are bridged
    by interpolating from the previous band's upper concentration. Capped at 500."""
    if c is None or (isinstance(c, float) and np.isnan(c)) or c < 0:
        return np.nan
    bands = BREAKPOINTS[pollutant]
    prev_hi_c, prev_hi_i = 0.0, 0.0
    for lo_c, hi_c, lo_i, hi_i in bands:
        if c <= hi_c:
            if c < lo_c:  # inside a gap between bands
                return prev_hi_i + (c - prev_hi_c) * (lo_i - prev_hi_i) / max(lo_c - prev_hi_c, 1e-9)
            return lo_i + (c - lo_c) * (hi_i - lo_i) / max(hi_c - lo_c, 1e-9)
        prev_hi_c, prev_hi_i = hi_c, hi_i
    return 500.0


def aqi_from_row(row):
    """Returns (aqi, dominant_pollutant, sub_indices dict). Needs >=3 sub-indices including
    PM2.5 or PM10, as CPCB requires; otherwise AQI is NaN."""
    subs = {p: sub_index(p, row.get(p)) for p in POLLUTANTS}
    valid = {p: v for p, v in subs.items() if v == v}
    if len(valid) < 3 or not ({"PM2.5", "PM10"} & set(valid)):
        return np.nan, None, subs
    dom = max(valid, key=valid.get)
    return valid[dom], dom, subs


def category(aqi):
    if aqi != aqi:
        return None
    for hi, name in CATEGORIES:
        if aqi <= hi:
            return name
