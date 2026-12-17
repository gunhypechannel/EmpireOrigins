/* Empire Origins — the Grand Bazaar (v150), EO's take on UDF's Grand Bazaar.
   Caravans from the other tribes of your world set up stalls that change every six hours: resources for materials,
   materials for materials, goods for hourglasses and tomes, and spare materials sold for resources. Each stall trades a
   few times per caravan. The Exchange swaps any of your materials for another at the market rate, less a quarter for
   the traders. Everything is paid in resources and materials only: nothing here costs Starshards or ◆. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const WIN = 6 * 36e5;
  /* market value of a material, and the age it first turns up */
  const MV = { mat_ore: [1, 0], mat_hide: [1, 0], mat_timber: [1.5, 0], mat_fang: [1.5, 0], mat_glyph: [3, 0], mat_marble: [3, 0], mat_silk: [3, 2], mat_gem: [4, 2], mat_scale: [5, 3], mat_essence: [8, 4], mat_warden: [12, 4], mat_core: [8, 6] };
  const GOODS = [["speed_5m", 1.5, 3], ["speed_1h", 10, 1], ["tome_xp", 8, 1], ["speed_march", 4, 2]];
  const CARAVANS = ["Salt Road Caravan", "River Traders", "Amber Merchants", "Desert Camel Train", "Hill Clan Peddlers", "Spice Barges", "Copper Guild", "Wandering Smiths"];
  const RES = a => ["food", "wood", "stone"].concat(a >= 4 ? ["metal"] : []);
  const unit = a => 250 * (a + 1);
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const mats = a => Object.keys(MV).filter(k => MV[k][1] <= a);
  function tribes(eng, p) { const out = []; try { for (const q of eng.game.players.values()) if (q !== p && q.name && out.length < 40) out.push(q.name); } catch (e) {} return out; }
  /* the six stalls for this caravan window */
  function stalls(eng, p, t) { const w = Math.floor(t / WIN), a = R.eraIx(p), r = rng(w * 7919 + hash(p.id)), M = mats(a), T = tribes(eng, p), pick = L => L[Math.floor(r() * L.length)], out = [];
    const who = () => T.length && r() < .7 ? `${pick(T)}'s caravan` : pick(CARAVANS);
    for (let i = 0; i < 6; i++) { const kind = i < 2 ? "buy" : i === 2 ? "swap" : i === 3 ? "goods" : i === 4 ? "sell" : ["buy", "swap", "goods"][Math.floor(r() * 3)];
      const deal = .8 + r() * .25; /* some stalls are bargains */
      let give = {}, get = {}, uses = 2 + Math.floor(r() * 2);
      if (kind === "buy") { const m = pick(M), n = Math.max(1, Math.round((2 + r() * 4) / MV[m][0] * 2)); const res = pick(RES(a)); give = { res: { [res]: Math.round(n * MV[m][0] * unit(a) * deal / 10) * 10 } }; get = { items: { [m]: n } }; }
      else if (kind === "swap") { const m1 = pick(M); let m2 = pick(M); if (m2 === m1) m2 = M[(M.indexOf(m1) + 1) % M.length]; const n2 = Math.max(1, Math.round(1 + r() * 3)); const n1 = Math.max(1, Math.round(n2 * MV[m2][0] / MV[m1][0] / deal)); give = { items: { [m1]: n1 } }; get = { items: { [m2]: n2 } }; }
      else if (kind === "goods") { const G = GOODS.filter(g => g[2] <= Math.max(1, a + 1)), g = pick(G), n = g[0] === "speed_5m" ? 3 : 1, res = pick(RES(a)); give = { res: { [res]: Math.round(g[1] * n * unit(a) * deal / 10) * 10 } }; get = { items: { [g[0]]: n } }; uses = 1 + Math.floor(r() * 2); }
      else { const m = pick(M), n = Math.max(2, Math.round(4 / MV[m][0])), res = pick(RES(a)); give = { items: { [m]: n } }; get = { res: { [res]: Math.round(n * MV[m][0] * unit(a) * .8 / 10) * 10 } }; }
      out.push({ i, kind, who: who(), give, get, uses, deal: deal < .9 }); }
    return { w, end: (w + 1) * WIN, list: out }; }
  const can = (p, give) => { for (const k in give.res || {}) if ((p.res[k] || 0) < give.res[k]) return false; for (const k in give.items || {}) if ((p.items[k] || 0) < give.items[k]) return false; return true; };
  const pay = (p, give) => { for (const k in give.res || {}) p.res[k] -= give.res[k]; for (const k in give.items || {}) p.items[k] -= give.items[k]; };
  const bz = (p, w) => { if (!p.bz || p.bz.w !== w) p.bz = { w, b: {} }; return p.bz; };
  R.defOp("bazaar", (eng, p, c) => { const t = R.engNow(eng), S = stalls(eng, p, t), B = bz(p, S.w);
    if (c.act === "list") return { ok: true, data: { ...S, b: B.b } };
    if (c.act === "buy") { const s = S.list[+c.i]; if (!s) return { ok: false, err: "That caravan has moved on" };
      if ((B.b[s.i] || 0) >= s.uses) return { ok: false, err: "Sold out until the next caravan" }; if (!can(p, s.give)) return { ok: false, err: "You don't have enough to trade" };
      pay(p, s.give); R.give(eng, p, s.get); B.b[s.i] = (B.b[s.i] || 0) + 1; return { ok: true, data: { got: s.get } }; }
    if (c.act === "swap") { const a = R.eraIx(p), m1 = c.from, m2 = c.to, n = Math.max(1, Math.min(999, c.n | 0)); if (!MV[m1] || !MV[m2] || m1 === m2 || MV[m2][1] > a) return { ok: false, err: "The traders don't deal in that" };
      const out = Math.floor(n * MV[m1][0] / MV[m2][0] * .75); if (out < 1) return { ok: false, err: "Offer more to get at least one" }; if ((p.items[m1] || 0) < n) return { ok: false, err: "You don't have that many" };
      p.items[m1] -= n; R.give(eng, p, { items: { [m2]: out } }); return { ok: true, data: { got: { items: { [m2]: out } } } }; }
    return { ok: false, err: "Unknown action" }; });

  /* ---------- the page ---------- */
  let tab = "stalls", data = null, ex = { from: "mat_ore", to: "mat_hide", n: 4 };
  const left = ms => { const h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60; return h ? `${h}h ${m}m` : `${m}m`; };
  const side = x => { const a = []; for (const k in x.res || {}) a.push(`${R.fmt(x.res[k])} ${k}`); for (const k in x.items || {}) a.push(`${R.itemName(k)} ×${x.items[k]}`); return a.join(" + "); };
  const IC = { buy: "🧺", swap: "🔁", goods: "📦", sell: "💰" };
  function stallsHTML(p) { if (!data) return `<div class="rl-card"><small>The caravans are setting up…</small></div>`;
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">Today's caravans</b><small style="display:block;opacity:.75">New stalls in ${left(data.end - Date.now())}. Trades use resources and materials only.</small></div>
      ${data.list.map(s => { const used = data.b[s.i] || 0, out = used >= s.uses, ok = can(p, s.give);
        return `<div class="rl-card rl-row bz-st"><div class="rl-ic" style="width:42px;height:42px;font-size:21px">${IC[s.kind]}</div><div class="rl-grow"><b>${R.esc(s.who)}${s.deal ? ` <span class="bz-deal">bargain</span>` : ""}</b>
          <small>Gives <b>${R.esc(side(s.get))}</b></small><small>for ${R.esc(side(s.give))} · ${out ? "sold out" : `${s.uses - used} left`}</small></div>
          ${out ? `<small style="flex:none;opacity:.5">Sold out</small>` : `<button class="rl-btn" data-a="buy" data-k="${s.i}"${ok ? "" : " disabled"}>Trade</button>`}</div>`; }).join("")}`; }
  function exHTML(p) { const a = R.eraIx(p), M = mats(a), have = k => (p.items && p.items[k]) || 0;
    const out = Math.floor(ex.n * MV[ex.from][0] / MV[ex.to][0] * .75), opt = (sel, mine) => M.map(k => `<option value="${k}"${k === sel ? " selected" : ""}>${R.esc(R.itemName(k))}${mine ? ` (${have(k)})` : ""}</option>`).join("");
    return `<div class="rl-card"><b style="font:800 16px Georgia,serif">The Exchange</b><small style="display:block;opacity:.75">Swap any material for another at the market rate. The traders keep a quarter.</small>
      <div class="bz-ex"><label>Give<select data-x="from">${opt(ex.from, 1)}</select></label>
      <div class="bz-n"><button class="rl-btn" data-a="n" data-k="-1">−</button><b>${ex.n}</b><button class="rl-btn" data-a="n" data-k="1">+</button><button class="rl-btn" data-a="n" data-k="max">Max</button></div>
      <label>Get<select data-x="to">${opt(ex.to, 0)}</select></label></div>
      <div class="rl-row" style="margin-top:12px"><div class="rl-grow"><b>${ex.n} ${R.esc(R.itemName(ex.from))} → ${out} ${R.esc(R.itemName(ex.to))}</b><small>${out < 1 ? "Offer more to get at least one" : have(ex.from) < ex.n ? `You have ${have(ex.from)}` : "Ready to trade"}</small></div>
      <button class="rl-btn" data-a="swap"${out >= 1 && have(ex.from) >= ex.n && ex.from !== ex.to ? "" : " disabled"}>Exchange</button></div></div>
      <div class="rl-card"><b>Market values</b><div class="bz-mv">${M.map(k => `<span>${R.esc(R.itemName(k))}<b>${MV[k][0]}</b></span>`).join("")}</div></div>`; }
  function pageHTML() { const p = R.me() || {};
    return `<div class="rl-tabs">${[["stalls", "Stalls"], ["ex", "Exchange"]].map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>${tab === "ex" ? exHTML(p) : stallsHTML(p)}`; }
  async function load() { const r = await R.cmd("bazaar", { act: "list" }); if (r && r.ok) { data = r.data; if (R.isOpen("bazaar")) R.refresh(); } }
  async function onClick(el) { const a = el.dataset.a, p = R.me();
    if (a === "tab") { tab = el.dataset.k; R.render(); return; }
    if (a === "n") { const k = el.dataset.k; ex.n = k === "max" ? Math.max(1, (p.items[ex.from] || 0)) : Math.max(1, ex.n + (+k) * (ex.n >= 20 ? 5 : 1)); R.refresh(); return; }
    if (a === "buy" || a === "swap") { el.disabled = true; const r = await R.cmd("bazaar", a === "buy" ? { act: "buy", i: +el.dataset.k } : { act: "swap", from: ex.from, to: ex.to, n: ex.n });
      if (r && r.ok) { R.toast(`Traded for ${side(r.data.got)}`); R.sfx("chest"); } else R.toast(r && r.err || "Try again", "bad"); await load(); R.refresh(); } }
  function after(b) { b.querySelectorAll("select[data-x]").forEach(s => s.onchange = () => { ex[s.dataset.x] = s.value; R.refresh(); }); }
  function open() { data = null; try { const p = R.me(), M = mats(R.eraIx(p)), best = M.slice().sort((x, y) => (p.items[y] || 0) - (p.items[x] || 0))[0]; if (best && (p.items[best] || 0) > 0) { ex.from = best; if (ex.to === best) ex.to = M.find(k => k !== best); } } catch (e) {} R.page({ key: "bazaar", kick: "Caravans of the world", title: "The Grand Bazaar", sub: "Trade with the tribes. New stalls every six hours.", html: pageHTML, onClick, after }); load(); }
  const css = document.createElement("style"); css.textContent = `#rlm .bz-st small{display:block}#rlm .bz-deal{font-size:10px;font-weight:800;color:#1a1206;background:#9fe07a;border-radius:6px;padding:1px 6px;margin-left:4px;vertical-align:2px}
    #rlm .bz-ex{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:end;margin-top:12px}#rlm .bz-ex label{display:flex;flex-direction:column;gap:4px;font-size:12px;opacity:.9}
    #rlm .bz-ex select{background:#1c140c;color:#f3e6cc;border:1px solid rgba(255,210,140,.35);border-radius:10px;padding:9px 8px;font:600 13px inherit;min-width:0}
    #rlm .bz-n{display:flex;gap:4px;align-items:center}#rlm .bz-n b{min-width:30px;text-align:center}#rlm .bz-n .rl-btn{padding:8px 10px;min-width:0}
    #rlm .bz-mv{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#rlm .bz-mv span{font-size:12px;background:rgba(0,0,0,.25);border-radius:8px;padding:4px 8px}#rlm .bz-mv b{margin-left:6px;color:#ffd27a}
    @media (max-width:520px){#rlm .bz-ex{grid-template-columns:1fr}#rlm .bz-n{justify-content:center}}`;
  document.head.appendChild(css);
  R.add({ key: "bazaar", order: 25, icon: "🐪", name: "Grand Bazaar", desc: () => "Caravans trade every six hours", open });
  window.EOBAZAAR = { open, stalls, MV };
})();
