/* Empire Origins — sculpted invasion units (v160). The Continuum and the Hollow Choir get their own models, built in code from
   textured parts (black chrome with red light; weathered bone and obsidian with gold and violet light), replacing the borrowed
   creature rigs on the map and in battle. The rig still drives position, phases and hits; its own meshes are hidden.
   Motion is slow: a gentle sway, rings turning once a minute, light that breathes. Nothing flashes or swells. */
(function () {
  "use strict";
  const E3 = () => window.EO3;
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const TX = {};
  function tex(key, draw, w = 256, h = 256) { if (TX[key]) return TX[key]; const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h, rnd(key.length * 977 + w)); const t = new (E3().CanvasTexture)(c); t.encoding = 3001; t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return TX[key] = t; }
  /* black chrome plating: panels, seams, rivets, scratches */
  const chrome = () => tex("chrome", (g, w, h, r) => { g.fillStyle = "#16171c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, pw = 30 + r() * 90, ph = 20 + r() * 70; g.fillStyle = `rgba(${40 + r() * 30},${42 + r() * 30},${52 + r() * 30},.45)`; g.fillRect(x, y, pw, ph); g.strokeStyle = "rgba(0,0,0,.8)"; g.lineWidth = 2; g.strokeRect(x, y, pw, ph); g.fillStyle = "rgba(170,175,190,.5)"; for (const [a, b] of [[x + 4, y + 4], [x + pw - 4, y + 4], [x + 4, y + ph - 4], [x + pw - 4, y + ph - 4]]) g.fillRect(a - 1, b - 1, 2, 2); }
    for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(200,205,220,${.04 + r() * .08})`; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - .5) * 30, y + (r() - .5) * 8); g.stroke(); } });
  const redLight = () => tex("redl", (g, w, h, r) => { g.fillStyle = "#2a0306"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = `rgba(255,${30 + r() * 40},${40 + r() * 30},${.6 + r() * .4})`; g.fillRect(0, y + 2, w, 4); } for (let i = 0; i < 80; i++) { g.fillStyle = "rgba(255,180,170,.5)"; g.fillRect(r() * w, r() * h, 2, 2); } }, 64, 64);
  const bone = () => tex("bone", (g, w, h, r) => { g.fillStyle = "#a59a82"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { const v = r(); g.fillStyle = `rgba(${v < .5 ? "60,50,36" : "230,222,200"},${.05 + r() * .1})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    for (let i = 0; i < 22; i++) { g.strokeStyle = `rgba(50,40,28,${.35 + r() * .3})`; g.lineWidth = 1; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - .5) * 26; y += (r() - .5) * 26; g.lineTo(x, y); } g.stroke(); }
    for (let y = 0; y < h; y += 32) { g.strokeStyle = "rgba(70,60,44,.45)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + r() * 6); g.lineTo(w, y + r() * 6); g.stroke(); } });
  const obsidian = () => tex("obs", (g, w, h, r) => { g.fillStyle = "#121018"; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${60 + r() * 50},${50 + r() * 40},${90 + r() * 60},${.08 + r() * .12})`; g.beginPath(); g.moveTo(r() * w, r() * h); for (let j = 0; j < 3; j++) g.lineTo(r() * w, r() * h); g.fill(); } for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(200,190,255,${.05 + r() * .08})`; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - .5) * 40, y + (r() - .5) * 40); g.stroke(); } });
  const goldLight = () => tex("goldl", (g, w, h, r) => { g.fillStyle = "#4a3208"; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,${200 + r() * 55},${110 + r() * 80},${.4 + r() * .5})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } }, 64, 64);
  const violetLight = () => tex("vl", (g, w, h, r) => { g.fillStyle = "#1e1030"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = `rgba(${170 + r() * 50},${130 + r() * 40},255,${.5 + r() * .4})`; g.fillRect(0, y + 1, w, 3); } }, 64, 64);
  /* materials */
  const M = {};
  function mats() { if (M.ch) return M; const E = E3();
    M.ch = new E.MeshStandardMaterial({ map: chrome(), metalness: .8, roughness: .32, color: 0xc8ccd8 });
    M.red = new E.MeshStandardMaterial({ map: redLight(), emissive: 0xff2a36, emissiveMap: redLight(), emissiveIntensity: 1.4, roughness: .4 });
    M.bone = new E.MeshStandardMaterial({ map: bone(), roughness: .85, metalness: 0, color: 0xc4baa2 });
    M.obs = new E.MeshStandardMaterial({ map: obsidian(), roughness: .25, metalness: .5, color: 0xb0a8c8 });
    M.gold = new E.MeshStandardMaterial({ map: goldLight(), emissive: 0xffc860, emissiveMap: goldLight(), emissiveIntensity: 1.2, roughness: .5, metalness: .3 });
    M.vio = new E.MeshStandardMaterial({ map: violetLight(), emissive: 0xa98aff, emissiveMap: violetLight(), emissiveIntensity: 1.2, roughness: .4 });
    return M; }
  /* part helpers */
  function part(G, geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) { const E = E3(), m = new E.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); m.castShadow = true; G.add(m); return m; }
  const box = (w, h, d) => new (E3().BoxGeometry)(w, h, d);
  const cyl = (a, b, h, n) => new (E3().CylinderGeometry)(a, b, h, n || 8);
  const cone = (r, h, n) => new (E3().ConeGeometry)(r, h, n || 6);
  const sph = (r, a, b) => new (E3().SphereGeometry)(r, a || 12, b || 10);
  /* a limb from a to b (two points), thickness t */
  function limb(G, mat, a, b, t) { const E = E3(), A = new E.Vector3(...a), B = new E.Vector3(...b), L = A.distanceTo(B), m = new E.Mesh(cyl(t * .8, t, L, 6), mat); m.position.copy(A).add(B).multiplyScalar(.5); m.lookAt(B); m.rotateX(Math.PI / 2); m.castShadow = true; G.add(m); return m; }
  /* ---------- the models (sizes match the rigs they replace) ---------- */
  const BUILD = {
    /* Continuum Sentinel: a black-chrome walker with a single red eye slit and red seams */
    contsent(G) { const { ch, red } = mats();
      for (const s of [-1, 1]) { limb(G, ch, [s * .75, 2.1, 0], [s * .95, 1.0, .35], .34); limb(G, ch, [s * .95, 1.0, .35], [s * .8, .05, -.1], .3); part(G, box(.7, .22, 1.1), ch, s * .8, .1, .05); part(G, box(.42, .2, .42), red, s * .95, 1.0, .5); }
      part(G, box(1.9, .6, 1.2), ch, 0, 2.25, 0); const chest = part(G, cyl(1.25, .9, 1.9, 6), ch, 0, 3.4, 0, 0, Math.PI / 6); chest.scale.z = .7;
      part(G, box(.16, 1.4, .08), red, 0, 3.4, .78); for (const s of [-1, 1]) { part(G, box(.08, 1.1, .06), red, s * .45, 3.35, .72, 0, 0, s * .15); }
      for (const s of [-1, 1]) { part(G, cone(.42, 1.1, 4), ch, s * 1.35, 4.35, 0, 0, 0, -s * .5); limb(G, ch, [s * 1.3, 4.0, 0], [s * 1.75, 2.9, .25], .26); limb(G, ch, [s * 1.75, 2.9, .25], [s * 1.6, 1.6, .9], .2); part(G, cone(.16, 1.1, 4), ch, s * 1.55, 1.05, 1.15, Math.PI * .58, 0, 0); }
      const head = part(G, box(.9, .55, .8), ch, 0, 4.65, .1); part(G, box(.66, .1, .05), red, 0, 4.7, .52);
      for (let i = 0; i < 3; i++) part(G, box(.08, .7 - i * .15, .4), ch, 0, 4.0 + i * .3, -.75 - i * .2, -.5); G.userData.anim = (t, R) => { head.rotation.y = Math.sin(t * .25) * .25; red.emissiveIntensity = 1.2 + Math.sin(t * .6) * .25; }; },
    /* Continuum Stalker: six bladed legs, a plated body, a cluster of red eyes */
    contstalk(G) { const { ch, red } = mats(); const body = part(G, sph(1.6, 14, 10), ch, 0, 1.9, 0); body.scale.set(1, .55, 1.4); part(G, sph(1.0, 12, 8), ch, 0, 2.0, -2.2).scale.set(1, .6, 1.3);
      for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, z = ((i % 3) - 1) * 1.1, k = [s * 1.2, 1.9, z], kn = [s * 2.6, 2.7, z * 1.3], ft = [s * 3.4, 0, z * 1.6]; limb(G, ch, k, kn, .18); limb(G, ch, kn, ft, .14); part(G, sph(.18, 8, 6), red, ...kn); }
      for (const [x, y] of [[0, 2.25], [-.35, 2.05], [.35, 2.05], [0, 1.85]]) part(G, sph(.17, 8, 6), red, x, y, 2.05);
      part(G, box(1.6, .1, .1), red, 0, 2.55, .4); part(G, cone(.22, 1.4, 5), ch, 0, 2.6, -3.5, -1.2);
      G.userData.anim = (t) => { body.rotation.y = Math.sin(t * .2) * .08; red.emissiveIntensity = 1.2 + Math.sin(t * .6) * .25; }; },
    /* The Resurrection Ark: a black-chrome tower around a red heart, three rings turning slowly */
    resark(G) { const { ch, red } = mats(); part(G, cyl(2.2, 2.6, .8, 6), ch, 0, .4, 0); part(G, cyl(1.4, 2.0, 1.6, 6), ch, 0, 1.6, 0); part(G, cyl(.5, .9, 3.6, 6), ch, 0, 4.0, 0);
      const core = part(G, sph(.75, 16, 12), red, 0, 3.7, 0); const rings = [0, 1, 2].map(i => { const r = part(G, new (E3().TorusGeometry)(1.35 + i * .32, .07, 6, 40), i === 1 ? red : ch, 0, 3.7, 0, Math.PI / 2 + i * .5, i * .8); return r; });
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; limb(G, ch, [Math.cos(a) * 1.9, .8, Math.sin(a) * 1.9], [Math.cos(a) * 1.0, 5.2, Math.sin(a) * 1.0], .14); part(G, box(.08, 2.2, .06), red, Math.cos(a) * 1.55, 2.2, Math.sin(a) * 1.55, 0, -a, 0); }
      part(G, cone(.5, 1.6, 6), ch, 0, 6.6, 0); for (const s of [-1, 1]) part(G, cone(.25, 1.3, 4), ch, s * .7, 5.9, 0, 0, 0, -s * .35);
      G.userData.anim = (t) => { rings.forEach((r, i) => r.rotation.z = t * (i % 2 ? -.1 : .1) + i); red.emissiveIntensity = 1.3 + Math.sin(t * .5) * .3; core.rotation.y = t * .1; }; },
    /* Null Seeker: a gaunt hound of bone plates, a long skull, gold light in its eyes and spine */
    choirseek(G) { const { bone, gold } = mats(); for (let i = 0; i < 7; i++) { const z = 1.6 - i * .55, w = .9 - Math.abs(i - 2) * .08; part(G, box(w, .5, .48), bone, 0, 1.9 - Math.abs(i - 2) * .05, z, .1); part(G, cone(.09, .5, 4), gold, 0, 2.3, z); }
      const head = new (E3().Group)(); head.position.set(0, 2.2, 2.2); G.add(head); part(head, box(.5, .45, 1.2), bone, 0, 0, .3); part(head, box(.36, .2, .7), bone, 0, -.25, .55); for (const s of [-1, 1]) { part(head, sph(.09, 8, 6), gold, s * .2, .08, .7); part(head, cone(.08, .6, 4), bone, s * .18, .4, -.1, -.4); }
      for (const [x, z] of [[-.4, 1.3], [.4, 1.3], [-.4, -1.4], [.4, -1.4]]) { limb(G, bone, [x, 1.7, z], [x * 1.3, .9, z + .25], .12); limb(G, bone, [x * 1.3, .9, z + .25], [x * 1.2, 0, z - .05], .09); }
      limb(G, bone, [0, 1.8, -2.0], [0, 1.2, -3.0], .08);
      G.userData.anim = (t) => { head.rotation.y = Math.sin(t * .3) * .2; head.rotation.x = Math.sin(t * .17) * .06; gold.emissiveIntensity = 1.0 + Math.sin(t * .5) * .2; }; },
    /* Eclipse Reaver: an obsidian body under two crescent wings of blades edged in violet light */
    choirreav(G) { const { obs, vio } = mats(); const body = part(G, sph(.9, 12, 10), obs, 0, 2.3, 0); body.scale.set(.8, .7, 2.0); part(G, cone(.35, 1.4, 5), obs, 0, 2.4, 2.2, Math.PI / 2);
      const wings = [];
      for (const s of [-1, 1]) { const W = new (E3().Group)(); W.position.set(s * .6, 2.6, 0); G.add(W); wings.push(W);
        for (let i = 0; i < 7; i++) { const a = i / 6, x = s * (.4 + a * 3.4), y = Math.sin(a * Math.PI) * 1.2, z = .9 - a * 2.2, L = 1.8 - a * .9; part(W, box(.12, .1, L), obs, x - s * .6, y, z, 0, s * (.4 + a * .5), 0); part(W, box(.06, .06, L * .9), vio, x - s * .6, y - .07, z + .02, 0, s * (.4 + a * .5), 0); } }
      part(G, box(.08, .08, 2.6), vio, 0, 2.75, -.4); for (let i = 0; i < 4; i++) part(G, cone(.12, .6, 4), obs, 0, 2.2 - i * .1, -1.8 - i * .5, -1.8);
      G.userData.anim = (t) => { wings.forEach((W, i) => W.rotation.z = (i ? -1 : 1) * Math.sin(t * .35) * .08); vio.emissiveIntensity = 1.0 + Math.sin(t * .5) * .2; }; },
    /* The Pale Cantor: a tall pale figure of bone and gold with four wings of blades and a gold halo */
    cantor(G) { const { bone, gold, obs } = mats(); part(G, cyl(.7, 1.4, 3.0, 8), bone, 0, 2.0, 0); part(G, cyl(.45, .7, 1.4, 8), bone, 0, 4.1, 0); const head = part(G, sph(.5, 12, 10), bone, 0, 5.1, .1); head.scale.set(.8, 1.1, .9);
      part(G, box(.5, .08, .05), gold, 0, 5.15, .52); const halo = part(G, new (E3().TorusGeometry)(1.0, .06, 6, 48), gold, 0, 5.4, -.45);
      const wings = []; for (const s of [-1, 1]) for (const k of [0, 1]) { const W = new (E3().Group)(); W.position.set(s * .5, 4.0 - k * .9, -.3); G.add(W); wings.push([W, s, k]);
        for (let i = 0; i < 6; i++) { const a = i / 5, L = 2.6 - a * 1.2 - k * .5; part(W, box(.14, L, .06), i % 2 ? bone : obs, s * (.5 + a * 2.6), .6 + a * 1.3 - k * .4, 0, 0, 0, -s * (.5 + a * .7)); } part(W, box(.06, 2.4, .04), gold, s * 1.4, 1.1, .05, 0, 0, -s * .9); }
      for (let i = 0; i < 5; i++) part(G, box(1.4 - i * .2, .12, .6), gold, 0, 1.0 + i * .6, .72, .1);
      G.userData.anim = (t) => { halo.rotation.z = t * .1; wings.forEach(([W, s, k]) => W.rotation.z = s * Math.sin(t * .3 + k) * .05); gold.emissiveIntensity = 1.0 + Math.sin(t * .45) * .2; }; } };
  /* swap a rig's look for the model */
  function apply(y, p, ctx) { const f = p && BUILD[p.id]; if (!f || !y || y.__um) return; y.__um = 1; try { const E = E3(), G = new E.Group(); G.name = "eo-unit-" + p.id; f(G);
      const k = p.id === "resark" ? .9 : p.id === "cantor" ? .9 : 1; G.scale.setScalar(k); y.add(G);
      let t0 = performance.now(); let n = 0; const hide = () => y.traverse(o => { if (o.isMesh && o.visible) { let q = o, mine = false; while (q && q !== y) { if (q === G) { mine = true; break; } q = q.parent; } if (!mine) o.visible = false; } });
      hide(); const tick = () => { if (!G.parent || (!y.parent && n > 240)) return; const t = (performance.now() - t0) / 1e3; try { G.userData.anim && G.userData.anim(t); if (++n % 30 === 0) hide(); } catch (e) {} requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    } catch (e) { console.warn("unit model", p.id, e); } }
  function wrap() { if (!window.EOBOSS) return false; if (window.EOBOSS.__um) return true; const prev = window.EOBOSS; const f = function (y, p, c) { const r = prev.apply(this, arguments); apply(y, p, c); return r; }; f.__um = 1; f.__x = prev.__x; window.EOBOSS = f; return true; }
  const t0 = setInterval(() => { try { if (window.EOINVX && wrap()) clearInterval(t0); } catch (e) {} }, 500);
  window.EOUNITS3D = { BUILD, apply };
})();
