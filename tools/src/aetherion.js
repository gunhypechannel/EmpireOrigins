/* Empire Origins — the story from the ground: the four Aetherion seasons (v175).
   Our world shares its sky with Nhalis. Everything Ultra Deep Field's commanders fight in space, our people see from the
   ground, as lights, shadows and falling stones. On UDF's own days (from Jul 15 2030, Seasons 25-28 of UDF's calendar)
   Empire Origins runs four seasons of its own in that sky:
     a1 The Season of the New Star       (UDF: The First Contamination)
     a2 The Season of the Falling Star   (UDF: The Living Station)  — everyone thought it would hit us; it hit Nhalis
     a3 The Season of the Waking Neighbour (UDF: The Planet That Awoke)
     a4 The Season of the Ring           (UDF: The First Aperture)
   Every line here was approved by the owner ("Empire Origins: the story from the ground", Dec 2026). Each season has a
   teaser and eight weekly lines (the Season Log and the hero say them), sky pictures around Nhalis that change week by
   week, things on the map (shelters and watchtowers beside the cities while the star falls, warm star-shards in the fields
   once Nhalis wakes), and a WITNESSED finale (finale.js): no titan, the camera rises until the sky is in view.
   Our people never meet the Aetherion; "Vesper Station" is the only UDF name they learn.
   The Sky Records shelf in the Royal Archives keeps what the stargazers wrote, each record opening once its season is seen.
   The sky is painted on its own canvas beside Nhalis (#eo-aeth), only when Nhalis is in view; motion is slow; nothing
   flashes, swells or pulses; every glow is grainy. */
(function () {
  "use strict";
  const E = window.EOECHO, AR = window.EOARCS; if (!E || !AR) return;
  const TAU = Math.PI * 2, DAY = 864e5, K0 = E.PRO + 21;
  const EON = ["The Season of the New Star", "The Season of the Falling Star", "The Season of the Waking Neighbour", "The Season of the Ring"];
  const UDF = ["The First Contamination", "The Living Station", "The Planet That Awoke", "The First Aperture"];
  /* ---------- the calendar: UDF's Seasons 25-28 fall on EO's seasons K0..K0+3 (same 56-day grid, same days) ---------- */
  const ix = k => { const i = k - K0; return i >= 0 && i < 4 ? i : -1; };
  const S0 = E.season, N0 = E.seaName, Y0 = E.echoName;
  E.season = t => { const s = S0(t), i = ix(s.k); if (i >= 0) { s.cyc = "a" + (i + 1); s.name = UDF[i]; s.echo = EON[i]; s.aeth = i + 1; } return s; };
  if (N0) E.seaName = k => ix(k) >= 0 ? UDF[ix(k)] : N0(k);
  if (Y0) E.echoName = k => ix(k) >= 0 ? EON[ix(k)] : Y0(k);
  /* where the sky story stands: -1 before it, 0..3 during a season (with its week), 4 after */
  function where(T) { const pv = (() => { try { return JSON.parse(localStorage.getItem("eo.arcPrev") || "null"); } catch (e) { return null; } })();
    if (pv && /^a[1-4]$/.test(pv.id)) return { i: +pv.id[1] - 1, w: pv.w, u: .6, prev: 1 };
    const st = AR.state(T); if (st && /^a[1-4]$/.test(st.id)) return { i: +st.id[1] - 1, w: st.w, u: st.u };
    const s = E.season(T); return { i: s.k >= K0 + 4 ? 4 : -1, w: 8, u: 1 }; }

  /* ---------- grainy sprites (no flat discs) ---------- */
  const SP = {};
  function sprite(key, rgb, hard) { if (SP[key]) return SP[key]; const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d"), G = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    if (hard) { G.addColorStop(0, `rgba(${rgb},1)`); G.addColorStop(.45, `rgba(${rgb},.85)`); G.addColorStop(.75, `rgba(${rgb},.3)`); G.addColorStop(1, `rgba(${rgb},0)`); } else { G.addColorStop(0, `rgba(${rgb},.85)`); G.addColorStop(.18, `rgba(${rgb},.55)`); G.addColorStop(.55, `rgba(${rgb},.12)`); G.addColorStop(1, `rgba(${rgb},0)`); } g.fillStyle = G; g.fillRect(0, 0, 96, 96);
    const d = g.getImageData(0, 0, 96, 96); let s = key.length * 7919; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] *= .62 + r() * .38; g.putImageData(d, 0, 0); return SP[key] = c; }
  const TEAL = "120,240,220", PALE = "205,255,245", DEEP = "60,190,175";
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  function glow(g, x, y, r, rgb, a, hard) { g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(sprite(rgb + (hard ? "h" : ""), rgb, hard), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
  /* branching frost lines from a point, grown to a fraction */
  function frost(g, x, y, len, frac, seed, rgb, a) { const r = rnd(seed); g.lineCap = "round";
    const br = (x0, y0, ang, L, depth) => { if (depth > 3 || L < 2) return; const n = 6, seg = L / n; let px = x0, py = y0; for (let i = 0; i < n; i++) { const t = (i + 1) / n; if (t > frac) return; ang += (r() - .5) * .5; const nx = px + Math.cos(ang) * seg, ny = py + Math.sin(ang) * seg;
        g.strokeStyle = `rgba(${rgb},${a * (1 - t * .6) * (1 - depth * .2)})`; g.lineWidth = Math.max(.8, len * .012 * (3 - depth)); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); if (r() < .38) br(nx, ny, ang + (r() < .5 ? -1 : 1) * (.5 + r() * .6), L * .45, depth + 1); px = nx; py = ny; } };
    for (let k = 0; k < 7; k++) br(x, y, k / 7 * TAU + r() * .4, len * (.7 + r() * .5), 0); }
  /* the made star: a slow wheel of light with spokes; `turn` stops when it goes still */
  function wheel(g, x, y, R, ang, a) { g.save(); g.translate(x, y); g.rotate(ang); g.lineCap = "round";
    for (const [col, k] of [[`rgba(20,70,66,${.55 * a})`, 1.9], [`rgba(${PALE},${.9 * a})`, 1]]) { g.strokeStyle = col; g.lineWidth = Math.max(1, R * .07 * k); g.beginPath(); g.ellipse(0, 0, R, R * .55, 0, 0, TAU); g.stroke();
      g.lineWidth = Math.max(.8, R * .035 * k); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t) * R, Math.sin(t) * R * .55); g.stroke(); } } g.restore(); }
  /* a textured body of light: dark-teal grain rim, bright grainy core */
  function body(g, x, y, r, a) { glow(g, x, y, r * 2.6, TEAL, .7 * a); glow(g, x, y, r * 1.3, "25,110,100", .85 * a, true); glow(g, x, y, r * 1.05, "90,225,205", a, true); glow(g, x, y, r * .6, "245,255,252", a, true); }

  /* ---------- the sky canvas, centred on Nhalis ---------- */
  let cv = null, ctx = null, lastP = 0;
  function ensure() { if (cv) return true; const st = document.getElementById("stage"); if (!st) return false; cv = document.createElement("canvas"); cv.id = "eo-aeth"; cv.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;opacity:0;z-index:1;display:none"; st.appendChild(cv); ctx = cv.getContext("2d"); return true; }
  function paint(T, now) { const N = window.EONHALIS && EONHALIS.get(), nc = N && N.cv; if (!nc || !ensure()) return; const w = where(T);
    if (w.i < 0 || nc.style.display === "none" || !(N.op > .01)) { cv.style.display = "none"; return; }
    const sz = parseFloat(nc.style.width) || 0; if (!sz) return; const dpr = Math.min(2, devicePixelRatio || 1), S = sz * 3.2, px = Math.round(S * dpr);
    cv.style.display = "block"; cv.style.opacity = N.op.toFixed(3); cv.style.width = cv.style.height = S + "px"; cv.style.left = (parseFloat(nc.style.left) + sz / 2 - S / 2) + "px"; cv.style.top = (parseFloat(nc.style.top) + sz / 2 - S / 2) + "px";
    if (now - lastP < 90) return; lastP = now; if (cv.width !== px) cv.width = cv.height = px; const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px);
    const c = px / 2, R = (sz - 8 / dpr) / 2 * dpr, t = now / 1000; SKY[Math.min(3, w.i)](g, c, R, w.i === 4 ? 9 : w.w, w.u, t); }
  /* each season's sky, week by week. w: 0 teaser, 1..8 weeks (8 = the finale week), 9 = ever after */
  let VT = null; const voidTex = () => { if (VT) return VT; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = rnd(77); g.fillStyle = "#05070c"; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < .5 ? "30,40,60" : "0,0,0"},${.2 + r() * .4})`; g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2); } return VT = c; };
  const nhTint = (g, c, R, a, rgb) => { g.save(); g.beginPath(); g.arc(c, c, R * .99, 0, TAU); g.clip(); glow(g, c - R * .2, c - R * .2, R * 1.6, rgb || TEAL, a); g.restore(); };
  const SKY = [
    /* a1 the New Star: a made thing turning like a wheel above Nhalis; frost lines; pieces breaking off; still; awake */
    (g, c, R, w, u, t) => { const x = c - R * 1.45, y = c - R * .35, br = w >= 5 ? 1 : .7 + w * .06, still = w === 7, r0 = R * .2 * (w >= 5 ? 1.3 : 1);
      if (w >= 3) frost(g, x, y, R * (.35 + .5 * ease((Math.min(w, 6) - 2 + u) / 4)), Math.min(1, .25 + (w - 3 + u) * .25), 61, "40,170,155", .85);
      if (w >= 4) { const r = rnd(9); for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r0 * 1.5 + ((t * (.6 + r() * .6) + r() * 40) % 40) / 40 * R * .9; glow(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R * .05, PALE, .55 * (1 - d / (R * 1.2))); } }
      body(g, x, y, r0, br); wheel(g, x, y, r0 * 1.7, still ? 1.1 : t * TAU / 90, br);
      if (w >= 8) { for (let i = 0; i < 2; i++) { const a = t * .05 + i * Math.PI + .6; g.save(); g.globalAlpha = .18; g.strokeStyle = `rgb(${TEAL})`; g.lineWidth = r0 * .5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * 1.3, y + Math.sin(a) * R * 1.3); g.stroke(); g.restore(); } } },
    /* a2 the Falling Star: grows every week, sheds swarms, turns toward Nhalis, comes down on it */
    (g, c, R, w, u, t) => { if (w >= 9) { nhTint(g, c, R, .28); body(g, c + R * .15, c + R * .05, R * .18, .7); return; }
      const f = ease(Math.max(0, w - 6 + u) / 2), x = c - R * 1.45 * (1 - f) + R * .05 * f, y = c - R * .35 * (1 - f) - R * .05 * f, r0 = R * (.1 + Math.min(8, w + u) * .05);
      if (w >= 2) { const r = rnd(17); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r0 * 1.1 + ((t * (1 + r()) + r() * 60) % 60) / 60 * R * 1.1; glow(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .7, R * .04, "60,180,165", .85 * (1 - d / (R * 1.4)), true); } }
      body(g, x, y, r0, 1); if (r0 < R * .34) wheel(g, x, y, r0 * 1.5, t * TAU / 120, .9);
      if (w >= 8) body(g, c + R * .15, c + R * .05, R * .2, .6 * u); },
    /* a3 the Waking Neighbour: teal veins across Nhalis, star-shards falling, needles of light, the colour of the star */
    (g, c, R, w, u, t) => { nhTint(g, c, R, .28); const p = Math.min(1, (Math.min(w, 9) - .5 + u) / 6.5);
      g.save(); g.beginPath(); g.arc(c, c, R * .98, 0, TAU); g.clip(); frost(g, c + R * .15, c + R * .05, R * 1.25, Math.max(.1, p), 131, "110,250,225", .95); frost(g, c - R * .4, c + R * .3, R * .9, Math.max(0, p - .2), 177, "110,250,225", .8); g.restore();
      if (w >= 6) nhTint(g, c, R, Math.min(.5, .25 + (w - 6 + u) * .12), DEEP);
      if (w >= 2) glow(g, c, c, R * (1.2 + Math.min(1, (w - 2 + u) / 3) * .15), TEAL, .16);
      if (w >= 3 && w < 9) { const r = rnd(23); for (let i = 0; i < 8; i++) { const a = -.6 + r() * 1.2 + Math.PI * .5, d = R * 1.05 + ((t * 3 + r() * 100) % 100) / 100 * R * .55; glow(g, c + Math.cos(a) * d, c + Math.sin(a) * d, R * .035, PALE, .6); } }
      if (w >= 5) { const fx = c, fy = c - R * 1.45, lit = w >= 8 ? .95 : .45 + (w - 5) * .12; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, bx = c + Math.cos(a) * R * .95, by = c + Math.sin(a) * R * .95; g.strokeStyle = `rgba(40,150,140,${lit * .6})`; g.lineWidth = Math.max(2, R * .05); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (fx - bx) * .55, by + (fy - by) * .55); g.stroke(); g.strokeStyle = `rgba(${PALE},${lit})`; g.lineWidth = Math.max(1, R * .022); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (fx - bx) * .55, by + (fy - by) * .55); g.stroke(); }
        if (w >= 8) glow(g, fx, fy, R * .22, PALE, .45, true); } },
    /* a4 the Ring: a band lifts off Nhalis and closes segment by segment; ghost copies of the old star; a dark centre; open */
    (g, c, R, w, u, t) => { nhTint(g, c, R, .45, DEEP); const cx = c, cy = c - R * 1.25, RX = R * .95, RY = R * .32, frac = w >= 7 ? 1 : Math.min(1, (Math.max(0, w) + u) / 7) * .98 + .02;
      if (w >= 7) { g.save(); g.beginPath(); g.ellipse(cx, cy, RX * .86, RY * .7, 0, 0, TAU); g.clip(); g.drawImage(voidTex(), cx - RX, cy - RY, RX * 2, RY * 2);
        if (w >= 8 && u > .05 || w >= 9) { const r = rnd(5); glow(g, cx, cy, RX * .8, PALE, .3); for (let i = 0; i < 26; i++) glow(g, cx + (r() - .5) * RX * 1.6, cy + (r() - .5) * RY * 1.3, R * .03, r() < .5 ? "255,220,200" : "200,220,255", .8); }
        g.restore(); }
      const steps = 120, a0 = Math.PI * .5; for (let i = 0; i < steps * frac; i++) { const a = a0 + i / steps * TAU, x = cx + Math.cos(a) * RX, y = cy + Math.sin(a) * RY, front = Math.sin(a) > 0;
        glow(g, x, y, R * .12, front ? "40,160,150" : "30,120,110", front ? .85 : .55, true); glow(g, x, y, R * .065, "240,255,252", front ? 1 : .6, true); }
      if (w >= 3 && w < 9) { const r = rnd(41); for (let i = 0; i < 10; i++) { const a = r() * TAU, on = Math.sin(t * .35 + i * 2.1) > .55; if (on && a / TAU < frac) glow(g, cx + Math.cos(a + a0) * RX, cy + Math.sin(a + a0) * RY, R * .08, "230,255,250", .55, true); } }
      if (w >= 4 && w < 9) { for (let i = 0; i < 3; i++) { const a = t * .02 + i * 2.1, x = cx + Math.cos(a) * RX * 1.25, y = cy + Math.sin(a) * RY * 1.6; const v = .2 + .15 * Math.sin(t * .25 + i); glow(g, x, y, R * .12, TEAL, v); wheel(g, x, y, R * .14, a * 3, v); } } }];
  function frame(now) { requestAnimationFrame(frame); try { paint(Date.now(), now); } catch (e) { window.__aethErr = String(e && e.stack || e); } }
  requestAnimationFrame(frame);

  /* ---------- the map arcs: lines (approved), shelters while the star falls, star-shards once Nhalis wakes ---------- */
  const M = () => window.ef && ef.map, E3 = () => window.EO3;
  const SZ = () => { try { return ef.map.terrain.size || 448; } catch (e) { return 448; } };
  const gy = (x, z) => { try { const n = SZ(); return ef.map.terrainView.groundAt(x + n / 2, z + n / 2) || 0; } catch (e) { return 0; } };
  const land = (x, z) => { try { const n = SZ(); return ef.map.terrainView.heightAt(x + n / 2, z + n / 2) > .15; } catch (e) { return true; } };
  function cities() { const out = []; try { const n = SZ(); for (const q of EOALIEN.g.players.values()) if (!q.bot && q.x != null) out.push([q.x + .5 - n / 2, q.y + .5 - n / 2]); if (!out.length) { const p = [...ef.store.entities.values()].find(e => e.kind === "pyramid"); if (p) out.push([p.x - n / 2, p.y - n / 2]); } } catch (e) {} return out.length ? out : [[0, 0]]; }
  const TX = {};
  function ctex(key, draw) { if (TX[key]) return TX[key]; const c = document.createElement("canvas"); c.width = c.height = 128; draw(c.getContext("2d"), 128, rnd(key.length * 331)); const t = new (E3().CanvasTexture)(c); t.encoding = 3001; return TX[key] = t; }
  const earth = () => ctex("earth", (g, w, r) => { g.fillStyle = "#4a3d2c"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < .6 ? "12,9,5" : "200,180,140"},${.1 + r() * .2})`; g.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 3); } for (let y = 6; y < w; y += 14) { g.strokeStyle = `rgba(20,30,10,${.35 + r() * .2})`; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + (r() - .5) * 5); g.stroke(); g.strokeStyle = `rgba(90,110,50,${.3 + r() * .2})`; g.lineWidth = 2; g.stroke(); } });
  const timber = () => ctex("timber", (g, w, r) => { g.fillStyle = "#3e2b1d"; g.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(10,6,3,${.3 + r() * .3})`; g.fillRect(0, r() * w, w, 1 + r() * 2); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(240,220,190,${.04 + r() * .08})`; g.fillRect(r() * w, r() * w, 1 + r() * 4, 1); } });
  const shardT = () => ctex("shard", (g, w, r) => { g.fillStyle = "rgb(70,190,175)"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1600; i++) { g.fillStyle = r() < .5 ? `rgba(10,50,50,${.12 + r() * .2})` : `rgba(210,255,245,${.1 + r() * .25})`; g.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 2); } for (let i = 0; i < 10; i++) { g.strokeStyle = `rgba(230,255,250,${.3 + r() * .3})`; g.beginPath(); g.moveTo(r() * w, r() * w); g.lineTo(r() * w, r() * w); g.stroke(); } });
  function place(cx, cz, r, n, seed, fn) { const R = rnd(seed), out = []; for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) { const a = R() * TAU, d = r * (.45 + R() * .55), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!land(x, z)) continue; out.push(fn(x, z, R, i)); i++; } return out; }
  function build2(A) { const E = E3(), mE = new E.MeshStandardMaterial({ map: earth(), roughness: 1, color: 0xb8a890 }), mT = new E.MeshStandardMaterial({ map: timber(), roughness: .95, color: 0xb09a86 }); A.items = [];
    cities().forEach(([cx, cz], ci) => { place(cx, cz, 9, 5, 700 + ci, (x, z, R, i) => { const o = new E.Group(); if (i % 3 === 2) { const post = new E.Mesh(new E.CylinderGeometry(.22, .3, 3.2, 6), mT); post.position.y = 1.6; const top = new E.Mesh(new E.ConeGeometry(.9, .9, 6), mT); top.position.y = 3.5; const deck = new E.Mesh(new E.BoxGeometry(1.2, .25, 1.2), mT); deck.position.y = 3; o.add(post, deck, top); o.userData.stage = 3; }
        else { const dome = new E.Mesh(new E.SphereGeometry(1.15, 12, 6, 0, TAU, 0, Math.PI / 2), mE); dome.scale.y = .6; const door = new E.Mesh(new E.BoxGeometry(.55, .5, .3), mT); door.position.set(0, .25, 1.05); o.add(dome, door); o.userData.stage = 2; }
        o.position.set(x, gy(x, z) - .05, z); o.rotation.y = R() * TAU; o.scale.setScalar(.001); A.grp.add(o); A.items.push(o); return o; }); }); }
  function build3(A) { const E = E3(), m = new E.MeshStandardMaterial({ map: shardT(), roughness: .45, metalness: .1, emissive: 0x1c6a60, emissiveMap: shardT(), emissiveIntensity: .55 }); A.items = [];
    cities().forEach(([cx, cz], ci) => { place(cx, cz, 16, 12, 900 + ci, (x, z, R, i) => { const s = new E.Mesh(new E.OctahedronGeometry(.45 + R() * .3, 0), m); s.scale.set(1, 1.6, 1); s.position.set(x, gy(x, z) + .35, z); s.rotation.set(R() * .5, R() * TAU, R() * .5); s.userData.stage = 1 + (i % 4) * .9; s.visible = false; A.grp.add(s); A.items.push(s); return s; }); }); }
  const grow = (A, st, dt) => { for (const o of A.items || []) { const on = st.w >= o.userData.stage, sc = on ? 1 : .001; if (o.isMesh) o.visible = on; else o.scale.setScalar(o.scale.x + (sc - o.scale.x) * Math.min(1, dt * .6)); } };
  const SAY = [
    ["A new star rose tonight, low over Nhalis. It doesn't twinkle.", "The new star is a made thing. The stargazers say it turns, like a wheel.", "The new star has stopped blinking. Now it just glows, the same soft teal every night.", "Lines of teal light are growing out of the star, like frost spreading across a window.", "Pieces are breaking off the star and drifting away. Some burn up above our hills.", "The star is twice as bright as it was. The elders won't let the children watch it.", "Every dog in the city howls when the star crosses the sky.", "The light inside the star has gone still. The stargazers think something in there is reading.", "The star went dark for a moment tonight, then came back brighter. Whatever was asleep in it is awake."],
    ["The new star is moving. Not across the sky like the others. Toward us.", "The star grows a little larger every night. The stargazers have started counting the days.", "Swarms of tiny lights pour off the star and scatter. Some of them have fallen into the sea.", "Every chart says the same thing: the star is coming here. The cities are digging shelters.", "Families are leaving the coast for the hills. The roads are full at night.", "The star fills a quarter of the sky now. You can see it in daylight.", "The temples are full. Even the stargazers have stopped arguing and started praying.", "It's turning. The newest charts don't end at our world any more.", "It's slowing over Nhalis, not over us. Everyone is up on the rooftops, watching."],
    ["There's a light on Nhalis where the star went down. It hasn't gone out.", "Teal lines are spreading across Nhalis's face, like cracks in old glaze.", "Nhalis looks bigger tonight. The stargazers swear it isn't any closer.", "Stones are falling from the sky, warm and humming. The smiths call them star-shards.", "Shards land in our fields every night now. They hum louder when they're near each other.", "Needles of light are rising out of Nhalis, all leaning toward one point above it.", "Nhalis isn't grey any more. It's the colour of the star that fell into it.", "Our oldest maps of Nhalis are useless now. Its seas are gone.", "Nhalis isn't a planet any more. The stargazers say it's building something."],
    ["A pale band has lifted off Nhalis's face. It's floating free above the planet.", "More of Nhalis is lifting away, piece by piece, into a curve above it.", "The curve is a ring, and it's half closed.", "Lights flicker along the ring at night, like a lightning storm that never ends.", "Ghostly shapes drift around the ring: copies of the old star, flickering in and out.", "The ring is three-quarters closed. Its light reaches our fields at night.", "There's almost no gap left in the ring.", "The ring is whole. Its centre is dark, darker than the night around it.", "Something is moving in the centre of the ring. The door is about to open."]];
  /* the land changes in four stages (vis), each over two weeks; the sky keeps the real week */
  AR.ARCS.a1 = { kick: EON[0], say: SAY[0], build(A) {}, tick() {} };
  AR.ARCS.a2 = { kick: EON[1], say: SAY[1], build: build2, tick(A, st, t, dt) { grow(A, { w: st.w + st.u * .5 }, dt); } };
  AR.ARCS.a3 = { kick: EON[2], say: SAY[2], build: build3, tick(A, st, t, dt) { grow(A, { w: st.w + st.u }, dt); for (const o of A.items || []) if (o.visible) o.rotation.y += dt * .05; } };
  AR.ARCS.a4 = { kick: EON[3], say: SAY[3], build(A) {}, tick() {} };

  /* ---------- the Sky Records shelf in the Royal Archives ---------- */
  const REC = [
    { n: "Nhalis, Our Neighbour", k: 0, udf: "", x: "A quiet grey-green world, always low in the east. No fires, no lights. The oldest charts show it the same as it is now." },
    { n: "The Black Stone", k: E.PRO + 1, udf: "", x: "A shard of a wreck far out in the sky. Far away, others found more of that wreck, and something inside it. The new star came from them." },
    { n: "The New Star", k: K0, udf: "The First Contamination", x: "A made thing, turning like a wheel, that woke up teal. The traders from the stars call it Vesper Station." },
    { n: "The Fall That Missed", k: K0 + 1, udf: "The Living Station", x: "Every chart said it would end us. It came down on Nhalis instead. We never learned why it changed its course." },
    { n: "The Waking Neighbour", k: K0 + 2, udf: "The Planet That Awoke", x: "Nhalis stopped being a planet. Its seas went, its colour changed, and the shards it shed fell on our fields." },
    { n: "The Ring", k: K0 + 3, udf: "The First Aperture", x: "Nhalis lifted itself into a ring and opened it. Through it we saw stars that aren't ours." }];
  const R = window.EOREALM;
  const dd = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  function skyHTML() { const now = E.season(Date.now()).k, opened = REC.filter(r => now >= r.k).length;
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">Sky Records</b><small style="display:block;opacity:.75;margin-top:4px">What our stargazers have written about the sky we share with Nhalis. ${opened} of ${REC.length} records opened; each opens once its season has been seen.</small></div>` +
      REC.map(r => { const open = now >= r.k, s = E.season(E.SRV0 + r.k * E.VP_LEN + 36e5);
        return `<div class="rl-card sk-r${open ? "" : " lock"}"><div class="sk-ic">${open ? "🔭" : "🔒"}</div><div class="rl-grow"><b>${R.esc(r.n)}</b>${open ? `<p>“${R.esc(r.x)}”</p>${r.udf ? `<small>Ultra Deep Field's record: ${R.esc(r.udf)}</small>` : ""}` : `<small>Opens with ${R.esc(s.echo || s.name)}, ${dd(s.start)}</small>`}</div></div>`; }).join(""); }
  function openSky() { if (!R) return; R.page({ key: "sky", kick: "The Royal Archives", title: "Sky Records", sub: "Written by our stargazers", html: skyHTML }); }
  if (R) { const css = document.createElement("style"); css.textContent = `
#rlm .sk-r{display:flex;gap:12px;align-items:flex-start} #rlm .sk-r.lock{opacity:.6}
#rlm .sk-ic{font-size:24px;line-height:1;margin-top:2px} #rlm .sk-r b{display:block;font:800 15px Georgia,serif;color:#fff1d2}
#rlm .sk-r p{margin:6px 0 4px;font:italic 500 14px/1.45 Georgia,serif;color:#f3e4c4} #rlm .sk-r small{display:block;opacity:.75}`; document.head.appendChild(css); }
  window.EOAETH = { K0, EON, UDF, where, openSky, REC, SAY };
})();
