"""Browser tests for the workstation (headless Chrome via Playwright). Appends to tests/test_results.json."""
import asyncio, json, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "file://" + os.path.join(ROOT, "frontend/index.html")
res = []
def add(tid, feat, inp, exp, act, ok):
    res.append({"id": tid, "feature": feat, "input": inp, "expected": exp, "actual": str(act), "status": "Pass" if ok else "Fail"}); print("PASS" if ok else "FAIL", tid, feat, act)
async def main():
    async with async_playwright() as p:
        exe = os.environ.get("CHROME_PATH"); b = await p.chromium.launch(**({"executable_path": exe} if exe else {}))
        pg = await b.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        views = ["command", "aqi", "hot", "anom", "xai", "sim", "replay", "model"]
        for v in views:
            await pg.goto(URL + "#" + v); await pg.wait_for_timeout(500)
        add("UI01", "Navigation", "open all 8 views", "every view renders, 0 JS errors", f"{len(errs)} errors", not errs)
        h = await pg.evaluate("document.getElementById('globe').height")
        add("UI02", "High-DPI canvas", "devicePixelRatio = 2", "globe canvas height = 600 x 2 = 1200 px, stable", h, h == 1200)
        await pg.goto(URL + "#sim"); await pg.wait_for_timeout(400)
        base = await pg.text_content("#ss")
        await pg.fill("#lv-fine", "40"); await pg.dispatch_event("#lv-fine", "input"); await pg.wait_for_timeout(200)
        after = await pg.text_content("#ss")
        add("UI03", "Policy simulator", "Delhi Winter, fine PM -40%", "simulated AQI falls", f"{base} -> {after}", float(after) < float(base))
        await pg.click("#reset"); await pg.fill("#lv-industry", "50"); await pg.dispatch_event("#lv-industry", "input")
        same = await pg.text_content("#ss")
        add("UI04", "Simulator max rule", "Delhi Winter, SO2 -50% only", "AQI unchanged (SO2 not dominant)", f"{base} -> {same}", same == base)
        await pg.select_option("#city", "Mumbai"); await pg.goto(URL + "#command"); await pg.wait_for_timeout(1200)
        t = await pg.text_content("#cc-title")
        add("UI05", "City selector", "select Mumbai", "Command Center switches to Mumbai", t, t.startswith("Mumbai"))
        await pg.goto(URL + "#replay"); await pg.wait_for_timeout(300)
        await pg.fill("#day", "500"); await pg.dispatch_event("#day", "input")
        lab = await pg.text_content("#daylab")
        add("UI06", "Historical replay", "slider to index 500", "date label updates to a 2016 date", lab, lab.startswith("2016"))
        pg2 = await b.new_page(viewport={"width": 390, "height": 844}); e2 = []; pg2.on("pageerror", lambda e: e2.append(e))
        await pg2.goto(URL + "#command"); await pg2.wait_for_timeout(800)
        sw = await pg2.evaluate("document.documentElement.scrollWidth")
        add("UI07", "Mobile layout", "390 px wide viewport", "no horizontal overflow, 0 errors", f"scrollWidth {sw}, {len(e2)} errors", sw <= 392 and not e2)
        await b.close()
asyncio.run(main())
f = os.path.join(ROOT, "tests/test_results.json"); d = json.load(open(f)); d["results"] = [r for r in d["results"] if not r["id"].startswith("UI")] + res; json.dump(d, open(f, "w"), indent=1)
