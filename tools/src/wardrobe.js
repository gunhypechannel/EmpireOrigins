/* Empire Origins — the Royal Wardrobe (v147), Empire Origins' own take on UDF's Commander Chamber and Locker.
   Three things a ruler wears: a banner (flown beside the Chieftain Hall), a portrait frame (round the portrait in the
   top bar) and a title (under the ruler's name). Every piece is earned, never bought: each age reached, deeds read from
   the ruler's own record (battles won, beasts hunted, harvests gathered, giants felled, invaders beaten, the Echo kept,
   the launch to the Deep Field), and the festivals' keepsakes. Engine action "wardrobe" (equip) keeps the choice on the
   player record (p.wd.eq) so it follows the ruler to every device. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const T = () => window.EO3;
  const st = p => (p && p.stats) || {}, lvl = p => (p && p.prog && p.prog.level) || 1, era = p => R.eraIx(p);
  const keeper = () => { try { const e = JSON.parse(localStorage.getItem("eo.echo") || "{}"); return !!e.keeper; } catch (e) { return false; } };
  /* [id, slot, name, look, deed: p => [have, need] or null (always), how] */
  const age = (n, i) => [p => [era(p) >= i ? 1 : 0, 1], `Reach the ${n} Age`];
  const P = [
    ["ban_tribe", "banner", "Tribal Standard", { c: ["#7a4a22", "#c8913f"], e: "spears" }, null, "Every ruler's first banner"],
    ["ban_bronze", "banner", "Bronze Sun", { c: ["#8a4f16", "#e9b04a"], e: "sun" }, ...age("Bronze", 1)],
    ["ban_iron", "banner", "Iron Mountain", { c: ["#38404a", "#9aa4ae"], e: "mountain" }, ...age("Iron", 2)],
    ["ban_classical", "banner", "Laurel of the Republic", { c: ["#5a1e3c", "#e3c46a"], e: "laurel" }, ...age("Classical", 3)],
    ["ban_medieval", "banner", "Tower and Keep", { c: ["#1f3a6e", "#d9d2b8"], e: "tower" }, ...age("Medieval", 4)],
    ["ban_ren", "banner", "Merchant's Star", { c: ["#0f5a52", "#f0cf72"], e: "compass" }, ...age("Renaissance", 5)],
    ["ban_ind", "banner", "Cog and Flame", { c: ["#3a2a22", "#ff9a3a"], e: "cog" }, ...age("Industrial", 6)],
    ["ban_ww", "banner", "Twin Wings", { c: ["#2e3b2a", "#d9c58a"], e: "wings" }, ...age("World War", 7)],
    ["ban_modern", "banner", "Bright Circuit", { c: ["#12263f", "#6ad0ff"], e: "circuit" }, ...age("Modern", 8)],
    ["ban_space", "banner", "Banner of the Stars", { c: ["#0b0f2a", "#cfd8ff"], e: "stars" }, ...age("Space", 9)],
    ["ban_hunter", "banner", "Hunter's Pennant", { c: ["#3c2a14", "#e8d9b0"], e: "fang" }, p => [st(p).npcWins || 0, 25], "Win 25 battles against beasts and tribes"],
    ["ban_war", "banner", "Warlord's Standard", { c: ["#5e1212", "#f2c46a"], e: "swords" }, p => [st(p).pvpWins || 0, 10], "Win 10 battles against other empires"],
    ["ban_harvest", "banner", "Harvest Banner", { c: ["#4a5a1a", "#f0d36a"], e: "wheat" }, p => [st(p).gathered || 0, 100000], "Gather 100,000 resources"],
    ["ban_shell", "banner", "Shell-Breaker", { c: ["#12385a", "#8fe0ff"], e: "claw" }, p => [p.invLife || 0, 20], "Beat 20 invaders"],
    ["ban_echo", "banner", "Echo Stone Banner", { c: ["#16121f", "#b9a6ff"], e: "obelisk" }, () => [keeper() ? 1 : 0, 1], "Become the Keeper of the Echo"],
    ["ban_found", "banner", "Founder's Banner", { c: ["#1a1430", "#ffd27a"], e: "rise" }, p => [p.launched ? 1 : 0, 1], "Launch to the Deep Field"],
    ["ban_mw", "banner", "Midwinter Pennant", { c: ["#14324a", "#f4f7ff"], e: "snow" }, null, "Midwinter Feast keepsake", "hol"],
    ["ban_ln", "banner", "Red Lantern Standard", { c: ["#8a1414", "#ffd25a"], e: "lantern" }, null, "Lantern Festival keepsake", "hol"],
    ["ban_bl", "banner", "Blossom Pennant", { c: ["#7a2a4a", "#ffd6e6"], e: "blossom" }, null, "Blossom Festival keepsake", "hol"],
    ["ban_sh", "banner", "Shade Standard", { c: ["#1a1a24", "#9fd8ff"], e: "candle" }, null, "Night of Shades keepsake", "hol"],
    ["frm_wood", "frame", "Carved Wood", { k: "wood" }, null, "Every ruler's first frame"],
    ["frm_bronze", "frame", "Bronze Ring", { k: "bronze" }, p => [lvl(p), 5], "Reach ruler level 5"],
    ["frm_silver", "frame", "Silver Ring", { k: "silver" }, p => [lvl(p), 15], "Reach ruler level 15"],
    ["frm_gold", "frame", "Gold Ring", { k: "gold" }, p => [lvl(p), 30], "Reach ruler level 30"],
    ["frm_laurel", "frame", "Victor's Laurel", { k: "laurel" }, p => [st(p).npcWins || 0, 50], "Win 50 battles against beasts and tribes"],
    ["frm_obsidian", "frame", "Obsidian Crown", { k: "obsidian" }, p => [st(p).pvpWins || 0, 25], "Win 25 battles against other empires"],
    ["frm_star", "frame", "Starlit Ring", { k: "star" }, ...age("Space", 9)],
    ["frm_mw", "frame", "Frost Wreath", { k: "frost" }, null, "Midwinter Feast keepsake", "hol"],
    ["frm_ln", "frame", "Lantern Ring", { k: "lantern" }, null, "Lantern Festival keepsake", "hol"],
    ["frm_bl", "frame", "Petal Crown", { k: "petal" }, null, "Blossom Festival keepsake", "hol"],
    ["frm_sh", "frame", "Ghostlight Ring", { k: "ghost" }, null, "Night of Shades keepsake", "hol"],
    ["ttl_chief", "title", "Chieftain", {}, null, "Every ruler's first title"],
    ["ttl_builder", "title", "Master Builder", {}, p => [lvl(p), 20], "Reach ruler level 20"],
    ["ttl_hunter", "title", "Beast Hunter", {}, p => [st(p).npcWins || 0, 25], "Win 25 battles against beasts and tribes"],
    ["ttl_conq", "title", "Conqueror", {}, p => [st(p).pvpWins || 0, 25], "Win 25 battles against other empires"],
    ["ttl_giant", "title", "Giant-Feller", {}, p => [p.raids || 0, 3], "Fight 3 raid giants"],
    ["ttl_shell", "title", "Shell-Breaker", {}, p => [p.invLife || 0, 50], "Beat 50 invaders"],
    ["ttl_keeper", "title", "Keeper of the Echo", {}, () => [keeper() ? 1 : 0, 1], "Hear every Echo Stone"],
    ["ttl_found", "title", "Founder of the Deep", {}, p => [p.launched ? 1 : 0, 1], "Launch to the Deep Field"],
    ["ttl_mw", "title", "Keeper of the Midwinter Fire", {}, null, "Midwinter Feast keepsake", "hol"],
    ["ttl_ln", "title", "Bearer of the First Lantern", {}, null, "Lantern Festival keepsake", "hol"],
    ["ttl_bl", "title", "Herald of Spring", {}, null, "Blossom Festival keepsake", "hol"],
    ["ttl_sh", "title", "Walker of the Shaded Night", {}, null, "Night of Shades keepsake", "hol"]
  ].map(a => ({ id: a[0], slot: a[1], name: a[2], look: a[3], deed: a[4], how: a[5], hol: a[6] === "hol" }));
  const BY = Object.fromEntries(P.map(x => [x.id, x])), DEF = { banner: "ban_tribe", frame: "frm_wood", title: "ttl_chief" };
  /* season pieces live on the player record (p.wd.sea, written by the Season Road); the current season's are shown locked */
  function seaList(p) { const out = [], have = (p && p.wd && p.wd.sea) || {}; for (const id in have) out.push(Object.assign({ id, sea: 1 }, have[id]));
    try { for (const x of window.EOPASS.seaPieces(EOPASS.sea(Date.now()))) if (!have[x.id]) out.push(x); } catch (e) {} return out; }
  const all = p => P.concat(seaList(p));
  const find = (p, id) => BY[id] || seaList(p).find(x => x.id === id) || null;
  function owns(p, x) { if (!p || !x) return false; if (x.hol || x.sea) return !!(p.wd && p.wd.own && p.wd.own[x.id]); if (!x.deed) return true; const [h, n] = x.deed(p); return h >= n; }
  function eq(p, slot) { const id = p && p.wd && p.wd.eq && p.wd.eq[slot], x = id && find(p, id); return x && x.slot === slot && owns(p, x) ? id : DEF[slot]; }
  const piece = (p, slot) => find(p, eq(p, slot));
  R.defOp("wardrobe", (eng, p, c) => { if (c.act !== "equip") return { ok: false, err: "Unknown" }; const x = find(p, c.id); if (!x || !DEF[x.slot]) return { ok: false, err: "No such piece" };
    if (!owns(p, x)) return { ok: false, err: "Not earned yet" }; p.wd = p.wd || {}; p.wd.eq = p.wd.eq || {}; p.wd.eq[x.slot] = x.id; return { ok: true, data: { slot: x.slot, id: x.id } }; });

  /* ---------- emblems and cloth, drawn in code ---------- */
  function emblem(g, e, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
    const P2 = (pts, close = true) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); if (close) g.closePath(); };
    switch (e) {
      case "spears": for (const a of [-.42, .42]) { g.save(); g.rotate(a); g.fillRect(-2.5, -46, 5, 92); P2([[0, -62], [9, -44], [-9, -44]]); g.fill(); g.restore(); } break;
      case "sun": g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); P2([[-5, -26], [5, -26], [0, -44]]); g.fill(); g.restore(); } break;
      case "mountain": P2([[-46, 34], [-12, -26], [4, 2], [16, -16], [46, 34]]); g.fill(); g.fillStyle = "rgba(255,255,255,.55)"; P2([[-12, -26], [-20, -12], [-4, -12]]); g.fill(); break;
      case "laurel": for (const sd of [-1, 1]) { g.beginPath(); g.arc(0, 4, 34, sd < 0 ? Math.PI * .55 : Math.PI * .45, sd < 0 ? Math.PI * 1.45 : -Math.PI * .45, sd > 0); g.stroke(); for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + sd * (.25 + i * .22) * Math.PI / 1.3; g.save(); g.translate(Math.cos(a) * 34, 4 + Math.sin(a) * 34); g.rotate(a + sd * .9); g.beginPath(); g.ellipse(0, 0, 9, 4, 0, 0, 7); g.fill(); g.restore(); } } break;
      case "tower": g.fillRect(-18, -18, 36, 56); for (let i = -18; i < 18; i += 12) g.fillRect(i, -30, 8, 12); g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(-6, 16, 12, 22); g.fillRect(-4, -6, 8, 10); break;
      case "compass": for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); P2([[0, -46], [8, -8], [-8, -8]]); g.fill(); g.restore(); } g.save(); g.rotate(Math.PI / 4); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); P2([[0, -24], [5, -5], [-5, -5]]); g.fill(); } g.restore(); break;
      case "cog": g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 30 : 38; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = "rgba(0,0,0,.5)"; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); break;
      case "wings": for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { g.save(); g.scale(sd, 1); P2([[6, -4 + i * 8], [46 - i * 7, -18 + i * 9], [40 - i * 7, -8 + i * 9], [6, 4 + i * 8]]); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 4, 8, 0, 7); g.fill(); break;
      case "circuit": g.lineWidth = 4; for (const [a, b, c2, d] of [[-40, -20, 0, -20], [0, -20, 0, 20], [0, 20, 40, 20], [-30, 10, -10, 10], [10, -30, 30, -30]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.stroke(); } for (const [a, b] of [[-40, -20], [40, 20], [-30, 10], [30, -30], [0, 0]]) { g.beginPath(); g.arc(a, b, 6, 0, 7); g.fill(); } break;
      case "stars": for (const [a, b, r] of [[0, -6, 16], [-30, 22, 8], [28, 20, 9], [-22, -32, 6], [30, -30, 7]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; g.lineTo(a + Math.cos(t) * rr, b + Math.sin(t) * rr); } g.closePath(); g.fill(); } break;
      case "fang": P2([[-18, -34], [18, -34], [6, 30], [0, 40], [-6, 30]]); g.fill(); g.fillStyle = "rgba(0,0,0,.3)"; P2([[0, -30], [10, -30], [3, 28]]); g.fill(); break;
      case "swords": for (const a of [-.62, .62]) { g.save(); g.rotate(a); g.fillRect(-3.5, -46, 7, 66); P2([[-3.5, -46], [3.5, -46], [0, -56]]); g.fill(); g.fillRect(-14, 18, 28, 6); g.fillRect(-3, 24, 6, 16); g.restore(); } break;
      case "wheat": g.fillRect(-2, -10, 4, 52); for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { g.save(); g.translate(0, -36 + i * 9); g.rotate(sd * .6); g.beginPath(); g.ellipse(sd * 8, 0, 8, 4, 0, 0, 7); g.fill(); g.restore(); } break;
      case "claw": for (let i = -1; i <= 1; i++) { g.save(); g.rotate(i * .35); g.beginPath(); g.moveTo(-6, 34); g.quadraticCurveTo(-14, -6, 4, -40); g.quadraticCurveTo(2, -4, 6, 34); g.closePath(); g.fill(); g.restore(); } break;
      case "obelisk": P2([[-10, 40], [-8, -26], [0, -40], [8, -26], [10, 40]]); g.fill(); g.fillStyle = "rgba(255,255,255,.65)"; for (let i = 0; i < 3; i++) g.fillRect(-3, -14 + i * 14, 6, 6); break;
      case "rise": g.beginPath(); g.arc(0, 14, 26, Math.PI, 0); g.fill(); g.fillRect(-46, 16, 92, 5); g.fillRect(-36, 26, 72, 4); g.fillRect(-26, 34, 52, 3); for (let i = 0; i < 7; i++) { g.save(); g.translate(0, 14); g.rotate(-Math.PI / 2 + (i - 3) * .32); g.fillRect(-2, -48, 4, 14); g.restore(); } break;
      case "snow": for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.fillRect(-2.5, -42, 5, 42); for (const y of [-30, -18]) { g.save(); g.translate(0, y); for (const sd of [-1, 1]) { g.save(); g.rotate(sd * .8); g.fillRect(-2, -12, 4, 12); g.restore(); } g.restore(); } g.restore(); } break;
      case "lantern": g.fillRect(-4, -44, 8, 8); g.beginPath(); g.ellipse(0, 0, 26, 34, 0, 0, 7); g.fill(); g.fillStyle = "rgba(0,0,0,.3)"; for (const x of [-12, 0, 12]) g.fillRect(x - 1.5, -30, 3, 60); g.fillStyle = col; g.fillRect(-12, 32, 24, 6); g.fillRect(-2, 38, 4, 12); break;
      case "blossom": for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -20, 13, 20, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = "rgba(160,40,80,.8)"; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); break;
      case "candle": g.fillRect(-10, -8, 20, 48); g.beginPath(); g.moveTo(0, -42); g.quadraticCurveTo(12, -22, 0, -12); g.quadraticCurveTo(-12, -22, 0, -42); g.fill(); break;
    } g.restore(); }
  /* the cloth: a field with a woven texture, a border band and the emblem; drawn at w x h */
  function cloth(g, w, h, look) { const [bg, fg] = look.c; g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.08)"; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { g.fillStyle = x % 6 ? "rgba(0,0,0,.04)" : "rgba(255,255,255,.03)"; g.fillRect(x, 0, 1, h); }
    g.strokeStyle = fg; g.globalAlpha = .85; g.lineWidth = w * .035; g.strokeRect(w * .06, w * .06, w * .88, h - w * .12 - h * .14); g.globalAlpha = 1;
    /* a swallow-tail cut at the bottom */
    g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(w * .3, h); g.lineTo(w * .5, h * .86); g.lineTo(w * .7, h); g.closePath(); g.fill(); g.globalCompositeOperation = "source-over";
    emblem(g, look.e, w / 2, h * .42, w / 130, fg); }
  function clothCanvas(look, w = 128, h = 192) { const c = document.createElement("canvas"); c.width = w; c.height = h; cloth(c.getContext("2d"), w, h, look); return c; }

  /* ---------- the banner beside the Chieftain Hall ---------- */
  let flag = null;
  function flagFor(v, id, x) { const E = T(); if (!E || !v || !v.scene || !x) return null; const g = new E.Group(); g.name = "eo-banner";
    const pole = new E.Mesh(new E.CylinderGeometry(.09, .12, 9.5, 8), new E.MeshStandardMaterial({ color: 0x5c3d22, roughness: .9 })); pole.position.y = 4.75; g.add(pole);
    const cap = new E.Mesh(new E.SphereGeometry(.22, 10, 8), new E.MeshStandardMaterial({ color: 0xd8a84a, metalness: .7, roughness: .35 })); cap.position.y = 9.55; g.add(cap);
    const bar = new E.Mesh(new E.CylinderGeometry(.05, .05, 2.4, 6), pole.material); bar.rotation.z = Math.PI / 2; bar.position.set(1.2, 9.1, 0); g.add(bar);
    const tex = new E.CanvasTexture(clothCanvas(x.look, 256, 384)); tex.encoding = 3001;
    const geo = new E.PlaneGeometry(2.3, 3.45, 10, 14); geo.translate(1.2, 9.1 - 3.45 / 2, 0); const base = Float32Array.from(geo.attributes.position.array);
    const mat = new E.MeshStandardMaterial({ map: tex, side: 2, roughness: .9, transparent: true, alphaTest: .4 }); const cl = new E.Mesh(geo, mat); g.add(cl);
    let px = -6, pz = 22; try { const hall = v.plots && v.plots.get("command"); if (hall && hall.root) { const b = new E.Box3().setFromObject(hall.root); px = (b.min.x + b.max.x) / 2 - 7.5; pz = b.max.z + 7; } } catch (e) {}
    let py = 0; try { const hit = new E.Raycaster(new E.Vector3(px, 120, pz), new E.Vector3(0, -1, 0)).intersectObject(v.ground); if (hit[0]) py = hit[0].point.y; } catch (e) {}
    g.position.set(px, py, pz); g.rotation.y = .5; g.scale.setScalar(.95); v.scene.add(g);
    return { id, g, tick(now) { const t = now / 1000, a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const u = Math.max(0, base[i] - .05) / 2.35; a[i + 2] = Math.sin(t * 1.3 - base[i] * 1.6 + base[i + 1] * .25) * .22 * u + Math.sin(t * .7 + base[i + 1] * .9) * .06 * u; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); },
      dispose() { v.scene.remove(g); geo.dispose(); mat.dispose(); tex.dispose(); } }; }
  (function loop(now) { try { const v = window.ef && ef.base, p = R.me(); if (v && v.scene && p && ef.engine && ef.engine.view === v) { const id = eq(p, "banner"); if (!flag || flag.id !== id) { if (flag) flag.dispose(); flag = flagFor(v, id, piece(p, "banner")); } if (flag) flag.tick(now); } } catch (e) { if (!window.__wdErr) { window.__wdErr = 1; console.warn("wardrobe", e); } } requestAnimationFrame(loop); })(performance.now());

  /* ---------- the frame and title in the top bar (CSS, so the bar can redraw freely) ---------- */
  const FR = {
    wood: "border:3px solid #6b4423;box-shadow:0 0 0 2px #2a1608,inset 0 0 0 2px #a8743e",
    bronze: "border:3px solid #b8743a;box-shadow:0 0 0 2px #3a1e08,0 0 10px rgba(230,150,70,.45),inset 0 0 0 2px #f0b070",
    silver: "border:3px solid #c8d2dc;box-shadow:0 0 0 2px #2a3038,0 0 12px rgba(220,235,255,.55),inset 0 0 0 2px #f4f8ff",
    gold: "border:3px solid #f2c34a;box-shadow:0 0 0 2px #4a2e04,0 0 16px rgba(255,200,80,.75),inset 0 0 0 2px #fff0b0",
    laurel: "border:3px solid #6f9a3a;box-shadow:0 0 0 2px #1c2a0c,0 0 12px rgba(150,210,90,.55),inset 0 0 0 2px #d8f0a0",
    obsidian: "border:3px solid #22182e;box-shadow:0 0 0 2px #a07ad8,0 0 14px rgba(160,120,230,.6),inset 0 0 0 2px #6a4a9a",
    star: "border:3px solid #9fb2ff;box-shadow:0 0 0 2px #0a1030,0 0 16px rgba(150,170,255,.8),inset 0 0 0 2px #e8ecff",
    frost: "border:3px solid #cfeaff;box-shadow:0 0 0 2px #14324a,0 0 14px rgba(190,230,255,.8),inset 0 0 0 2px #ffffff",
    lantern: "border:3px solid #e0402a;box-shadow:0 0 0 2px #4a0a04,0 0 14px rgba(255,120,60,.7),inset 0 0 0 2px #ffd25a",
    petal: "border:3px solid #ff9cc2;box-shadow:0 0 0 2px #5a1a34,0 0 14px rgba(255,170,210,.7),inset 0 0 0 2px #ffe0ee",
    ghost: "border:3px solid #9fd8ff;box-shadow:0 0 0 2px #10141c,0 0 16px rgba(150,210,255,.7),inset 0 0 0 2px #e0f4ff"
  };
  /* Season Road rings: a double band in each season's two colours */
  [["#2a1a3a", "#e0c070"], ["#123a3a", "#9ff0e0"], ["#3a1414", "#ffb070"], ["#1a2a14", "#d8f08a"], ["#141e3a", "#a8c0ff"], ["#3a2a12", "#ffd890"], ["#24143a", "#d0a8ff"], ["#123048", "#b0e8ff"]].forEach(([d, l], i) => {
    FR["sea" + i] = `border:3px double ${l};box-shadow:0 0 0 2px ${d},0 0 0 4px ${l}88,0 0 14px ${l}99,inset 0 0 0 2px ${d}`; });
  const css = document.createElement("style"); css.textContent = Object.entries(FR).map(([k, v]) => `body[data-rlfrm="${k}"] #top .ava,.rlfr-${k}{${v}}`).join("\n") + `
body[data-rlfrm] #top .ava{border-radius:12px;box-sizing:border-box}
#top .ttl small{display:block}
#rlttl{position:fixed;z-index:5;pointer-events:none;font:700 10.5px/1.1 system-ui,sans-serif;color:#f1d38f;text-shadow:0 1px 2px #000;letter-spacing:.02em;white-space:nowrap;max-width:46vw;overflow:hidden;text-overflow:ellipsis}
body.panel-open #rlttl,body.rl-open #rlttl{display:none}
.rlwd-prev{display:flex;gap:14px;align-items:center}
.rlwd-ava{width:84px;height:84px;border-radius:16px;background:#2a2017 center/cover;flex:none;box-sizing:border-box}
.rlwd-ban{width:72px;height:108px;flex:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
.rlwd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}
.rlwd-pc{position:relative;text-align:center;border:1px solid rgba(255,194,122,.25);border-radius:14px;background:rgba(0,0,0,.28);padding:10px 8px;color:#f3e4c4;cursor:pointer}
.rlwd-pc.on{border-color:#f2c34a;box-shadow:0 0 0 1px #f2c34a,0 0 14px rgba(255,200,80,.35)}
.rlwd-pc.lock{opacity:.55;filter:grayscale(.7)}
.rlwd-pc b{display:block;font:700 12.5px/1.25 system-ui;margin-top:6px;color:#fff1d2}
.rlwd-pc small{display:block;font:500 11px/1.3 system-ui;opacity:.72;margin-top:3px}
.rlwd-pc canvas{width:54px;height:81px}
.rlwd-pc .fr{width:58px;height:58px;margin:4px auto 0;border-radius:12px;background:#2a2017 center/cover;box-sizing:border-box}
.rlwd-pc .tt{font:800 13px/1.2 Georgia,serif;color:#f1d38f;margin:14px 0 6px;min-height:32px;display:grid;place-items:center}
.rlwd-pc .bar{height:5px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:6px;overflow:hidden}.rlwd-pc .bar i{display:block;height:100%;background:#d9a441}
.rlwd-pc .nw{position:absolute;top:6px;right:6px;background:#e0412e;color:#fff;font:800 9.5px/1 system-ui;padding:3px 5px;border-radius:6px}`;
  document.head.appendChild(css);
  const tl = document.createElement("div"); tl.id = "rlttl";
  function hud() { const p = R.me(); if (!p) return; const fr = piece(p, "frame"), tt = piece(p, "title");
    if (document.body.dataset.rlfrm !== fr.look.k) document.body.dataset.rlfrm = fr.look.k;
    if (!tl.isConnected) document.body.appendChild(tl); const nm = [...document.querySelectorAll("#top .tb *")].find(e => e.childElementCount === 0 && e.textContent.trim().toUpperCase() === String(p.name || "").toUpperCase());
    if (!nm) { tl.style.display = "none"; return; } const r = nm.getBoundingClientRect(); tl.style.display = ""; tl.textContent = tt.name; tl.style.left = Math.round(r.left) + "px"; tl.style.top = Math.round(r.bottom + 1) + "px"; }
  setInterval(() => { try { hud(); } catch (e) {} }, 600);

  /* ---------- the Wardrobe page ---------- */
  const SEEN = "eo.wdseen"; const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN) || "{}"); } catch (e) { return {}; } };
  const markSeen = ids => { try { const s = seen(); ids.forEach(i => s[i] = 1); localStorage.setItem(SEEN, JSON.stringify(s)); } catch (e) {} };
  let tab = "banner";
  function avaUrl() { try { const a = document.querySelector("#top .ava"); const m = a && /url\(["']?([^"')]+)/.exec(a.style.backgroundImage); return m ? m[1] : ""; } catch (e) { return ""; } }
  function pageHTML() { const p = R.me() || {}, ban = piece(p, "banner"), fr = piece(p, "frame"), tt = piece(p, "title"), av = avaUrl();
    const list = all(p).filter(x => x.slot === tab), nOwn = list.filter(x => owns(p, x)).length, sn = seen();
    return `<div class="rl-card rlwd-prev"><canvas class="rlwd-ban" width="128" height="192" data-cl="${ban.id}"></canvas><div class="rlwd-ava rlfr-${fr.look.k}" style="background-image:url('${R.esc(av)}')"></div>
      <div class="rl-grow"><b style="font:800 17px Georgia,serif;color:#fff1d2">${R.esc(p.name || "")}</b><small style="display:block;color:#f1d38f;font:700 12.5px system-ui;margin-top:3px">${R.esc(tt.name)}</small><small style="display:block;opacity:.7;margin-top:6px">${R.esc(ban.name)} · ${R.esc(fr.name)}</small></div></div>
      <div class="rl-tabs">${[["banner", "Banners"], ["frame", "Frames"], ["title", "Titles"]].map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <p class="rl-note">${nOwn} of ${list.length} earned. Every piece is won by playing: ages, deeds, festivals and the Season Road.</p>
      <div class="rlwd-grid">${list.map(x => { const own = owns(p, x), on = eq(p, x.slot) === x.id, d = x.deed ? x.deed(p) : null, pc = d ? Math.min(1, d[0] / d[1]) : (own ? 1 : 0);
        const pic = x.slot === "banner" ? `<canvas width="128" height="192" data-cl="${x.id}"></canvas>` : x.slot === "frame" ? `<div class="fr rlfr-${x.look.k}" style="background-image:url('${R.esc(av)}')"></div>` : `<div class="tt">${R.esc(x.name)}</div>`;
        return `<button class="rlwd-pc${on ? " on" : ""}${own ? "" : " lock"}" data-a="eq" data-k="${x.id}" ${own ? "" : "data-lock=1"}>${own && !sn[x.id] && !Object.values(DEF).includes(x.id) ? `<i class="nw">NEW</i>` : ""}${pic}${x.slot === "title" ? "" : `<b>${R.esc(x.name)}</b>`}<small>${on ? "Wearing" : own ? "Tap to wear" : R.esc(x.how)}</small>${!own && d && d[1] > 1 ? `<div class="bar"><i style="width:${Math.round(pc * 100)}%"></i></div><small>${R.fmt(Math.min(d[0], d[1]))} / ${R.fmt(d[1])}</small>` : ""}</button>`; }).join("")}</div>`; }
  function after(b) { const pp = R.me(); b.querySelectorAll("canvas[data-cl]").forEach(c => { const x = find(pp, c.dataset.cl); if (x) cloth(c.getContext("2d"), c.width, c.height, x.look); });
    const p = R.me(); if (p) markSeen(all(p).filter(x => x.slot === tab && owns(p, x)).map(x => x.id)); }
  async function onClick(el) { const a = el.dataset.a;
    if (a === "tab") { tab = el.dataset.k; R.refresh(); return; }
    if (a === "eq") { const x = find(R.me(), el.dataset.k); if (el.dataset.lock) { R.toast(x.how, "info"); return; } const r = await R.cmd("wardrobe", { act: "equip", id: x.id });
      if (r && r.ok) { R.toast(`Wearing: ${x.name}`); R.sfx("click"); hud(); } else R.toast(r && r.err || "Try again", "bad"); R.refresh(); } }
  function open(t) { if (t) tab = t; R.page({ key: "wardrobe", kick: "Your realm", title: "The Royal Wardrobe", sub: "Your banner, your portrait frame and your title, all earned on the road from stone to stars.", html: pageHTML, after, onClick }); }
  R.add({ key: "wardrobe", order: 10, icon: "👑", name: "Royal Wardrobe", desc: () => { const p = R.me(); return p ? `${all(p).filter(x => owns(p, x)).length} of ${all(p).length} pieces earned` : "Banners, frames and titles"; },
    badge: () => { const p = R.me(); return p ? all(p).filter(x => owns(p, x) && !seen()[x.id] && !Object.values(DEF).includes(x.id)).length : 0; }, open });
  /* tapping your own portrait opens the Wardrobe from the profile */
  window.EOWARDROBE = { P, BY, owns, eq, find, all, open, cloth, clothCanvas, emblem, FR };
})();
