"""Two tabs in one browser play the Shared Realm over the test transport (BroadcastChannel; localStorage plays the database).
   python3 tools/test/sw_test.py out_prefix"""
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); PORT = "8791"; out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/sw"
async def newbie(pg, name):
    await pg.goto(f"http://localhost:{PORT}/t.html", wait_until="domcontentloaded"); await pg.wait_for_timeout(4000)
    await pg.fill("input[placeholder*=ruler]", name); await pg.click("text=BEGIN YOUR EMPIRE")
    await pg.wait_for_selector("#heropick .hp-card"); await pg.click("#heropick [data-v=h_hypatia]", force=True); await pg.wait_for_timeout(500)
    await pg.click("#heropick [data-act=hp-choose]", force=True); await pg.wait_for_timeout(5000)
async def ev(pg, js):
    try: return await pg.evaluate("q => { const v = window.__E(q); return v && v.then ? v.then(x => JSON.stringify(x)) : JSON.stringify(v); }", js)
    except Exception as e: return "ERR " + str(e)[:300]
async def main():
    srv = subprocess.Popen([sys.executable, "-m", "http.server", PORT, "-d", ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            ctx = await b.new_context(viewport={"width": 412, "height": 915}, has_touch=True, is_mobile=True)
            await ctx.add_init_script("try{localStorage.setItem('eo.coach','done')}catch(e){}")
            errs = {}
            A = await ctx.new_page(); A.set_default_timeout(300000); errs["A"] = []; A.on("pageerror", lambda e: errs["A"].append(str(e)[:300])); A.on("console", lambda m: ("[shared]" in m.text or m.type == "error") and errs["A"].append("C:" + m.text[:300]))
            await newbie(A, "Alpha")
            print("A solo", await ev(A, "[ef.store.me&&ef.store.me.name, !!localStorage.getItem('ef.offline.v2')]"))
            await ev(A, "localStorage.setItem('eo.sw.test','1'); localStorage.removeItem('eo.sw.tdb'); sessionStorage.setItem('eo.sw.mode','player'); 1")
            await A.reload(wait_until="domcontentloaded"); await A.wait_for_timeout(9000); await A.screenshot(path=out + "_A1.png")
            print("A after", await ev(A, "[EOSW.host(), EOSW.client(), ef.store.me&&ef.store.me.name, document.body.innerText.slice(0,200)]"))
            B = await ctx.new_page(); B.set_default_timeout(300000); errs["B"] = []; B.on("pageerror", lambda e: errs["B"].append(str(e)[:300])); B.on("console", lambda m: ("[shared]" in m.text or m.type == "error") and errs["B"].append("C:" + m.text[:300]))
            await B.goto(f"http://localhost:{PORT}/t.html", wait_until="domcontentloaded"); await B.wait_for_timeout(3000)
            await ev(B, "sessionStorage.setItem('eo.sw.mode','player'); sessionStorage.setItem('eo.sw.tname','Bravo'); 1")
            await B.reload(wait_until="domcontentloaded"); await B.wait_for_timeout(15000); await B.screenshot(path=out + "_B1.png")
            print("B after", await ev(B, "[EOSW.host(), EOSW.client(), ef.store.me&&ef.store.me.name, document.body.innerText.slice(0,300)]"))
            for s in json.loads(os.environ.get("STEPS", "[]")):
                if s[0] == "closeA": await A.close(run_before_unload=True); await B.wait_for_timeout(s[2]); print("closed A"); continue
                pg = A if s[0] == "A" else B; r = await ev(pg, s[1]); await pg.wait_for_timeout(s[2]); 
                if len(s) > 3 and s[3]: await pg.screenshot(path=f"{out}_{s[3]}.png")
                print(s[0], r[:500])
            print("errs", json.dumps({k: v[:12] for k, v in errs.items()})[:3000]); await b.close()
    finally: srv.terminate()
asyncio.run(main())
