/* Empire Origins — Market Square (v172), EO's take on UDF's Exchange: rulers sell to rulers.
   • List materials and goods from your stores at your own price, paid in food, wood, stone or metal; or put them up for
     auction (6 or 24 hours, bids rise at least 5%; an outbid bid is paid back at once). Up to 6 stalls at a time; a sale
     that nobody takes in 48 hours comes back to you.
   • The market keeps 5% of each sale (a sink, so prices hold). Sellers are told when something sells.
   • Everything is resources and materials: nothing here costs Starshards or ◆, and nothing can be bought with money.
   • In the Shared Realm the buyers and sellers are real testers. In single-player the AI tribes keep stalls too, buy
     fairly priced goods after a while and bid on auctions, so there is always trade.
   World meta "eomkt" holds the stalls; escrow means goods leave the seller's stores when listed and bids leave the bidder's. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const FEE = .05, MAXL = 6, LIFE = 48 * 36e5, H = 36e5;
  const MV = { mat_ore: 1, mat_hide: 1, mat_timber: 1.5, mat_fang: 1.5, mat_glyph: 3, mat_marble: 3, mat_silk: 3, mat_gem: 4, mat_scale: 5, mat_essence: 8, mat_warden: 12, mat_core: 8, speed_5m: 1.5, speed_15m: 4, speed_1h: 10, speed_march: 4, tome_xp: 8, star_shard: 6 };
  const RES = ["food", "wood", "stone", "metal"];
  const fair = (k, n, a) => Math.round((MV[k] || 2) * n * 250 * (a + 1) / 10) * 10;
  const G = eng => eng.game || eng.g;
  function M(g) { let m = null; try { m = JSON.parse(g.store.getMeta("eomkt") || "null"); } catch (e) {} return m && m.v === 1 ? m : { v: 1, seq: 1, L: [], log: [] }; }
  function S(g, m) { m.log = m.log.slice(-60); try { g.store.setMeta("eomkt", JSON.stringify(m)); } catch (e) {} }
  const addRes = (P, r, n) => { const o = P.res = P.res || {}; o[r] = (o[r] || 0) + n; };
  const addIt = (P, k, n) => { const o = P.items = P.items || {}; o[k] = (o[k] || 0) + n; };
  const note = (g, P, kind, t) => { try { if (P && !P.bot) g.notice(P.id, kind, t); } catch (e) {} };
  const touch = (g, P) => { try { P && g.touch(P); } catch (e) {} };
  /* close a stall: to the winner if there is one, otherwise back to the seller */
  function settle(g, m, L, t) { const Sl = g.players.get(L.s), Bw = L.bid && g.players.get(L.bid.by);
    if (L.auc && Bw) { addIt(Bw, L.it, L.n); if (Sl) addRes(Sl, L.pr.res, Math.floor(L.bid.amt * (1 - FEE))); note(g, Sl, "good", `🏪 Your auction sold: ${R.itemName(L.it)} ×${L.n} to ${L.bid.bn} for ${R.fmt(L.bid.amt)} ${L.pr.res}.`); note(g, Bw, "good", `🏪 You won the auction: ${R.itemName(L.it)} ×${L.n}.`); m.log.push({ t, it: L.it, n: L.n, amt: L.bid.amt, res: L.pr.res, sn: L.sn, bn: L.bid.bn }); touch(g, Bw); }
    else if (Sl) { addIt(Sl, L.it, L.n); note(g, Sl, "info", `🏪 Nobody took your ${R.itemName(L.it)} ×${L.n}; it's back in your stores.`); }
    touch(g, Sl); m.L = m.L.filter(x => x.id !== L.id); }
  R.defOp("mkt", (eng, p, c) => { const g = G(eng), t = R.engNow(eng), m = M(g), a = R.eraIx(p);
    if (c.act === "view") { return { ok: true, data: { L: m.L.map(L => Object.assign({}, L, { mine: L.s === p.id, lead: L.bid && L.bid.by === p.id, fair: fair(L.it, L.n, a) })), log: m.log.slice(-20).reverse(), inv: Object.entries(p.items || {}).filter(([k, n]) => n > 0 && MV[k]).map(([k, n]) => ({ k, n, fair1: fair(k, 1, a) })), res: p.res || {}, a } }; }
    if (c.act === "list") { const k = String(c.it), n = Math.floor(+c.n), amt = Math.floor(+c.amt), res = RES.includes(c.res) ? c.res : "food", auc = !!c.auc;
      if (!MV[k]) return { ok: false, err: "That can't be traded" }; if (!(n >= 1) || (p.items || {})[k] < n) return { ok: false, err: "You don't have that many" }; if (!(amt >= 10)) return { ok: false, err: "Set a price of at least 10" };
      if (res === "metal" && a < 4) return { ok: false, err: "Metal comes in the Medieval Age" }; if (m.L.filter(L => L.s === p.id).length >= MAXL) return { ok: false, err: `You have ${MAXL} stalls already` };
      p.items[k] -= n; const L = { id: "m" + (m.seq++), s: p.id, sn: p.name, bot: !!p.bot, it: k, n, pr: { res, amt }, at: t, end: t + (auc ? (c.h === 6 ? 6 : 24) * H : LIFE), auc }; m.L.push(L); S(g, m); touch(g, p); return { ok: true, data: { id: L.id } }; }
    const L = m.L.find(x => x.id === c.id); if (!L) return { ok: false, err: "That stall has closed" };
    if (c.act === "cancel") { if (L.s !== p.id) return { ok: false, err: "Not your stall" }; if (L.bid) return { ok: false, err: "Someone has bid on it" }; addIt(p, L.it, L.n); m.L = m.L.filter(x => x !== L); S(g, m); touch(g, p); return { ok: true, data: {} }; }
    if (L.s === p.id) return { ok: false, err: "That's your own stall" }; if (t >= L.end) { settle(g, m, L, t); S(g, m); return { ok: false, err: "That stall just closed" }; }
    if (c.act === "buy") { if (L.auc) return { ok: false, err: "That's an auction: place a bid" }; const have = (p.res || {})[L.pr.res] || 0; if (have < L.pr.amt) return { ok: false, err: `You need ${R.fmt(L.pr.amt)} ${L.pr.res}` };
      p.res[L.pr.res] = have - L.pr.amt; addIt(p, L.it, L.n); const Sl = g.players.get(L.s); if (Sl) { addRes(Sl, L.pr.res, Math.floor(L.pr.amt * (1 - FEE))); note(g, Sl, "good", `🏪 ${p.name} bought your ${R.itemName(L.it)} ×${L.n} for ${R.fmt(L.pr.amt)} ${L.pr.res}.`); touch(g, Sl); }
      m.log.push({ t, it: L.it, n: L.n, amt: L.pr.amt, res: L.pr.res, sn: L.sn, bn: p.name }); m.L = m.L.filter(x => x !== L); S(g, m); touch(g, p); return { ok: true, data: {} }; }
    if (c.act === "bid") { if (!L.auc) return { ok: false, err: "That's a fixed price: buy it" }; const min = L.bid ? Math.ceil(L.bid.amt * 1.05 / 10) * 10 : L.pr.amt, amt = Math.max(min, Math.floor(+c.amt || min)); const have = (p.res || {})[L.pr.res] || 0;
      if (L.bid && L.bid.by === p.id) return { ok: false, err: "You're already the top bid" }; if (have < amt) return { ok: false, err: `You need ${R.fmt(amt)} ${L.pr.res}` };
      p.res[L.pr.res] = have - amt; if (L.bid) { const Pb = g.players.get(L.bid.by); if (Pb) { addRes(Pb, L.pr.res, L.bid.amt); note(g, Pb, "info", `🏪 You were outbid on ${R.itemName(L.it)} ×${L.n}; your ${R.fmt(L.bid.amt)} ${L.pr.res} came back.`); touch(g, Pb); } }
      L.bid = { by: p.id, bn: p.name, amt, at: t }; if (L.end - t < 5 * 6e4) L.end = t + 5 * 6e4; /* a late bid keeps it open five more minutes */ S(g, m); touch(g, p); return { ok: true, data: { amt } }; }
    return { ok: false, err: "Unknown action" }; });
  /* the market's clock, and the AI tribes' trading (only where the world runs) */
  function tick(F) { try { if (window.EOSW && EOSW.client && EOSW.client()) return; const g = window.EOALIEN && EOALIEN.g; if (!g || !g.store) return; const t = Date.now(), m = M(g); let ch = false;
    for (const L of m.L.slice()) if (t >= L.end) { settle(g, m, L, t); ch = true; }
    const bots = [...g.players.values()].filter(P => P.bot), real = [...g.players.values()].some(P => !P.bot && !P.sw) ; const pick = A => A[Math.floor(Math.random() * A.length)];
    if (bots.length && real) {
      /* tribes keep about five stalls going */
      if (m.L.filter(L => L.bot).length < 5 && (F || Math.random() < .25)) { const B = pick(bots), a = R.eraIx(B), ks = Object.keys(MV).filter(k => !/mat_(essence|warden|core)/.test(k) || a >= 4), k = pick(ks), n = 1 + Math.floor(Math.random() * (MV[k] >= 4 ? 2 : 6)), res = pick(RES.slice(0, a >= 4 ? 4 : 3)), auc = Math.random() < .3, amt = Math.round(fair(k, n, a) * (auc ? .7 : .9 + Math.random() * .35) / 10) * 10;
        m.L.push({ id: "m" + (m.seq++), s: B.id, sn: B.name, bot: true, it: k, n, pr: { res, amt }, at: t, end: t + (auc ? 6 * H : LIFE), auc }); ch = true; }
      /* and buy or bid on fairly priced stalls of real rulers */
      for (const L of m.L) { if (L.bot || (!F && t - L.at < 8 * 6e4) || (!F && Math.random() > .08)) continue; const Sl = g.players.get(L.s); if (!Sl || Sl.bot) continue; const B = pick(bots), f = fair(L.it, L.n, R.eraIx(Sl));
        if (!L.auc && L.pr.amt <= f * 1.15) { addRes(Sl, L.pr.res, Math.floor(L.pr.amt * (1 - FEE))); note(g, Sl, "good", `🏪 ${B.name} bought your ${R.itemName(L.it)} ×${L.n} for ${R.fmt(L.pr.amt)} ${L.pr.res}.`); touch(g, Sl); m.log.push({ t, it: L.it, n: L.n, amt: L.pr.amt, res: L.pr.res, sn: L.sn, bn: B.name }); L.gone = 1; ch = true; }
        else if (L.auc) { const cur = L.bid ? L.bid.amt : 0, next = L.bid ? Math.ceil(cur * 1.05 / 10) * 10 : L.pr.amt; if (next <= f * .95 && (!L.bid || g.players.get(L.bid.by) && !g.players.get(L.bid.by).bot || Math.random() < .3)) { if (L.bid) { const Pb = g.players.get(L.bid.by); if (Pb && !Pb.bot) { addRes(Pb, L.pr.res, L.bid.amt); note(g, Pb, "info", `🏪 ${B.name} outbid you on ${R.itemName(L.it)} ×${L.n}; your ${R.fmt(L.bid.amt)} ${L.pr.res} came back.`); touch(g, Pb); } } L.bid = { by: B.id, bn: B.name, amt: next, at: t }; ch = true; } } }
      if (m.L.some(L => L.gone)) m.L = m.L.filter(L => !L.gone); }
    if (ch) S(g, m); } catch (e) { console.warn('mkt tick', e); } }
  setInterval(tick, 3e4);

  /* ---------- the page ---------- */
  let tab = "buy", V = null, sel = null, form = { n: 1, amt: 0, res: "food", auc: false, h: 24 }, filt = "all";
  const left = ms => { ms = Math.max(0, ms); const h = Math.floor(ms / H), mm = Math.floor(ms % H / 6e4); return h ? `${h}h ${mm}m` : `${mm}m`; };
  const RI = { food: "🌾", wood: "🪵", stone: "🪨", metal: "⛓️" };
  const icon = k => { if (k === "star_shard") return "✨"; const d = R.item(k); return (d && d.icon) || (/^mat_/.test(k) ? "🧱" : /^speed/.test(k) ? "⏩" : "📜"); };
  async function load() { const r = await R.cmd("mkt", { act: "view" }); V = r.ok ? r.data : null; R.refresh(); }
  function stall(L) { const price = L.auc ? (L.bid ? L.bid.amt : L.pr.amt) : L.pr.amt, deal = price <= L.fair * .9 ? `<span class="mk-deal">good deal</span>` : "";
    return `<div class="rl-card"><div class="rl-row"><div class="rl-ic">${icon(L.it)}</div><div class="rl-grow"><b>${R.esc(R.itemName(L.it))} ×${L.n}</b><small>${L.mine ? "Your stall" : R.esc(L.sn)}${L.bot ? " · AI tribe" : ""} · ${L.auc ? `auction · ends in ${left(L.end - Date.now())}` : `closes in ${left(L.end - Date.now())}`}</small>
      <small><b style="font-size:13px">${RI[L.pr.res] || ""} ${R.fmt(price)} ${L.pr.res}</b>${L.auc ? (L.bid ? ` · top bid ${L.lead ? "(yours)" : "by " + R.esc(L.bid.bn)}` : " · starting bid") : ""} ${deal}</small></div>
      ${L.mine ? (L.bid ? "" : `<button class="rl-btn ghost" data-a="cancel" data-k="${L.id}">Take back</button>`) : L.auc ? (L.lead ? `<small style="color:#9fe07a">Top bid</small>` : `<button class="rl-btn" data-a="bid" data-k="${L.id}">Bid ${R.fmt(L.bid ? Math.ceil(L.bid.amt * 1.05 / 10) * 10 : L.pr.amt)}</button>`) : `<button class="rl-btn" data-a="buy" data-k="${L.id}">Buy</button>`}</div></div>`; }
  function html() { if (!V) return `<div class="rl-card"><small>Loading…</small></div>`; const tabs = [["buy", "Buy"], ["sell", "Sell"], ["mine", `My stalls ${V.L.filter(L => L.mine).length}/${MAXL}`], ["log", "Recent sales"]];
    const top = `<div class="rl-tabs">${tabs.map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    const res = `<p class="rl-note">You have ${RES.filter(r => r !== "metal" || V.a >= 4).map(r => `${RI[r]} ${R.fmt(Math.floor(V.res[r] || 0))}`).join(" · ")}. The market keeps 5% of each sale.</p>`;
    if (tab === "sell") { if (!V.inv.length) return top + `<p class="rl-note">Nothing in your stores can be sold yet. Materials come from camps, the Catacombs and the Bazaar; speed-ups and tomes from chests.</p>`;
      const it = sel && V.inv.find(x => x.k === sel) || V.inv[0]; sel = it.k; if (!form.amt) form.amt = it.fair1 * form.n;
      return top + `<div class="rl-card"><small style="display:block;opacity:.8;margin-bottom:6px">What to sell</small><div class="mk-inv">${V.inv.map(x => `<button data-a="pick" data-k="${x.k}" class="${x.k === sel ? "on" : ""}"><span>${icon(x.k)}</span><b>${R.esc(R.itemName(x.k))}</b><small>×${x.n}</small></button>`).join("")}</div>
        <div class="mk-f"><label>How many<input type="number" id="mk-n" min="1" max="${it.n}" value="${Math.min(form.n, it.n)}"></label><label>Price<input type="number" id="mk-amt" min="10" step="10" value="${form.amt}"></label><label>Paid in<select id="mk-res">${RES.filter(r => r !== "metal" || V.a >= 4).map(r => `<option value="${r}"${form.res === r ? " selected" : ""}>${RI[r]} ${r}</option>`).join("")}</select></label></div>
        <label class="mk-chk"><input type="checkbox" id="mk-auc"${form.auc ? " checked" : ""}> Auction${form.auc ? ` for <select id="mk-h"><option value="6"${form.h === 6 ? " selected" : ""}>6 hours</option><option value="24"${form.h === 24 ? " selected" : ""}>24 hours</option></select> (the price is the starting bid)` : ""}</label>
        <p class="rl-note">A fair price for ${Math.min(form.n, it.n)} is about ${R.fmt(it.fair1 * Math.min(form.n, it.n))}. Unsold stalls come back to you after 48 hours.</p><div style="text-align:center"><button class="rl-btn" data-a="list">Open the stall</button></div></div>` + res; }
    if (tab === "mine") { const L = V.L.filter(x => x.mine); return top + (L.length ? L.map(stall).join("") : `<p class="rl-note">You have no stalls open. Sell something from the Sell tab.</p>`); }
    if (tab === "log") return top + (V.log.length ? V.log.map(x => `<div class="rl-card"><div class="rl-row"><div class="rl-ic">${icon(x.it)}</div><div class="rl-grow"><b>${R.esc(R.itemName(x.it))} ×${x.n}</b><small>${R.esc(x.sn)} → ${R.esc(x.bn)} · ${RI[x.res] || ""} ${R.fmt(x.amt)} ${x.res}</small></div></div></div>`).join("") : `<p class="rl-note">No sales yet.</p>`);
    const L = V.L.filter(x => !x.mine && (filt === "all" || (filt === "auc") === !!x.auc)).sort((a, b) => a.end - b.end);
    return top + `<div class="rl-tabs mk-sub">${[["all", "Everything"], ["fix", "Buy now"], ["auc", "Auctions"]].map(([k, l]) => `<button data-a="filt" data-k="${k}" class="${filt === k ? "on" : ""}">${l}</button>`).join("")}</div>` + (L.length ? L.map(stall).join("") : `<p class="rl-note">No stalls right now. Check back soon.</p>`) + res; }
  function readForm() { const it = V && V.inv.find(x => x.k === sel), n0 = form.n, a0 = form.amt; const n = document.getElementById("mk-n"), a = document.getElementById("mk-amt"), r = document.getElementById("mk-res"), c = document.getElementById("mk-auc"), h = document.getElementById("mk-h"); if (n) form.n = Math.max(1, +n.value || 1); if (a) form.amt = Math.max(10, +a.value || 10); if (r) form.res = r.value; if (c) form.auc = c.checked; if (h) form.h = +h.value; if (it && form.n !== n0 && a0 === it.fair1 * Math.min(n0, it.n)) { form.amt = it.fair1 * Math.min(form.n, it.n); R.refresh(); } }
  function after(b) { b.querySelectorAll("#mk-n,#mk-amt,#mk-res,#mk-h").forEach(e => e.onchange = readForm); const c = b.querySelector("#mk-auc"); if (c) c.onchange = () => { readForm(); R.refresh(); }; }
  async function onClick(el) { const a = el.dataset.a, k = el.dataset.k;
    if (a === "tab") { tab = k; R.refresh(); return load(); } if (a === "filt") { filt = k; return R.refresh(); }
    if (a === "pick") { sel = k; form.n = 1; form.amt = 0; return R.refresh(); }
    if (a === "list") { readForm(); const r = await R.cmd("mkt", { act: "list", it: sel, n: form.n, amt: form.amt, res: form.res, auc: form.auc, h: form.h }); if (!r.ok) return R.toast(r.err, "warn"); R.toast("Your stall is open 🏪"); form = { n: 1, amt: 0, res: form.res, auc: false, h: 24 }; tab = "mine"; return load(); }
    const r = await R.cmd("mkt", { act: a, id: k }); if (!r.ok) { R.toast(r.err, "warn"); return load(); } R.toast(a === "buy" ? "Bought it 🏪" : a === "bid" ? `You're the top bid: ${R.fmt(r.data.amt)}` : "Back in your stores"); load(); }
  function open() { V = null; tab = "buy"; R.page({ key: "mkt", kick: "Trade", title: "Market Square", sub: "Rulers selling to rulers: stalls and auctions", html, onClick, after }); load(); }
  const css = document.createElement("style"); css.textContent = `
#rlm .mk-inv{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}
#rlm .mk-inv button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 4px;border-radius:10px;border:1px solid rgba(255,194,122,.25);background:rgba(0,0,0,.28);color:#f3e4c4;cursor:pointer}
#rlm .mk-inv button.on{border-color:#f2b440;background:rgba(242,180,64,.16)}
#rlm .mk-inv span{font-size:20px} #rlm .mk-inv b{font:700 11px/1.2 system-ui;text-align:center} #rlm .mk-inv small{font:600 10.5px system-ui;opacity:.75}
#rlm .mk-f{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0 6px}
#rlm .mk-f label{display:flex;flex-direction:column;gap:4px;font:700 11px system-ui;color:#e9b765;letter-spacing:.04em}
#rlm .mk-f input,#rlm .mk-f select,#rlm .mk-chk select{background:#120d08;border:1px solid rgba(255,194,122,.4);border-radius:8px;color:#fff1d2;padding:8px;font:600 14px system-ui;min-width:0;width:100%;box-sizing:border-box}
#rlm .mk-chk select{width:auto}
#rlm .mk-chk{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font:600 13px system-ui;color:#f3e4c4;margin:4px 0}
#rlm .mk-deal{display:inline-block;margin-left:4px;padding:1px 6px;border-radius:6px;background:rgba(120,220,120,.18);color:#9fe07a;font:800 10px system-ui;text-transform:uppercase}
#rlm .mk-sub button{font-size:12px;padding:5px 10px}`;
  document.head.appendChild(css);
  R.add({ key: "mkt", order: 52, icon: "🏪", name: "Market Square", desc: () => "Stalls and auctions between rulers", open });
  window.EOMKT = { open, fair, MV, tick };
})();
