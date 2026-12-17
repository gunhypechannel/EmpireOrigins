/* Empire Origins — the Titan War Room and the Last Stand (v152), EO's take on UDF's Titans and live finales.
   Works on the world's titans that already exist (the weekly boss, the Ancient World Bosses, the Elemental Titans,
   the Convergence and the Ancient God): no new bosses, still one at a time.
   - War Room (Realm): the titan's health, phase, how long it stays, your damage and place, the top fighters, a Find and
     an Attack button, and your Titan Record of every titan you fought.
   - Last Stand: below 10% health a titan is staggering; a banner on the map says so. Whoever lands the killing blow
     earns Titanslayer honours: 50 Starshards and, the first time, the title Titanslayer and the Titanfall Standard.
   - Live finale: when a titan you fought falls, a finale card shows who struck the killing blow, the top three, your
     place and share. Hook (p152): bossDefeated calls EOTITAN.slain before the rewards are shared. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const LAST = .10;
  const defs = () => { try { return ef.beastDefs(); } catch (e) { return {}; } };
  const isTitan = (e, d) => !!e && e.kind === "boss" && (e.weekly != null || !!(d && d.cc));
  const KIND = { ancient: "Ancient World Boss", cosmic: "Cosmic Invasion", titan: "Elemental Titan", event: "Celestial Convergence", god: "Ancient God" };
  function all() { const D = defs(), out = []; try { for (const e of ef.store.entities.values()) { if ((e.hp ?? 0) <= 0) continue; const d = D[e.bossType]; if (isTitan(e, d)) out.push({ e, d, f: (e.hp ?? 0) / (e.maxHp || 1) }); } } catch (x) {} return out; }
  /* the titan of the moment: the weekly boss while it walks, otherwise the wounded titan nearest to falling */
  function current() { const L = all(), w = L.find(x => x.e.weekly != null); if (w) return w; const hurt = L.filter(x => x.f < .999 || Object.keys(x.e.contrib || {}).length).sort((a, b) => a.f - b.f); return hurt[0] || null; }
  const art = e => { try { const A = window.EOART; if (A && A.has && A.has("monster", e.bossType)) return A.url("monster", e.bossType); } catch (x) {} return ""; };
  const nameOf = (eng, id) => { try { return eng.g.players.get(id).name; } catch (e) { return "An empire"; } };

  window.EOTITAN = {
    /* the engine calls this when any boss falls; titans only */
    slain(eng, ent, def, killer, now) { try { if (!isTitan(ent, def)) return; const C = Object.entries(ent.contrib || {}).sort((a, b) => b[1] - a[1]), tot = C.reduce((a, x) => a + x[1], 0) || 1;
      const nm = ent.inv && ent.name || ent.name || def.name, kb = killer ? killer.name : "?", top = C.slice(0, 3).map(([u, v]) => ({ n: nameOf(eng, u), d: Math.round(v) }));
      C.forEach(([u, v], i) => { const P = eng.g.players.get(u); if (!P || P.bot) return;
        const rec = { n: nm, ty: ent.bossType, k: (def && def.cc) || "weekly", at: now, rank: i + 1, of: C.length, dmg: Math.round(v), sh: Math.round(v / tot * 1000) / 10, kb, me: !!killer && u === killer.id, top };
        P.titans = (P.titans || []).concat([rec]).slice(-24); P.tfin = rec; try { eng.g.touch(P); } catch (e) {} });
      if (killer && !killer.bot) { const T = killer.tslay = (killer.tslay || 0) + 1; try { eng.g.giveReward(killer, { gems: 50 }); } catch (e) { killer.gems = (killer.gems || 0) + 50; }
        if (T === 1) { const W = killer.wd = killer.wd || {}; W.own = W.own || {}; W.sea = W.sea || {}; W.own.ttl_slayer = now; W.own.ban_titanfall = now;
          W.sea.ttl_slayer = { slot: "title", name: "Titanslayer", look: {}, how: "Land the killing blow on a titan" };
          W.sea.ban_titanfall = { slot: "banner", name: "Titanfall Standard", look: { c: ["#3a1008", "#ffb35a"], e: "swords" }, how: "Land the killing blow on a titan" }; }
        try { eng.g.sink.all({ t: "notice", kind: "info", text: `⚔ ${killer.name} landed the killing blow on ${nm}!` }); } catch (e) {} }
    } catch (e) { console.warn("titan", e); } },
    current
  };
  R.defOp("titan", (eng, p, c) => { if (c.act === "seen") { delete p.tfin; return { ok: true, data: {} }; } return { ok: false, err: "Unknown action" }; });

  /* ---------- Last Stand banner on the map ---------- */
  const css = document.createElement("style"); css.textContent = `
    #eols{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 112px);z-index:41;display:none;max-width:min(92vw,440px);padding:8px 14px;border-radius:14px;cursor:pointer;
      background:linear-gradient(180deg,rgba(70,18,8,.95),rgba(30,8,4,.95));border:1px solid rgba(255,150,80,.8);box-shadow:0 4px 18px rgba(0,0,0,.5);color:#ffe9dc;font:600 12px/1.3 var(--f-body,system-ui);text-align:center}
    #eols.on{display:block}body.eo-cine #eols,body.panel-open #eols,body.menu-open #eols,body.in-battle #eols,body.eolay-base #eols{display:none!important}
    #eols small{display:block;font:800 10px var(--f-display,system-ui);letter-spacing:.2em;color:#ffb070}#eols b{font:700 14px Georgia,serif;color:#fff}
    #eols .hp{height:5px;margin-top:5px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden}#eols .hp i{display:block;height:100%;background:linear-gradient(90deg,#ff4a2a,#ffb35a)}
    body:has(#eols.on) #eowkb{top:calc(env(safe-area-inset-top,0px) + 186px)}
    #eofin{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;background:rgba(6,3,2,.78);opacity:0;transition:opacity 1.6s ease}
    #eofin.on{opacity:1}#eofin .cd{width:min(94vw,430px);max-height:90vh;overflow:auto;border-radius:22px;background:var(--eo-card,#1b120c);border:1px solid rgba(255,170,100,.6);color:#f2e6da;font:500 14px/1.45 var(--f-body,system-ui);box-shadow:0 20px 60px rgba(0,0,0,.6)}
    #eofin .hero{position:relative;height:180px;border-radius:22px 22px 0 0;background:#2a0f08 center 22%/cover no-repeat;filter:saturate(.55) brightness(.8)}
    #eofin .hero:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(0,0,0,.1) 30%,rgba(27,18,12,1))}
    #eofin .tt{padding:0 18px;margin-top:-58px;position:relative}#eofin .tt small{font:800 10px var(--f-display,system-ui);letter-spacing:.22em;color:#ffb070}#eofin h2{margin:2px 0 0;font:700 25px/1.12 Georgia,serif;color:#fff}
    #eofin .bd{padding:10px 18px 18px}#eofin .kb{margin:12px 0;padding:12px;border-radius:14px;background:linear-gradient(90deg,rgba(255,170,70,.16),rgba(0,0,0,.2));border:1px solid rgba(255,190,110,.4)}
    #eofin .kb b{font:700 17px Georgia,serif;color:#ffd890}#eofin ol{margin:6px 0 12px;padding-left:0;list-style:none}#eofin li{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07)}
    #eofin .row{display:flex;justify-content:space-between;margin:4px 0}#eofin .row b{color:#fff}#eofin button{width:100%;margin-top:12px;padding:12px;border-radius:14px;border:1px solid #ffe6a6;background:var(--eo-btn,linear-gradient(180deg,#ffdc85,#c9821c));color:#2b1a04;font:800 14px var(--f-display,system-ui);text-transform:none}`;
  document.head.appendChild(css);
  let ban = null;
  function bannerTick() { try { if (!window.ef || !ef.store || !ef.store.me) return; const c = current(), onMap = ef.engine && ef.map && ef.engine.view === ef.map;
    if (!ban) { ban = document.createElement("div"); ban.id = "eols"; ban.innerHTML = `<small>⚔ LAST STAND</small><b></b><div class="hp"><i></i></div>`; ban.onclick = () => open(); document.body.appendChild(ban); }
    const on = !!(c && c.f <= LAST && onMap); ban.classList.toggle("on", on); if (!on) return;
    ban.querySelector("b").textContent = `${c.e.name} is staggering · the killing blow wins Titanslayer honours`; ban.querySelector(".hp i").style.width = Math.max(1, c.f * 100).toFixed(1) + "%"; } catch (e) {} }
  setInterval(bannerTick, 1500);

  /* ---------- the live finale ---------- */
  let showing = null;
  function finale(rec) { if (document.getElementById("eofin")) return; showing = rec; const el = document.createElement("div"); el.id = "eofin";
    const img = art({ bossType: rec.ty }), medal = ["🥇", "🥈", "🥉"];
    el.innerHTML = `<div class="cd"><div class="hero" style="${img ? `background-image:url('${img}')` : ""}"></div><div class="tt"><small>${R.esc(KIND[rec.k] || "WORLD TITAN").toUpperCase()} · FALLEN</small><h2>${R.esc(rec.n)} has fallen</h2></div>
      <div class="bd"><div class="kb">${rec.me ? `<small style="opacity:.8">THE KILLING BLOW WAS YOURS</small><br><b>Titanslayer!</b><div style="margin-top:4px;font-size:13px">+50 Starshards${(R.me() || {}).tslay === 1 ? " · the title Titanslayer and the Titanfall Standard are in your Royal Wardrobe" : ""}</div>` : `<small style="opacity:.8">KILLING BLOW</small><br><b>${R.esc(rec.kb)}</b>`}</div>
      <b>Top fighters</b><ol>${(rec.top || []).map((t, i) => `<li><span>${medal[i]} ${R.esc(t.n)}</span><b>${R.fmt(t.d)}</b></li>`).join("")}</ol>
      <div class="row"><span>Your place</span><b>#${rec.rank} of ${rec.of}</b></div><div class="row"><span>Your damage</span><b>${R.fmt(rec.dmg)} (${rec.sh}%)</b></div>
      <small style="display:block;opacity:.7;margin-top:6px">Your share of the spoils is in your reports.</small><button>Onward</button></div></div>`;
    document.body.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("on")));
    try { R.sfx(rec.me ? "chest" : "click"); } catch (e) {}
    el.querySelector("button").onclick = () => { el.classList.remove("on"); setTimeout(() => el.remove(), 900); R.cmd("titan", { act: "seen" }); showing = null; }; }
  setInterval(() => { try { const p = R.me(); if (p && p.tfin && !showing && !document.body.classList.contains("in-battle") && !document.body.classList.contains("eo-cine")) finale(p.tfin); } catch (e) {} }, 2000);

  /* ---------- the War Room page ---------- */
  const left = ms => { ms = Math.max(0, ms); const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`; };
  const now = () => { try { return ef.store.now(); } catch (e) { return Date.now(); } };
  function pageHTML() { const p = R.me() || {}, c = current(), rec = (p.titans || []).slice().reverse();
    let top = "";
    if (c) { const e = c.e, C = Object.entries(e.contrib || {}).sort((a, b) => b[1] - a[1]), mine = (e.contrib || {})[p.id] || 0, rank = mine ? C.findIndex(([u]) => u === p.id) + 1 : 0, tot = C.reduce((a, x) => a + x[1], 0) || 1, img = art(e);
      const T = e.top && e.top.length ? e.top.map(t => [t.name, t.dmg ?? 0]) : [];
      top = `<div class="rl-card tw-cur">${img ? `<div class="tw-img" style="background-image:url('${img}')"></div>` : ""}<small class="tw-k">${R.esc(c.d && c.d.cc ? KIND[c.d.cc] || "World Titan" : "Weekly Boss")}${c.f <= LAST ? " · LAST STAND" : ""}</small>
        <b style="font:800 19px Georgia,serif;display:block">${R.esc(e.name)}</b>
        <div class="rl-bar tw-hp" style="margin-top:8px"><i style="width:${Math.max(1, c.f * 100).toFixed(1)}%"></i></div>
        <div class="tw-row"><span>${(100 - c.f * 100).toFixed(1)}% defeated${e.phase != null ? ` · phase ${e.phase + 1}` : ""}</span><span>${e.expires ? `leaves in ${left(e.expires - now())}` : ""}</span></div>
        <div class="tw-row"><span>Your damage</span><b>${mine ? `${R.fmt(Math.round(mine))} (${(mine / tot * 100).toFixed(1)}%)` : "None yet"}</b></div>${rank ? `<div class="tw-row"><span>Your place</span><b>#${rank} of ${C.length}</b></div>` : ""}
        ${T.length ? `<div class="tw-top">${T.map((t, i) => `<span>${["🥇", "🥈", "🥉"][i]} ${R.esc(t[0])} <b>${R.fmt(Math.round(t[1]))}</b></span>`).join("")}</div>` : ""}
        ${c.d && c.d.desc ? `<p class="rl-note" style="margin:10px 0 0">${R.esc(c.d.desc)}</p>` : ""}
        <div class="sn-act" style="display:flex;gap:8px;margin-top:12px"><button class="rl-btn" style="flex:1" data-a="find">📍 Find it</button><button class="rl-btn" style="flex:1" data-a="atk">⚔ Attack</button></div></div>
        <p class="rl-note">Every empire fights a titan together and its wounds stay between attacks. Below 10% it makes its Last Stand: whoever lands the killing blow earns Titanslayer honours, and everyone who fought sees the finale.</p>`; }
    else top = `<div class="rl-card"><b style="font:800 16px Georgia,serif">No titan walks the world right now</b><small style="display:block;opacity:.75;margin-top:4px">Titans come with the weekly boss, the Ancient World Bosses and the Celestial events. When one appears it shows here.</small></div>`;
    const hist = rec.length ? `<div class="rl-card"><b>Your Titan Record</b><small style="display:block;opacity:.7">${rec.length} titan${rec.length > 1 ? "s" : ""} fought · ${p.tslay || 0} killing blow${p.tslay === 1 ? "" : "s"}</small></div>` + rec.map(r => `<div class="rl-card rl-row"><div class="rl-ic" style="width:40px;height:40px;font-size:19px">${r.me ? "⚔️" : r.rank === 1 ? "🥇" : r.rank <= 3 ? "🏅" : "🛡️"}</div>
      <div class="rl-grow"><b>${R.esc(r.n)}</b><small>#${r.rank} of ${r.of} · ${R.fmt(r.dmg)} damage (${r.sh}%) · ${r.me ? "your killing blow" : `felled by ${R.esc(r.kb)}`}</small></div><small style="flex:none;opacity:.55">${new Date(r.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></div>`).join("") : "";
    const others = all().filter(x => !c || x.e.id !== c.e.id).sort((a, b) => (b.e.level || 0) - (a.e.level || 0) || a.f - b.f).slice(0, 12);
    const world = others.length ? `<div class="rl-card"><b>Titans of the world</b><small style="display:block;opacity:.7">Every titan waiting out there. Each one is a fight for a prepared army.</small></div>` + others.map(x => `<div class="rl-card rl-row"><div class="rl-ic" style="width:40px;height:40px;font-size:19px">${x.d && x.d.cc === "god" ? "🗿" : x.d && x.d.cc === "titan" ? "🌀" : "👹"}</div>
      <div class="rl-grow"><b>${R.esc(x.e.name)}</b><small>${R.esc(x.d && x.d.cc ? KIND[x.d.cc] || "Titan" : "Titan")} · level ${x.e.level || 1} · ${(x.f * 100).toFixed(0)}% health</small></div><button class="rl-btn" data-a="find" data-k="${R.esc(x.e.id)}">📍 Find</button></div>`).join("") : "";
    return top + hist + world; }
  function onClick(el) { const a = el.dataset.a; if (a !== "find" && a !== "atk") return; const c = el.dataset.k ? all().find(x => x.e.id === el.dataset.k) : current(); R.close(); if (!c) return; try { ef.setTab("map"); } catch (e) {} const d = ef.map;
    try { d.flyTo(c.e.x + .5, c.e.y + .5, 30, !0); } catch (e) {} setTimeout(() => { try { d.selectTile && d.selectTile(c.e.x, c.e.y); d.selectedId = c.e.id; a === "atk" && d.onSelect(c.e, null); } catch (e) {} }, a === "atk" ? 900 : 600); }
  function open() { R.page({ key: "titan", kick: "World titans", title: "The Titan War Room", sub: "One titan, every empire, one killing blow", html: pageHTML, onClick }); }
  const css2 = document.createElement("style"); css2.textContent = `#rlm .tw-cur{position:relative;overflow:hidden}#rlm .tw-img{height:120px;margin:-14px -14px 10px;background:center 25%/cover no-repeat;border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}
    #rlm .tw-k{font:800 10px var(--f-display,system-ui);letter-spacing:.18em;color:#ffb070}#rlm .tw-hp i{background:linear-gradient(90deg,#ff3d22,#ffb35a)!important}
    #rlm .tw-row{display:flex;justify-content:space-between;gap:10px;font-size:13px;margin-top:5px;opacity:.9}#rlm .tw-top{display:flex;flex-direction:column;gap:3px;margin-top:8px;font-size:13px}#rlm .tw-top b{opacity:.7;margin-left:4px}`;
  document.head.appendChild(css2);
  R.add({ key: "titan", order: 15, icon: "⚔️", name: "Titan War Room", desc: () => { const c = current(); return c ? `${c.e.name} · ${(c.f * 100).toFixed(0)}% left${c.f <= LAST ? " · Last Stand!" : ""}` : "No titan right now"; },
    badge: () => { const c = current(); return c && c.f <= LAST ? 1 : 0; }, open });
  window.EOTITAN.open = open; window.EOTITAN.all = all; window.EOTITAN.finale = finale;
})();
