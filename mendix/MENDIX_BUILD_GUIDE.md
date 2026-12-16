# VayuWatch 360 Lite: Mendix build guide (Track B)

**What you build:** a one-page Mendix web app. A user picks a city, types pollutant concentrations and presses **Calculate AQI**. The app shows the AQI, its CPCB category, the dominant pollutant, every sub-index and an action recommendation, and keeps a history of checks. This matches Track B's brief: "a simple app users can try: enter values, see the result".

**Time:** about 45–60 minutes. **Needs:** Mendix Studio Pro 10.x (Windows) and a free Mendix account. Every formula below was generated from the project's CPCB calculator (`ml/aqi_cpcb.py`) and checked against it, so the app gives exactly the same AQI as the workstation's simulator.

---

## 1. Create the app (3 min)
1. Studio Pro → **Create New App** → **Blank Web App** → name `VayuWatch360Lite` → Create.
2. Wait for it to open on the **Home_Web** page.

## 2. Enumeration (2 min)
App Explorer → right-click **MyFirstModule** → Add other → **Enumeration** → name `City`. Values: `Delhi`, `Bengaluru`, `Mumbai`, `Chennai`, `Other`.

## 3. Domain model (8 min)
Open **MyFirstModule → Domain model**. Add entity **`AQICheck`** (persistable) with these attributes:

| Attribute | Type | Notes |
|---|---|---|
| City | Enumeration → City | |
| PM25, PM10, NO2, CO, SO2, O3, NH3 | Decimal | **Clear the Default value box** so a blank input stays *empty*. CO is in mg/m³; all others in µg/m³ |
| SI_PM25, SI_PM10, SI_NO2, SI_CO, SI_SO2, SI_O3, SI_NH3 | Decimal | calculated sub-indices (−1 = not entered) |
| PollutantsAvailable | Integer | |
| AQI | Decimal | clear the Default value box |
| Category | String (30) | |
| Dominant | String (10) | |
| Advice | String (300) | |

Leave **System members → createdDate** ticked so the history shows when each check was made.

> If your Studio Pro version will not let you clear a decimal's default (it forces 0), replace `= empty` with `<= 0` in the first line of each sub-index formula. Then a 0 or blank input counts as "not entered".

## 4. Microflow `ACT_AQICheck_Calculate` (20 min)
App Explorer → MyFirstModule → Add microflow → `ACT_AQICheck_Calculate`. Add a **parameter** of type `AQICheck` named `AQICheck`.

Add **five Change object activities in a row**, each on `AQICheck` with Commit = **No** and Refresh in client = **No**. Separate activities matter: each step uses values set by the one before.

**Change 1: sub-indices.** Add 7 members; paste each expression:

`SI_PM25`
```
if $AQICheck/PM25 = empty then -1
else if $AQICheck/PM25 < 0 then -1
else if $AQICheck/PM25 <= 30 then 0 + ($AQICheck/PM25 - 0) * 50 div 30
else if $AQICheck/PM25 < 31 then 50 + ($AQICheck/PM25 - 30) * 1 div 1
else if $AQICheck/PM25 <= 60 then 51 + ($AQICheck/PM25 - 31) * 49 div 29
else if $AQICheck/PM25 < 61 then 100 + ($AQICheck/PM25 - 60) * 1 div 1
else if $AQICheck/PM25 <= 90 then 101 + ($AQICheck/PM25 - 61) * 99 div 29
else if $AQICheck/PM25 < 91 then 200 + ($AQICheck/PM25 - 90) * 1 div 1
else if $AQICheck/PM25 <= 120 then 201 + ($AQICheck/PM25 - 91) * 99 div 29
else if $AQICheck/PM25 < 121 then 300 + ($AQICheck/PM25 - 120) * 1 div 1
else if $AQICheck/PM25 <= 250 then 301 + ($AQICheck/PM25 - 121) * 99 div 129
else if $AQICheck/PM25 < 251 then 400 + ($AQICheck/PM25 - 250) * 1 div 1
else if $AQICheck/PM25 <= 380 then 401 + ($AQICheck/PM25 - 251) * 99 div 129
else 500
```

`SI_PM10`
```
if $AQICheck/PM10 = empty then -1
else if $AQICheck/PM10 < 0 then -1
else if $AQICheck/PM10 <= 50 then 0 + ($AQICheck/PM10 - 0) * 50 div 50
else if $AQICheck/PM10 < 51 then 50 + ($AQICheck/PM10 - 50) * 1 div 1
else if $AQICheck/PM10 <= 100 then 51 + ($AQICheck/PM10 - 51) * 49 div 49
else if $AQICheck/PM10 < 101 then 100 + ($AQICheck/PM10 - 100) * 1 div 1
else if $AQICheck/PM10 <= 250 then 101 + ($AQICheck/PM10 - 101) * 99 div 149
else if $AQICheck/PM10 < 251 then 200 + ($AQICheck/PM10 - 250) * 1 div 1
else if $AQICheck/PM10 <= 350 then 201 + ($AQICheck/PM10 - 251) * 99 div 99
else if $AQICheck/PM10 < 351 then 300 + ($AQICheck/PM10 - 350) * 1 div 1
else if $AQICheck/PM10 <= 430 then 301 + ($AQICheck/PM10 - 351) * 99 div 79
else if $AQICheck/PM10 < 431 then 400 + ($AQICheck/PM10 - 430) * 1 div 1
else if $AQICheck/PM10 <= 600 then 401 + ($AQICheck/PM10 - 431) * 99 div 169
else 500
```

`SI_NO2`
```
if $AQICheck/NO2 = empty then -1
else if $AQICheck/NO2 < 0 then -1
else if $AQICheck/NO2 <= 40 then 0 + ($AQICheck/NO2 - 0) * 50 div 40
else if $AQICheck/NO2 < 41 then 50 + ($AQICheck/NO2 - 40) * 1 div 1
else if $AQICheck/NO2 <= 80 then 51 + ($AQICheck/NO2 - 41) * 49 div 39
else if $AQICheck/NO2 < 81 then 100 + ($AQICheck/NO2 - 80) * 1 div 1
else if $AQICheck/NO2 <= 180 then 101 + ($AQICheck/NO2 - 81) * 99 div 99
else if $AQICheck/NO2 < 181 then 200 + ($AQICheck/NO2 - 180) * 1 div 1
else if $AQICheck/NO2 <= 280 then 201 + ($AQICheck/NO2 - 181) * 99 div 99
else if $AQICheck/NO2 < 281 then 300 + ($AQICheck/NO2 - 280) * 1 div 1
else if $AQICheck/NO2 <= 400 then 301 + ($AQICheck/NO2 - 281) * 99 div 119
else if $AQICheck/NO2 < 401 then 400 + ($AQICheck/NO2 - 400) * 1 div 1
else if $AQICheck/NO2 <= 520 then 401 + ($AQICheck/NO2 - 401) * 99 div 119
else 500
```

`SI_O3`
```
if $AQICheck/O3 = empty then -1
else if $AQICheck/O3 < 0 then -1
else if $AQICheck/O3 <= 50 then 0 + ($AQICheck/O3 - 0) * 50 div 50
else if $AQICheck/O3 < 51 then 50 + ($AQICheck/O3 - 50) * 1 div 1
else if $AQICheck/O3 <= 100 then 51 + ($AQICheck/O3 - 51) * 49 div 49
else if $AQICheck/O3 < 101 then 100 + ($AQICheck/O3 - 100) * 1 div 1
else if $AQICheck/O3 <= 168 then 101 + ($AQICheck/O3 - 101) * 99 div 67
else if $AQICheck/O3 < 169 then 200 + ($AQICheck/O3 - 168) * 1 div 1
else if $AQICheck/O3 <= 208 then 201 + ($AQICheck/O3 - 169) * 99 div 39
else if $AQICheck/O3 < 209 then 300 + ($AQICheck/O3 - 208) * 1 div 1
else if $AQICheck/O3 <= 748 then 301 + ($AQICheck/O3 - 209) * 99 div 539
else if $AQICheck/O3 < 749 then 400 + ($AQICheck/O3 - 748) * 1 div 1
else if $AQICheck/O3 <= 1000 then 401 + ($AQICheck/O3 - 749) * 99 div 251
else 500
```

`SI_CO`
```
if $AQICheck/CO = empty then -1
else if $AQICheck/CO < 0 then -1
else if $AQICheck/CO <= 1 then 0 + ($AQICheck/CO - 0) * 50 div 1
else if $AQICheck/CO < 1.1 then 50 + ($AQICheck/CO - 1) * 1 div 0.1
else if $AQICheck/CO <= 2 then 51 + ($AQICheck/CO - 1.1) * 49 div 0.9
else if $AQICheck/CO < 2.1 then 100 + ($AQICheck/CO - 2) * 1 div 0.1
else if $AQICheck/CO <= 10 then 101 + ($AQICheck/CO - 2.1) * 99 div 7.9
else if $AQICheck/CO < 10.1 then 200 + ($AQICheck/CO - 10) * 1 div 0.1
else if $AQICheck/CO <= 17 then 201 + ($AQICheck/CO - 10.1) * 99 div 6.9
else if $AQICheck/CO < 17.1 then 300 + ($AQICheck/CO - 17) * 1 div 0.1
else if $AQICheck/CO <= 34 then 301 + ($AQICheck/CO - 17.1) * 99 div 16.9
else if $AQICheck/CO < 34.1 then 400 + ($AQICheck/CO - 34) * 1 div 0.1
else if $AQICheck/CO <= 50 then 401 + ($AQICheck/CO - 34.1) * 99 div 15.9
else 500
```

`SI_SO2`
```
if $AQICheck/SO2 = empty then -1
else if $AQICheck/SO2 < 0 then -1
else if $AQICheck/SO2 <= 40 then 0 + ($AQICheck/SO2 - 0) * 50 div 40
else if $AQICheck/SO2 < 41 then 50 + ($AQICheck/SO2 - 40) * 1 div 1
else if $AQICheck/SO2 <= 80 then 51 + ($AQICheck/SO2 - 41) * 49 div 39
else if $AQICheck/SO2 < 81 then 100 + ($AQICheck/SO2 - 80) * 1 div 1
else if $AQICheck/SO2 <= 380 then 101 + ($AQICheck/SO2 - 81) * 99 div 299
else if $AQICheck/SO2 < 381 then 200 + ($AQICheck/SO2 - 380) * 1 div 1
else if $AQICheck/SO2 <= 800 then 201 + ($AQICheck/SO2 - 381) * 99 div 419
else if $AQICheck/SO2 < 801 then 300 + ($AQICheck/SO2 - 800) * 1 div 1
else if $AQICheck/SO2 <= 1600 then 301 + ($AQICheck/SO2 - 801) * 99 div 799
else if $AQICheck/SO2 < 1601 then 400 + ($AQICheck/SO2 - 1600) * 1 div 1
else if $AQICheck/SO2 <= 2000 then 401 + ($AQICheck/SO2 - 1601) * 99 div 399
else 500
```

`SI_NH3`
```
if $AQICheck/NH3 = empty then -1
else if $AQICheck/NH3 < 0 then -1
else if $AQICheck/NH3 <= 200 then 0 + ($AQICheck/NH3 - 0) * 50 div 200
else if $AQICheck/NH3 < 201 then 50 + ($AQICheck/NH3 - 200) * 1 div 1
else if $AQICheck/NH3 <= 400 then 51 + ($AQICheck/NH3 - 201) * 49 div 199
else if $AQICheck/NH3 < 401 then 100 + ($AQICheck/NH3 - 400) * 1 div 1
else if $AQICheck/NH3 <= 800 then 101 + ($AQICheck/NH3 - 401) * 99 div 399
else if $AQICheck/NH3 < 801 then 200 + ($AQICheck/NH3 - 800) * 1 div 1
else if $AQICheck/NH3 <= 1200 then 201 + ($AQICheck/NH3 - 801) * 99 div 399
else if $AQICheck/NH3 < 1201 then 300 + ($AQICheck/NH3 - 1200) * 1 div 1
else if $AQICheck/NH3 <= 1800 then 301 + ($AQICheck/NH3 - 1201) * 99 div 599
else if $AQICheck/NH3 < 1801 then 400 + ($AQICheck/NH3 - 1800) * 1 div 1
else if $AQICheck/NH3 <= 2400 then 401 + ($AQICheck/NH3 - 1801) * 99 div 599
else 500
```

**Change 2:** `PollutantsAvailable`
```
(if $AQICheck/SI_PM10 >= 0 then 1 else 0) +
(if $AQICheck/SI_PM25 >= 0 then 1 else 0) +
(if $AQICheck/SI_NO2 >= 0 then 1 else 0) +
(if $AQICheck/SI_O3 >= 0 then 1 else 0) +
(if $AQICheck/SI_CO >= 0 then 1 else 0) +
(if $AQICheck/SI_SO2 >= 0 then 1 else 0) +
(if $AQICheck/SI_NH3 >= 0 then 1 else 0)
```
**Change 3:** `AQI` (CPCB rule: at least 3 pollutants, one of them PM2.5 or PM10; AQI = highest sub-index)
```
if $AQICheck/PollutantsAvailable >= 3 and ($AQICheck/SI_PM25 >= 0 or $AQICheck/SI_PM10 >= 0)
then max($AQICheck/SI_PM10, $AQICheck/SI_PM25, $AQICheck/SI_NO2, $AQICheck/SI_O3, $AQICheck/SI_CO, $AQICheck/SI_SO2, $AQICheck/SI_NH3)
else -1
```
**Change 4:** `Category`
```
if $AQICheck/AQI < 0 then 'Insufficient data'
else if $AQICheck/AQI <= 50 then 'Good'
else if $AQICheck/AQI <= 100 then 'Satisfactory'
else if $AQICheck/AQI <= 200 then 'Moderate'
else if $AQICheck/AQI <= 300 then 'Poor'
else if $AQICheck/AQI <= 400 then 'Very Poor'
else 'Severe'
```
and `Dominant`
```
if $AQICheck/AQI < 0 then '-'
else if $AQICheck/AQI = $AQICheck/SI_PM10 then 'PM10'
else if $AQICheck/AQI = $AQICheck/SI_PM25 then 'PM2.5'
else if $AQICheck/AQI = $AQICheck/SI_NO2 then 'NO2'
else if $AQICheck/AQI = $AQICheck/SI_O3 then 'O3'
else if $AQICheck/AQI = $AQICheck/SI_CO then 'CO'
else if $AQICheck/AQI = $AQICheck/SI_SO2 then 'SO2'
else if $AQICheck/AQI = $AQICheck/SI_NH3 then 'NH3'
else '-'
```
**Change 5:** `Advice`
```
if $AQICheck/AQI < 0 then 'Enter at least 3 pollutants, including PM2.5 or PM10.'
else if $AQICheck/Dominant = 'PM10' then 'Examine road dust, construction sites and unpaved surfaces: water sprinkling, covered transport, site controls.'
else if $AQICheck/Dominant = 'PM2.5' then 'Investigate fine-particle sources: biomass and waste burning, vehicle exhaust, industrial combustion.'
else if $AQICheck/Dominant = 'NO2' then 'Traffic and combustion indicators are elevated: review congestion hotspots, diesel vehicles and signal timing.'
else if $AQICheck/Dominant = 'O3' then 'Ozone forms from NOx and VOCs in sunlight: target precursor emissions on hot afternoons.'
else if $AQICheck/Dominant = 'CO' then 'Incomplete-combustion indicator: check traffic idling, generator use and open burning.'
else if $AQICheck/Dominant = 'SO2' then 'Industrial and fuel-sulphur indicator: review industrial stacks, power plants and fuel quality.'
else if $AQICheck/Dominant = 'NH3' then 'Agricultural and waste indicator: review fertiliser use and waste sites.'
else ''
```
Finally add a **Commit object(s)** activity on `AQICheck` with **Refresh in client = Yes**. Then End event.

## 5. Pages (12 min)
**a. `AQICheck_NewEdit`** (right-click module → Add page → template *Form vertical*, entity AQICheck):
1. Keep the data view. Inside it, keep City and the 7 pollutant inputs. Delete the SI_*, AQI, Category, Dominant, Advice, PollutantsAvailable inputs that the template added.
2. Set labels with units: "PM2.5 (µg/m³)", "PM10 (µg/m³)", "NO2 (µg/m³)", "CO (mg/m³)", "SO2 (µg/m³)", "O3 (µg/m³)", "NH3 (µg/m³)".
3. Replace the **Save** button's action with **Call a microflow → ACT_AQICheck_Calculate**; caption `Calculate AQI`, style Primary.
4. Below the inputs add a **container** named `Results` with Visibility → Based on expression: `$currentObject/AQI != empty`. Inside it:
   - Text, H2: `AQI {1}`, parameter AQI, format "Fixed, 1 decimal".
   - Text, H3: `{1}` → Category. Text: `Dominant pollutant: {1}` → Dominant.
   - Text: `{1}` → Advice.
   - A layout grid with 7 read-only text boxes: SI_PM25 … SI_NH3, labels "PM2.5 sub-index" and so on.
5. Optional colour: on the Category text → Appearance → Dynamic classes:
```
if $currentObject/Category = 'Good' then 'aqi-good' else if $currentObject/Category = 'Satisfactory' then 'aqi-sat' else if $currentObject/Category = 'Moderate' then 'aqi-mod' else if $currentObject/Category = 'Poor' then 'aqi-poor' else if $currentObject/Category = 'Very Poor' then 'aqi-vp' else if $currentObject/Category = 'Severe' then 'aqi-sev' else ''
```
   and add to `theme/web/main.scss` (official CPCB colours):
```
.aqi-good{color:#00b050} .aqi-sat{color:#6aa84f} .aqi-mod{color:#c9a800} .aqi-poor{color:#ff9900} .aqi-vp{color:#ff0000} .aqi-sev{color:#c00000}
```

**b. Home page (`Home_Web`)**: title `VayuWatch 360 Lite: AQI calculator`; a line "Enter pollutant readings to get the CPCB AQI, the dominant pollutant and a recommended action." Add a button **Create object → AQICheck → page AQICheck_NewEdit**, caption `New AQI check`. Below it add a **Data grid 2** on AQICheck (database source) with columns createdDate, City, AQI, Category, Dominant, sorted by createdDate descending.

## 6. Run and test (5 min)
Press **Run Locally** (F5) → **View App**. Enter each row below. Your result must match the AQI column (from the project pipeline):

| Test (seasonal median) | PM2.5 | PM10 | NO2 | CO | SO2 | O3 | NH3 | AQI | Category | Dominant |
|---|---|---|---|---|---|---|---|---|---|---|
| Delhi Winter median | 169.0 | 294.9 | 57.5 | 1.6 | 16.1 | 37.8 | 49.7 | **337.8** | Very Poor | PM2.5 |
| Delhi Monsoon median | 50.6 | 124.2 | 34.1 | 1.0 | 9.9 | 43.2 | 33.4 | **116.4** | Moderate | PM10 |
| Mumbai Winter median | 68.1 | 157.8 | 42.2 | 1.6 | 14.4 | 43.0 | 19.8 | **138.7** | Moderate | PM10 |
| Bengaluru Summer median | 35.8 | 84.7 | 25.9 | 0.9 | 4.7 | 44.7 | 17.4 | **84.7** | Satisfactory | PM10 |
| Chennai Post-monsoon median | 44.1 | 64.3 | 17.6 | 0.8 | 7.8 | 31.6 | 71.4 | **73.1** | Satisfactory | PM2.5 |
| Missing data check | 50 | (blank) | 30 | (blank) | (blank) | (blank) | (blank) | −1 | Insufficient data | – |

## 7. Publish and get the link for the form (5 min)
Click **Publish** (top right) → choose the free cloud node → wait about 3 minutes → copy the app URL (it looks like `https://vayuwatch360lite-sandbox.mxapps.io`). Paste it in the submission form under *Track B: link to your Mendix app*. Open the link in a private window to confirm it works without a login. Free apps sleep when idle, so open it about 5 minutes before the demo.

## 8. 30-second demo line
"Track B: a field officer types today's readings and gets the CPCB AQI, the dominant pollutant and what to act on. Delhi winter readings give 337.8, Very Poor, PM2.5-dominated. That's the same engine as our workstation's policy simulator."

## Troubleshooting
* **'max' not recognised:** older Mendix versions. Nest instead: `if a >= b then a else b`, repeated.
* **Expression error on `div`:** use `:` instead of `div`; both mean division in Mendix.
* **Result not shown:** check the Commit activity has *Refresh in client = Yes*, and the Results container visibility expression.
* **Numbers differ slightly from the official CPCB site:** expected. The official AQI uses hourly 24-h and 8-h averages; this uses the values you type.
