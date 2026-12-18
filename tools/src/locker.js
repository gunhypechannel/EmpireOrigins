/* Empire Origins — the Royal Locker (v164), EO's take on UDF's Locker (saved loadouts, compare, the flagship in 3D).
   • The Standard in 3D: your banner on its pole, on a stone plinth, turning slowly in its own little scene while the
     cloth moves in a slow wind; your frame and title shown with it.
   • Looks: save what you wear (banner, frame, title) in up to six looks and put any of them back on in one tap. Pieces you
     no longer own are skipped. Kept on the player record (p.wd.looks), so they follow you to every device.
   • Compare: any two pieces of the same kind side by side: how each is earned, and whether you have it.
   Nothing to buy: every piece is earned in the Wardrobe as before. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const W = () => window.EOWARDROBE, T = () => window.EO3, SLOTS = ["banner", "frame", "title"], N = 6;
  const SL = { banner: "Banner", frame: "Frame", title: "Title" };
  R.defOp("locker", (eng, p, c) => { const w = W(); if (!w) return { ok: false, err: "The Wardrobe isn't ready" }; const i = c.i | 0; if (i < 0 || i >= N) return { ok: false, err: "No such look" };
    p.wd = p.wd || {}; p.wd.eq = p.wd.eq || {}; const L = p.wd.looks = p.wd.looks || [];
    if (c.act === "save") { L[i] = { b: w.eq(p, "banner"), f: w.eq(p, "frame"), t: w.eq(p, "title"), n: String(c.n || "").slice(0, 24) || `Look ${i + 1}`, at: R.engNow(eng) }; return { ok: true, data: {} }; }
    if (c.act === "wear") { const x = L[i]; if (!x) return { ok: false, err: "That look is empty" }; let skip = 0;
      for (const [k, id] of [["banner", x.b], ["frame", x.f], ["title", x.t]]) { const pc = w.find(p, id); if (pc && pc.slot === k && w.owns(p, pc)) p.wd.eq[k] = id; else skip++; } return { ok: true, data: { skip } }; }
    if (c.act === "clear") { L[i] = null; return { ok: true, data: {} }; }
    return { ok: false, err: "Unknown action" }; });

  /* ---------- the Standard, in its own small scene ---------- */
  let V = null;
  function stoneTex(E) { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#5a5048"; g.fillRect(0, 0, 256, 256); let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < .5 ? "0,0,0" : "255,240,220"},${.05 + r() * .1})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3); }
    for (let i = 0; i < 10; i++) { g.strokeStyle = `rgba(0,0,0,${.2 + r() * .2})`; g.beginPath(); let x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - .5) * 60; y += (r() - .5) * 60; g.lineTo(x, y); } g.stroke(); }
    const t = new E.CanvasTexture(c); t.encoding = 3001; t.wrapS = t.wrapT = 1000; return t; }
  function woodTex(E) { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#5c3d22"; g.fillRect(0, 0, 64, 256); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let x = 0; x < 64; x += 2) { g.fillStyle = `rgba(${r() < .5 ? "0,0,0" : "255,220,170"},${.05 + r() * .1})`; g.fillRect(x, 0, 1 + r() * 2, 256); } const t = new E.CanvasTexture(c); t.encoding = 3001; t.wrapS = t.wrapT = 1000; return t; }
  function mount(box, look) { unmount(); const E = T(); if (!E || !box) return; let ren; try { ren = new E.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); } catch (e) { box.innerHTML = `<small style="opacity:.7">3D view isn't available on this device.</small>`; return; }
    const w = box.clientWidth || 300, h = box.clientHeight || 260; ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ren.setSize(w, h); ren.outputEncoding = 3001; box.appendChild(ren.domElement);
    const sc = new E.Scene(), cam = new E.PerspectiveCamera(32, w / h, .1, 100); const fit = Math.max(1, .95 / Math.min(1.2, w / h)); cam.position.set(0, 6.4, 22.5 * fit); cam.lookAt(0, 5.5, 0);
    sc.add(new E.HemisphereLight(0xffe6c0, 0x2a1a10, .85)); const sun = new E.DirectionalLight(0xfff0d8, 1.25); sun.position.set(6, 12, 8); sc.add(sun); const rim = new E.DirectionalLight(0xffb070, .5); rim.position.set(-8, 6, -6); sc.add(rim);
    const G = new E.Group(); sc.add(G); const st = stoneTex(E), wd = woodTex(E);
    const plinth = new E.Mesh(new E.CylinderGeometry(2.3, 2.6, 1, 10), new E.MeshStandardMaterial({ map: st, roughness: .95 })); plinth.position.y = .5; G.add(plinth);
    const step = new E.Mesh(new E.CylinderGeometry(3, 3.2, .45, 10), plinth.material); step.position.y = .22; G.add(step);
    const pole = new E.Mesh(new E.CylinderGeometry(.11, .15, 9.5, 10), new E.MeshStandardMaterial({ map: wd, roughness: .85 })); pole.position.y = 5.7; G.add(pole);
    const cap = new E.Mesh(new E.SphereGeometry(.26, 14, 10), new E.MeshStandardMaterial({ color: 0xd8a84a, metalness: .75, roughness: .35, map: st })); cap.position.y = 10.5; G.add(cap);
    const bar = new E.Mesh(new E.CylinderGeometry(.06, .06, 2.6, 8), pole.material); bar.rotation.z = Math.PI / 2; bar.position.set(1.3, 10.05, 0); G.add(bar);
    const tex = new E.CanvasTexture(W().clothCanvas(look, 256, 384)); tex.encoding = 3001; tex.anisotropy = 4;
    const geo = new E.PlaneGeometry(2.5, 3.75, 12, 16); geo.translate(1.3, 10.05 - 3.75 / 2, 0); const base = Float32Array.from(geo.attributes.position.array);
    const mat = new E.MeshStandardMaterial({ map: tex, side: 2, roughness: .9, transparent: true, alphaTest: .4 }); G.add(new E.Mesh(geo, mat));
    const ground = new E.Mesh(new E.CircleGeometry(9, 40), new E.MeshStandardMaterial({ color: 0x2a1f16, roughness: 1, map: st })); ground.rotation.x = -Math.PI / 2; sc.add(ground);
    const t0 = performance.now(); V = { ren, box, raf: 0, dispose() { cancelAnimationFrame(this.raf); try { sc.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose && o.material.dispose(); }); tex.dispose(); st.dispose(); wd.dispose(); ren.dispose(); ren.forceContextLoss && ren.forceContextLoss(); ren.domElement.remove(); } catch (e) {} } };
    /* slow: a full turn takes about fifty seconds; the cloth moves in a gentle wind */
    (function loop(now) { if (!V || V.ren !== ren) return; if (!box.isConnected) return unmount(); const t = (now - t0) / 1000; G.rotation.y = t * .125;
      const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const u = Math.max(0, base[i] - .05) / 2.55; a[i + 2] = Math.sin(t * 1.1 - base[i] * 1.5 + base[i + 1] * .25) * .22 * u + Math.sin(t * .6 + base[i + 1] * .9) * .06 * u; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); ren.render(sc, cam); V.raf = requestAnimationFrame(loop); })(t0); }
  function unmount() { if (V) { const v = V; V = null; v.dispose(); } }

  /* ---------- the page ---------- */
  let tab = "show", cmpSlot = "banner", cmpA = null, cmpB = null;
  const frameCSS = k => { try { return (W().FR && W().FR[k]) || ""; } catch (e) { return ""; } };
  function chip(p, x) { if (!x) return ""; const own = W().owns(p, x);
    const vis = x.slot === "banner" ? `<canvas data-cloth="${R.esc(x.id)}" width="64" height="96" style="width:44px;height:66px"></canvas>` : x.slot === "frame" ? `<div style="width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4a3a28,#1b140c);${frameCSS(x.look && x.look.k)}"></div>` : `<div style="font:800 11px/1.2 Georgia,serif;color:#ffd98a;text-align:center;width:66px">“${R.esc(x.name)}”</div>`;
    return { vis, own }; }
  function showHTML(p) { const w = W(), b = w.find(p, w.eq(p, "banner")), f = w.find(p, w.eq(p, "frame")), t = w.find(p, w.eq(p, "title"));
    return `<div class="lk-stage" id="lk-stage"></div>
      <div class="lk-wear"><div><small>Banner</small><b>${R.esc(b && b.name)}</b></div><div><small>Frame</small><b>${R.esc(f && f.name)}</b></div><div><small>Title</small><b>${R.esc(t && t.name)}</b></div></div>
      <p class="rl-note">Change pieces in the Royal Wardrobe; save the whole look here.</p><div style="text-align:center"><button class="rl-btn ghost" data-a="wd">Open the Wardrobe</button></div>`; }
  function looksHTML(p) { const w = W(), L = (p.wd && p.wd.looks) || [], cur = [w.eq(p, "banner"), w.eq(p, "frame"), w.eq(p, "title")].join("|");
    return `<p class="rl-note">Save what you're wearing into a look, then put any look back on in one tap.</p>` + Array.from({ length: N }, (_, i) => { const x = L[i];
      if (!x) return `<div class="rl-card"><div class="rl-row"><div class="rl-ic" style="opacity:.5">＋</div><div class="rl-grow"><b>Empty look</b><small>Save your current banner, frame and title here</small></div><button class="rl-btn" data-a="save" data-k="${i}">Save</button></div></div>`;
      const on = [x.b, x.f, x.t].join("|") === cur, B = w.find(p, x.b), F = w.find(p, x.f), Tt = w.find(p, x.t);
      return `<div class="rl-card"><div class="rl-row"><canvas data-cloth="${R.esc(x.b)}" width="64" height="96" style="width:38px;height:57px;flex:none"></canvas><div class="rl-grow"><b>${R.esc(x.n)}${on ? ` <span style="color:#9fe07a;font-size:12px">· wearing</span>` : ""}</b><small>${R.esc([B && B.name, F && F.name, Tt && "“" + Tt.name + "”"].filter(Boolean).join(" · "))}</small></div>
        <div style="display:flex;flex-direction:column;gap:5px"><button class="rl-btn" data-a="wear" data-k="${i}"${on ? " disabled" : ""}>Wear</button><button class="rl-btn ghost" data-a="save" data-k="${i}" style="padding:6px 10px;font-size:11.5px">Replace</button><button class="rl-btn ghost" data-a="clear" data-k="${i}" style="padding:6px 10px;font-size:11.5px">Clear</button></div></div></div>`; }).join(""); }
  function cmpHTML(p) { const w = W(), list = w.all(p).filter(x => x.slot === cmpSlot); if (!cmpA || !list.find(x => x.id === cmpA)) cmpA = w.eq(p, cmpSlot); if (!cmpB || !list.find(x => x.id === cmpB) || cmpB === cmpA) cmpB = (list.find(x => x.id !== cmpA) || {}).id;
    const opt = sel => list.map(x => `<option value="${R.esc(x.id)}"${x.id === sel ? " selected" : ""}>${R.esc(x.name)}${w.owns(p, x) ? "" : " (not yet)"}</option>`).join("");
    const side = (id, k) => { const x = w.find(p, id); if (!x) return ""; const c = chip(p, x), deed = x.deed ? x.deed(p) : null;
      return `<div class="lk-side"><select data-sel="${k}">${opt(id)}</select><div class="lk-vis">${c.vis}</div><b>${R.esc(x.name)}</b><small>${R.esc(x.how || "")}</small>
        ${c.own ? `<small style="color:#9fe07a;font-weight:800">✔ Yours</small>` : deed ? `<div class="rl-bar" style="margin-top:6px"><i style="width:${Math.min(100, deed[0] / deed[1] * 100)}%"></i></div><small>${R.fmt(Math.min(deed[0], deed[1]))} / ${R.fmt(deed[1])}</small>` : `<small style="opacity:.7">Not earned yet</small>`}
        ${c.own && w.eq(p, cmpSlot) !== id ? `<button class="rl-btn" data-a="equip" data-k="${R.esc(id)}" style="margin-top:6px">Wear this</button>` : ""}</div>`; };
    return `<div class="rl-tabs">${SLOTS.map(s => `<button data-a="cslot" data-k="${s}" class="${cmpSlot === s ? "on" : ""}">${SL[s]}s</button>`).join("")}</div><div class="lk-cmp">${side(cmpA, "a")}<div class="lk-vs">vs</div>${side(cmpB, "b")}</div>`; }
  function html() { const p = R.me(); if (!p || !W()) return ""; unmount();
    return `<div class="rl-tabs">${[["show", "The Standard"], ["looks", "Looks"], ["cmp", "Compare"]].map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>` + (tab === "looks" ? looksHTML(p) : tab === "cmp" ? cmpHTML(p) : showHTML(p)); }
  function after(b) { const p = R.me(), w = W(); if (!p || !w) return; b.querySelectorAll("canvas[data-cloth]").forEach(c => { const x = w.find(p, c.dataset.cloth); if (x && x.look) { const g = c.getContext("2d"); try { w.cloth(g, c.width, c.height, x.look); } catch (e) {} } });
    b.querySelectorAll("select[data-sel]").forEach(s => s.onchange = () => { if (s.dataset.sel === "a") cmpA = s.value; else cmpB = s.value; R.refresh(); });
    const st = b.querySelector("#lk-stage"); if (st) setTimeout(() => { const x = w.find(p, w.eq(p, "banner")); if (st.isConnected && x) mount(st, x.look); }, 60); }
  async function onClick(el) { const a = el.dataset.a, k = el.dataset.k;
    if (a === "tab") { tab = k; return R.refresh(); } if (a === "cslot") { cmpSlot = k; cmpA = cmpB = null; return R.refresh(); }
    if (a === "wd") { unmount(); return W().open(); }
    if (a === "equip") { const r = await R.cmd("wardrobe", { act: "equip", id: k }); if (!r.ok) return R.toast(r.err, "warn"); R.toast("Now wearing it"); return R.refresh(); }
    if (a === "save" || a === "wear" || a === "clear") { const r = await R.cmd("locker", { act: a, i: +k }); if (!r.ok) return R.toast(r.err, "warn");
      R.toast(a === "save" ? "Look saved" : a === "clear" ? "Look cleared" : r.data.skip ? `Look on (${r.data.skip} piece${r.data.skip > 1 ? "s" : ""} you no longer have were skipped)` : "Look on"); return R.refresh(); } }
  function open() { tab = "show"; R.page({ key: "locker", kick: "Your realm", title: "The Royal Locker", sub: "Your Standard in 3D, saved looks and side-by-side compare", html, onClick, after }); }
  setInterval(() => { if (V && !R.isOpen("locker")) unmount(); }, 1000);
  const css = document.createElement("style"); css.textContent = `
#rlm .lk-stage{height:min(46vh,380px);border-radius:14px;overflow:hidden;background:radial-gradient(ellipse at 50% 30%,#3a2a1a,#0f0a06 75%);border:1px solid rgba(255,194,122,.25);display:grid;place-items:center}
#rlm .lk-stage canvas{display:block;width:100%!important;height:100%!important}
#rlm .lk-wear{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0 4px}
#rlm .lk-wear>div{border:1px solid rgba(255,194,122,.22);border-radius:10px;padding:7px 8px;background:rgba(0,0,0,.25)}
#rlm .lk-wear small{display:block;font:800 10px system-ui;letter-spacing:.1em;text-transform:uppercase;color:#e9b765}
#rlm .lk-wear b{display:block;font:700 12.5px/1.25 system-ui;color:#fff1d2;margin-top:2px}
#rlm .lk-cmp{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:start}
#rlm .lk-vs{align-self:center;font:800 13px Georgia,serif;color:#e9b765;opacity:.8}
#rlm .lk-side{border:1px solid rgba(255,194,122,.25);border-radius:12px;padding:8px;background:rgba(0,0,0,.26);text-align:center;min-width:0}
#rlm .lk-side select{width:100%;background:#1b140c;color:#f3e4c4;border:1px solid rgba(255,194,122,.35);border-radius:8px;padding:6px;font:600 12px system-ui}
#rlm .lk-vis{height:84px;display:grid;place-items:center;margin:8px 0}
#rlm .lk-side b{display:block;font:800 13px/1.25 Georgia,serif;color:#fff1d2}
#rlm .lk-side small{display:block;font:500 11.5px/1.35 system-ui;opacity:.8;margin-top:3px}`;
  document.head.appendChild(css);
  R.add({ key: "locker", order: 11, icon: "🗄️", name: "Royal Locker", desc: () => { const p = R.me(), L = (p && p.wd && p.wd.looks || []).filter(Boolean).length; return L ? `${L} saved look${L > 1 ? "s" : ""}` : "Your Standard in 3D, saved looks"; }, open });
  window.EOLOCKER = { open, mount, unmount };
})();
