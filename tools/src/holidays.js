/* Empire Origins — the festivals (v146), Empire Origins' own take on UDF's holidays.
   Midwinter Feast (Dec 15 – Jan 6), the Lantern Festival (15 days from the lunar new year), the Blossom Festival
   (Mar 20 – Apr 10) and the Night of Shades (Oct 25 – Nov 2).
   • The city dresses for each: Midwinter brings snow that settles on the ground and trees, warm lanterns along the
     eaves and a Midwinter tree with a golden sun disc before the Chieftain Hall; the Lantern Festival strings red
     lanterns and sends sky lanterns up; the Blossom Festival drifts petals; the Night of Shades brings low mist and
     ghostlights. Everything moves slowly. The world map gets the falling snow or petals near the camera.
   • A gift every day of a festival (engine action "holiday"), and keepsakes for the Royal Wardrobe on the 3rd, 7th
     and 12th day you collect (fewer days for the short festivals): a banner, a portrait frame, a title.
   The owner can preview any festival from its page. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const T = () => window.EO3;
  const DAY = 864e5;
  const LNY = { 2027: [1, 6], 2028: [0, 26], 2029: [1, 13], 2030: [1, 3], 2031: [0, 23], 2032: [1, 11], 2033: [0, 31], 2034: [1, 19] };
  const FEST = {
    mw: { name: "Midwinter Feast", icon: "❄️", short: "Midwinter", sub: "The longest night is behind us. Light the lanterns and share the feast.",
      ms: [3, 7, 12], keep: [["ban_mw", "banner", "Midwinter Pennant"], ["frm_mw", "frame", "Frost Wreath"], ["ttl_mw", "title", "Keeper of the Midwinter Fire"]] },
    ln: { name: "Lantern Festival", icon: "🏮", short: "Lanterns", sub: "A new year begins. Hang the red lanterns and let the sky lanterns rise.",
      ms: [3, 7, 11], keep: [["ban_ln", "banner", "Red Lantern Standard"], ["frm_ln", "frame", "Lantern Ring"], ["ttl_ln", "title", "Bearer of the First Lantern"]] },
    bl: { name: "Blossom Festival", icon: "🌸", short: "Blossoms", sub: "The orchards are in flower. Walk the city under the falling petals.",
      ms: [3, 7, 12], keep: [["ban_bl", "banner", "Blossom Pennant"], ["frm_bl", "frame", "Petal Crown"], ["ttl_bl", "title", "Herald of Spring"]] },
    sh: { name: "Night of Shades", icon: "🕯️", short: "Shades", sub: "The mist comes in and the ghostlights wander. Keep a candle in the window.",
      ms: [2, 5, 8], keep: [["ban_sh", "banner", "Shade Standard"], ["frm_sh", "frame", "Ghostlight Ring"], ["ttl_sh", "title", "Walker of the Shaded Night"]] }
  };
  /* -> {k, y, start, end} of the festival running at t (UTC), or null */
  function festAt(t) { const d = new Date(t), y = d.getUTCFullYear(), at = (yy, m, dd) => Date.UTC(yy, m, dd);
    const win = (k, yy, a, b) => (t >= a && t < b) ? { k, y: yy, start: a, end: b } : null;
    return win("mw", y, at(y, 11, 15), at(y + 1, 0, 7)) || win("mw", y - 1, at(y - 1, 11, 15), at(y, 0, 7))
      || (LNY[y] ? win("ln", y, at(y, LNY[y][0], LNY[y][1]), at(y, LNY[y][0], LNY[y][1]) + 15 * DAY) : null)
      || win("bl", y, at(y, 2, 20), at(y, 3, 11)) || win("sh", y, at(y, 9, 25), at(y, 10, 3)); }
  const OWNER = () => { const m = R.me(); return !!m && (m.name === "IH IY IP E" || (() => { try { return localStorage.getItem("eo.owner") === "1"; } catch (e) { return false; } })()); };
  let prev = null; /* owner preview: festival key */
  const nowT = () => Date.now();
  function fest() { if (prev) { const t = nowT(); return { k: prev, y: new Date(t).getUTCFullYear(), start: t - 2 * DAY, end: t + 9 * DAY, preview: true }; } return festAt(nowT()); }
  R.fest = fest; R.FEST = FEST;

  /* ---------- the gift (engine action) ---------- */
  function giftRw(era, day) { const n = 300 * (era + 1); const rw = { res: { food: n, wood: n, stone: Math.round(n * .8) }, gems: 5 };
    if (era >= 4) rw.res.metal = Math.round(n * .5); rw.items = day % 2 ? { speed_5m: 2 } : { speed_march: 1 }; return rw; }
  R.defOp("holiday", (eng, p, c) => { const t = R.engNow(eng), F = c.prev && OWNER() && FEST[c.prev] ? { k: c.prev, y: new Date(t).getUTCFullYear() } : festAt(t);
    if (!F) return { ok: false, err: "No festival today" };
    const key = F.k + F.y, H = p.hol && p.hol.key === key ? p.hol : (p.hol = { key, days: [] }), d = R.day(t);
    if (c.act !== "gift") return { ok: false, err: "Unknown" };
    if (H.days.includes(d)) return { ok: false, err: "Today's gift is already open" };
    H.days.push(d); const n = H.days.length, rw = giftRw(R.eraIx(p), n); R.give(eng, p, rw);
    const def = FEST[F.k], got = []; p.wd = p.wd || {}; p.wd.own = p.wd.own || {};
    def.ms.forEach((m, i) => { if (n >= m && !p.wd.own[def.keep[i][0]]) { p.wd.own[def.keep[i][0]] = t; got.push(def.keep[i]); } });
    return { ok: true, data: { n, rw, got } }; });
  function giftReady() { const F = fest(), p = R.me(); if (!F || !p) return false; const H = p.hol && p.hol.key === F.k + F.y ? p.hol : { days: [] }; return !H.days.includes(R.day(nowT())); }

  /* ---------- the page ---------- */
  function page() { R.page({ key: "fest", kick: "Festival", html: pageHTML, onClick, get title() { const F = fest(); return F ? FEST[F.k].name : "Festivals"; }, get sub() { const F = fest(); return F ? FEST[F.k].sub : "The next festival will come with the seasons."; } }); }
  function pageHTML() { const F = fest(), p = R.me() || {};
    const list = `<div class="rl-sec">The year's festivals</div>${Object.entries(FEST).map(([k, f]) => `<div class="rl-card rl-row"><div class="rl-ic">${f.icon}</div><div class="rl-grow"><b>${f.name}</b><small>${k === "mw" ? "Dec 15 – Jan 6" : k === "ln" ? "15 days from the lunar new year" : k === "bl" ? "Mar 20 – Apr 10" : "Oct 25 – Nov 2"}</small></div>${OWNER() ? `<button class="rl-btn ghost" data-a="prev" data-k="${k}">${prev === k ? "Previewing" : "Preview"}</button>` : ""}</div>`).join("")}${OWNER() && prev ? `<button class="rl-btn ghost" data-a="prev" data-k="">End preview</button>` : ""}`;
    if (!F) return `<p class="rl-note">No festival is running right now.</p>${list}`;
    const def = FEST[F.k], H = p.hol && p.hol.key === F.k + F.y ? p.hol : { days: [] }, n = H.days.length, ready = !H.days.includes(R.day(nowT())), left = Math.max(0, F.end - nowT());
    const rw = giftRw(R.eraIx(p), n + 1), own = (p.wd && p.wd.own) || {};
    const keeps = def.keep.map(([id, kind, nm], i) => `<div class="rl-card rl-row"><div class="rl-ic">${kind === "banner" ? "🚩" : kind === "frame" ? "🖼️" : "📜"}</div><div class="rl-grow"><b>${R.esc(nm)}</b><small>${kind === "title" ? "Title" : kind === "banner" ? "Banner for your city" : "Portrait frame"} · collect ${def.ms[i]} gifts</small></div><b style="flex:none">${own[id] ? "✓" : `${Math.min(n, def.ms[i])}/${def.ms[i]}`}</b></div>`).join("");
    return `<div class="rl-card" style="text-align:center;padding:16px 12px"><div style="font-size:46px;line-height:1">${def.icon}</div>
      <b style="display:block;margin-top:6px;font:800 16px system-ui;color:#fff1d2">${ready ? "Today's gift is waiting" : "Today's gift is open"}</b>
      <small style="display:block;opacity:.75;margin:4px 0 10px">${R.esc(R.rwText(rw))}</small>
      <button class="rl-btn" data-a="gift" ${ready ? "" : "disabled"}>${ready ? "Open the gift" : "Come back tomorrow"}</button>
      <small style="display:block;opacity:.65;margin-top:8px">${n} gift${n === 1 ? "" : "s"} collected · ends in ${Math.ceil(left / DAY)} day${Math.ceil(left / DAY) === 1 ? "" : "s"}${F.preview ? " · preview" : ""}</small></div>
      <div class="rl-sec">Keepsakes for the Royal Wardrobe</div>${keeps}${list}`; }
  async function onClick(el) { const a = el.dataset.a;
    if (a === "prev") { prev = el.dataset.k || null; dress(true); R.refresh(); return; }
    if (a === "gift") { el.disabled = true; const r = await R.cmd("holiday", { act: "gift", prev: prev || undefined });
      if (r && r.ok) { R.toast(`${FEST[fest().k].icon} ${R.rwText(r.data.rw)}`); R.sfx("chest"); for (const g of r.data.got) setTimeout(() => R.toast(`New keepsake: ${g[2]}`), 900); try { window.EOCONFETTI && EOCONFETTI.burst && EOCONFETTI.burst(); } catch (e) {} }
      else R.toast(r && r.err || "Try again", "bad"); R.refresh(); } }
  R.add({ key: "fest", order: 5, icon: "🎁", name: "Festivals", on: () => true,
    desc: () => { const F = fest(); return F ? FEST[F.k].name + (giftReady() ? " · gift waiting" : "") : "The year's festivals"; },
    badge: () => giftReady() ? 1 : 0, open: page });

  /* ---------- the city dressed ---------- */
  const tex = {};
  function canvasTex(key, w, h, draw) { if (tex[key]) return tex[key]; const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new (T().CanvasTexture)(c); t.encoding = 3001; t.needsUpdate = true; return tex[key] = t; }
  /* a soft six-armed flake, a petal, a glow */
  const flakeTex = () => canvasTex("flake", 64, 64, (g, w) => { const c = w / 2; const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.35, "rgba(240,248,255,.85)"); gr.addColorStop(1, "rgba(220,235,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 2.2; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * c * .8, c + Math.sin(a) * c * .8); g.stroke(); } });
  const petalTex = () => canvasTex("petal", 64, 64, (g, w) => { g.translate(w / 2, w / 2); g.rotate(.5); const gr = g.createLinearGradient(-20, 0, 20, 0); gr.addColorStop(0, "#ffd6e6"); gr.addColorStop(.6, "#ff9cc2"); gr.addColorStop(1, "#f37aa8"); g.fillStyle = gr;
    g.beginPath(); g.ellipse(0, 0, 24, 12, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(190,60,110,.45)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(0, 3, 22, 0); g.stroke(); });
  const glowTex = () => canvasTex("glow", 64, 64, (g, w) => { const c = w / 2, gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.25, "rgba(255,240,200,.75)"); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const needleTex = () => canvasTex("needle", 128, 128, (g, w) => { g.fillStyle = "#16361d"; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const x = Math.random() * w, y = Math.random() * w, l = 6 + Math.random() * 10, a = Math.PI / 2 + (Math.random() - .5) * 1.2;
      g.strokeStyle = `hsl(${118 + Math.random() * 22},${30 + Math.random() * 20}%,${10 + Math.random() * 16}%)`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 70; i++) { g.fillStyle = "rgba(245,250,255,.55)"; g.beginPath(); g.arc(Math.random() * w, Math.random() * w, 1 + Math.random() * 2.5, 0, 7); g.fill(); } });

  /* falling flakes or petals around a view's focus: slow, swaying, wrapped in a box */
  function Fall(view, kind, n, box) { const E = T(), geo = new E.BufferGeometry(), pos = new Float32Array(n * 3), ph = new Float32Array(n), sp = new Float32Array(n);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * box; pos[i * 3 + 1] = Math.random() * box * .55; pos[i * 3 + 2] = (Math.random() - .5) * box; ph[i] = Math.random() * 6.28; sp[i] = .6 + Math.random() * .7; }
    geo.setAttribute("position", new E.BufferAttribute(pos, 3));
    const mat = new E.PointsMaterial({ map: kind === "petal" ? petalTex() : flakeTex(), size: kind === "petal" ? box * .011 : box * .008, transparent: true, depthWrite: false, opacity: kind === "petal" ? .95 : .9, sizeAttenuation: true, color: 0xffffff, fog: true });
    const pts = new E.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; pts.name = "eo-fall"; view.scene.add(pts);
    let last = performance.now();
    return { pts, tick(now) { const dt = Math.min(.1, (now - last) / 1000); last = now; const tg = view.controls && view.controls.target || { x: 0, y: 0, z: 0 }; pts.position.set(tg.x, (tg.y || 0) - box * .05, tg.z);
        const fallV = kind === "petal" ? box * .012 : box * .016, sway = kind === "petal" ? box * .008 : box * .004, t = now / 1000;
        for (let i = 0; i < n; i++) { const j = i * 3; pos[j + 1] -= fallV * sp[i] * dt; pos[j] += Math.sin(t * .6 + ph[i]) * sway * dt; pos[j + 2] += Math.cos(t * .45 + ph[i]) * sway * .7 * dt;
          if (pos[j + 1] < 0) { pos[j + 1] += box * .55; pos[j] = (Math.random() - .5) * box; pos[j + 2] = (Math.random() - .5) * box; } }
        geo.attributes.position.needsUpdate = true; },
      dispose() { view.scene.remove(pts); geo.dispose(); mat.dispose(); } }; }

  /* snow settling on everything that faces up: a shader tweak on the ground and tree materials, faded by uSnow */
  const SNOW = { value: 0 }, snowMats = new Set();
  function snowify(mat) { if (!mat || snowMats.has(mat) || !mat.isMeshStandardMaterial) return; snowMats.add(mat); const prevC = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => { if (prevC) prevC.call(mat, sh, r); sh.uniforms.uSnow = SNOW;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSnowP;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ vec4 sp = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nsp = instanceMatrix * sp;\n#endif\nvSnowP = (modelMatrix * sp).xyz; }");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform float uSnow; varying vec3 vSnowP;
float sHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sHash(i), sHash(i + vec2(1, 0)), f.x), mix(sHash(i + vec2(0, 1)), sHash(i + vec2(1, 1)), f.x), f.y); }`)
        .replace("#include <lights_physical_fragment>", `{ vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float upn = dot(normal, upV);
  float nz = sNoise(vSnowP.xz * .35) * .6 + sNoise(vSnowP.xz * 1.7) * .3 + sNoise(vSnowP.xz * 6.0) * .1;
  float cover = uSnow * smoothstep(.55, .9, upn) * smoothstep(.42, .62, nz);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .89, .95) * (.9 + .1 * nz), cover); roughnessFactor = mix(roughnessFactor, .85, cover); }
#include <lights_physical_fragment>`); };
    mat.customProgramCacheKey = () => "eosnow"; mat.needsUpdate = true; }

  /* warm lanterns along the eaves of every built building, twinkling slowly */
  function Lights(view, cols) { const E = T(), out = [], plots = view.plots ? [...view.plots.values()] : [];
    for (const p of plots) { const g = p.root; if (!g || !(p.level > 0)) continue; const b = new E.Box3().setFromObject(g); if (!isFinite(b.max.y)) continue;
      const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, rx = (b.max.x - b.min.x) / 2 * .92, rz = (b.max.z - b.min.z) / 2 * .92, y = b.min.y + (b.max.y - b.min.y) * .62, n = Math.max(10, Math.round((rx + rz) * 2.2));
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push([cx + Math.cos(a) * rx, y + Math.sin(a * 3) * .12, cz + Math.sin(a) * rz]); } }
    if (!out.length) return null;
    const geo = new E.SphereGeometry(.16, 8, 6), mat = new E.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), m = new E.InstancedMesh(geo, mat, out.length); m.name = "eo-lights";
    const M = new E.Matrix4(), C = new E.Color(), base = [], ph = []; out.forEach((q, i) => { M.makeTranslation(q[0], q[1], q[2]); m.setMatrixAt(i, M); base.push(cols[i % cols.length]); ph.push(Math.random() * 6.28); C.setHex(base[i]); m.setColorAt(i, C); });
    view.scene.add(m); return { m, tick(now) { const t = now / 1000; for (let i = 0; i < base.length; i++) { const k = .72 + .28 * Math.sin(t * (.5 + (i % 5) * .08) + ph[i]); C.setHex(base[i]).multiplyScalar(1.4 * k); m.setColorAt(i, C); } m.instanceColor.needsUpdate = true; },
      dispose() { view.scene.remove(m); geo.dispose(); mat.dispose(); } }; }

  /* the Midwinter tree before the Chieftain Hall, lanterns in its branches and a golden sun disc on top */
  function Tree(view) { const E = T(), g = new E.Group(); g.name = "eo-mwtree"; const mat = new E.MeshStandardMaterial({ map: needleTex(), roughness: .95, metalness: 0, color: 0x5d8f62, envMapIntensity: .15 });
    const tiers = [[3.2, 3.4, 1.2], [2.6, 3.0, 3.3], [2.0, 2.6, 5.2], [1.4, 2.2, 6.9], [.8, 1.8, 8.3]];
    for (const [r, h, y] of tiers) { const c = new E.Mesh(new E.ConeGeometry(r, h, 18, 1, true), mat); c.position.y = y; g.add(c); }
    const trunk = new E.Mesh(new E.CylinderGeometry(.35, .45, 1.4, 10), new E.MeshStandardMaterial({ color: 0x5a3a22, roughness: 1 })); trunk.position.y = .6; g.add(trunk);
    const orn = [], cols = [0xffc65a, 0xff7a4a, 0xffe6a0, 0xff9a3a], og = new E.SphereGeometry(.17, 10, 8), om = new E.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), O = new E.InstancedMesh(og, om, 46), M = new E.Matrix4(), C = new E.Color();
    for (let i = 0; i < 46; i++) { const y = 1.4 + Math.random() * 7.2, r = (9.4 - y) / 9.4 * 3.1 + .05, a = Math.random() * 6.28; M.makeTranslation(Math.cos(a) * r, y, Math.sin(a) * r); O.setMatrixAt(i, M); C.setHex(cols[i % 4]); O.setColorAt(i, C); orn.push([cols[i % 4], Math.random() * 6.28]); }
    g.add(O);
    const sun = new E.Mesh(new E.CylinderGeometry(.62, .62, .14, 24), new E.MeshStandardMaterial({ color: 0xffcf5a, emissive: 0xffa82a, emissiveIntensity: 1.3, metalness: .6, roughness: .35 })); sun.rotation.x = Math.PI / 2; sun.position.y = 9.75; g.add(sun);
    const rays = new E.Mesh(new E.RingGeometry(.7, 1.05, 24, 1), new E.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .55, side: 2, toneMapped: false })); rays.position.y = 9.75; g.add(rays);
    const gg = new E.BufferGeometry(); gg.setAttribute("position", new E.BufferAttribute(new Float32Array([0, 9.75, 0]), 3));
    const glow = new E.Points(gg, new E.PointsMaterial({ map: glowTex(), color: 0xffc070, size: 4.4, transparent: true, opacity: .55, depthWrite: false, blending: 2, sizeAttenuation: true })); g.add(glow);
    /* stand it on the ground just in front of the hall */
    let x = 0, z = 25; try { const hall = view.plots && view.plots.get("command"); if (hall && hall.root) { const b = new E.Box3().setFromObject(hall.root); z = b.max.z + 10; x = (b.min.x + b.max.x) / 2 + 3; } } catch (e) {}
    let y = 0; try { const hit = new E.Raycaster(new E.Vector3(x, 120, z), new E.Vector3(0, -1, 0)).intersectObject(view.ground); if (hit[0]) y = hit[0].point.y; } catch (e) {}
    g.position.set(x, y, z); g.scale.setScalar(.82); view.scene.add(g);
    return { g, tick(now) { const t = now / 1000; for (let i = 0; i < orn.length; i++) { C.setHex(orn[i][0]).multiplyScalar(1.1 + .35 * Math.sin(t * .7 + orn[i][1])); O.setColorAt(i, C); } O.instanceColor.needsUpdate = true; rays.rotation.z = t * .05; glow.material.opacity = .45 + .1 * Math.sin(t * .5); },
      dispose() { view.scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } }; }

  /* red lanterns rising slowly into the sky (Lantern Festival) / ghostlights wandering low (Night of Shades) */
  function Drifters(view, kind) { const E = T(), sky = kind === "sky", n = sky ? 26 : 18, pos = new Float32Array(n * 3), colA = new Float32Array(n * 3), out = [], base = new E.Color(sky ? 0xff7a3a : 0x9fd8ff);
    for (let i = 0; i < n; i++) out.push({ x: (Math.random() - .5) * 90, z: (Math.random() - .5) * 90, y: Math.random() * (sky ? 45 : 4) + 1, ph: Math.random() * 6.28, v: .5 + Math.random() * .5 });
    const geo = new E.BufferGeometry(); geo.setAttribute("position", new E.BufferAttribute(pos, 3)); geo.setAttribute("color", new E.BufferAttribute(colA, 3));
    const mat = new E.PointsMaterial({ map: glowTex(), size: sky ? 1.9 : 1.5, vertexColors: true, transparent: true, depthWrite: false, blending: 2, sizeAttenuation: true });
    const pts = new E.Points(geo, mat); pts.frustumCulled = false; pts.name = "eo-drift"; view.scene.add(pts); let last = performance.now();
    return { tick(now) { const dt = Math.min(.1, (now - last) / 1000), t = now / 1000; last = now; out.forEach((d, i) => { let k;
          if (sky) { d.y += d.v * 1.1 * dt; if (d.y > 55) { d.y = 1; d.x = (Math.random() - .5) * 90; d.z = (Math.random() - .5) * 90; } pos[i * 3] = d.x + Math.sin(t * .3 + d.ph) * 1.5; pos[i * 3 + 1] = d.y; pos[i * 3 + 2] = d.z; k = Math.min(1, (55 - d.y) / 12, d.y / 3); }
          else { pos[i * 3] = d.x + Math.sin(t * .2 + d.ph) * 5; pos[i * 3 + 1] = 1.4 + Math.sin(t * .5 + d.ph) * .6; pos[i * 3 + 2] = d.z + Math.cos(t * .17 + d.ph) * 5; k = .45 + .35 * Math.sin(t * .6 + d.ph); }
          colA[i * 3] = base.r * k; colA[i * 3 + 1] = base.g * k; colA[i * 3 + 2] = base.b * k; }); geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; },
      dispose() { view.scene.remove(pts); geo.dispose(); mat.dispose(); } }; }

  /* ---------- keeping the dress in step with the festival ---------- */
  let dressed = null, mapFall = null;
  function undress() { if (!dressed) return; for (const x of dressed.parts) try { x.dispose(); } catch (e) {} dressed = null; }
  function dress(force) { const v = ef && ef.base; if (!v || !v.scene) return; const F = fest(), k = F ? F.k : null, lv = v.plots ? [...v.plots.values()].map(p => p.level || 0).join("") : "";
    if (!force && dressed && dressed.k === k && dressed.lv === lv) return; undress(); SNOW.value = 0;
    if (mapFall) { mapFall.dispose(); mapFall = null; }
    if (!k) return; const parts = []; dressed = { k, lv, parts };
    if (k === "mw") { parts.push(Fall(v, "snow", 1100, 150)); { const tr = Tree(v); parts.push(tr); tr.g.traverse(o => { if (o.isMesh && o.material && o.material.map) snowify(o.material); }); } const L = Lights(v, [0xffc65a, 0xffe2a0, 0xff9a4a]); if (L) parts.push(L); SNOW.value = .8; for (const m of [v.ground, v.trees, v.forest]) if (m && m.material) snowify(m.material); }
    if (k === "ln") { const L = Lights(v, [0xff3a2a, 0xff6a2a, 0xffc04a]); if (L) parts.push(L); parts.push(Drifters(v, "sky")); }
    if (k === "bl") { parts.push(Fall(v, "petal", 520, 150)); const L = Lights(v, [0xffd6e6, 0xfff2c0]); if (L) parts.push(L); }
    if (k === "sh") { parts.push(Drifters(v, "ghost")); const L = Lights(v, [0xff9a3a, 0xb0e0ff]); if (L) parts.push(L); }
  }
  function mapDress() { const m = ef && ef.map, F = fest(); if (!m || !m.scene) return; const want = F && (F.k === "mw" || F.k === "bl") ? F.k : null;
    if (mapFall && mapFall.k !== want) { mapFall.dispose(); mapFall = null; } if (want && !mapFall) { mapFall = Fall(m, want === "mw" ? "snow" : "petal", 700, 46); mapFall.k = want; } }
  (function loop(now) { try { if (window.ef && ef.engine && ef.base) { const v = ef.engine.view; if (v === ef.base) { if (!dressed || Math.random() < .01) dress(); if (dressed) for (const x of dressed.parts) x.tick(now); }
        else if (v === ef.map) { mapDress(); if (mapFall) mapFall.tick(now); } } } catch (e) { if (!window.__holErr) { window.__holErr = 1; console.warn("festivals", e); } } requestAnimationFrame(loop); })(performance.now());
  window.EOFEST = { festAt, fest, FEST, dress, preview: k => { prev = k || null; dress(true); }, snow: SNOW };
})();
