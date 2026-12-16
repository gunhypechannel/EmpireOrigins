"""Play Empire Origins headless as a brand-new player, then run steps.
   python3 tools/test/run.py steps.json [out_prefix]   steps: [[js, waitMs, "shot-name" or ""], ...]  (js runs via __E, in page scope)
   env: VW VH DPR (default 412x915x1), PORT (8790), HERO (h_hypatia). Prints each step's result and page errors."""
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
VW = int(os.environ.get("VW", 412)); VH = int(os.environ.get("VH", 915)); DPR = float(os.environ.get("DPR", 1)); PORT = os.environ.get("PORT", "8790")
async def main():
    steps = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else []; out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/eo"
    srv = subprocess.Popen([sys.executable, "-m", "http.server", PORT, "-d", ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
            ctx = await b.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=DPR, has_touch=True, is_mobile=VW < 1000)
            await ctx.route("https://fonts.googleapis.com/**", lambda r: r.abort()); await ctx.route("https://fonts.gstatic.com/**", lambda r: r.abort())
            pg = await ctx.new_page(); pg.set_default_timeout(300000); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("console", lambda m: m.type in ("warning", "error") and not any(x in m.text for x in ("ERR_", "net::", "Failed to load", "willReadFrequently", "KHR_parallel")) and errs.append("C:" + m.text[:300]))
            await pg.add_init_script("try{localStorage.setItem('eo.coach','done')}catch(e){}")
            await pg.goto(f"http://localhost:{PORT}/t.html" + os.environ.get("QS", ""), wait_until="domcontentloaded"); await pg.wait_for_timeout(4000)
            await pg.fill("input[placeholder*=ruler]", "Tester"); await pg.click("text=BEGIN YOUR EMPIRE")
            await pg.wait_for_selector("#heropick .hp-card"); await pg.click(f"#heropick [data-v={os.environ.get('HERO','h_hypatia')}]", force=True); await pg.wait_for_timeout(500)
            await pg.click("#heropick [data-act=hp-choose]", force=True); await pg.wait_for_timeout(6000)
            await pg.evaluate("()=>{try{ef.ui.closePanel&&ef.ui.closePanel()}catch(e){}}")
            for i, st in enumerate(steps):
                js, w = st[0], st[1]; shot = st[2] if len(st) > 2 else ""
                try: r = await pg.evaluate("q => { const v = window.__E(q); return v && v.then ? v.then(x => JSON.stringify(x)) : JSON.stringify(v); }", js)
                except Exception as e: r = "ERR " + str(e)[:200]
                await pg.wait_for_timeout(w)
                if shot: await pg.screenshot(path=f"{out}_{shot}.png")
                print(i, (r or "")[:400], flush=True)
            print("errs", errs[:8]); await b.close()
    finally: srv.terminate()
asyncio.run(main())
