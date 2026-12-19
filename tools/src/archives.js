/* Empire Origins — the Royal Archives (v153), EO's take on UDF's Chronicle and Archives.
   Nothing here is new lore: every line is either your own empire's history, built from what really happened, or text
   the game already has (beast and titan descriptions, relic names the owner approved). The Echo Chronicle story stays
   where it is (EODEEP) and is linked from here.
   - Annals: your empire's history, newest first (founding, new ages, titans, killing blows, relics, legendaries,
     beasts found, keepsakes earned).
   - Bestiary: every wild beast and titan; the ones you have fought show their portrait and description.
   - Halls: Hall of Legends (your legendary gear), the Codex, your Titan Record and the Echo Chronicle. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  window.EOARCH = { log(p, k, x, t) { try { p.annals = (p.annals || []).concat([{ t: typeof t === "number" ? t : Date.now(), k, x: String(x || "") }]).slice(-200); } catch (e) {} } };
  const defs = () => { try { return ef.beastDefs(); } catch (e) { return {}; } };
  const gears = () => { try { return window.EOGEARS(); } catch (e) { return new Map(); } };
  const art = id => { try { const A = window.EOART; if (A && A.has && A.has("monster", id)) return A.url("monster", id); } catch (x) {} return ""; };
  const KIND = { ancient: "Ancient World Boss", cosmic: "Cosmic Invasion", titan: "Elemental Titan", event: "Celestial Convergence", god: "Ancient God" };
  const day = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  /* the annals: logged events plus everything the other systems already date-stamped */
  function annals(p) { const A = [], G = gears(), D = defs();
    if (p.createdAt) A.push({ t: p.createdAt, ic: "🏕️", x: `${p.name} was founded in the Stone Age` });
    for (const e of p.annals || []) if (e.k === "era") A.push({ t: e.t, ic: "🏛️", x: `Entered the ${e.x}` });
    for (const r of p.titans || []) A.push({ t: r.at, ic: r.me ? "⚔️" : "🛡️", x: r.me ? `Landed the killing blow on ${r.n}` : `Fought ${r.n} to its fall (#${r.rank} of ${r.of})` });
    const C = window.EOCATA ? EOCATA.RELICS : []; for (const id in p.codex || {}) { const r = C.find(x => x[0] === id); A.push({ t: p.codex[id], ic: r ? r[2] : "🏺", x: `Took the ${r ? r[1] : "relic"} from a Catacomb Warden` }); }
    for (const g of p.gear || []) if (g.q === 4 && g.at) { const d = G.get(g.id); A.push({ t: g.at, ic: "🌟", x: `Forged the legendary ${g.nm}${d ? `, ${d.name}` : ""}` }); }
    for (const b of (p.sanct && p.sanct.b) || []) { const s = window.EOSANCT && EOSANCT.SP[b.sp]; A.push({ t: b.born, ic: s ? s.ic : "🐾", x: `Hunters brought ${b.name} the ${s ? s.n.replace(/s$/, "").toLowerCase() : "beast"} home` }); }
    const sea = (p.wd && p.wd.sea) || {}; for (const id in (p.wd && p.wd.own) || {}) { const s = sea[id]; if (s && !/^ttl_slayer|^ban_titanfall/.test(id)) A.push({ t: p.wd.own[id], ic: s.slot === "banner" ? "🚩" : s.slot === "frame" ? "🖼️" : "📜", x: `Earned the ${s.name}` }); }
    return A.filter(e => e.t > 0).sort((a, b) => b.t - a.t); }
  /* the bestiary: beasts and titans, revealed once fought */
  function bestiary(p) { const D = defs(), seen = new Set(Object.keys((p.sanct && p.sanct.seen) || {})), fought = new Set((p.titans || []).map(r => r.ty)), out = [];
    try { for (const e of ef.store.entities.values()) if (e.kind === "boss" && e.contrib && e.contrib[p.id]) fought.add(e.bossType); } catch (x) {}
    for (const id in D) { const d = D[id]; if (!d || !(d.beast || d.cc) || /shell|raider|mimic/i.test(id + d.name)) continue; out.push({ id, d, met: seen.has(id) || fought.has(id), n: (p.sanct && p.sanct.seen && p.sanct.seen[id]) || 0 }); }
    return out.sort((a, b) => (b.met - a.met) || (!!a.d.cc - !!b.d.cc) || String(a.d.name).localeCompare(b.d.name)); }
  let tab = "annals", open1 = null;
  function annalsHTML(p) { const A = annals(p); if (!A.length) return `<div class="rl-card"><small>Your annals will fill as your empire makes its mark.</small></div>`; let last = "";
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">The Annals of ${R.esc(p.name || "your empire")}</b><small style="display:block;opacity:.7">${A.length} entr${A.length === 1 ? "y" : "ies"} · written as it happened</small></div>
      <div class="ar-tl">${A.map(e => { const d = day(e.t), h = d !== last ? `<div class="ar-day">${d}</div>` : ""; last = d; return h + `<div class="ar-e"><span>${e.ic}</span><p>${R.esc(e.x)}</p></div>`; }).join("")}</div>`; }
  function bestHTML(p) { const B = bestiary(p), n = B.filter(x => x.met).length;
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">The Bestiary</b><small style="display:block;opacity:.7">${n} of ${B.length} creatures met. Fight a beast or a titan to add its page.</small><div class="rl-bar" style="margin-top:8px"><i style="width:${B.length ? n / B.length * 100 : 0}%"></i></div></div>
      <div class="ar-grid">${B.map(x => { const im = x.met && art(x.id); return `<button class="ar-b${x.met ? "" : " no"}" data-a="b" data-k="${R.esc(x.id)}"><div class="im" style="${im ? `background-image:url('${im}')` : ""}">${im ? "" : x.met ? (x.d.cc ? "👹" : "🐾") : "?"}</div><b>${x.met ? R.esc(x.d.name) : "Unknown"}</b><small>${x.d.cc ? R.esc(KIND[x.d.cc] || "Titan") : "Wild beast"}</small></button>`; }).join("")}</div>`; }
  function pageOne(p, id) { const D = defs(), d = D[id]; if (!d) return ""; const x = bestiary(p).find(y => y.id === id), im = art(id), T = (p.titans || []).filter(r => r.ty === id);
    if (!x || !x.met) return `<div class="rl-card"><b>Unknown creature</b><small style="display:block;opacity:.7;margin-top:4px">Fight it on the map to fill this page.</small></div>`;
    return `<div class="rl-card ar-pg">${im ? `<div class="ar-hero" style="background-image:url('${im}')"></div>` : ""}<small class="tw-k" style="font:800 10px var(--f-display,system-ui);letter-spacing:.18em;color:#ffb070">${R.esc(d.cc ? KIND[d.cc] || "Titan" : "Wild beast")}</small>
      <b style="display:block;font:800 19px Georgia,serif">${R.esc(d.name)}</b>${d.desc ? `<p style="margin:8px 0 0;opacity:.9">${R.esc(d.desc)}</p>` : ""}
      <div class="tw-row" style="display:flex;justify-content:space-between;margin-top:10px;font-size:13px"><span>${d.beast ? "Brought down by your armies" : "Titans fought to their fall"}</span><b>${d.beast ? x.n : T.length}</b></div>
      ${T.length ? `<div class="tw-row" style="display:flex;justify-content:space-between;font-size:13px;margin-top:4px"><span>Your best place</span><b>#${Math.min(...T.map(r => r.rank))}</b></div>` : ""}
      ${window.EOSANCT && EOSANCT.SP[id] ? `<div style="margin-top:10px;font-size:13px;opacity:.85">${EOSANCT.SP[id].ic} Young ${R.esc(EOSANCT.SP[id].n.toLowerCase())} can be found after a hunt and raised in the Beast Sanctuary.</div>` : ""}</div>
      <button class="rl-btn" data-a="bk" style="width:100%">← Back to the Bestiary</button>`; }
  function hallsHTML(p) { const G = gears(), L = (p.gear || []).filter(g => g.q === 4), cx = Object.keys(p.codex || {}).length, tr = (p.titans || []).length;
    const row = (ic, t, s, a) => `<div class="rl-card rl-row"><div class="rl-ic" style="width:42px;height:42px;font-size:21px">${ic}</div><div class="rl-grow"><b>${t}</b><small>${s}</small></div>${a ? `<button class="rl-btn" data-a="go" data-k="${a}">Open</button>` : ""}</div>`;
    return `<div class="rl-card ar-legend"><b style="font:800 16px Georgia,serif">Hall of Legends</b>${L.length ? L.map(g => { const d = G.get(g.id); return `<div class="ar-l">${d ? d.icon : "⚔️"} <b>${R.esc(g.nm)}</b> <small>${R.esc(d ? d.name : "")}${g.at ? ` · forged ${day(g.at)}` : ""}</small></div>`; }).join("") : `<small style="display:block;opacity:.7;margin-top:4px">No legendary gear yet. Every finished craft at the Forge has a chance.</small>`}</div>
      ${window.EOAETH ? row("🔭", "Sky Records", "What our stargazers have seen in the sky", "sky") : ""}
      ${row("📖", "The Echo Chronicle", "The story of the seals, chapter by chapter", window.EODEEP && EODEEP.openChron ? "chron" : "")}
      ${row("🏺", "The Codex", `${cx} of 12 Catacomb relics`, window.EOCATA ? "codex" : "")}
      ${row("⚔️", "Titan Record", `${tr} titan${tr === 1 ? "" : "s"} fought · ${p.tslay || 0} killing blow${p.tslay === 1 ? "" : "s"}`, window.EOTITAN ? "titan" : "")}
      ${row("🐾", "Beast Sanctuary", `${((p.sanct && p.sanct.b) || []).length} beasts raised`, window.EOSANCT ? "sanct" : "")}`; }
  function pageHTML() { const p = R.me() || {};
    return `<div class="rl-tabs">${[["annals", "Annals"], ["best", "Bestiary"], ["halls", "Halls"]].map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>
      ${tab === "best" ? (open1 ? pageOne(p, open1) : bestHTML(p)) : tab === "halls" ? hallsHTML(p) : annalsHTML(p)}`; }
  const top = () => { try { document.querySelector("#rlm .rl-body").scrollTop = 0; } catch (e) {} };
  function onClick(el) { const a = el.dataset.a, k = el.dataset.k;
    if (a === "tab") { tab = k; open1 = null; R.render(); top(); return; }
    if (a === "b") { open1 = k; R.render(); top(); return; } if (a === "bk") { open1 = null; R.render(); return; }
    if (a === "go") { if (k === "sky") { R.close(); try { EOAETH.openSky(); } catch (e) {} return; } if (k === "chron") { R.close(); try { EODEEP.openChron(); } catch (e) {} return; }
      if (k === "codex") { EOCATA.open(); setTimeout(() => { const b = document.querySelector('#rlm [data-a=tab][data-k=codex]'); b && b.click(); }, 50); return; }
      if (k === "titan") return EOTITAN.open(); if (k === "sanct") return EOSANCT.open(); } }
  function open() { open1 = null; R.page({ key: "arch", kick: "The Royal Archives", title: "Annals and Bestiary", sub: "Your empire's history, the creatures of the world, your legends", html: pageHTML, onClick }); }
  const css = document.createElement("style"); css.textContent = `#rlm .ar-tl{position:relative;padding-left:14px;border-left:2px solid rgba(255,206,140,.25);margin:4px 0 0 8px}
    #rlm .ar-day{font:800 10px var(--f-display,system-ui);letter-spacing:.16em;color:#ffb070;margin:14px 0 6px -14px;padding-left:14px;text-transform:uppercase}
    #rlm .ar-e{display:flex;gap:10px;align-items:flex-start;margin:6px 0}#rlm .ar-e span{flex:none;width:28px;height:28px;border-radius:9px;background:rgba(0,0,0,.3);border:1px solid rgba(255,210,150,.25);display:flex;align-items:center;justify-content:center;font-size:15px;margin-left:-29px}
    #rlm .ar-e p{margin:4px 0 0;font-size:14px;line-height:1.35}
    #rlm .ar-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px}
    #rlm .ar-b{display:block;text-align:left;padding:0 0 10px;border-radius:14px;overflow:hidden;background:rgba(0,0,0,.28);border:1px solid rgba(255,210,150,.22);color:inherit;font:inherit;text-transform:none;cursor:pointer}
    #rlm .ar-b .im{height:92px;background:#21160d center 25%/cover no-repeat;display:flex;align-items:center;justify-content:center;font:800 30px Georgia,serif;color:rgba(255,230,190,.35)}
    #rlm .ar-b b{display:block;padding:8px 10px 0;font-size:13px;line-height:1.2}#rlm .ar-b small{display:block;padding:2px 10px 0;font-size:11px;opacity:.6}
    #rlm .ar-b.no{opacity:.6}#rlm .ar-b.no b{opacity:.7}
    #rlm .ar-pg{overflow:hidden}#rlm .ar-hero{height:170px;margin:-14px -14px 10px;background:center 22%/cover no-repeat}
    #rlm .ar-legend{border-color:rgba(255,188,82,.5);background:linear-gradient(90deg,rgba(255,180,60,.1),rgba(0,0,0,.3))}#rlm .ar-l{margin-top:7px}#rlm .ar-l b{color:#ffbc52}#rlm .ar-l small{opacity:.6}`;
  document.head.appendChild(css);
  R.add({ key: "arch", order: 40, icon: "📜", name: "Royal Archives", desc: () => { const p = R.me(); if (!p) return "Annals, Bestiary, Halls"; const B = bestiary(p); return `${annals(p).length} annals · ${B.filter(x => x.met).length}/${B.length} in the Bestiary`; }, open });
  window.EOARCH.open = open; window.EOARCH.annals = annals; window.EOARCH.bestiary = bestiary;
})();
