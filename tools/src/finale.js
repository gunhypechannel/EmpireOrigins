/* Empire Origins — Season Finales, the Finale Record and the carved sigils (v162), EO's take on UDF's live season finales,
   the Galactic Record and the seal sigils.
   • Every season ends with a finale: in its last week the weekly boss is the season's finale titan, the thing the map has
     been building up to all season (the omens, the countdown, the Serpent coming ashore, the five fires going out...).
     Its pick depends on the strongest empire's age, so a young world never faces a god it can't touch.
   • The arrival is staged: the first time you look at the map that week, the camera flies slowly to it, letterboxed, while
     the hero says three lines, then its name. Tap to skip.
   • Bring it down before the season ends and the finale is HELD; if it walks away, it is LOST. The Finale Record keeps every
     result for good (when, who struck last, the top three), and every fighter of a held finale earns 100 Starshards and a
     Titan Core.
   • Each result is carved into the land in a ring round the pyramid: a stone slab with a gold-inlaid sigil for a held
     finale, a dark cracked one for a lost one.
   • Any finale can be watched again as a short film from the Record or the Season Log.
   Hooks (p162): the weekly boss picks EOFIN.weekType first and calls EOFIN.mark on the boss it raises; EOTITAN.slain is
   wrapped here. The lines are DRAFTS for the owner's approval. Slow motion, no flashes, textured stone throughout. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const DAY = 864e5, HOUR = 36e5, WEEK = 7 * DAY, TAU = Math.PI * 2;
  const EC = () => window.EOECHO, AR = () => window.EOARCS;
  const G = () => { try { return window.EOALIEN && EOALIEN.g && EOALIEN.g.world ? EOALIEN.g : null; } catch (e) { return null; } };
  const W = () => !(window.EOSW && EOSW.client && EOSW.client()); /* a Shared Realm player only reads: the host keeps the record */
  const ERAS = ["stone", "bronze", "iron", "classical", "medieval", "renaissance", "industrial", "worldwar", "modern", "space"];
  /* the finale titan of each season: the first whose age the strongest empire has reached */
  const FIN = { p0: ["tharok", "guardian"], ps: ["varkhoss", "warden", "guardian"], p1: ["omega0", "varkhoss", "warden", "guardian"], 0: ["wyrm", "devourer", "guardian"], 1: ["omega0", "varkhoss", "warden", "guardian"],
    2: ["ignaroth", "colossus"], 3: ["brood", "guardian"], 4: ["mirrorgate", "warden", "guardian"], 5: ["wyrm", "devourer", "warden"], 6: ["shardcol", "guardian"], 7: ["morvath", "colossus"], 8: ["eryndor", "warden", "guardian"], 9: ["solkaris", "colossus"] };
  /* DRAFT lines for the owner's approval: three for the arrival, then held and lost. {boss} is the titan's name. */
  const LINES = {
    p0: ["Every fire round the pyramid flared at once, and then went out.", "The ground is shaking from the east. Not an earthquake. Footsteps.", "This is what the omens were warning us about: {boss}.", "{boss} is down. The omens were a warning, and we listened.", "{boss} walked away from us, and the omens have gone quiet. We weren't ready."],
    ps: ["The beam went dark all at once.", "Far out past the hills, something is coming down the path the light made.", "This is what answered the call: {boss}.", "{boss} is down. Whatever sent it will know we answered back.", "{boss} has gone back the way it came. The pyramid is silent, and so is the sky."],
    p1: ["The last standing stone is lit. The circle is closed.", "The count has stopped. Everything has gone very quiet.", "Whatever the stones were counting down to is here: {boss}.", "{boss} has fallen. The stones have gone dark. The count is over, for now.", "{boss} outlasted the count. The stones are dark, but nobody feels safe."],
    0: ["The coast has split open from end to end.", "The sea is pulling back from the shore. Much too far.", "The Serpent has come ashore: {boss}.", "{boss} has been driven back into the deep. The coast is ours again.", "{boss} slid back into the sea on its own terms. The coast will remember."],
    1: ["The lattice has lit up all at once, every shard humming the same note.", "The black stone beside the pyramid has cracked open from inside.", "Something has climbed out of the black stone: {boss}.", "{boss} is broken, and the lattice has gone silent.", "{boss} has gone back into the stone. The lattice still hums at night."],
    2: ["The last fire is guttering.", "It's out. All five fires are dark.", "What the seal held is walking free: {boss}.", "{boss} is down, and someone has relit the first fire.", "{boss} is gone, and the five fires won't light again this year."],
    3: ["Every nest opened at dawn.", "The sky is thick with the swarm, and it's all heading one way.", "The swarm has a heart, and it's here: {boss}.", "{boss} has fallen. Without it, the nests are dying.", "{boss} has gone back to the nests. They're quiet, but they're still there."],
    4: ["The mirror web has closed round the pyramid.", "Every reflection in the world turned to look at us at the same moment.", "The mirrors have opened a door: {boss}.", "{boss} has shattered. Reflections are only reflections again.", "{boss} has gone back behind the glass. Be careful what you see in it."],
    5: ["The burning trail has stopped moving.", "The ground at the end of the trail is glowing, and it's rising.", "The Dark Door is open, and through it comes {boss}.", "{boss} is down. The ground is finally cooling.", "{boss} has sunk back below the earth. The trail is still warm."],
    6: ["The sun stopped in the sky for a whole breath.", "Every tear in the air has opened at once.", "Something has stepped through all of them together: {boss}.", "{boss} is broken, and the sundials agree again.", "{boss} slipped back into another hour. The sun still stutters sometimes."],
    7: ["The ring of ruins has stood up.", "Toppled columns are rising, stone by stone, round the pyramid.", "The graveyard has a king, and he's awake: {boss}.", "{boss} has fallen, and the ruins have lain down again.", "{boss} walked back into the ruins. Our city could be next."],
    8: ["The eye above the pyramid has closed.", "The Gate is opening beneath where it looked.", "The one who asks the riddle is here: {boss}.", "{boss} is down. We answered the riddle with an army.", "{boss} has gone back through the Gate. The riddle is still unanswered."],
    9: ["The stone star has cracked open.", "Light is pouring out of the cracks, and the stone field is warm.", "What was inside the star has woken: {boss}.", "{boss} has fallen. The stone is already cracking back into soil.", "{boss} has gone, and the stone field stays stone."] };
  /* v175 the Aetherion seasons end with a WITNESSED finale: no titan, the camera pulls back to the sky event and the hero
     says three lines (approved by the owner from "the story from the ground", Dec 2026). */
  const WIT = { a1: ["The star has woken.", "Its light is moving, as if it's looking for something.", "The traders from the stars have a name for it: Vesper Station. And it is alive.", "We watched it wake. Nobody slept that night."],
    a2: ["Its shadow crossed the whole land at noon, and the birds went silent.", "Then it passed us by, and came down on Nhalis.", "It didn't break. It sank into the planet like a stone into water.", "We were spared. Nhalis was not."],
    a3: ["The needles all lit at once.", "A sound came down from the sky, deep enough to shake the walls.", "Nhalis has finished whatever it was doing to itself.", "Nhalis is quiet now, and it glows."],
    a4: ["The dark in the centre of the ring turned to light.", "Through it, for a moment, we saw stars that aren't ours.", "The ring is open.", "It's a door. Someone built it to be opened from both sides."] };
  /* the Season of the Black Stone's finale gains one line after it is held or lost (approved, Dec 2026) */
  const STONE = "The stargazers say the black stone fell from a great wreck somewhere in the sky. Some of it is still up there, drifting.";
  const defs = () => { try { return ef.beastDefs(); } catch (e) { return {}; } };
  const nm = ty => { const d = defs()[ty]; return d && d.name || "the titan"; };
  const fill = (s, ty) => String(s || "").replace(/\{boss\}/g, nm(ty));
  const dd = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const sea = t => { const e = EC(); return e ? e.season(t) : null; };
  const idOf = s => { const a = AR(); return a ? a.idOf(s) : (s.prologue ? (["p0", "ps", "p1"][Math.max(0, s.k)] || "p1") : s.cyc); };
  const finStart = s => s.end - WEEK;
  function maxEra(g) { let n = 0; try { for (const p of g.players.values()) { if (p.bot) continue; const i = Math.max(ERAS.indexOf(p.era), p.era === "ww" ? 7 : -1); if (i > n) n = i; } } catch (e) {} return n; }
  function pick(id, era) { const D = defs(), L = FIN[id] || ["guardian"]; for (const ty of L) { const d = D[ty]; if (d && (d.era == null || d.era <= era)) return ty; } return L[L.length - 1]; }

  /* ---------- the record: world meta "eofin" ---------- */
  function load(g) { g = g || G(); let m = null; try { m = JSON.parse(g.store.getMeta("eofin") || "null"); } catch (e) {} return m && m.v === 1 ? m : { v: 1, s: {} }; }
  function save(g, m) { try { (g || G()).store.setMeta("eofin", JSON.stringify(m)); } catch (e) {} }
  function rec(k) { try { const g = G(); return g ? load(g).s[k] || null : null; } catch (e) { return null; } }

  /* the weekly boss asks this first: in a season's last week, the finale titan */
  function weekType(t) { try { const s = sea(t + HOUR); if (!s || t + HOUR < finStart(s) || WIT[idOf(s)]) return null; const g = G(); if (!g) return null; const r = load(g).s[s.k]; if (r && r.r) return null; return pick(idOf(s), maxEra(g)); } catch (e) { return null; } }
  /* ...and calls this on the boss it raises */
  function mark(ent, t) { try { const s = sea(t + HOUR), g = G(); if (!s || !g || t + HOUR < finStart(s) || ent.bossType !== weekType(t) && !(ent.fin === s.k)) return; if (ent.fin === s.k) return;
    ent.fin = s.k; ent.maxHp = Math.round((ent.maxHp || ent.hp) * 1.5); ent.hp = ent.maxHp; ent.expires = s.end; try { g.saveEntity(ent); } catch (e) {}
    const m = load(g); if (!m.s[s.k]) { m.s[s.k] = { k: s.k, id: idOf(s), ty: ent.bossType, n: ent.name, at: t + HOUR, end: s.end, ent: ent.id }; save(g, m); }
    try { g.sink.all({ t: "notice", kind: "bad", text: `🔺 Season Finale: ${ent.name} has come. Bring it down before the season ends!` }); } catch (e) {} } catch (e) { console.warn("fin mark", e); } }
  /* held: the titan falls before the season ends */
  function held(eng, ent, def, killer, now) { try { if (ent.fin == null) return; const g = eng.g, m = load(g), r = m.s[ent.fin] || (m.s[ent.fin] = { k: ent.fin, id: null, ty: ent.bossType, n: ent.name, at: now }); if (r.r) return;
    const C = Object.entries(ent.contrib || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    Object.assign(r, { r: "held", t: now, kb: killer ? killer.name : "", top: C.slice(0, 3).map(([u, v]) => { const P = g.players.get(u); return { n: P ? P.name : "An empire", d: Math.round(v) }; }), of: C.length }); save(g, m);
    for (const [u] of C) { const P = g.players.get(u); if (!P || P.bot) continue; try { g.giveReward(P, { gems: 100, items: { mat_core: 1 } }); } catch (e) { P.gems = (P.gems || 0) + 100; } P.finHeld = (P.finHeld || 0) + 1; try { g.notice(u, "good", `🔺 The finale is held! 100 Starshards and a Titan Core for standing against ${ent.name}.`); } catch (e) {} try { g.touch(P); } catch (e) {} }
    try { window.EOARCH && EOARCH.log && C.forEach(([u]) => { const P = g.players.get(u); P && !P.bot && EOARCH.log(P, "fin", `Held the finale against ${ent.name}`, now); }); } catch (e) {}
  } catch (e) { console.warn("fin held", e); } }
  /* lost: the season ends with the titan still standing */
  function sweep() { const g = G(); if (!g || !W()) return; const m = load(g), T = g.now ? g.now() : Date.now(); let ch = false;
    try { const s = sea(T), id = s && idOf(s); if (s && WIT[id] && T >= finStart(s) && !m.s[s.k]) { m.s[s.k] = { k: s.k, id, r: "witnessed", at: finStart(s), t: finStart(s), end: s.end }; ch = true; } } catch (e) {}
    for (const k in m.s) { const r = m.s[k]; if (r.r) continue; const e = r.ent && g.world.entities.get(r.ent), alive = e && (e.hp ?? 0) > 0;
      if (T >= (r.end || 0) || (!e && T >= r.at + HOUR)) { r.r = "lost"; r.t = Math.min(T, r.end || T); ch = true; } else if (!alive && e) { /* fell without the hook: count it */ r.r = "held"; r.t = T; r.kb = r.kb || ""; ch = true; } }
    if (ch) { save(g, m); carve(true); } }
  setInterval(() => { try { sweep(); } catch (e) {} }, 15e3);
  (function hook() { const T = window.EOTITAN; if (!T || !T.slain) return setTimeout(hook, 500); if (T.__fin) return; const prev = T.slain; T.slain = function (eng, ent, def, killer, now) { try { held(eng, ent, def, killer, now); } catch (e) {} return prev.apply(this, arguments); }; T.__fin = 1; })();

  /* the hero's word on the result, once */
  function sayResult() { try { const g = G(); if (!g || !window.EOADV) return; const m = load(g); let seen = {}; try { seen = JSON.parse(localStorage.getItem("eo.finSaid") || "{}"); } catch (e) {}
    for (const k in m.s) { const r = m.s[k]; if (!r.r || seen[k] || Date.now() - (r.t || 0) > 3 * DAY) continue; if (r.r === "witnessed") continue; const L = LINES[r.id] || LINES[idOf(sea(r.at))]; if (!L) continue; seen[k] = 1; try { localStorage.setItem("eo.finSaid", JSON.stringify(seen)); } catch (e) {}
      EOADV.note(null, fill(L[r.r === "held" ? 3 : 4], r.ty), { once: "fin:" + k }); if (String(r.id) === "1") setTimeout(() => { try { EOADV.note(null, STONE, { once: "fin:" + k + ":stone" }); } catch (e) {} }, 9000); } } catch (e) {} }
  setInterval(sayResult, 9e3);

  /* ---------- the staged arrival on the map ---------- */
  const css = document.createElement("style"); css.textContent = `
#finfilm{position:fixed;inset:0;z-index:300;pointer-events:auto;overflow:hidden;font-family:Georgia,"Times New Roman",serif}
#finfilm .bar{position:absolute;left:0;right:0;height:12vh;background:#050403;transition:transform 2.4s ease}
#finfilm .bar.t{top:0;transform:translateY(-100%)} #finfilm .bar.b{bottom:0;transform:translateY(100%)}
#finfilm.on .bar{transform:none}
#finfilm .vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55));opacity:0;transition:opacity 2.4s}
#finfilm.on .vig{opacity:1}
#finfilm .cap{position:absolute;left:50%;bottom:calc(12vh + 18px);padding:14px 18px;border-radius:14px;background:radial-gradient(ellipse at center,rgba(6,4,2,.6),rgba(6,4,2,0) 75%);transform:translateX(-50%);width:min(88vw,620px);text-align:center;color:#f6e7c8;font:italic 500 clamp(16px,2.4vw,22px)/1.45 Georgia,serif;text-shadow:0 2px 6px #000,0 0 18px rgba(0,0,0,.8);opacity:0;transition:opacity 1.6s}
#finfilm .cap.on{opacity:1}
#finfilm .ttl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;opacity:0;transition:opacity 2.2s;width:min(96vw,760px);padding:34px 18px;background:radial-gradient(ellipse at center,rgba(6,4,2,.72) 0%,rgba(6,4,2,.5) 45%,rgba(6,4,2,0) 72%)}
#finfilm .ttl.on{opacity:1}
#finfilm .ttl small{display:block;font:800 12px system-ui,sans-serif;letter-spacing:.32em;color:#e9b765;text-shadow:0 2px 4px #000}
#finfilm .ttl b{display:block;margin:8px 0 6px;font:800 clamp(26px,5vw,44px)/1.1 Georgia,serif;color:#fff1d2;text-shadow:0 3px 0 rgba(0,0,0,.5),0 0 26px rgba(0,0,0,.9)}
#finfilm .ttl i{display:block;font:500 14px/1.4 system-ui,sans-serif;font-style:normal;color:#f3e4c4;opacity:.9;text-shadow:0 2px 4px #000}
#finfilm .skip{position:absolute;right:14px;top:calc(12vh + 10px);border:1px solid rgba(255,194,122,.35);background:rgba(0,0,0,.45);color:#f3e4c4;border-radius:10px;padding:7px 12px;font:700 12px system-ui;cursor:pointer;opacity:.85}
#finfilm .art{position:absolute;inset:12vh 0;background:#0b0806 center/cover no-repeat;opacity:0;transition:opacity 3s}
#finfilm .art.on{opacity:1}
#finfilm .art::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 30%,transparent 60%,rgba(0,0,0,.7)),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.09'/%3E%3C/svg%3E")}
body.fin-film #eorail,body.fin-film .ed-live{opacity:0!important;pointer-events:none!important}
#rlm .fr-s{display:flex;gap:10px;align-items:center}
#rlm .fr-s .sg{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font:800 18px Georgia,serif;border:2px solid #d9a441;color:#ffd56a;background:radial-gradient(circle at 35% 30%,#4a3a28,#1b140c)}
#rlm .fr-s .sg.lost{border-color:#5a4c44;color:#8c7c70;background:radial-gradient(circle at 35% 30%,#2a2420,#0e0b09)}
#rlm .fr-s .sg.wit{border-color:#5fd6c4;color:#8ff0e0;background:radial-gradient(circle at 35% 30%,#1f3a38,#0a1414)}
#rlm .fr-s .sg.open{border-style:dashed;color:#e9b765}`;
  document.head.appendChild(css);
  let film = null;
  function overlay(withArt) { const o = document.createElement("div"); o.id = "finfilm"; o.innerHTML = `${withArt ? '<div class="art"></div>' : ""}<div class="vig"></div><div class="bar t"></div><div class="bar b"></div><div class="cap"></div><div class="ttl"><small></small><b></b><i></i></div><button class="skip">Skip ›</button>`;
    document.body.appendChild(o); requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("on"))); return o; }
  /* everything but the map's own canvas steps aside while a film plays */
  let hidden = [];
  function hideHUD() { showHUD(); try { const cv = (ef.map && (ef.map.renderer && ef.map.renderer.domElement || ef.map.engine && ef.map.engine.canvas)) || document.querySelector("canvas"); let node = document.body;
    for (let d = 0; d < 12 && node && node !== cv; d++) { let next = null; for (const c of [...node.children]) { if (c.id === "finfilm" || c.id === "eo-nhalis" || c.id === "eo-aeth" || c.tagName === "SCRIPT" || c.tagName === "STYLE") continue; if (cv && c.contains(cv)) { next = c; continue; } if (c === cv) continue; hidden.push([c, c.style.visibility]); c.style.visibility = "hidden"; } node = next; } } catch (e) {} }
  function showHUD() { for (const [c, v] of hidden) try { c.style.visibility = v; } catch (e) {} hidden = []; }
  function endFilm() { if (!film) return; const f = film; film = null; f.done = true; try { f.restore && f.restore(); } catch (e) {} document.body.classList.remove("fin-film"); showHUD(); const o = f.o; o.classList.remove("on"); o.querySelectorAll(".cap,.ttl,.art").forEach(x => x.classList.remove("on")); setTimeout(() => o.remove(), 2400); }
  /* a timed script of captions, then the title card */
  function script(o, lines, title, sub, kick, done) { const cap = o.querySelector(".cap"), ttl = o.querySelector(".ttl"); const T = []; let at = 1200;
    lines.forEach(l => { T.push(setTimeout(() => { cap.classList.remove("on"); setTimeout(() => { cap.textContent = l; cap.classList.add("on"); }, 900); }, at)); at += 6800; });
    T.push(setTimeout(() => { cap.classList.remove("on"); ttl.querySelector("small").textContent = kick; ttl.querySelector("b").textContent = title; ttl.querySelector("i").textContent = sub; ttl.classList.add("on"); }, at));
    T.push(setTimeout(() => { ttl.classList.remove("on"); setTimeout(done, 1600); }, at + 6000)); return T; }
  function arrive(ent, k, id) { if (film) return; const m = ef.map; if (!m || !m.camera || !m.controls) return; const L = LINES[id] || LINES.p0, ty = ent.bossType;
    const o = overlay(false); document.body.classList.add("fin-film"); hideHUD(); const cam0 = m.camera.position.clone(), tg0 = m.controls.target.clone(), en0 = m.controls.enabled;
    const P = m.w(ent.x + .5, ent.y + .5), a0 = Math.atan2(cam0.x - P.x, cam0.z - P.z), t0 = performance.now(), DUR = 1200 + 3 * 6800 + 6000;
    const f = film = { o, done: false, restore: () => { m.controls.enabled = en0; m.controls.target.copy(P); m.camera.position.set(P.x + Math.sin(a0 + .5) * 30, P.y + 22, P.z + Math.cos(a0 + .5) * 30); try { m.controls.update(); } catch (e) {} } };
    m.controls.enabled = false;
    (function step(now) { if (f.done) return; const t = Math.min(1, (now - t0) / DUR), e = t * t * (3 - 2 * t), a = a0 + t * .5, d = 74 - 44 * e, h = 46 - 24 * e;
      try { m.fly = null; m.camera.position.set(P.x + Math.sin(a) * d, P.y + h, P.z + Math.cos(a) * d); m.controls.target.set(P.x, P.y + 3, P.z); m.camera.lookAt(m.controls.target); } catch (x) {} requestAnimationFrame(step); })(t0);
    f.T = script(o, L.slice(0, 3).map(l => fill(l, ty)), nm(ty), `Bring it down before ${dd(ent.expires || Date.now() + WEEK)}, or the finale is lost.`, "SEASON FINALE", endFilm);
    o.querySelector(".skip").onclick = () => { (f.T || []).forEach(clearTimeout); endFilm(); }; }
  /* the witnessed finale: the camera rises slowly over the pyramid until the sky past the edge of the land is in view */
  function witness(k, id) { if (film) return; const m = ef.map, L = WIT[id]; if (!m || !m.camera || !m.controls || !L) return; const s = sea(EC().SRV0 + k * EC().VP_LEN + HOUR);
    const o = overlay(false); document.body.classList.add("fin-film"); hideHUD(); const en0 = m.controls.enabled; let py = null; try { py = [...ef.store.entities.values()].find(e => e.kind === "pyramid"); } catch (e) {}
    const P = py ? m.w(py.x + .5, py.y + .5) : m.controls.target.clone(), c0 = m.camera.position.clone(), a0 = Math.atan2(c0.x - P.x, c0.z - P.z), d0 = Math.max(40, Math.hypot(c0.x - P.x, c0.z - P.z)), h0 = Math.max(20, c0.y - P.y), t0 = performance.now(), DUR = 1200 + 3 * 6800 + 6000;
    if (id === "a2") { const sh = document.createElement("div"); sh.style.cssText = "position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 0%,rgba(4,6,8,.55) 18%,rgba(4,6,8,.62) 30%,transparent 48%);background-size:260% 100%;background-position:120% 0;transition:background-position 16s linear"; o.insertBefore(sh, o.firstChild); setTimeout(() => { sh.style.backgroundPosition = "-120% 0"; }, 800); }
    const f = film = { o, done: false, restore: () => { m.controls.enabled = en0; try { m.controls.update(); } catch (e) {} } }; m.controls.enabled = false;
    (function step(now) { if (f.done) return; const t = Math.min(1, (now - t0) / DUR), e = t * t * (3 - 2 * t), a = a0 + t * .35, d = d0 + (330 - d0) * e, h = h0 + (240 - h0) * e;
      try { m.fly = null; m.camera.position.set(P.x + Math.sin(a) * d, P.y + h, P.z + Math.cos(a) * d); m.controls.target.set(P.x, P.y, P.z); m.camera.lookAt(m.controls.target); } catch (x) {} requestAnimationFrame(step); })(t0);
    f.T = script(o, L.slice(0, 3), s ? (s.echo || s.name) : "Season finale", L[3], "SEASON FINALE · WITNESSED", endFilm); o.querySelector(".skip").onclick = () => { (f.T || []).forEach(clearTimeout); endFilm(); }; }
  setInterval(() => { try { if (film || document.hidden) return; const B = document.body.classList; if (B.contains("eolay-base") || B.contains("in-battle") || B.contains("rl-open") || document.querySelector("#heropick,.ed-live")) return;
    const T = Date.now(), s = sea(T), id = s && idOf(s); if (!s || !WIT[id] || T < finStart(s)) return; let seen = {}; try { seen = JSON.parse(localStorage.getItem("eo.finSeen") || "{}"); } catch (x) {} if (seen["w" + s.k]) return;
    seen["w" + s.k] = Date.now(); try { localStorage.setItem("eo.finSeen", JSON.stringify(seen)); } catch (x) {} witness(s.k, id); } catch (x) {} }, 2500);
  function finEnt() { try { for (const e of ef.store.entities.values()) if (e.fin != null && (e.hp ?? 0) > 0) return e; } catch (x) {} return null; }
  setInterval(() => { try { if (film || document.hidden) return; const B = document.body.classList; if (B.contains("eolay-base") || B.contains("in-battle") || B.contains("rl-open") || document.querySelector("#heropick,.ed-live")) return;
    const e = finEnt(); if (!e) return; let seen = {}; try { seen = JSON.parse(localStorage.getItem("eo.finSeen") || "{}"); } catch (x) {} if (seen[e.fin]) return; seen[e.fin] = Date.now(); try { localStorage.setItem("eo.finSeen", JSON.stringify(seen)); } catch (x) {}
    const s = sea(EC().SRV0 + e.fin * EC().VP_LEN + HOUR); arrive(e, e.fin, idOf(s)); } catch (x) {} }, 2500);

  /* ---------- the film: watch any finale again ---------- */
  function playFilm(k, id) { if (film) return; const r = rec(k), s = sea(EC().SRV0 + k * EC().VP_LEN + HOUR); id = id != null ? id : r && r.id != null ? r.id : idOf(s); if (WIT[id]) return witness(k, id); const ty = r ? r.ty : pick(id, 9), L = LINES[id] || LINES.p0;
    const o = overlay(true), art = o.querySelector(".art"); let url = ""; try { if (window.EOART && EOART.has("monster", ty)) url = EOART.url("monster", ty); } catch (e) {}
    art.style.backgroundImage = url ? `url("${url}")` : "radial-gradient(circle at 50% 45%,#3b2a1a,#0b0806)"; art.style.transition = "opacity 3s, background-position 40s linear"; art.style.backgroundPosition = "38% 40%";
    setTimeout(() => { art.classList.add("on"); art.style.backgroundPosition = "62% 46%"; }, 400);
    const res = !r || !r.r ? ["SEASON FINALE", nm(ty), r ? "Still standing. The season isn't over." : "Not yet fought."] : r.r === "held" ? ["FINALE HELD", nm(ty), `${dd(r.t)}${r.kb ? ` · ${r.kb} struck the last blow` : ""}${r.top && r.top.length ? ` · ${r.top.map(x => x.n).join(", ")}` : ""}`] : ["FINALE LOST", nm(ty), `${dd(r.t)} · it walked away`];
    const lines = L.slice(0, 3).map(l => fill(l, ty)); if (r && r.r) lines.push(fill(L[r.r === "held" ? 3 : 4], ty)); if (r && r.r && String(id) === "1") lines.push(STONE);
    const f = film = { o, done: false }; document.body.classList.add("fin-film"); hideHUD(); f.T = script(o, lines, res[1], res[2], (s ? (s.echo || s.name) + " · " : "") + res[0], endFilm);
    o.querySelector(".skip").onclick = () => { (f.T || []).forEach(clearTimeout); endFilm(); }; }

  /* ---------- the carved sigils round the pyramid ---------- */
  const E3 = () => window.EO3;
  const TX = {};
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function canvasTex(key, draw) { if (TX[key]) return TX[key]; const c = document.createElement("canvas"); c.width = c.height = 256; draw(c.getContext("2d"), 256, rnd(key.length * 977 + key.charCodeAt(key.length - 1))); const t = new (E3().CanvasTexture)(c); t.encoding = 3001; t.anisotropy = 4; return TX[key] = t; }
  const slabTex = (key, base) => canvasTex("sl" + key, (g, w, r) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let i = 0; i < 4200; i++) { g.fillStyle = `rgba(${r() < .55 ? "0,0,0" : "255,240,220"},${.06 + r() * .12})`; g.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 3); }
    for (let i = 0; i < 7; i++) { g.strokeStyle = `rgba(0,0,0,${.2 + r() * .2})`; g.lineWidth = 1; g.beginPath(); let x = r() * w, y = r() * w; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - .5) * 50; y += (r() - .5) * 50; g.lineTo(x, y); } g.stroke(); } });
  /* each season's sigil: a ring and a star with its own number of points; gold for held, bare cracked stone for lost */
  const SIGN = { p0: 3, ps: 13, p1: 12, 0: 5, 1: 4, 2: 5, 3: 6, 4: 8, 5: 7, 6: 9, 7: 10, 8: 6, 9: 11 };
  function sigilTex(id, ok) { return canvasTex("sg" + id + (ok ? "h" : "l"), (g, w, r) => { g.fillStyle = ok ? "#544638" : "#2e2924"; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${r() < .5 ? "0,0,0" : "255,240,220"},${.04 + r() * .08})`; g.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 3); }
    const c = w / 2, n = SIGN[id] || 5, ink = ok ? "rgba(255,206,110,.95)" : "rgba(18,14,12,.9)"; g.lineCap = g.lineJoin = "round";
    const groove = (fn, lw) => { g.lineWidth = lw + 4; g.strokeStyle = "rgba(0,0,0,.55)"; fn(); g.stroke(); g.lineWidth = lw; g.strokeStyle = ink; if (ok) { g.shadowColor = "rgba(255,170,60,.6)"; g.shadowBlur = 6; } fn(); g.stroke(); g.shadowBlur = 0; };
    groove(() => { g.beginPath(); g.arc(c, c, w * .4, 0, TAU); }, 7); groove(() => { g.beginPath(); g.arc(c, c, w * .33, 0, TAU); }, 3);
    groove(() => { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU - Math.PI / 2, rr = i % 2 ? w * .12 : w * .29; i ? g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr) : g.moveTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } }, 6);
    if (ok) { const G2 = g.createRadialGradient(c, c, 0, c, c, w * .4); G2.addColorStop(0, "rgba(255,220,140,.12)"); G2.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = G2; g.fillRect(0, 0, w, w); }
    else { g.strokeStyle = "rgba(8,6,5,.85)"; g.lineWidth = 3; for (let j = 0; j < 3; j++) { g.beginPath(); let x = c + (r() - .5) * 40, y = c + (r() - .5) * 40; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (r() - .5) * 70; y += (r() - .5) * 70; g.lineTo(x, y); } g.stroke(); } } }); }
  let grp = null, carvedKey = "";
  function carve(force) { try { const m = ef.map; if (!m || !m.scene || !m.terrainView || !E3()) return; const g = G(); if (!g) return; const M = load(g), done = Object.values(M.s).filter(r => r.r === "held" || r.r === "lost");
    const key = done.map(r => r.k + r.r).join(","); if (!force && key === carvedKey && grp) return; carvedKey = key;
    if (grp) { grp.parent && grp.parent.remove(grp); grp.traverse(o => o.geometry && o.geometry.dispose()); grp = null; } if (!done.length) return;
    const E = E3(); grp = new E.Group(); grp.name = "eo-fin-sigils"; m.scene.add(grp); const n = (m.terrain && m.terrain.size) || 448;
    let py = [0, 0]; try { const p = [...ef.store.entities.values()].find(e => e.kind === "pyramid"); if (p) py = [p.x - n / 2, p.y - n / 2]; } catch (e) {}
    const land = (x, z) => { try { return m.terrainView.heightAt(x + n / 2, z + n / 2) > .15; } catch (e) { return true; } }, gy = (x, z) => { try { return m.terrainView.groundAt(x + n / 2, z + n / 2) || 0; } catch (e) { return 0; } };
    const stone = new E.MeshStandardMaterial({ map: slabTex("a", "#3b332c"), roughness: .95, metalness: 0 });
    done.sort((a, b) => a.k - b.k).forEach(r => { const ok = r.r === "held"; let a = (r.k % 12) / 12 * TAU + .26, x = 0, z = 0;
      /* the flattest dry ground near its place in the ring */
      let best = null; for (let j = 0; j < 40; j++) { const aa = a + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * .05, rr = 41 + ((j >> 3) % 3 - 1) * 4, X = py[0] + Math.cos(aa) * rr, Z = py[1] + Math.sin(aa) * rr; if (!land(X, Z)) continue;
        const H = [gy(X - 1.8, Z - 1.8), gy(X + 1.8, Z - 1.8), gy(X - 1.8, Z + 1.8), gy(X + 1.8, Z + 1.8), gy(X, Z)], sp = Math.max(...H) - Math.min(...H); if (!best || sp < best.sp) best = { X, Z, aa, sp, H }; if (sp < .35) break; }
      if (best) { x = best.X; z = best.Z; a = best.aa; } else { x = py[0] + Math.cos(a) * 41; z = py[1] + Math.sin(a) * 41; }
      const h = best ? Math.max(...best.H) - .55 : gy(x, z), slab = new E.Mesh(new E.BoxGeometry(2.7, 1.3, 1.95), [stone, stone, new E.MeshStandardMaterial({ map: sigilTex(r.id, ok), roughness: .85, metalness: ok ? .25 : 0, emissive: ok ? 0x3a2408 : 0, emissiveMap: ok ? sigilTex(r.id, ok) : null, emissiveIntensity: ok ? .35 : 0 }), stone, stone, stone]);
      slab.position.set(x, h + .5, z); slab.rotation.y = -a + Math.PI / 2; slab.rotation.z = ok ? 0 : .06; slab.castShadow = slab.receiveShadow = true; slab.userData.fin = r.k; grp.add(slab); });
  } catch (e) { console.warn("fin carve", e); } }
  setInterval(() => carve(false), 4000);

  /* ---------- the Finale Record ---------- */
  function seasonsSoFar(T) { const e = EC(); if (!e) return []; const now = e.season(T), out = []; for (let k = now.k; k >= 0; k--) out.push(e.season(e.SRV0 + k * e.VP_LEN + HOUR)); return out; }
  function recordHTML() { const T = Date.now(), g = G(), M = g ? load(g) : { s: {} }, L = seasonsSoFar(T), H = Object.values(M.s).filter(r => r.r === "held").length, Lo = Object.values(M.s).filter(r => r.r === "lost").length;
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">${H} held · ${Lo} lost</b><small style="display:block;opacity:.75;margin-top:4px">Every season ends with a finale in its last week. Each result is carved into the land in a ring round the pyramid: gold for a held finale, dark cracked stone for a lost one.</small></div>` +
      L.map(s => { const r = M.s[s.k], id = idOf(s), fs = finStart(s), live = T >= fs && T < s.end && !(r && r.r), soon = T < fs;
        const wit = WIT[id]; const sg = r && r.r === "witnessed" ? `<div class="sg wit">◎</div>` : r && r.r ? (r.r === "held" ? `<div class="sg">✦</div>` : `<div class="sg lost">✕</div>`) : `<div class="sg open">${soon ? "…" : "!"}</div>`;
        const sub = r && r.r === "witnessed" ? `Witnessed ${dd(r.t)}: “${R.esc(wit ? wit[3] : "")}”` : wit && !r ? (soon ? `A witnessed finale, ${dd(fs)}` : `Witnessed in the sky, ${dd(fs)}`) : r && r.r === "held" ? `Held ${dd(r.t)} against ${R.esc(nm(r.ty))}${r.kb ? ` · ${R.esc(r.kb)} struck last` : ""}${r.top && r.top.length ? ` · top: ${r.top.map(x => R.esc(x.n)).join(", ")}` : ""}` : r && r.r === "lost" ? `Lost ${dd(r.t)} · ${R.esc(nm(r.ty))} walked away` : live ? `Now: ${R.esc(nm((r && r.ty) || pick(id, maxEra(g || { players: new Map() }))))} · ends in ${window.EOHERALD ? EOHERALD.left(s.end - T) : ""}` : soon ? `The finale begins ${dd(fs)}` : "No finale was fought this season";
        return `<div class="rl-card fr-s">${sg}<div class="rl-grow"><small style="display:block;font:600 11.5px system-ui;opacity:.75">${s.prologue ? "Prologue" : "Season " + (s.k - 1)} · ${dd(s.start)}</small><b style="display:block;font:800 15px Georgia,serif;color:#fff1d2">${R.esc(s.echo || s.name)}</b><small style="display:block;font:500 12px/1.35 system-ui;opacity:.8">${sub}</small></div>${r ? `<button class="rl-btn ghost" data-a="film" data-k="${s.k}">▶ Film</button>` : ""}</div>`; }).join(""); }
  function openRecord() { R.page({ key: "finrec", kick: "The Realm Herald", title: "The Finale Record", sub: "How every season ended", html: recordHTML, onClick: el => { if (el.dataset.a === "film") { R.close(); playFilm(+el.dataset.k); } } }); }

  /* ---------- the Herald's finale card ---------- */
  function heraldCard(T) { const s = sea(T); if (!s) return ""; const fs = finStart(s), g = G(), r = g ? load(g).s[s.k] : null, id = idOf(s), e = finEnt();
    let body; if (WIT[id]) body = r && r.r ? `<b>Witnessed: ${R.esc(s.echo || s.name)}</b><small>“${R.esc(WIT[id][3])}” · The next season begins in ${EOHERALD.left(s.end - T)}.</small>` : `<b>The finale of ${R.esc(String(s.echo || s.name).replace(/^The /, "the "))} will be in the sky, in ${EOHERALD.left(Math.max(0, fs - T))}</b><small>There is nothing to fight. Look up past the edge of the land.</small>`; else if (r && r.r) body = `<b>${r.r === "held" ? "Finale held" : "Finale lost"}: ${R.esc(nm(r.ty))}</b><small>${r.r === "held" ? `${r.kb ? R.esc(r.kb) + " struck the last blow · " : ""}` : ""}The next season begins in ${EOHERALD.left(s.end - T)}.</small>`;
    else if (T >= fs) { const pct = e ? Math.max(0, Math.round(e.hp / (e.maxHp || 1) * 100)) : 100; body = `<b>Season Finale: ${R.esc(nm((r && r.ty) || (e && e.bossType) || pick(id, maxEra(g || { players: new Map() }))))}</b><small>${pct}% health left · ends in ${EOHERALD.left(s.end - T)}</small><div class="rl-bar" style="margin-top:6px"><i style="width:${pct}%"></i></div>`; }
    else body = `<b>The finale of ${R.esc(String(s.echo || s.name).replace(/^The /, "the "))} begins in ${EOHERALD.left(fs - T)}</b><small>The season ends ${dd(s.end - 1)}. Hold the finale to carve its sigil into the land.</small>`;
    return `<div class="rl-card"><div class="rl-row"><div class="rl-ic">🔺</div><div class="rl-grow">${body}</div></div><div class="rl-row" style="margin-top:8px;gap:6px;justify-content:flex-end">${e ? `<button class="rl-btn" data-a="finfind">Find it</button>` : ""}<button class="rl-btn ghost" data-a="record">The Finale Record</button></div></div>`; }
  function recent(n) { const g = G(); if (!g) return []; return Object.values(load(g).s).filter(r => r.r).sort((a, b) => b.t - a.t).slice(0, n).map(r => r.r === "witnessed" ? { t: r.t, ic: "◎", x: `Witnessed in the sky: ${(WIT[r.id] || ["", "", "", ""])[3]}`, sub: "" } : ({ t: r.t, ic: r.r === "held" ? "🔺" : "🕳️", x: r.r === "held" ? `Finale held against ${nm(r.ty)}` : `Finale lost: ${nm(r.ty)} walked away`, sub: r.r === "held" && r.kb ? r.kb + " struck last" : "", go: null })); }
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("#rlm [data-a=finfind]"); if (!b) return; const e = finEnt(); if (!e) return; R.close(); try { ef.map.flyTo(e.x + .5, e.y + .5, 30); ef.map.selectTile(Math.floor(e.x), Math.floor(e.y)); } catch (x) {} }, true);

  window.EOFIN = { FIN, LINES, WIT, STONE, witness, weekType, mark, held, sweep, rec, resultOf: k => { const r = rec(k); return r && r.r ? { held: r.r === "held", r } : null; }, recent, heraldCard, openRecord, film: (k, id) => playFilm(+k, id), arrive, carve, pick, load, save };
})();
