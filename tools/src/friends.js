/* Empire Origins — Friends and daily gifts (v171), from UDF's friend requests (fr_req) and alliance gifts.
   • Send a friend request from any ruler's profile card, or find them by name. They accept or decline. Up to 50 friends.
   • Once a day you can send each friend a gift (a crate of food, wood and stone, or a 15-minute speed-up), and claim the
     gifts friends sent you. Gifts are earn-only and can't be bought.
   • In the Shared Realm your friends are real testers. In a single-player world the AI tribes answer requests after a while,
     and now and then a tribe friend sends a gift, so the feature is alive there too.
   Kept on each ruler's record (p.fr): friends, requests in and out, gifts waiting, and what was sent today. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const MAXF = 50, DAY = 864e5;
  const day = t => Math.floor(t / DAY);
  const GIFTS = [{ k: "crate", n: "Supply crate", ic: "📦", rw: { res: { food: 600, wood: 600, stone: 400 } } }, { k: "speed", n: "15-minute speed-up", ic: "⏩", rw: { items: { speed_15m: 1 } } }];
  const F = p => { const f = p.fr = p.fr || {}; f.list = f.list || {}; f.inn = f.inn || {}; f.out = f.out || {}; f.got = f.got || []; f.sent = f.sent || {}; return f; };
  function give(eng, P, rw) { try { R.give(eng, P, rw); } catch (e) { const r = P.res = P.res || {}; for (const k in rw.res || {}) r[k] = (r[k] || 0) + rw.res[k]; } }
  R.defOp("friend", (eng, p, c) => { const g = eng.game || eng.g, t = R.engNow(eng), f = F(p), Q = c.id && g.players.get(c.id), q = Q ? F(Q) : null, note = (P, kind, text) => { try { g.notice(P.id, kind, text); } catch (e) {} }, touch = P => { try { g.touch(P); } catch (e) {} };
    if (c.act === "find") { const s = String(c.q || "").trim().toLowerCase(); if (s.length < 2) return { ok: true, data: [] }; const out = [];
      for (const P of g.players.values()) { if (P.id === p.id || !P.name || !P.name.toLowerCase().includes(s)) continue; out.push({ id: P.id, n: P.name, era: P.era, bot: !!P.bot, real: !!P.sw, f: !!f.list[P.id], o: !!f.out[P.id] }); if (out.length >= 20) break; }
      out.sort((a, b) => (b.real - a.real) || a.n.localeCompare(b.n)); return { ok: true, data: out }; }
    if (c.act === "view") { const nm = id => { const P = g.players.get(id); return P ? { id, n: P.name, era: P.era, bot: !!P.bot, real: !!P.sw, seen: P.lastSeen || P.lastActive || 0, gift: f.sent[id] === day(t) } : null; };
      return { ok: true, data: { list: Object.keys(f.list).map(nm).filter(Boolean), inn: Object.keys(f.inn).map(nm).filter(Boolean), out: Object.keys(f.out).map(nm).filter(Boolean), got: f.got.slice(-40) } }; }
    if (c.act === "claim") { if (!f.got.length) return { ok: false, err: "No gifts waiting" }; const n = f.got.length; for (const x of f.got) { const G = GIFTS.find(z => z.k === x.k) || GIFTS[0]; give(eng, p, G.rw); } f.got = []; return { ok: true, data: { n } }; }
    if (!Q || Q.id === p.id) return { ok: false, err: "No such ruler" };
    if (c.act === "ask") { if (f.list[Q.id]) return { ok: false, err: "You're already friends" }; if (Object.keys(f.list).length >= MAXF) return { ok: false, err: `You have ${MAXF} friends already` }; if (f.out[Q.id]) return { ok: false, err: "Request already sent" };
      if (f.inn[Q.id]) return acceptPair(); f.out[Q.id] = t; q.inn[p.id] = t; touch(Q); note(Q, "info", `👥 ${p.name} wants to be your friend. Open Friends in the Realm to answer.`); return { ok: true, data: { sent: 1 } }; }
    function acceptPair() { if (Object.keys(f.list).length >= MAXF || Object.keys(q.list).length >= MAXF) return { ok: false, err: "Friend list is full" }; delete f.inn[Q.id]; delete q.out[p.id]; delete f.out[Q.id]; delete q.inn[p.id]; f.list[Q.id] = t; q.list[p.id] = t; touch(Q); note(Q, "good", `👥 ${p.name} is now your friend.`); return { ok: true, data: { friends: 1 } }; }
    if (c.act === "accept") { if (!f.inn[Q.id]) return { ok: false, err: "No request from them" }; return acceptPair(); }
    if (c.act === "decline") { delete f.inn[Q.id]; delete q.out[p.id]; touch(Q); return { ok: true, data: {} }; }
    if (c.act === "cancel") { delete f.out[Q.id]; delete q.inn[p.id]; touch(Q); return { ok: true, data: {} }; }
    if (c.act === "remove") { delete f.list[Q.id]; delete q.list[p.id]; touch(Q); return { ok: true, data: {} }; }
    if (c.act === "gift") { if (!f.list[Q.id]) return { ok: false, err: "Only friends can get gifts" }; if (f.sent[Q.id] === day(t)) return { ok: false, err: "You've sent them a gift today" };
      const G = GIFTS.find(z => z.k === c.k) || GIFTS[0]; f.sent[Q.id] = day(t); q.got.push({ from: p.id, fn: p.name, k: G.k, at: t }); if (q.got.length > 60) q.got.splice(0, q.got.length - 60); touch(Q); note(Q, "good", `🎁 ${p.name} sent you a gift. Claim it in Friends.`);
      for (const k in f.sent) if (f.sent[k] < day(t)) delete f.sent[k]; return { ok: true, data: {} }; }
    return { ok: false, err: "Unknown action" }; });
  /* tribes answer: in a single-player world the AI rulers accept requests after a few minutes and sometimes send gifts */
  setInterval(() => { try { if (window.EOSW && EOSW.client && EOSW.client()) return; const g = window.EOALIEN && EOALIEN.g; if (!g || !g.players) return; const t = Date.now();
    for (const P of g.players.values()) { if (P.bot || !P.fr) continue; const f = F(P);
      for (const id in f.out) { const Q = g.players.get(id); if (!Q || !Q.bot || t - f.out[id] < 3 * 6e4) continue; delete f.out[id]; const q = F(Q); delete q.inn[P.id]; if (Math.random() < .85) { f.list[id] = t; q.list[P.id] = t; try { g.notice(P.id, "good", `👥 ${Q.name} accepted your friend request.`); } catch (e) {} } g.touch(P); }
      for (const id in f.list) { const Q = g.players.get(id); if (!Q || !Q.bot) continue; const q = F(Q); if (q.sent[P.id] === day(t) || Math.random() > .002) continue; q.sent[P.id] = day(t); f.got.push({ from: id, fn: Q.name, k: Math.random() < .7 ? "crate" : "speed", at: t }); try { g.notice(P.id, "good", `🎁 ${Q.name} sent you a gift.`); } catch (e) {} g.touch(P); } } } catch (e) {} }, 2e4);

  /* ---------- the page ---------- */
  let tab = "list", V = null, found = null, q = "";
  const ago = t => { if (!t) return ""; const m = (Date.now() - t) / 6e4; return m < 10 ? "online" : m < 90 ? Math.round(m) + " min ago" : m < 2880 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " days ago"; };
  const who = x => `<b>${R.esc(x.n)}</b><small>${x.real ? "🌐 Shared Realm tester" : x.bot ? "AI tribe" : "Ruler"}${x.seen ? " · " + ago(x.seen) : ""}</small>`;
  async function load() { const r = await R.cmd("friend", { act: "view" }); V = r.ok ? r.data : { list: [], inn: [], out: [], got: [] }; R.refresh(); }
  function html() { if (!V) return `<div class="rl-card"><small>Loading…</small></div>`; const tabs = [["list", `Friends ${V.list.length}`], ["inn", `Requests${V.inn.length ? " " + V.inn.length : ""}`], ["got", `Gifts${V.got.length ? " " + V.got.length : ""}`], ["find", "Find"]];
    const top = `<div class="rl-tabs">${tabs.map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    if (tab === "inn") return top + (V.inn.length ? V.inn.map(x => `<div class="rl-card"><div class="rl-row"><div class="rl-grow">${who(x)}</div><button class="rl-btn" data-a="accept" data-k="${x.id}">Accept</button><button class="rl-btn ghost" data-a="decline" data-k="${x.id}">No</button></div></div>`).join("") : `<p class="rl-note">No friend requests right now.</p>`)
      + (V.out.length ? `<div class="rl-sec">Sent</div>` + V.out.map(x => `<div class="rl-card"><div class="rl-row"><div class="rl-grow">${who(x)}</div><button class="rl-btn ghost" data-a="cancel" data-k="${x.id}">Cancel</button></div></div>`).join("") : "");
    if (tab === "got") return top + (V.got.length ? `<div style="text-align:center;margin:6px 0 10px"><button class="rl-btn" data-a="claim">Claim all ${V.got.length}</button></div>` + V.got.slice().reverse().map(x => { const G = GIFTS.find(z => z.k === x.k) || GIFTS[0]; return `<div class="rl-card"><div class="rl-row"><div class="rl-ic">${G.ic}</div><div class="rl-grow"><b>${R.esc(G.n)}</b><small>From ${R.esc(x.fn)} · ${ago(x.at)}</small></div></div></div>`; }).join("") : `<p class="rl-note">No gifts waiting. Friends can send you one gift each a day.</p>`);
    if (tab === "find") return top + `<div class="rl-card"><input class="sw-in" id="fr-q" placeholder="A ruler's name" value="${R.esc(q)}" autocomplete="off"><div style="text-align:center;margin-top:6px"><button class="rl-btn ghost" data-a="find">Search</button></div></div>`
      + (found ? found.length ? found.map(x => `<div class="rl-card"><div class="rl-row"><div class="rl-grow">${who(x)}</div>${x.f ? `<small style="color:#9fe07a">Friends</small>` : x.o ? `<small style="opacity:.7">Request sent</small>` : `<button class="rl-btn" data-a="ask" data-k="${x.id}">Add friend</button>`}</div></div>`).join("") : `<p class="rl-note">Nobody by that name.</p>` : `<p class="rl-note">You can also add a friend from any ruler's profile card.</p>`);
    return top + (V.list.length ? V.list.map(x => `<div class="rl-card"><div class="rl-row"><div class="rl-grow">${who(x)}</div>${x.gift ? `<small style="opacity:.7">Gift sent ✓</small>` : `<button class="rl-btn" data-a="gift" data-k="${x.id}">🎁 Gift</button>`}<button class="rl-btn ghost" data-a="remove" data-k="${x.id}" style="padding:6px 9px">✕</button></div></div>`).join("")
      : `<p class="rl-note">No friends yet. Find a ruler by name, or add one from their profile card. Friends can send each other a gift every day.</p>`); }
  let confirmRm = null;
  async function onClick(el) { const a = el.dataset.a, k = el.dataset.k;
    if (a === "tab") { tab = k; return R.refresh(); }
    if (a === "find") { const i = document.getElementById("fr-q"); q = i ? i.value : q; const r = await R.cmd("friend", { act: "find", q }); found = r.ok ? r.data : []; return R.refresh(); }
    if (a === "remove" && confirmRm !== k) { confirmRm = k; return R.toast("Tap ✕ again to remove this friend", "warn"); }
    const r = await R.cmd("friend", a === "gift" ? { act: "gift", id: k, k: "crate" } : { act: a, id: k }); if (!r.ok) return R.toast(r.err, "warn");
    R.toast(a === "ask" ? (r.data.friends ? "You're friends now!" : "Friend request sent") : a === "accept" ? "You're friends now!" : a === "gift" ? "Gift sent 🎁" : a === "claim" ? `Claimed ${r.data.n} gift${r.data.n > 1 ? "s" : ""}` : "Done");
    if (a === "ask" && found) { const x = found.find(z => z.id === k); if (x) x.o = 1; } confirmRm = null; load(); }
  function open() { V = null; found = null; tab = "list"; R.page({ key: "friends", kick: "Your realm", title: "Friends", sub: "Friend requests and a gift a day", html, onClick }); load(); }
  R.add({ key: "friends", order: 3, icon: "👥", name: "Friends", desc: () => { const p = R.me(), f = p && p.fr; return f ? `${Object.keys(f.list || {}).length} friends${(f.got || []).length ? ` · ${f.got.length} gifts waiting` : ""}` : "Friends and a gift a day"; },
    badge: () => { const p = R.me(), f = p && p.fr; return f ? Object.keys(f.inn || {}).length + ((f.got || []).length ? 1 : 0) : 0; }, open });
  /* profile cards: an Add friend button and a Friends chip */
  if (window.EOPROF) EOPROF.add({ extra(P, o) { o.nf = Object.keys((P.fr && P.fr.list) || {}).length; },
    chip: x => x.nf ? `👥 ${x.nf} friend${x.nf > 1 ? "s" : ""}` : "",
    acts(x, s) { if (s.me) return ""; const f = (R.me() && R.me().fr) || {}; if ((f.list || {})[s.id]) return `<button data-eofr="gift" data-id="${R.esc(s.id)}">🎁 Send a gift</button>`; if ((f.out || {})[s.id]) return `<button disabled>Request sent</button>`; return `<button data-eofr="ask" data-id="${R.esc(s.id)}">👥 Add friend</button>`; } });
  document.addEventListener("click", async ev => { const b = ev.target.closest && ev.target.closest("[data-eofr]"); if (!b) return; ev.stopPropagation(); const r = await R.cmd("friend", { act: b.dataset.eofr, id: b.dataset.id, k: "crate" }); R.toast(r.ok ? (b.dataset.eofr === "gift" ? "Gift sent 🎁" : r.data.friends ? "You're friends now!" : "Friend request sent") : r.err, r.ok ? "" : "warn"); if (r.ok) { b.disabled = true; b.textContent = b.dataset.eofr === "gift" ? "Gift sent ✓" : "Request sent"; } }, true);
  window.EOFRIENDS = { open, GIFTS };
})();
