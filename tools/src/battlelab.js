/* Empire Origins — the Battle Lab (v156), the owner's tool, mirroring UDF's Boss Lab.
   Owner only (the ruler "IH IY IP E", or localStorage eo.owner = 1); nobody else sees it.
   - Super Titans: all seventeen (seven Ancient Gods, five Elemental Titans, the Convergence, two Ancient World Bosses,
     two Cosmic Invasions) and the world bosses, each with where it is right now or when it comes back, a Go button,
     Summon (puts it beside your city, this world only) and Test fight.
   - Test fight: the real battle simulation against a fresh titan, watched like any battle, with your own army or a
     Space Age legion. A lab fight changes nothing: no troops lost, no damage to the real titan, no rewards, no report kept.
   - Events: start the Celestial Convergence or awaken the Final Ascendant now.
   Hook (p156): EOALIEN.labBoss builds the fight with the same simulator and report as a real attack. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const OWNER = () => { try { return (ef.store.me && ef.store.me.name === "IH IY IP E") || localStorage.getItem("eo.owner") === "1"; } catch (e) { return false; } };
  const defs = () => { try { return ef.beastDefs(); } catch (e) { return {}; } };
  const art = id => { try { const A = window.EOART; if (A && A.has && A.has("monster", id)) return A.url("monster", id); } catch (x) {} return ""; };
  const GROUPS = [["god", "Ancient Gods of the Void", "🗿"], ["titan", "Elemental Titans", "🌀"], ["event", "The Convergence", "🌌"], ["ancient", "Ancient World Bosses", "👹"], ["cosmic", "Cosmic Invasions", "☄️"], ["world", "World Bosses", "⚔️"], ["inv", "Invasion forces", "🛡️"], ["beast", "Wild Beasts", "🐾"]];
  const WORLD = ["guardian", "colossus", "warden", "devourer", "overlord"];
  function groupOf(d) { if (!d) return null; if (d.cc) return d.cc; if (d.inv || d.raid) return "inv"; if (d.beast) return "beast"; if (WORLD.includes(d.id)) return "world"; return null; }
  const fmtT = ms => { ms = Math.max(0, ms); const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.ceil(ms % 36e5 / 6e4); return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`; };
  const cc = () => { try { const p = EOALIEN.pyramid(); return p && p.cc || {}; } catch (e) { return {}; } };
  function live(id) { const out = []; try { for (const e of ef.store.entities.values()) if (e.kind === "boss" && e.bossType === id && (e.hp ?? 0) > 0 && !e.parent) out.push(e); } catch (x) {} return out; }
  function status(id, d) { const L = live(id), T = Date.now(), C = cc();
    if (L.length) { const e = L[0]; return { on: e, txt: `● on the map at X ${Math.floor(e.x)} Y ${Math.floor(e.y)} · ${Math.max(1, Math.round((e.hp / (e.maxHp || 1)) * 100))}% health${L.length > 1 ? ` · ${L.length} of them` : ""}` }; }
    if (d.cc === "titan") return { txt: C.stage === "seals" ? "Fallen this Convergence" : `Comes with the Celestial Convergence${C.next > T ? ` · next in ${fmtT(C.next - T)}` : ""}` };
    if (d.cc === "event") return { txt: C.stage === "awakening" ? "Forming now" : C.stage === "seals" ? `Forms when all five Elementals fall (${(C.killed || []).length}/5)` : "Forms after the five Elementals fall" };
    const ra = C.respawnAt && C.respawnAt[id]; if (ra && ra > T) return { txt: `Returns in ${fmtT(ra - T)}` };
    if (window.EOBOSSLIVE && (d.cc === "god" || d.cc === "cosmic")) return { txt: "Comes as a Weekly Boss in live mode" };
    return { txt: "Not on the map right now" }; }
  /* the two lab armies */
  function myArmy() { const p = R.me() || {}, t = {}; for (const k in p.troops || {}) if (p.troops[k] > 0) t[k] = p.troops[k]; return t; }
  function legion(n) { const U = window.EOTROOPS || [], t = {}; const sp = U.filter(u => u.era === "space" || u.era === "modern"); (sp.length ? sp : U.slice(-6)).forEach(u => t[u.id] = n || 250); return t; }
  let army = "mine", tab = "titans", pend = null;
  R.defOp("lab", (eng, p, c) => { if (!(p.name === "IH IY IP E" || c.owner)) return { ok: false, err: "Owner only" };
    const D = (window.ef && ef.beastDefs && ef.beastDefs()) || {}, d = D[c.id]; if (!d) return { ok: false, err: "Unknown titan" };
    if (c.act === "summon") { try { const e = EOCC.dev(c.id); return e ? { ok: true, data: { x: e.x, y: e.y } } : { ok: false, err: "No room beside your city" }; } catch (e) { return { ok: false, err: String(e.message || e) }; } }
    if (c.act === "fight") { const A = eng.game && eng.game.alien || window.EOALIEN; if (!A || !A.labBoss) return { ok: false, err: "The lab isn't ready" };
      const L = [...A.g.world.entities.values()].find(e => e.kind === "boss" && e.bossType === c.id && (e.hp ?? 0) > 0 && !e.parent), mh = L ? (L.maxHp || d.hp) : d.hp;
      const fake = { id: "lab_" + c.id, kind: "boss", bossType: c.id, name: L ? L.name : d.name, x: p.x, y: p.y, hp: mh, maxHp: mh, level: L ? L.level : 9, phase: 0 };
      const troops = c.army === "stress" ? legion(3000) : c.army === "legion" ? legion() : (() => { const t = {}; for (const k in p.troops || {}) if (p.troops[k] > 0) t[k] = p.troops[k]; return t; })();
      if (!Object.keys(troops).length) return { ok: false, err: "You have no troops at home: try the Space Age legion" };
      const rep = A.labBoss(p, fake, troops, c.army === "legion" ? "phalanx" : "horde"); return rep ? { ok: true, data: { rep } } : { ok: false, err: "That titan can't be simulated" }; }
    if (c.act === "event" || c.act === "awaken") { try { EOCC.dev(c.act); return { ok: true, data: {} }; } catch (e) { return { ok: false, err: String(e.message || e) }; } }
    return { ok: false, err: "Unknown action" }; });

  function rowsHTML() { const D = defs(), by = {}; for (const id in D) { const g = groupOf(D[id]); if (g) (by[g] = by[g] || []).push(D[id]); }
    let n = 0, on = 0; return GROUPS.filter(([g]) => by[g]).map(([g, title, ic]) => `<div class="bl-h">${ic} ${R.esc(title)}</div>` + by[g].map(d => { const st = status(d.id, d), im = art(d.id); n++; if (st.on) on++;
      return `<div class="rl-card bl-r"><div class="bl-im" style="${im ? `background-image:url('${im}')` : ""}">${im ? "" : ic}</div><div class="rl-grow"><b>${R.esc(d.name)}</b><small class="${st.on ? "bl-on" : ""}">${R.esc(st.txt)}</small></div>
        <div class="bl-b">${st.on ? `<button class="rl-btn" data-a="go" data-k="${d.id}">📍 Go</button>` : d.cc === "titan" || d.cc === "event" || /^shell|^mirror/.test(d.id) ? "" : `<button class="rl-btn" data-a="summon" data-k="${d.id}">✦ Summon</button>`}<button class="rl-btn" data-a="fight" data-k="${d.id}">⚔ Test</button></div></div>`; }).join("")).join(""); }
  function pageHTML() { if (!OWNER()) return `<div class="rl-card"><small>The Battle Lab is the owner's tool.</small></div>`; const C = cc(), D = defs(), sup = Object.values(D).filter(d => d.cc), onMap = sup.filter(d => live(d.id).length).length;
    const top = `<div class="rl-card"><b style="font:800 16px Georgia,serif">${onMap} of ${sup.length} super titans on the map now</b><small style="display:block;opacity:.75;margin-top:4px">The Ancient Gods, Ancient World Bosses and Cosmic Invasions roam the world and come back after they fall. The five Elemental Titans only come with the Celestial Convergence, and the Convergence itself forms after all five fall. ${window.EOBOSSLIVE ? "Live mode is on: Gods and Cosmic Invasions only come as Weekly Bosses." : "Test mode: everything is unlocked for every age."}</small>
      <div class="bl-arm"><span>Test fights use</span><button data-a="army" data-k="mine" class="${army === "mine" ? "on" : ""}">My army</button><button data-a="army" data-k="legion" class="${army === "legion" ? "on" : ""}">Space Age legion</button></div>
      <small style="display:block;opacity:.6;margin-top:6px">A test fight is the real battle simulation against a fresh titan. Nothing is lost or won, and the real titans aren't touched.</small></div>`;
    const ev = `<div class="rl-card"><b>The Celestial Convergence</b><small style="display:block;opacity:.75;margin-top:4px">Right now: ${R.esc(C.stage === "seals" ? `the five Elementals are on the map (${(C.killed || []).length}/5 fallen, ${C.endsAt ? `ends in ${fmtT(C.endsAt - Date.now())}` : ""})` : C.stage === "awakening" ? "the Convergence is forming" : C.stage === "active" ? "the Final Ascendant is awake" : `waiting${C.next > Date.now() ? `, next in ${fmtT(C.next - Date.now())}` : ""}`)}</small>
      <div class="sn-act" style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="rl-btn" data-a="ev" data-k="event">✦ Start the Convergence now</button><button class="rl-btn" data-a="ev" data-k="awaken">🌌 Awaken the Final Ascendant</button></div></div>`;
    const tabs = `<div class="rl-tabs">${[["titans", "Titans"], ["seasons", "Seasons"], ["inv", "Invasions"], ["stress", "Stress test"]].map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    if (tab === "seasons") return tabs + seasonsHTML(); if (tab === "stress") return tabs + stressHTML(); if (tab === "inv") return tabs + invHTML();
    return tabs + top + ev + rowsHTML(); }
  /* ---------- Seasons: the calendar in order, each season's hunts, skies, invasion and map arc, previewable week by week ---------- */
  const INV = { 1: ["shell", "🦀 The Shell Raiders", ["shellraider", "shellbrute", "shellmatriarch"]], 3: ["hive", "🦠 The Hive Spores", ["hivepod", "brood"]], 4: ["mirror", "🪞 The Mirror Plague", ["mirror", "mirrorgate"]], 7: ["cont", "⚙️ The Continuum", ["contsent", "contstalk", "resark"]], 9: ["choir", "🕯️ The Hollow Choir", ["choirseek", "choirreav", "cantor"]] };
  const dd = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  function seasonList() { const E = window.EOECHO; if (!E) return []; const out = []; for (let k = 0; k < 14; k++) { const s = E.season(E.SRV0 + k * E.VP_LEN + 36e5); out.push(s); } for (const d of [10, 21, 22, 23, 24, 25, 26, 37, 38, 39, 40, 41, 42, 43]) if (E.PRO + d >= 14) out.push(E.season(E.SRV0 + (E.PRO + d) * E.VP_LEN + 36e5)); /* v175-v176 the sky seasons on UDF's calendar */ return out; }
  function weekInfo(k, j) { const E = window.EOECHO, e = Math.round(E.VP_LEN / E.WEEK) * k + j - 2, hk = E.rotKeyS ? E.rotKeyS(e) : null, sk = E.rotKey ? E.rotKey(e) : null, H = hk && E.HUNT[hk], S = sk && E.SKY[sk];
    return { hunt: H ? `${H[1]} Hunt of Omens: ${H[3].replace(/^the /, "The ")}` : "", sky: S ? `${S.ic} ${S.n}` : "" }; }
  function seasonsHTML() { const E = window.EOECHO, A = window.EOARCS; if (!E || !A) return `<div class="rl-card"><small>The season calendar isn't loaded.</small></div>`; const T = Date.now(), now = E.season(T), pv = (() => { try { return JSON.parse(localStorage.getItem("eo.arcPrev") || "null"); } catch (e) { return null; } })();
    const head = `<div class="rl-card"><b style="font:800 16px Georgia,serif">The seasons, in order</b><small style="display:block;opacity:.75;margin-top:4px">Every season lasts eight weeks, like UDF's, mirrors a UDF season and changes the world map week by week toward its finale (a teaser starts 30 hours before). The year starts with three prologue seasons (Omens, the Signal, the Countdown), then the ten-season cycle repeats. Preview any week of any season's map on this device.</small>
      ${pv ? `<div class="rl-row" style="margin-top:10px"><div class="rl-grow"><b style="color:#9fe07a">Previewing: ${R.esc(A.ARCS[pv.id].kick)} · ${pv.w ? "week " + pv.w : "teaser"}</b><small>${R.esc((A.ARCS[pv.id].say || [])[pv.w] || "")}</small></div><button class="rl-btn" data-a="arcOff">Stop preview</button></div>` : ""}</div>`;
    return head + seasonList().map(s => { const id = A.idOf(s), D = A.ARCS[id], iv = !s.prologue && INV[s.cyc], cur = s.k === now.k, past = s.end < T;
      return `<div class="rl-card bl-sea${cur ? " cur" : ""}${past ? " past" : ""}"><div class="rl-row"><div class="rl-grow"><small class="bl-k">${s.prologue ? "Prologue" : "Season " + (s.k - 1)} · ${dd(s.start)} – ${dd(s.end - 1)}${cur ? " · NOW" : ""}</small>
        <b style="font:800 16px Georgia,serif;display:block">${R.esc(s.echo || s.name)}</b><small>Echo of UDF's ${R.esc(s.name)}${iv ? ` · invasion: ${iv[1]}` : ""}</small></div></div>
        <div class="bl-wk">${[1, 2, 3, 4, 5, 6, 7, 8].map(j => { const w = weekInfo(s.k, j); return `<div><b>Week ${j}</b><small>${R.esc(w.hunt || "—")}</small><small>${R.esc(w.sky || "")}</small>${iv && j === 3 ? `<small style="color:#ffb070">Raid: ${R.esc({ shell: "The Shell Matriarch", mirror: "The Mirror Gate", hive: "The Brood Matriarch", cont: "The Resurrection Ark", choir: "The Pale Cantor" }[iv[0]])}</small>` : ""}</div>`; }).join("")}</div>
        <div class="bl-map"><span>🗺️ Map: ${R.esc(D ? D.kick : "—")}</span>${D ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map(w => `<button data-a="arc" data-k="${id}" data-w="${w}" class="${pv && String(pv.id) === String(id) && pv.w === w ? "on" : ""}">${w ? "W" + w : "Teaser"}</button>`).join("") : ""}</div></div>`; }).join(""); }
  /* ---------- Stress test: every boss, titan, beast and invasion unit through the real simulator, like UDF's ---------- */
  const ST = { rows: [], run: false, at: 0, armyN: 0 };
  function cases() { const D = defs(), out = []; for (const id in D) { const d = D[id], g = groupOf(d) || (d.inv || d.raid ? "inv" : null); if (!g || !d.phases) continue; out.push({ id, d, g }); }
    const ord = ["god", "titan", "event", "ancient", "cosmic", "world", "inv", "beast"]; return out.sort((a, b) => ord.indexOf(a.g) - ord.indexOf(b.g) || String(a.d.name).localeCompare(b.d.name)); }
  function check(rep, d) { const bad = [], B = rep && rep.boss; if (!rep) return ["no report"]; if (!B) return ["no boss data"];
    if (!Array.isArray(B.rounds) || !B.rounds.length) bad.push("no rounds"); if (!isFinite(B.damage) || B.damage < 0) bad.push("bad damage");
    if (!(B.hpEnd <= B.hpStart)) bad.push("health went up"); if (B.phaseEnd != null && !(d.phases && d.phases[B.phaseEnd])) bad.push("bad phase");
    for (const k in rep.attacker && rep.attacker.survivors || {}) if (!(rep.attacker.survivors[k] >= 0)) { bad.push("bad survivors"); break; }
    return bad; }
  function model(id) { try { const r = ef.mkBeast(id, 1); if (!r) return "no model"; let n = 0; r.traverse(o => { if (o.isMesh && o.visible !== false) n++; }); return n ? "" : "empty model"; } catch (e) { return "model: " + String(e.message || e).slice(0, 60); } }
  async function runStress() { if (ST.run) return; ST.run = true; ST.rows = []; ST.at = Date.now(); R.render(); const C = cases();
    for (const c of C) { const t = performance.now(); let row = { id: c.id, n: c.d.name, g: c.g, ok: false, bad: [] };
      try { const r = await R.cmd("lab", { act: "fight", id: c.id, army: "stress", owner: 1 }); const ms = Math.round(performance.now() - t);
        if (!r || !r.ok) row.bad = [r && r.err || "fight failed"]; else { const rep = r.data.rep, B = rep.boss; row.bad = check(rep, c.d); const mm = model(c.id); if (mm) row.bad.push(mm);
          Object.assign(row, { rep, ms, won: rep.winner === "attacker", rounds: B.rounds.length, pct: Math.round(B.damage / (B.maxHp || 1) * 100), lost: Object.values(rep.attacker.losses || {}).reduce((a, v) => a + (+v || 0), 0) }); }
      } catch (e) { row.bad = [String(e.message || e).slice(0, 80)]; }
      row.ok = !row.bad.length; ST.rows.push(row); if (R.isOpen("lab") && tab === "stress") R.refresh(); await new Promise(z => setTimeout(z, 30)); }
    ST.run = false; if (R.isOpen("lab")) R.refresh(); }
  function stressHTML() { const n = cases().length, done = ST.rows.length, ok = ST.rows.filter(r => r.ok).length, won = ST.rows.filter(r => r.won).length, G = { god: "🗿", titan: "🌀", event: "🌌", ancient: "👹", cosmic: "☄️", world: "⚔️", inv: "🛡️", beast: "🐾" };
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">Stress test</b><small style="display:block;opacity:.75;margin-top:4px">Every one of the ${n} bosses, titans, wild beasts and invasion units fights a huge Space Age stress army (3,000 of every modern and space unit) through the real battle simulator, and its model is built. A row passes when the fight and the model build cleanly. Nothing is lost or won.</small>
      <div class="rl-row" style="margin-top:10px"><div class="rl-grow">${done ? `<b style="color:${ok === done ? "#9fe07a" : "#ff9a7a"}">${ok} of ${done} passed</b><small>${won} won by the stress army · ${done - won} held${ST.run ? ` · running ${done}/${n}…` : ""}</small>` : "<small>Not run yet on this device.</small>"}</div><button class="rl-btn" data-a="stress"${ST.run ? " disabled" : ""}>${ST.run ? "Running…" : done ? "▶ Run again" : "▶ Run all " + n}</button></div>
      ${ST.run ? `<div class="rl-bar" style="margin-top:8px"><i style="width:${Math.round(done / n * 100)}%"></i></div>` : ""}</div>` +
      ST.rows.map(r => `<div class="rl-card bl-r st-r${r.ok ? "" : " bad"}"><div class="bl-im" style="width:38px;height:38px;font-size:18px">${r.ok ? "✅" : "❌"}</div><div class="rl-grow"><b>${G[r.g] || ""} ${R.esc(r.n)}</b>
        <small>${r.ok ? `${r.won ? `Beaten in ${r.rounds} round${r.rounds > 1 ? "s" : ""}` : `Held at ${100 - Math.min(100, r.pct)}% health after ${r.rounds} rounds`} · ${r.lost.toLocaleString()} troop${r.lost === 1 ? "" : "s"} lost · ${r.ms} ms` : R.esc(r.bad.join(", "))}</small></div>${r.rep ? `<div class="bl-b"><button class="rl-btn" data-a="replay" data-k="${R.esc(r.id)}">▶ Replay</button></div>` : ""}</div>`).join(""); }
  function invHTML() { let force = null; try { force = localStorage.getItem("eo.inv.force"); } catch (e) {} const D = defs(), E = window.EOECHO, L = seasonList();
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">Invasion seasons</b><small style="display:block;opacity:.75;margin-top:4px">Five seasons of the cycle bring an invasion (the echoes of UDF's Cube, Starhive, Mimic and Ruin seasons and the Season of the Dead Stars): raiders camp near every city all season, with new waves every 8 hours, and in week 3 their great raid boss rises for every empire to fight together. Preview one on this device: the page reloads with the invasion running.</small>
      ${force ? `<div class="rl-row" style="margin-top:10px"><div class="rl-grow"><b style="color:#9fe07a">Previewing: ${R.esc((Object.values(INV).find(x => x[0] === force) || [0, force])[1])}</b></div><button class="rl-btn" data-a="invOff">Stop preview</button></div>` : ""}</div>` +
      Object.entries(INV).map(([cyc, [kind, title, ids]]) => { const when = L.filter(s => !s.prologue && s.cyc === +cyc).map(s => dd(s.start)).join(", ");
        return `<div class="rl-card"><div class="rl-row"><div class="rl-grow"><b style="font:800 16px Georgia,serif">${R.esc(title)}</b><small>${R.esc(when ? "Next: " + when : "")}</small></div><button class="rl-btn" data-a="inv" data-k="${kind}">▶ Preview</button></div>
          ${ids.map(id => { const d = D[id]; if (!d) return ""; const im = art(id) || art(d.rig || ""); return `<div class="bl-r" style="margin-top:10px"><div class="bl-im" style="width:44px;height:44px;${im ? `background-image:url('${im}')` : ""}">${im ? "" : "⚔"}</div><div class="rl-grow"><b>${R.esc(d.name)}</b><small>${R.esc(d.raid || id === "brood" ? "Raid boss, week 3" : "Camps near every city")}</small></div><div class="bl-b"><button class="rl-btn" data-a="fight" data-k="${id}">⚔ Test</button></div></div>`; }).join("")}</div>`; }).join(""); }
  async function onClick(el) { const a = el.dataset.a, k = el.dataset.k;
    if (a === "army") { army = k; R.render(); return; }
    if (a === "stress") { runStress(); return; }
    if (a === "replay") { const x = ST.rows.find(r => r.id === k); if (!x || !x.rep) return; pend = 1; R.close(); try { ef.watchReport(x.rep); } catch (e) { pend = null; open(); } return; }
    if (a === "tab") { tab = k; R.render(); try { document.querySelector("#rlm .rl-body").scrollTop = 0; } catch (x) {} return; }
    if (a === "arc") { const w = +el.dataset.w, id = /^[a-z]/.test(k) ? k : +k; EOARCS.preview(id, w); R.close(); try { ef.setTab("map"); } catch (x) {} setTimeout(() => { try { const s = [...ef.store.entities.values()].find(e => e.kind === "pyramid"), me = ef.store.me; const far = ["0", "4", "5", "3"].includes(String(id)); const tx = far && me && me.x != null ? me.x : s ? s.x : 224, ty = far && me && me.y != null ? me.y : s ? s.y : 224; ef.map.flyTo(tx + .5, ty + .5, window.EOAETH && EOAETH.isSky(String(id)) ? 330 : 60, !0); } catch (x) {} }, 300); R.toast(`Map preview: ${EOARCS.ARCS[id].kick}, ${w ? "week " + w : "the teaser"} (this device only)`); return; }
    if (a === "arcOff") { EOARCS.preview(null); R.refresh(); return; }
    if (a === "inv" || a === "invOff") { try { a === "inv" ? localStorage.setItem("eo.inv.force", k) : localStorage.removeItem("eo.inv.force"); } catch (x) {} R.toast(a === "inv" ? "Starting the invasion preview…" : "Ending the invasion preview…"); setTimeout(() => location.reload(), 700); return; }
    if (a === "go") { const e = live(k)[0]; R.close(); if (!e) return; try { ef.setTab("map"); } catch (x) {} setTimeout(() => { try { ef.map.flyTo(e.x + .5, e.y + .5, 30, !0); } catch (x) {} }, 300); return; }
    el.disabled = true;
    if (a === "summon") { const r = await R.cmd("lab", { act: "summon", id: k, owner: 1 }); if (r && r.ok) { R.toast(`Summoned beside your city at X ${Math.floor(r.data.x)} Y ${Math.floor(r.data.y)} (this world only)`); } else R.toast(r && r.err || "Try again", "bad"); setTimeout(() => R.refresh(), 600); return; }
    if (a === "ev") { const r = await R.cmd("lab", { act: k, id: "convergence", owner: 1 }); R.toast(r && r.ok ? (k === "event" ? "The Celestial Convergence begins: the five Elementals are on the map" : "The Convergence is forming") : (r && r.err || "Try again"), r && r.ok ? "" : "bad"); setTimeout(() => R.refresh(), 800); return; }
    if (a === "fight") { const r = await R.cmd("lab", { act: "fight", id: k, army, owner: 1 }); if (!r || !r.ok) { R.toast(r && r.err || "Try again", "bad"); R.refresh(); return; }
      pend = 1; R.close(); try { ef.watchReport(r.data.rep); } catch (x) { pend = null; open(); } } }
  new MutationObserver(() => { if (pend && !document.body.classList.contains("in-battle")) setTimeout(() => { if (pend && !document.body.classList.contains("in-battle")) { pend = null; open(); } }, 400); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  function open() { R.page({ key: "lab", kick: "Owner", title: "Battle Lab", sub: "Titans, seasons, invasions and the map, for the owner", html: pageHTML, onClick }); }
  const css = document.createElement("style"); css.textContent = `#rlm .bl-h{font:800 11px var(--f-display,system-ui);letter-spacing:.16em;text-transform:uppercase;color:#ffb070;margin:16px 2px 6px}
    #rlm .bl-r{display:flex;align-items:center;gap:10px}#rlm .bl-im{flex:none;width:52px;height:52px;border-radius:12px;background:#22160d center 25%/cover no-repeat;border:1px solid rgba(255,210,150,.25);display:flex;align-items:center;justify-content:center;font-size:22px}
    #rlm .bl-r small{display:block;opacity:.7;font-size:12px;margin-top:2px}#rlm .bl-r small.bl-on{color:#9fe07a;opacity:1}
    #rlm .bl-b{flex:none;display:flex;flex-direction:column;gap:6px}#rlm .bl-b .rl-btn{padding:7px 10px;min-width:92px;font-size:12px}
    #rlm .bl-arm{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:10px;font-size:13px}#rlm .bl-arm button{padding:6px 12px;border-radius:10px;border:1px solid rgba(255,214,120,.45);background:rgba(30,18,6,.75);color:#f5e6c8;font:700 12px inherit;text-transform:none}
    #rlm .bl-arm button.on{background:linear-gradient(180deg,#ffdc85,#c9821c);color:#2b1a04}
    #rlm .st-r.bad{border-color:rgba(255,120,100,.6)}#rlm .st-r small{font-size:12px}#rlm .bl-sea.cur{border-color:rgba(160,230,120,.7);box-shadow:0 0 16px rgba(140,220,110,.15)}#rlm .bl-sea.past{opacity:.6}#rlm .bl-k{font:800 10px var(--f-display,system-ui);letter-spacing:.14em;color:#ffb070;text-transform:uppercase}
    #rlm .bl-wk{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:10px}@media (min-width:700px){#rlm .bl-wk{grid-template-columns:repeat(4,1fr)}}#rlm .bl-wk>div{background:rgba(0,0,0,.25);border-radius:10px;padding:7px 9px}#rlm .bl-wk b{font-size:12px}#rlm .bl-wk small{display:block;font-size:11px;opacity:.8;margin-top:2px;line-height:1.3}
    #rlm .bl-map{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px;font-size:12px}#rlm .bl-map span{flex:1 1 100%;opacity:.85}#rlm .bl-map button{padding:6px 10px;border-radius:9px;border:1px solid rgba(255,214,120,.45);background:rgba(30,18,6,.75);color:#f5e6c8;font:700 12px inherit;text-transform:none}#rlm .bl-map button.on{background:linear-gradient(180deg,#ffdc85,#c9821c);color:#2b1a04}`;
  document.head.appendChild(css);
  R.add({ key: "lab", order: 99, icon: "🧪", name: "Battle Lab", desc: () => { const D = defs(), sup = Object.values(D).filter(d => d.cc); return `${sup.filter(d => live(d.id).length).length} of ${sup.length} super titans on the map`; }, on: OWNER, open });
  window.EOLAB = { open, status, live };
})();
