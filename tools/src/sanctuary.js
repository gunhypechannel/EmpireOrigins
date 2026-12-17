/* Empire Origins — the Beast Sanctuary (v151), EO's take on UDF's sanctuary.
   When your army brings down one of the wild beasts (wolves, sabretooths, mammoths, spiders, basilisks, golems, drakes),
   sometimes young ones are left behind: the first of each kind always, then one hunt in four. They come home to a paddock
   beside your city. Feed them and play with them to raise their bond; a happy beast gives a small bonus to your empire.
   Beasts never leave or come to harm: a neglected one just sulks until you visit. Hooks (p151): EOSANCT.post after a beast
   fight, EOSANCT.mods in the hero-bonus sum, ef.mkBeast for the same sculpted rigs as the map. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const SP = {
    wolf: { n: "Wolf Pups", ic: "🐺", mod: "march.speed", k: .55, names: ["Ash", "Bramble", "Sooty", "Fern", "Howl", "Pebble"] },
    sabre: { n: "Sabretooth Cub", ic: "🐯", mod: "atk.mounted", k: .5, names: ["Fang", "Sunny", "Tawny", "Rumble", "Saffron", "Biscuit"] },
    mammoth: { n: "Mammoth Calf", ic: "🦣", mod: "gather.speed", k: .42, names: ["Tusk", "Woolly", "Mossy", "Boulder", "Hazel", "Trundle"] },
    spider: { n: "Cave Spiderling", ic: "🕷️", mod: "craft.speed", k: .5, names: ["Twitch", "Lace", "Inky", "Dot", "Spindle", "Velvet"] },
    basilisk: { n: "Basilisk Hatchling", ic: "🐍", mod: "hp.all", k: .55, names: ["Reed", "Mire", "Glint", "Coil", "Puddle", "Sage"] },
    golem: { n: "Pebble Golem", ic: "🪨", mod: "wall.def", k: .45, names: ["Cobble", "Flint", "Gravel", "Slate", "Rubble", "Quartz"] },
    drake: { n: "Drake Hatchling", ic: "🐉", mod: "atk.ranged", k: .45, names: ["Cinder", "Ember", "Scorch", "Smokey", "Kindle", "Blaze"] } };
  const H = 36e5, FEED_CD = 2 * H, PLAY_CD = 4 * H, XPA = 10;
  const cap = p => Math.min(8, 3 + Math.floor(((p.prog && p.prog.level) || 1) / 10));
  const bondLv = b => Math.min(10, 1 + Math.floor(Math.sqrt((b.xp || 0) / XPA)));
  const nextXp = L => L >= 10 ? null : L * L * XPA;
  /* mood: 0..100 from how long since the last meal and the last play */
  function mood(b, t) { const hf = (t - (b.fed || b.born)) / H, hp = (t - (b.play || b.born)) / H; return Math.max(0, Math.min(100, Math.round(100 - Math.max(0, hf - 3) * 4 - Math.max(0, hp - 5) * 3))); }
  const MOODS = [[70, "Happy", "#9fe07a", "😊"], [40, "Content", "#e8d48a", "🙂"], [15, "Restless", "#f0a860", "😕"], [-1, "Sulking", "#c98a8a", "😞"]];
  const moodOf = m => MOODS.find(x => m > x[0]);
  const bonusOf = (b, t) => { const m = mood(b, t), L = bondLv(b); return (m > 70 ? 1 : m > 40 ? .5 : 0) * .004 * L; };
  const food = p => 150 * (R.eraIx(p) + 1);
  const pickName = (sp, p, salt) => { const L = SP[sp].names, used = new Set((p.sanct && p.sanct.b || []).map(x => x.name)); for (let i = 0; i < L.length; i++) { const n = L[(salt + i) % L.length]; if (!used.has(n)) return n; } return L[salt % L.length]; };
  const S0 = p => (p.sanct = p.sanct || { b: [], seen: {}, found: 0 });

  window.EOSANCT = {
    /* after a beast fight: maybe a young one is found */
    post(def, res, p, rep, eng) { try { if (!def || !SP[def.id] || !res || !res.defeated || !p || !p.id) return; const S = S0(p), first = !S.seen[def.id];
      S.seen[def.id] = (S.seen[def.id] || 0) + 1; if (!first && Math.random() >= .25) return;
      if (S.b.length >= cap(p)) { S.missed = (S.missed || 0) + 1; return; }
      const t = typeof eng.now === "number" ? eng.now : Date.now(), uid = "bs_" + t.toString(36) + Math.floor(Math.random() * 1e4).toString(36);
      S.b.push({ uid, sp: def.id, name: pickName(def.id, p, S.found), born: t, fed: t, play: t, xp: 0 }); S.found++; S.fresh = uid;
      try { eng.g.notice(p.id, "good", `Your hunters found ${SP[def.id].n.toLowerCase()} left behind and brought them home to the Sanctuary`); } catch (e) {} } catch (e) { console.warn("sanct", e); } },
    /* the best happy beast of each kind adds its bonus */
    mods(p, add) { try { const S = p && p.sanct; if (!S || !S.b.length) return; const t = Date.now(), best = {};
      for (const b of S.b) { const v = bonusOf(b, t); if (v > (best[b.sp] || 0)) best[b.sp] = v; }
      const o = {}; for (const k in best) if (best[k] > 0) o[SP[k].mod] = (o[SP[k].mod] || 0) + best[k]; add(o); } catch (e) {} },
    SP
  };
  R.defOp("sanct", (eng, p, c) => { const t = R.engNow(eng), S = S0(p), b = S.b.find(x => x.uid === c.uid);
    if (c.act === "seen") { delete S.fresh; return { ok: true, data: {} }; }
    if (!b) return { ok: false, err: "No such beast" };
    if (c.act === "feed") { if (t - (b.fed || 0) < FEED_CD) return { ok: false, err: `${b.name} isn't hungry yet` }; const f = food(p); if ((p.res.food || 0) < f) return { ok: false, err: `Needs ${R.fmt(f)} food` };
      p.res.food -= f; b.fed = t; b.xp = (b.xp || 0) + XPA; return { ok: true, data: { L: bondLv(b) } }; }
    if (c.act === "play") { if (t - (b.play || 0) < PLAY_CD) return { ok: false, err: `${b.name} is resting` }; b.play = t; b.xp = (b.xp || 0) + XPA; return { ok: true, data: { L: bondLv(b) } }; }
    if (c.act === "name") { const L = SP[b.sp].names, i = L.indexOf(b.name); b.name = L[(i + 1) % L.length]; return { ok: true, data: { name: b.name } }; }
    return { ok: false, err: "Unknown action" }; });

  /* ---------- the paddock in the city ---------- */
  const PAD = { x: 13, z: 41, r: 5.5 };
  let pen = null, beasts = new Map(), lastSig = "";
  function tex(draw, w = 128, h = 128) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const E = window.EO3, t = new E.CanvasTexture(c); t.encoding = 3001; t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return t; }
  const woodTex = () => tex((g, w, h) => { g.fillStyle = "#6b4a2c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${40 + Math.random() * 40},${25 + Math.random() * 20},10,${.25 + Math.random() * .3})`; g.lineWidth = 1 + Math.random() * 2; const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, h * .3, x - 4, h * .6, x + Math.random() * 6 - 3, h); g.stroke(); } });
  const strawTex = () => tex((g, w, h) => { g.fillStyle = "#8d7a44"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const a = Math.random() * Math.PI, l = 4 + Math.random() * 10, x = Math.random() * w, y = Math.random() * h; g.strokeStyle = `hsla(${40 + Math.random() * 12},${35 + Math.random() * 25}%,${30 + Math.random() * 30}%,.8)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, 256, 256);
  /* trampled straw and earth, fading out at the edge so it sits in the meadow */
  const floorTex = () => tex((g, w, h) => { g.fillStyle = "#5e4a2c"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, r = 6 + Math.random() * 26; g.fillStyle = `rgba(${70 + Math.random() * 40},${55 + Math.random() * 30},${30 + Math.random() * 20},.35)`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (let i = 0; i < 2600; i++) { const a = Math.random() * Math.PI, l = 5 + Math.random() * 12, x = Math.random() * w, y = Math.random() * h; g.strokeStyle = `hsla(${36 + Math.random() * 14},${30 + Math.random() * 30}%,${24 + Math.random() * 34}%,.85)`; g.lineWidth = 1 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.globalCompositeOperation = "destination-in"; const rg = g.createRadialGradient(w / 2, h / 2, w * .3, w / 2, h / 2, w * .5); rg.addColorStop(0, "rgba(0,0,0,.95)"); rg.addColorStop(.75, "rgba(0,0,0,.6)"); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, w, h); }, 512, 512);
  function groundY(x, z) { try { const v = ef.base, E = window.EO3, rc = new E.Raycaster(new E.Vector3(x, 60, z), new E.Vector3(0, -1, 0)); const h = rc.intersectObject(v.ground, false)[0]; return h ? h.point.y : 0; } catch (e) { return 0; } }
  function buildPen() { const v = ef.base, E = window.EO3; if (!v || !v.scene || !E) return null; const g = new E.Group(); g.name = "eo-sanct";
    const y0 = groundY(PAD.x, PAD.z), wt = woodTex(), wm = new E.MeshStandardMaterial({ map: wt, roughness: .92, metalness: 0 });
    const floor = new E.Mesh(new E.CircleGeometry(PAD.r + .6, 48), new E.MeshStandardMaterial({ map: floorTex(), roughness: 1, metalness: 0, transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(PAD.x, y0 + .06, PAD.z); floor.receiveShadow = true; g.add(floor);
    const N = 18, gate = [0]; /* gap facing the city */
    const ang = Math.atan2(-PAD.z, -PAD.x);
    for (let i = 0; i < N; i++) { const a = ang + (i + .5) / N * Math.PI * 2 - Math.PI / N * 1.5, x = PAD.x + Math.cos(a) * PAD.r, z = PAD.z + Math.sin(a) * PAD.r;
      const post = new E.Mesh(new E.CylinderGeometry(.13, .16, 1.5, 6), wm); post.position.set(x, groundY(x, z) + .7, z); post.castShadow = true; g.add(post);
      if (gate.includes(i)) continue; const a2 = ang + (i + 1.5) / N * Math.PI * 2 - Math.PI / N * 1.5, x2 = PAD.x + Math.cos(a2) * PAD.r, z2 = PAD.z + Math.sin(a2) * PAD.r, L = Math.hypot(x2 - x, z2 - z);
      for (const hy of [.55, 1.05]) { const rail = new E.Mesh(new E.BoxGeometry(L, .09, .07), wm); rail.position.set((x + x2) / 2, groundY((x + x2) / 2, (z + z2) / 2) + hy, (z + z2) / 2); rail.rotation.y = -Math.atan2(z2 - z, x2 - x); rail.castShadow = true; g.add(rail); } }
    /* a trough and two hay bales */
    const tr = new E.Mesh(new E.BoxGeometry(2.2, .45, .7), wm); tr.position.set(PAD.x + 2.9, y0 + .25, PAD.z - 2.4); tr.rotation.y = .6; tr.castShadow = true; g.add(tr);
    const wat = new E.Mesh(new E.PlaneGeometry(2, .5), new E.MeshStandardMaterial({ map: tex((g, w, h) => { g.fillStyle = "#24465a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${120 + Math.random() * 80},${170 + Math.random() * 60},${190 + Math.random() * 50},${.15 + Math.random() * .25})`; g.lineWidth = 1; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.arc(x, y, 3 + Math.random() * 10, 0, Math.PI * (.3 + Math.random() * .6)); g.stroke(); } }), roughness: .15, metalness: .1 })); wat.rotation.x = -Math.PI / 2; wat.position.set(0, .23, 0); tr.add(wat); wat.rotation.z = 0;
    const hm = new E.MeshStandardMaterial({ map: strawTex(), color: 0x9a8656, roughness: 1 });
    [[-3.8, 2.8, .3], [-2.6, 4, 1.2]].forEach(([dx, dz, r]) => { const h = new E.Mesh(new E.CylinderGeometry(.7, .7, 1.1, 14), hm); h.rotation.z = Math.PI / 2; h.rotation.y = r; h.position.set(PAD.x + dx * PAD.r / 7, y0 + .7, PAD.z + dz * PAD.r / 7); h.castShadow = true; g.add(h); });
    v.scene.add(g); return g; }
  /* clear trees, grass and flowers from inside the paddock (scenery is instanced; a zero scale hides one) */
  const cleared = new WeakSet();
  function clearScenery() { const v = ef.base, E = window.EO3; if (!v || !v.scene || !E) return; const M = new E.Matrix4(), P = new E.Vector3(), Z = new E.Matrix4().makeScale(0, 0, 0);
    v.scene.traverse(o => { if (!o.isInstancedMesh || cleared.has(o) || (o.name && o.name.startsWith("eo-")) || o.count < 2) return; cleared.add(o); let n = 0;
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); P.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld); if (Math.hypot(P.x - PAD.x, P.z - PAD.z) < PAD.r + .9) { o.setMatrixAt(i, Z); n++; } }
      if (n) o.instanceMatrix.needsUpdate = true; }); }
  /* each beast idles, turns slowly and now and then takes a few unhurried steps */
  function spot(i, n) { const a = i / Math.max(1, n) * Math.PI * 2 + .4, r = n > 1 ? PAD.r * .5 : 0; return [PAD.x + Math.cos(a) * r, PAD.z + Math.sin(a) * r]; }
  function sync() { const p = R.me(), v = ef.base; if (!p || !v || !v.scene) return; const list = (p.sanct && p.sanct.b) || [], sig = list.map(b => b.uid).join(",");
    if (!list.length) { if (pen) pen.visible = false; return; } if (!pen) pen = buildPen(); if (pen) { pen.visible = true; clearScenery(); } if (sig === lastSig) return; lastSig = sig;
    for (const [k, o] of beasts) if (!list.find(b => b.uid === k)) { v.scene.remove(o.rig); beasts.delete(k); }
    list.forEach((b, i) => { if (beasts.has(b.uid)) return; const rig = ef.mkBeast(b.sp, SP[b.sp].k * .72); if (!rig) return; const [x, z] = spot(i, list.length);
      rig.position.set(x, groundY(x, z), z); rig.rotation.y = Math.random() * 6.28; rig.name = "eo-beast"; v.scene.add(rig); beasts.set(b.uid, { rig, tx: x, tz: z, ty: rig.rotation.y, wait: 2 + Math.random() * 6 }); }); }
  let last = performance.now();
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1e3); last = now; if (!beasts.size || !document.body.classList.contains("eolay-base")) return;
    for (const o of beasts.values()) { const r = o.rig; o.wait -= dt;
      if (o.wait <= 0) { const a = Math.random() * 6.28, d = Math.random() * PAD.r * .55; o.tx = PAD.x + Math.cos(a) * d; o.tz = PAD.z + Math.sin(a) * d; o.ty = Math.atan2(o.tx - r.position.x, o.tz - r.position.z); o.wait = 7 + Math.random() * 10; }
      let dy = o.ty - r.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); r.rotation.y += dy * Math.min(1, dt * .6); /* turn slowly first */
      if (Math.abs(dy) < .25) { const dx = o.tx - r.position.x, dz = o.tz - r.position.z, L = Math.hypot(dx, dz); if (L > .05) { const s = Math.min(L, dt * .45); r.position.x += dx / L * s; r.position.z += dz / L * s; r.position.y = groundY(r.position.x, r.position.z); } }
      try { r.update(dt, now / 1e3, null); } catch (e) {} } }
  requestAnimationFrame(frame); setInterval(sync, 2000);

  /* ---------- the page ---------- */
  const left = ms => { const T = Math.ceil(ms / 6e4), h = Math.floor(T / 60), m = T % 60; return h ? `${h}h ${m}m` : `${m}m`; };
  function card(b, t, p) { const sp = SP[b.sp], m = mood(b, t), M = moodOf(m), L = bondLv(b), nx = nextXp(L), prev = (L - 1) * (L - 1) * XPA, fcd = FEED_CD - (t - b.fed), pcd = PLAY_CD - (t - b.play), bon = bonusOf(b, t);
    return `<div class="rl-card sn-b${p.sanct.fresh === b.uid ? " fresh" : ""}"><div class="rl-row"><div class="rl-ic" style="width:48px;height:48px;font-size:26px">${sp.ic}</div>
      <div class="rl-grow"><div class="sn-hd"><b style="font-size:16px">${R.esc(b.name)}</b><button class="sn-nm" data-a="name" data-k="${b.uid}" title="Another name">✎ rename</button></div><small>${sp.n} · Bond ${L}${L >= 10 ? " (max)" : ""}</small></div>
      <div class="sn-mood" style="color:${M[2]}">${M[3]} ${M[1]}</div></div>
      <div class="rl-bar" style="margin-top:10px"><i style="width:${nx ? Math.round(((b.xp || 0) - prev) / (nx - prev) * 100) : 100}%"></i></div>
      <small style="display:block;opacity:.75;margin-top:6px">${bon > 0 ? `Giving +${(bon * 100).toFixed(1)}% ${R.esc((window.EOCM || {})[sp.mod] || sp.mod.replace(".", " "))}` : `Happy beasts help your empire: ${R.esc(sp.mod.replace(".", " "))}`}</small>
      <div class="sn-act"><button class="rl-btn" data-a="feed" data-k="${b.uid}"${fcd > 0 ? " disabled" : ""}>🍖 Feed${fcd > 0 ? ` · ${left(fcd)}` : ` · ${R.fmt(food(p))} food`}</button>
      <button class="rl-btn" data-a="play" data-k="${b.uid}"${pcd > 0 ? " disabled" : ""}>🪶 Play${pcd > 0 ? ` · ${left(pcd)}` : ""}</button></div></div>`; }
  function pageHTML() { const p = R.me() || {}, S = p.sanct || { b: [], seen: {} }, t = Date.now(), seen = Object.keys(SP).filter(k => S.seen && S.seen[k]);
    return `<div class="rl-card"><div class="rl-row"><div class="rl-grow"><b style="font:800 16px Georgia,serif">${S.b.length} of ${cap(p)} pens filled</b><small>Hunt wild beasts on the map: sometimes young ones are left behind, and your hunters bring them home. The first of each kind always.</small></div>${S.b.length ? `<button class="rl-btn" data-a="see">See the paddock</button>` : ""}</div>
      <div class="sn-kinds">${Object.keys(SP).map(k => `<span class="${seen.includes(k) ? "on" : ""}" title="${R.esc(SP[k].n)}">${SP[k].ic}</span>`).join("")}</div>
      ${S.missed ? `<small style="display:block;opacity:.7;margin-top:6px">${S.missed} young beast${S.missed > 1 ? "s were" : " was"} left in the wild: the pens were full. More pens open every 10 ruler levels.</small>` : ""}</div>
      ${S.b.length ? S.b.map(b => card(b, t, p)).join("") : `<div class="rl-card"><small>The paddock is empty. Defeat a wolf pack, sabretooth, mammoth herd, cave spider, basilisk, golem or drake on the map to find your first.</small></div>`}`; }
  async function onClick(el) { const a = el.dataset.a;
    if (a === "see") { R.close(); try { if (window.ef && ef.setTab) ef.setTab("base"); } catch (e) {} setTimeout(() => { try { const v = ef.base; v.controls.target.set(PAD.x, 0, PAD.z + 2); v.camera.position.set(PAD.x - 4, 19, PAD.z + 21); v.controls.update && v.controls.update(); } catch (e) {} }, 300); return; }
    if (a === "feed" || a === "play" || a === "name") { el.disabled = true; const r = await R.cmd("sanct", { act: a, uid: el.dataset.k });
      if (r && r.ok) { if (a !== "name") { R.toast(a === "feed" ? "Munch munch. Bond grows." : "A good romp. Bond grows."); R.sfx("click"); } } else R.toast(r && r.err || "Try again", "bad"); R.refresh(); } }
  function open() { R.page({ key: "sanct", kick: "Beside the city walls", title: "The Beast Sanctuary", sub: "Young beasts found on the hunt, raised at home", html: pageHTML, onClick, after: () => { const p = R.me(); if (p && p.sanct && p.sanct.fresh) setTimeout(() => R.cmd("sanct", { act: "seen" }), 2500); } }); }
  const css = document.createElement("style"); css.textContent = `#rlm .sn-b.fresh{border-color:rgba(160,230,120,.7);box-shadow:0 0 18px rgba(140,220,110,.18)}
    #rlm .sn-mood{flex:none;font-weight:800;font-size:13px}#rlm .sn-act{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}#rlm .sn-act .rl-btn{flex:1;min-width:120px}
    #rlm .sn-hd{display:flex;align-items:center;gap:8px}#rlm .sn-nm{background:none;border:0;color:inherit;opacity:.55;cursor:pointer;font-size:11px;padding:0;text-transform:none;box-shadow:none;width:auto;min-height:0}
    #rlm .sn-kinds{display:flex;gap:8px;margin-top:10px;font-size:22px}#rlm .sn-kinds span{opacity:.25;filter:grayscale(1)}#rlm .sn-kinds span.on{opacity:1;filter:none}`;
  document.head.appendChild(css);
  R.add({ key: "sanct", order: 35, icon: "🐾", name: "Beast Sanctuary", desc: () => { const p = R.me(), S = p && p.sanct; if (!S || !S.b.length) return "Raise young beasts from the hunt"; const t = Date.now(), n = S.b.filter(b => mood(b, t) <= 40).length; return n ? `${n} need${n > 1 ? "" : "s"} a visit` : `${S.b.length} beast${S.b.length > 1 ? "s" : ""}, all well`; },
    badge: () => { const p = R.me(), S = p && p.sanct; if (!S) return 0; const t = Date.now(); return S.fresh || S.b.some(b => t - b.fed >= FEED_CD && mood(b, t) <= 70) ? 1 : 0; }, open });
  window.EOSANCT.open = open; window.EOSANCT.sync = sync; window.EOSANCT.PAD = PAD;
})();
