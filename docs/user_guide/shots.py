import asyncio, json
from playwright.async_api import async_playwright
URL="file:///home/claude/VayuWatch360/frontend/index.html"
IDX=json.load(open("replay_idx.json"))["idx"]
T={}
async def card(pg, sel, name):  # screenshot the .card that contains sel
    await pg.add_style_tag(content="header{position:static!important}")
    el = pg.locator(sel).locator("xpath=ancestor-or-self::div[contains(@class,'card')][1]")
    await el.screenshot(path=f"shots/{name}.png")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width":1440,"height":900}, device_scale_factor=1.5)
        await pg.emulate_media(reduced_motion="reduce")
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL+"#command"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="shots/01_command.png")
        await pg.locator("header").screenshot(path="shots/00_header.png")
        await pg.locator("#globe").screenshot(path="shots/02_globe.png")
        await card(pg,"#k-aqi","03_kpi_aqi"); await card(pg,"#k-warn","04_warnings")
        await pg.add_style_tag(content="header{position:static!important}"); await pg.locator("#cmp").screenshot(path="shots/05_citycards.png")
        await card(pg,"#insights","06_insights"); await card(pg,"#recs","07_recs")
        T["cc_sub"]=await pg.text_content("#cc-sub"); T["warn"]=await pg.text_content("#k-warn"); T["recs"]=await pg.text_content("#recs")
        T["kaqi"]=await pg.text_content("#k-aqi"); T["kdate"]=await pg.text_content("#k-date"); T["kdom"]=await pg.text_content("#k-dom"); T["kest"]=await pg.text_content("#k-estsub"); T["ktrend"]=await pg.text_content("#k-trend")
        # AQI intelligence
        await pg.goto(URL+"#aqi"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="shots/10_aqi_top.png")
        await card(pg,"#subidx","11_subidx"); await card(pg,"#wf","12_shapley")
        await pg.click("#polsel input[data-p='NO2']"); await pg.wait_for_timeout(300)
        await card(pg,"#hist","13_history")
        T["subidx"]=await pg.text_content("#subidx"); T["wf"]=await pg.text_content("#wf")
        # hotspots
        await pg.goto(URL+"#hot"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="shots/20_hot_top.png")
        for sel,n in [("#rank","21_rank"),("#heat","22_heat"),("#domshare","23_domshare"),("#persist","24_persist"),("#yearly","25_yearly")]: await card(pg,sel,n)
        # anomaly (Chennai)
        await pg.select_option("#city","Chennai"); await pg.goto(URL+"#anom"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="shots/30_anom_top.png")
        await pg.add_style_tag(content="header{position:static!important}"); await pg.locator("#anomk").screenshot(path="shots/31_anom_kpis.png")
        await card(pg,"#anomc","32_anom_chart"); await card(pg,"#anomt","33_anom_table")
        T["anomt"]=await pg.inner_text("#anomt")
        # XAI
        await pg.select_option("#city","Delhi"); await pg.goto(URL+"#xai"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="shots/40_xai_top.png")
        for sel,n in [("#gshap","41_gshap"),("#perm","42_perm"),("#corr","43_corr"),("#xainotes","44_notes")]: await card(pg,sel,n)
        # simulator
        await pg.goto(URL+"#sim"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="shots/50_sim_default.png")
        await card(pg,"#levers","51_levers"); await card(pg,"#prio","52_prio"); await card(pg,"#path","53_path")
        T["sim_base"]=await pg.text_content("#sb"); T["path"]=await pg.inner_text("#path"); T["prio"]=await pg.inner_text("#prio")
        await pg.fill("#lv-fine","30"); await pg.dispatch_event("#lv-fine","input"); await pg.wait_for_timeout(700)
        await card(pg,"#gb","54_gauge_after"); T["sim_after"]=await pg.text_content("#ss"); T["sim_dom"]=await pg.inner_text("#sdom")
        await pg.click("#save-scen"); await pg.click("#reset")
        await pg.fill("#lv-industry","50"); await pg.dispatch_event("#lv-industry","input"); await pg.click("#save-scen")
        await pg.click("#reset"); await pg.click("#preset-best"); await pg.wait_for_timeout(300); await pg.click("#save-scen"); await pg.wait_for_timeout(500)
        T["best_mix"]=await pg.text_content("#ss")
        await card(pg,"#scen","55_scenarios")
        await pg.screenshot(path="shots/56_sim_after.png")
        # replay
        await pg.goto(URL+"#replay"); await pg.wait_for_timeout(500)
        await pg.fill("#day",str(IDX)); await pg.dispatch_event("#day","input"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="shots/60_replay.png", full_page=True)
        T["replay"]=await pg.inner_text("#replaycards")
        # globe on that date
        await pg.goto(URL+"#command"); await pg.wait_for_timeout(1200)
        await pg.locator("#globe").screenshot(path="shots/61_globe_nov2019.png")
        # model
        await pg.goto(URL+"#model"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="shots/70_model_top.png")
        for sel,n in [("#mtab","71_mtab"),("#avp","72_avp"),("#gen","73_gen"),("#ecat","74_ecat"),("#fc","75_fc"),("#audit","76_audit")]: await card(pg,sel,n)
        # mobile
        m = await b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2); await m.emulate_media(reduced_motion="reduce")
        await m.goto(URL+"#command"); await m.wait_for_timeout(1200); await m.screenshot(path="shots/80_mobile.png")
        json.dump(T,open("texts.json","w"),indent=1); print("errors",errs)
        await b.close()
asyncio.run(main())
