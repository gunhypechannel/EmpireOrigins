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
  const GROUPS = [["god", "Ancient Gods of the Void", "🗿"], ["titan", "Elemental Titans", "🌀"], ["event", "The Convergence", "🌌"], ["ancient", "Ancient World Bosses", "👹"], ["cosmic", "Cosmic Invasions", "☄️"], ["world", "World Bosses", "⚔️"], ["beast", "Wild Beasts", "🐾"]];
  const WORLD = ["guardian", "colossus", "warden", "devourer", "overlord"];
  function groupOf(d) { if (!d) return null; if (d.cc) return d.cc; if (d.beast) return "beast"; if (WORLD.includes(d.id)) return "world"; return null; }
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
  function legion() { const U = window.EOTROOPS || [], t = {}; const sp = U.filter(u => u.era === "space" || u.era === "modern"); (sp.length ? sp : U.slice(-6)).forEach(u => t[u.id] = 250); return t; }
  let army = "mine", tab = "titans", pend = null;
  R.defOp("lab", (eng, p, c) => { if (!(p.name === "IH IY IP E" || c.owner)) return { ok: false, err: "Owner only" };
    const D = (window.ef && ef.beastDefs && ef.beastDefs()) || {}, d = D[c.id]; if (!d) return { ok: false, err: "Unknown titan" };
    if (c.act === "summon") { try { const e = EOCC.dev(c.id); return e ? { ok: true, data: { x: e.x, y: e.y } } : { ok: false, err: "No room beside your city" }; } catch (e) { return { ok: false, err: String(e.message || e) }; } }
    if (c.act === "fight") { const A = eng.game && eng.game.alien || window.EOALIEN; if (!A || !A.labBoss) return { ok: false, err: "The lab isn't ready" };
      const L = [...A.g.world.entities.values()].find(e => e.kind === "boss" && e.bossType === c.id && (e.hp ?? 0) > 0 && !e.parent), mh = L ? (L.maxHp || d.hp) : d.hp;
      const fake = { id: "lab_" + c.id, kind: "boss", bossType: c.id, name: L ? L.name : d.name, x: p.x, y: p.y, hp: mh, maxHp: mh, level: L ? L.level : 9, phase: 0 };
      const troops = c.army === "legion" ? legion() : (() => { const t = {}; for (const k in p.troops || {}) if (p.troops[k] > 0) t[k] = p.troops[k]; return t; })();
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
    return top + ev + rowsHTML(); }
  async function onClick(el) { const a = el.dataset.a, k = el.dataset.k;
    if (a === "army") { army = k; R.render(); return; }
    if (a === "go") { const e = live(k)[0]; R.close(); if (!e) return; try { ef.setTab("map"); } catch (x) {} setTimeout(() => { try { ef.map.flyTo(e.x + .5, e.y + .5, 30, !0); } catch (x) {} }, 300); return; }
    el.disabled = true;
    if (a === "summon") { const r = await R.cmd("lab", { act: "summon", id: k, owner: 1 }); if (r && r.ok) { R.toast(`Summoned beside your city at X ${Math.floor(r.data.x)} Y ${Math.floor(r.data.y)} (this world only)`); } else R.toast(r && r.err || "Try again", "bad"); setTimeout(() => R.refresh(), 600); return; }
    if (a === "ev") { const r = await R.cmd("lab", { act: k, id: "convergence", owner: 1 }); R.toast(r && r.ok ? (k === "event" ? "The Celestial Convergence begins: the five Elementals are on the map" : "The Convergence is forming") : (r && r.err || "Try again"), r && r.ok ? "" : "bad"); setTimeout(() => R.refresh(), 800); return; }
    if (a === "fight") { const r = await R.cmd("lab", { act: "fight", id: k, army, owner: 1 }); if (!r || !r.ok) { R.toast(r && r.err || "Try again", "bad"); R.refresh(); return; }
      pend = 1; R.close(); try { ef.watchReport(r.data.rep); } catch (x) { pend = null; open(); } } }
  new MutationObserver(() => { if (pend && !document.body.classList.contains("in-battle")) setTimeout(() => { if (pend && !document.body.classList.contains("in-battle")) { pend = null; open(); } }, 400); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  function open() { R.page({ key: "lab", kick: "Owner", title: "Battle Lab", sub: "Every titan: where it is, summon it, test-fight it", html: pageHTML, onClick }); }
  const css = document.createElement("style"); css.textContent = `#rlm .bl-h{font:800 11px var(--f-display,system-ui);letter-spacing:.16em;text-transform:uppercase;color:#ffb070;margin:16px 2px 6px}
    #rlm .bl-r{display:flex;align-items:center;gap:10px}#rlm .bl-im{flex:none;width:52px;height:52px;border-radius:12px;background:#22160d center 25%/cover no-repeat;border:1px solid rgba(255,210,150,.25);display:flex;align-items:center;justify-content:center;font-size:22px}
    #rlm .bl-r small{display:block;opacity:.7;font-size:12px;margin-top:2px}#rlm .bl-r small.bl-on{color:#9fe07a;opacity:1}
    #rlm .bl-b{flex:none;display:flex;flex-direction:column;gap:6px}#rlm .bl-b .rl-btn{padding:7px 10px;min-width:92px;font-size:12px}
    #rlm .bl-arm{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:10px;font-size:13px}#rlm .bl-arm button{padding:6px 12px;border-radius:10px;border:1px solid rgba(255,214,120,.45);background:rgba(30,18,6,.75);color:#f5e6c8;font:700 12px inherit;text-transform:none}
    #rlm .bl-arm button.on{background:linear-gradient(180deg,#ffdc85,#c9821c);color:#2b1a04}`;
  document.head.appendChild(css);
  R.add({ key: "lab", order: 99, icon: "🧪", name: "Battle Lab", desc: () => { const D = defs(), sup = Object.values(D).filter(d => d.cc); return `${sup.filter(d => live(d.id).length).length} of ${sup.length} super titans on the map`; }, on: OWNER, open });
  window.EOLAB = { open, status, live };
})();
