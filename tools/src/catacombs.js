/* Empire Origins — the Catacombs (v149), Empire Origins' take on UDF's catacomb descent.
   Twenty floors beneath the Ancient Pyramid, fresh every week (Monday 00:00 UTC). Each floor is a real battle in the
   battle simulation: your own troops (as many as you have of each kind, up to 20 per kind and 40 in all, fielded as
   units of your age) against the floor's guards. Troops are never lost in the Catacombs. Every 5th floor is a Warden
   that guards one of the week's four relics for the Codex. Alliance members' floors add up to the Alliance Descent. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const FLOORS = 20, WEEK = 7 * 864e5, MON = 4 * 864e5; /* 1970-01-05 was a Monday */
  const wk = t => Math.floor((t - MON) / WEEK);
  const wkEnd = t => MON + (wk(t) + 1) * WEEK;
  /* the Codex: Warden relics (names awaiting the owner's approval) */
  const RELICS = [
    ["scarab", "Scarab Seal", "🪲"], ["sundisc", "Sun-Disc Shard", "🌞"], ["obkey", "Obsidian Key", "🗝️"], ["lamp", "Tomb Lamp", "🪔"],
    ["ankh", "Bronze Ankh", "☥"], ["mask", "Gilded Mask", "🎭"], ["star", "Star Chart Tablet", "🗺️"], ["hourglass", "Sand Hourglass", "⌛"],
    ["crook", "Warden's Crook", "🦯"], ["eye", "Carved Eye", "👁️"], ["urn", "Sealed Urn", "🏺"], ["glyph", "Glowing Glyph", "✴️"]];
  const relicsOf = w => [0, 1, 2, 3].map(i => RELICS[((w * 4 + i) % RELICS.length + RELICS.length) % RELICS.length]);
  const warden = f => f % 5 === 0;
  const AL_TIERS = [[20, "Torchbearers"], [50, "Delvers"], [100, "Tomb-Breakers"], [200, "Lords of the Deep"]];
  const CLS = { infantry: "infantry", ranged: "infantry", mounted: "armor", siege: "artillery", air: "air" };
  const st = (p, t) => { const w = wk(t); if (!p.cata || p.cata.w !== w) p.cata = { w, best: 0, al: [], tries: 0 }; return p.cata; };
  const peek = (p, t) => p && p.cata && p.cata.w === wk(t) ? p.cata : { w: wk(t), best: 0, al: [], tries: 0 };
  /* your side: every troop at home, sorted into the simulation's four kinds */
  function side(p) { const U = window.EOTROOPS || [], c = { infantry: 0, armor: 0, artillery: 0, air: 0 };
    for (const id in p.troops || {}) { const u = U.find(x => x.id === id), k = u && CLS[u.cls]; if (k) c[k] += Math.max(0, p.troops[id] | 0); }
    const total = c.infantry + c.armor + c.artillery + c.air, out = {};
    for (const k in c) out[k] = Math.min(20, c[k]);
    let n = out.infantry + out.armor + out.artillery + out.air;
    while (n > 40) { const k = Object.keys(out).sort((a, b) => out[b] - out[a])[0]; out[k]--; n--; }
    return { a: out, n, total }; }
  /* the guards of floor f */
  function guards(f, airOK) { let n = Math.min(40, 6 + 2 * (f - 1) + (warden(f) ? 4 : 0));
    const mix = warden(f) ? [.4, .35, .25] : [.6, .25, .15]; const d = { infantry: Math.ceil(n * mix[0]), armor: Math.floor(n * mix[1]), artillery: 0, air: 0 };
    d.artillery = n - d.infantry - d.armor; if (airOK && f >= 8) { const a = Math.min(d.infantry - 1, Math.floor(n * .1)); d.air = a; d.infantry -= a; }
    for (const k of ["infantry", "armor", "artillery"]) if (d[k] > 20) { const x = d[k] - 20; d[k] = 20; d[k === "infantry" ? "armor" : "infantry"] += x; }
    return d; }
  const AIR_AGES = ["ww", "worldwar", "modern", "nearfuture", "space"];
  function floorRw(f, a) { const n = a + 1, rw = { res: { food: 120 * f * n, wood: 120 * f * n, stone: 80 * f * n } };
    if (a >= 4) rw.res.metal = 40 * f * n;
    if (warden(f)) { rw.gems = [10, 15, 20, 30][f / 5 - 1]; rw.items = f === 20 ? { speed_3h: 1, mat_glyph: 4, mat_marble: 4 } : { speed_1h: 1, mat_glyph: 2, mat_marble: 2 }; }
    return rw; }
  function alScore(eng, p, w) { const aid = p.allianceId || p.alliance, a = aid && eng.game.alliances.get(aid); if (!a) return { has: false, pts: 0, n: 0 };
    let pts = 0, n = 0; for (const id of a.members || []) { const m = eng.game.players.get(id); if (m && m.cata && m.cata.w === w) { pts += m.cata.best || 0; n++; } } return { has: true, pts, n, name: a.name, size: (a.members || []).length }; }

  R.defOp("cata", (eng, p, c) => { const t = R.engNow(eng), S = st(p, t), a = R.eraIx(p);
    if (c.act === "fight") { const f = S.best + 1; if (f > FLOORS) return { ok: false, err: "You have cleared every floor this week" };
      const me = side(p); if (!me.n) return { ok: false, err: "Train some troops first: the Catacombs need an army" };
      const r = eng.game.skirmish(p, { era: p.era, a: me.a, d: guards(f, AIR_AGES.includes(p.era)) });
      if (!r || !r.ok) return { ok: false, err: r && /resetting/.test(r.err || "") ? "Your troops are catching their breath" : (r && r.err || "The way down is blocked") };
      const rep = r.data, win = rep.winner === "attacker", ws = relicsOf(S.w); S.tries++;
      rep.kind = "catacomb"; rep.title = `The Catacombs · Floor ${f}${warden(f) ? " · Warden" : ""}`;
      if (rep.attacker) rep.attacker.name = p.name; if (rep.defender) rep.defender.name = warden(f) ? "The Warden's Guard" : `Floor ${f} Guards`;
      let rw = null, relic = null;
      if (win) { S.best = f; rw = floorRw(f, a); R.give(eng, p, rw);
        if (warden(f)) { const x = ws[f / 5 - 1]; p.codex = p.codex || {}; if (!p.codex[x[0]]) { p.codex[x[0]] = t; relic = x[1];
          if (RELICS.every(r => p.codex[r[0]])) { p.wd = p.wd || {}; p.wd.own = p.wd.own || {}; p.wd.sea = p.wd.sea || {}; p.wd.own.cata_ttl = t; p.wd.sea.cata_ttl = { slot: "title", name: "Keeper of the Codex", look: {}, how: "Find all twelve Catacomb relics" }; } } } }
      return { ok: true, data: { rep, win, f, rw, relic } }; }
    if (c.act === "al") { const k = +c.k, T = AL_TIERS[k]; if (!T) return { ok: false, err: "No such reward" }; S.al = S.al || [];
      if (S.al.includes(k)) return { ok: false, err: "Already claimed" }; const sc = alScore(eng, p, S.w); if (!sc.has) return { ok: false, err: "Join an alliance first" };
      if (sc.pts < T[0]) return { ok: false, err: `Your alliance needs ${T[0]} floors` }; S.al.push(k); const rw = { gems: 10 + k * 10, items: { speed_1h: 1 + k }, res: { food: 1500 * (k + 1) * (a + 1), wood: 1500 * (k + 1) * (a + 1) } };
      R.give(eng, p, rw); return { ok: true, data: { rw } }; }
    if (c.act === "al?") return { ok: true, data: alScore(eng, p, S.w) };
    return { ok: false, err: "Unknown action" }; });

  /* ---------- the page ---------- */
  let al = { has: false, pts: 0 }, pending = null, tab = "floors";
  const left = ms => { const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24; return d ? `${d}d ${h}h` : `${h}h ${Math.floor(ms / 6e4) % 60}m`; };
  const kinds = o => [["infantry", "🗡️"], ["armor", "🐎"], ["artillery", "🪨"], ["air", "🦅"]].filter(([k]) => o[k] > 0).map(([k, i]) => `${i} ${o[k]}`).join("  ");
  function floorsHTML(p, S) { const t = Date.now(), ws = relicsOf(S.w), me = side(p), nx = Math.min(FLOORS, S.best + 1), a = R.eraIx(p);
    const head = `<div class="rl-card"><div class="rl-row"><div class="rl-grow"><b style="font:800 16px Georgia,serif">${S.best >= FLOORS ? "The Deep is cleared" : `Floor ${nx} awaits`}</b><small>${S.best} of ${FLOORS} floors this week · fresh in ${left(wkEnd(t) - t)}</small></div>
      ${S.best < FLOORS ? `<button class="rl-btn" data-a="fight">${warden(nx) ? "Face the Warden" : "Descend"}</button>` : ""}</div>
      <div class="rl-bar" style="margin-top:10px"><i style="width:${S.best / FLOORS * 100}%"></i></div>
      <small style="display:block;margin-top:8px;opacity:.8">Your force: ${me.n ? kinds(me.a) : "no troops at home"}${S.best < FLOORS ? ` · against: ${kinds(guards(nx, AIR_AGES.includes(p.era)))}` : ""}</small></div>
      <p class="rl-note">Every floor is a battle with your own troops at home, up to 20 of each kind. Nobody is lost down here: beaten troops come home. Every fifth floor a Warden guards a relic for your Codex.</p>`;
    const rows = []; for (let f = 1; f <= FLOORS; f++) { const done = f <= S.best, now = f === S.best + 1, W = warden(f), rl = W ? ws[f / 5 - 1] : null, rw = floorRw(f, a);
      rows.push(`<div class="rl-card rl-row cata-f${now ? " now" : ""}${done ? " done" : ""}" data-floor="${f}"><div class="rl-ic" style="width:40px;height:40px;font-size:${W ? 20 : 15}px">${W ? rl[2] : f}</div>
        <div class="rl-grow"><b>${W ? `Floor ${f} · Warden` : `Floor ${f}`}</b><small>${W ? `Guards the ${R.esc(rl[1])} · ` : ""}${R.esc(R.rwText(rw))}</small></div>
        ${done ? `<b style="flex:none;color:#9fe07a">✓</b>` : now ? `<button class="rl-btn" data-a="fight">${W ? "Fight" : "Descend"}</button>` : `<small style="flex:none;opacity:.5">🔒</small>`}</div>`); }
    return head + rows.join(""); }
  function codexHTML(p) { const own = p.codex || {}, n = RELICS.filter(r => own[r[0]]).length, ws = relicsOf(peek(p, Date.now()).w).map(r => r[0]);
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">The Codex</b><small style="display:block;opacity:.75">${n} of ${RELICS.length} relics found. Four different relics wait below the pyramid each week. Find all twelve for the title Keeper of the Codex.</small>
      <div class="rl-bar" style="margin-top:10px"><i style="width:${n / RELICS.length * 100}%"></i></div></div>
      <div class="cata-grid">${RELICS.slice().sort((x, y) => (!!own[y[0]] - !!own[x[0]]) || (ws.includes(y[0]) - ws.includes(x[0]))).map(r => { const got = own[r[0]], wk_ = ws.includes(r[0]);
        return `<div class="rl-card cata-rel${got ? "" : " no"}"><div class="ic">${got ? r[2] : "?"}</div><b>${got ? R.esc(r[1]) : "Unfound relic"}</b><small>${got ? "Taken from a Warden" : wk_ ? "Below the pyramid this week" : "Not this week"}</small></div>`; }).join("")}</div>`; }
  function alHTML(p, S) { if (!al.has) return `<div class="rl-card"><b>Alliance Descent</b><small style="display:block;opacity:.75;margin-top:4px">Join an alliance: every floor its members clear this week adds to a shared descent with rewards for everyone.</small></div>`;
    const top = AL_TIERS[AL_TIERS.length - 1][0];
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">${R.esc(al.name || "Your alliance")}</b><small style="display:block;opacity:.75">${R.fmt(al.pts)} floors cleared together this week · ${al.n} of ${al.size} members below</small>
      <div class="rl-bar" style="margin-top:10px"><i style="width:${Math.min(100, al.pts / top * 100)}%"></i></div></div>
      ${AL_TIERS.map(([need, name], k) => { const got = (S.al || []).includes(k), ready = al.pts >= need && !got;
        return `<div class="rl-card rl-row"><div class="rl-ic" style="width:40px;height:40px;font-size:19px">${["🔦", "⛏️", "🔨", "👑"][k]}</div><div class="rl-grow"><b>${R.esc(name)}</b><small>${need} floors · ✦${10 + k * 10} · ${R.itemName("speed_1h")} ×${1 + k} · food and wood</small></div>
        ${got ? `<b style="flex:none;color:#9fe07a">✓</b>` : ready ? `<button class="rl-btn" data-a="al" data-k="${k}">Claim</button>` : `<small style="flex:none;opacity:.6">${R.fmt(al.pts)}/${need}</small>`}</div>`; }).join("")}`; }
  function pageHTML() { const p = R.me() || {}, S = peek(p, Date.now());
    return `<div class="rl-tabs">${[["floors", "Floors"], ["codex", "Codex"], ["al", "Alliance"]].map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>
      ${tab === "codex" ? codexHTML(p) : tab === "al" ? alHTML(p, S) : floorsHTML(p, S)}`; }
  async function loadAl() { const r = await R.cmd("cata", { act: "al?" }); if (r && r.ok) { al = r.data; if (R.isOpen("cata")) R.refresh(); } }
  async function onClick(el) { const a = el.dataset.a;
    if (a === "tab") { tab = el.dataset.k; R.render(); try { document.querySelector("#rlm .rl-body").scrollTop = 0; } catch (e) {} if (tab === "al") loadAl(); return; }
    if (a === "al") { el.disabled = true; const r = await R.cmd("cata", { act: "al", k: +el.dataset.k }); if (r && r.ok) { R.toast(R.rwText(r.data.rw)); R.sfx("chest"); } else R.toast(r && r.err || "Try again", "bad"); loadAl(); return; }
    if (a === "fight") { el.disabled = true; const r = await R.cmd("cata", { act: "fight" });
      if (!r || !r.ok) { R.toast(r && r.err || "Try again", "bad"); R.refresh(); return; }
      pending = r.data; R.close(); try { ef.watchReport(r.data.rep); } catch (e) { done(); } } }
  /* when the battle closes, come back to the Catacombs with the result */
  function done() { const d = pending; pending = null; if (!d) return; open();
    if (d.win) { R.toast(`Floor ${d.f} cleared · ${R.rwText(d.rw)}`); if (d.relic) setTimeout(() => R.toast(`New in the Codex: ${d.relic}`), 900); R.sfx("chest"); }
    else R.toast(`Floor ${d.f} held. Your troops are home safe; try again when you're ready.`, "bad"); }
  new MutationObserver(() => { if (pending && !document.body.classList.contains("in-battle")) setTimeout(() => { if (pending && !document.body.classList.contains("in-battle")) done(); }, 300); })
    .observe(document.body, { attributes: true, attributeFilter: ["class"] });
  function after(b) { if (tab !== "floors") return; const el = b.querySelector(".cata-f.now"); if (el && b.scrollTop === 0) setTimeout(() => { if (b.scrollTop === 0) { const y = el.offsetTop - b.offsetTop - b.clientHeight / 2; if (y > 0) b.scrollTop = y; } }, 80); }
  function open() { R.page({ key: "cata", kick: "Beneath the Ancient Pyramid", title: "The Catacombs", sub: "Twenty floors, fresh every week. How deep can your army go?", html: pageHTML, onClick, after }); loadAl(); }
  const css = document.createElement("style"); css.textContent = `
    #rlm .cata-f.now{border-color:rgba(255,206,110,.75);box-shadow:0 0 0 1px rgba(255,206,110,.35),inset 0 0 24px rgba(255,180,70,.12)}
    #rlm .cata-f.done{opacity:.75} #rlm .cata-f:not(.done):not(.now){opacity:.55}
    #rlm .cata-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
    #rlm .cata-rel{text-align:center;padding:14px 8px} #rlm .cata-rel .ic{font-size:30px;height:42px;line-height:42px}
    #rlm .cata-rel b{display:block;margin-top:4px;font-size:13px} #rlm .cata-rel small{display:block;opacity:.65;font-size:11px;margin-top:2px}
    #rlm .cata-rel.no .ic{opacity:.35;font:800 26px Georgia,serif;line-height:42px} #rlm .cata-rel.no b{opacity:.6}`;
  document.head.appendChild(css);
  R.add({ key: "cata", order: 20, icon: "🏛️", name: "The Catacombs", desc: () => { const S = peek(R.me(), Date.now()); return S.best >= FLOORS ? "Cleared this week" : `Floor ${S.best + 1} of ${FLOORS}`; },
    badge: () => { const S = peek(R.me(), Date.now()); return S.best === 0 ? 1 : 0; }, open });
  window.EOCATA = { open, side, guards, relicsOf, RELICS };
})();
