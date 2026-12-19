/* Empire Origins — the Arena and weekly Leagues (v173), EO's take on UDF's Arena.
   • You set two squads of up to 40 units from your own age (at most 20 of a kind): an attack squad and a defence squad.
   • Five Arena fights a day. Pick one of three rivals near your rating; the fight runs on the real tactical battle
     simulation (the War Room's), and you can watch it. No troops are lost: the Arena is a contest, not a war.
   • Your defence squad fights when others attack you: other testers in the Shared Realm, and the AI tribes (up to three
     times a day). You're told how it went.
   • Ratings move like chess ratings. Leagues: Bronze, Silver, Gold, Platinum, Diamond, Champion. Each Monday (UTC) the
     week closes: you get the reward for the league you finished in, and ratings ease a quarter of the way back to 1,000.
   • Everything here is earned by playing: ✦ Starshards, resources and hourglasses. Nothing is bought.
   Engine: Game.arenaFight (added by p173) runs the simulator and files the report. Player state: P.arena. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const DAY = 864e5, TICKETS = 5, K = 32;
  const LEAGUES = [[0, "Bronze", "🥉", "#c98a4b", 30, 0], [950, "Silver", "🥈", "#c9d2dc", 60, 1], [1100, "Gold", "🥇", "#f2c14e", 100, 1], [1250, "Platinum", "💠", "#8fe3e0", 150, 2], [1400, "Diamond", "💎", "#8ab8ff", 220, 3], [1600, "Champion", "👑", "#ff9de2", 300, 4]];
  const league = r => { let L = LEAGUES[0]; for (const x of LEAGUES) if (r >= x[0]) L = x; return L; };
  const dayOf = t => Math.floor(t / DAY), weekOf = t => Math.floor((t / DAY + 3) / 7);
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CLS = [["infantry", "Foot"], ["armor", "Riders"], ["artillery", "Siege"], ["air", "Air"]];
  const hasAir = era => ["worldwar", "modern", "space"].includes(era);
  const ok = (q, era) => { if (!q) return false; let n = 0; for (const [k] of CLS) { const v = q[k] | 0; if (v < 0 || v > 20) return false; if (k === "air" && v && !hasAir(era)) return false; n += v; } return n >= 1 && n <= 40; };
  const DEF = era => hasAir(era) ? { infantry: 16, armor: 10, artillery: 6, air: 8 } : { infantry: 20, armor: 12, artillery: 8, air: 0 };
  const A = P => { const a = P.arena = P.arena || {}; if (a.r == null) Object.assign(a, { r: 1000, w: 0, l: 0, dw: 0, dl: 0, log: [], best: 1000 }); return a; };
  /* AI tribes: a rating and squads made from their name, so they stay the same all week */
  function botR(Q, wk) { const h = hash(Q.id + ":" + wk), u = x => (x & 1023) / 1023; return Math.round(1000 + (u(h) + u(h >> 10) + u(h >> 20) - 1.5) * 380); }
  function botSq(Q, r) { const h = hash(Q.id), n = Math.min(40, Math.max(14, Math.round(18 + (r - 600) / 900 * 22))), air = hasAir(Q.era) ? (h % 3) * 3 : 0, a = Math.min(20, Math.round((n - air) * (.3 + (h >> 3) % 20 / 100))), s = Math.min(20, Math.round((n - air) * .2)), i = Math.min(20, n - air - a - s); return { infantry: Math.max(1, i), armor: a, artillery: s, air }; }
  const G = eng => eng.game || eng.g;
  function rOf(g, id, wk) { const Q = g.players.get(id); if (!Q) return null; return Q.bot ? botR(Q, wk) : (Q.arena && Q.arena.r) || 1000; }
  function elo(ra, rb, s) { const e = 1 / (1 + Math.pow(10, (rb - ra) / 400)); return Math.round(K * (s - e)); }
  function note(g, P, kind, t) { try { if (P && !P.bot) g.notice(P.id, kind, t); } catch (e) {} }
  /* the week turns: pay last week's league and ease the rating */
  function roll(g, P, t) { const a = A(P), wk = weekOf(t); if (a.wk === wk) return; if (a.wk != null && (a.wf || 0) > 0) { const L = league(a.r), rw = { gems: L[4], items: L[5] ? { speed_1h: L[5] } : {} }; R.give({ game: g }, P, rw); a.last = { wk: a.wk, lg: L[1], r: a.r, rw }; note(g, P, "good", `🏟️ The Arena week closed: you finished in ${L[2]} ${L[1]}. ${R.rwText(rw)}.`); a.r = Math.round(1000 + (a.r - 1000) * .75); }
    a.wk = wk; a.wf = 0; }
  function daily(P, t) { const a = A(P), d = dayOf(t); if (a.day !== d) { a.day = d; a.used = 0; a.won1 = 0; a.bdef = 0; } }
  function foes(g, P, t) { const a = A(P), wk = weekOf(t), me = a.r, out = [], seen = new Set([P.id]);
    const pool = [...g.players.values()].filter(Q => Q !== P && Q.name && (Q.bot || (Q.arena && Q.arena.def))), rnd = Math.random;
    for (const [lo, hi] of [[-220, -40], [-60, 60], [40, 240]]) { let best = null, bd = 1e9; for (let i = 0; i < 80 && pool.length; i++) { const Q = pool[Math.floor(rnd() * pool.length)]; if (seen.has(Q.id)) continue; const d = rOf(g, Q.id, wk) - me; const miss = d < lo ? lo - d : d > hi ? d - hi : 0; const sc = miss + (Q.bot ? 25 : 0) + Math.abs(R.eraIx(Q) - R.eraIx(P)) * 90 + rnd() * 10; if (sc < bd) { bd = sc; best = Q; } } if (best) { seen.add(best.id); out.push(best.id); } }
    a.foes = out; a.foesAt = t; }
  function sqOf(g, Q, wk) { return Q.bot ? botSq(Q, botR(Q, wk)) : (Q.arena && Q.arena.def) || DEF(Q.era); }
  function fight(g, P, Q, t, defence) { const wk = weekOf(t), a = A(P), sa = defence ? sqOf(g, Q, wk) : a.atk || DEF(P.era);
    const atk = defence ? Q : P, def = defence ? P : Q, rep = g.arenaFight(atk, defence ? sa : sa, defence ? (a.def || DEF(P.era)) : sqOf(g, Q, wk), atk.era || "stone", def.era || "stone", atk.name, def.name, def.id); return rep; }
  /* the AI tribes test your defence, up to three times a day, when you look in */
  function botRaids(g, P, t) { const a = A(P); if (!a.def || (a.bdef || 0) >= 3 || t - (a.bdAt || 0) < 3 * 36e5) return; const wk = weekOf(t), bots = [...g.players.values()].filter(Q => Q.bot && Math.abs(botR(Q, wk) - a.r) < 200); if (!bots.length) return;
    const Q = bots[Math.floor(Math.random() * bots.length)], rep = fight(g, P, Q, t, true); if (!rep) return; a.bdef = (a.bdef || 0) + 1; a.bdAt = t;
    const held = rep.winner !== "attacker", d = Math.round(elo(a.r, botR(Q, wk), held ? 1 : 0) / 2); a.r = Math.max(100, a.r + d); held ? a.dw++ : a.dl++;
    a.log.unshift({ t, d: 1, n: Q.name, win: held, dr: d, rep: rep.id }); a.log.length = Math.min(a.log.length, 20); note(g, P, held ? "good" : "info", `🏟️ ${Q.name} attacked your Arena defence: ${held ? "your squad held" : "your squad fell"} (${d >= 0 ? "+" : ""}${d}).`); }
  R.defOp("arena", (eng, p, c) => { const g = G(eng), t = R.engNow(eng), a = A(p), wk = weekOf(t); roll(g, p, t); daily(p, t);
    if (!g.arenaFight) return { ok: false, err: "The Arena isn't ready" };
    if (c.act === "view") { if (!a.foes || t - (a.foesAt || 0) > 6 * 36e5) foes(g, p, t); botRaids(g, p, t); try { g.touch(p); } catch (e) {}
      const F = (a.foes || []).map(id => { const Q = g.players.get(id); if (!Q) return null; const r = rOf(g, id, wk); return { id, n: Q.name, r, era: Q.era || "stone", bot: !!Q.bot, sq: sqOf(g, Q, wk), win: elo(a.r, r, 1), lose: elo(a.r, r, 0) }; }).filter(Boolean);
      const board = [...g.players.values()].filter(Q => Q.name && (Q.bot || Q.arena)).map(Q => ({ n: Q.name, r: rOf(g, Q.id, wk), me: Q === p, bot: !!Q.bot })).sort((x, y) => y.r - x.r);
      const rank = board.findIndex(x => x.me) + 1;
      return { ok: true, data: { r: a.r, best: a.best, w: a.w, l: a.l, dw: a.dw, dl: a.dl, left: TICKETS - (a.used || 0), atk: a.atk || DEF(p.era), def: a.def || null, era: p.era || "stone", foes: F, log: a.log.slice(0, 12), board: board.slice(0, 20), rank, of: board.length, last: a.last || null, weekEnds: (wk + 1) * 7 * DAY - 3 * DAY, won1: !!a.won1 } }; }
    if (c.act === "squad") { const q = {}; for (const [k] of CLS) q[k] = Math.floor(+((c.q || {})[k]) || 0); if (!ok(q, p.era)) return { ok: false, err: "1–40 units, at most 20 of a kind" + (hasAir(p.era) ? "" : ", and air units come in the World War Age") }; if (c.which === "def" && !a.def) a.bdAt = t; a[c.which === "def" ? "def" : "atk"] = q; try { g.touch(p); } catch (e) {} return { ok: true, data: {} }; }
    if (c.act === "reroll") { if (t - (a.foesAt || 0) < 3e4) return { ok: false, err: "New rivals in a few seconds" }; foes(g, p, t); return { ok: true, data: {} }; }
    if (c.act === "fight") { if ((a.used || 0) >= TICKETS) return { ok: false, err: "No Arena fights left today. More tomorrow." }; if (!(a.foes || []).includes(c.id)) return { ok: false, err: "Pick one of your rivals" };
      const Q = g.players.get(c.id); if (!Q) return { ok: false, err: "That rival has left" }; if (!a.def) { a.def = a.atk || DEF(p.era); a.bdAt = t; }
      const rQ = rOf(g, Q.id, wk), rep = fight(g, p, Q, t, false); if (!rep) return { ok: false, err: "Those squads can't be simulated" };
      const win = rep.winner === "attacker", d = elo(a.r, rQ, win ? 1 : 0); a.r = Math.max(100, a.r + d); a.best = Math.max(a.best || 1000, a.r); a.used = (a.used || 0) + 1; a.wf = (a.wf || 0) + 1; win ? a.w++ : a.l++;
      const rw = win ? { gems: 6 + (a.won1 ? 0 : 20), res: { food: 150 * (R.eraIx(p) + 1) } } : { res: { food: 50 * (R.eraIx(p) + 1) } }; if (win) a.won1 = 1; R.give(eng, p, rw);
      if (!Q.bot) { const qa = A(Q), qd = Math.round(elo(qa.r, a.r, win ? 0 : 1) / 2); qa.r = Math.max(100, qa.r + qd); win ? qa.dl++ : qa.dw++; qa.log.unshift({ t, d: 1, n: p.name, win: !win, dr: qd, rep: rep.id }); qa.log.length = Math.min(qa.log.length, 20); note(g, Q, win ? "info" : "good", `🏟️ ${p.name} attacked your Arena defence: ${win ? "your squad fell" : "your squad held"} (${qd >= 0 ? "+" : ""}${qd}).`); try { g.touch(Q); } catch (e) {} }
      a.log.unshift({ t, n: Q.name, win, dr: d, rep: rep.id }); a.log.length = Math.min(a.log.length, 20); foes(g, p, t); try { g.touch(p); } catch (e) {}
      return { ok: true, data: { rep, win, d, rw, r: a.r } }; }
    return { ok: false, err: "Unknown action" }; });

  /* ---------- the page ---------- */
  let V = null, tab = "fight", edit = null, pend = null;
  const U = () => window.EOTROOPS || [];
  const uName = (era, cls) => { const u = U().find(x => x.era === era && x.cls === cls); return u ? u.name : ""; };
  const sqText = (q, era) => CLS.filter(([k]) => q[k]).map(([k, l]) => `${q[k]} ${k === "infantry" ? (uName(era, "infantry") || l) : k === "armor" ? (uName(era, "mounted") || l) : k === "artillery" ? (uName(era, "siege") || l) : l}`).join(" · ");
  const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
  async function load() { const r = await R.cmd("arena", { act: "view" }); V = r.ok ? r.data : { err: r.err }; R.refresh(); }
  function editor(which) { const q = edit || Object.assign({}, which === "def" ? (V.def || V.atk) : V.atk), n = CLS.reduce((s, [k]) => s + (q[k] | 0), 0); edit = q;
    return `<div class="rl-card"><b style="font:800 15px Georgia,serif">${which === "def" ? "🛡️ Defence squad" : "⚔️ Attack squad"}</b><small style="display:block;opacity:.75;margin:2px 0 8px">Up to 40 units of your age, at most 20 of a kind. ${n}/40 picked.</small>
      ${CLS.map(([k, l]) => { const off = k === "air" && !hasAir(V.era), nm = k === "infantry" ? `${uName(V.era, "infantry")} & ${uName(V.era, "ranged")}` : k === "armor" ? uName(V.era, "mounted") : k === "artillery" ? uName(V.era, "siege") : (uName(V.era, "air") || "comes in the World War Age");
        return `<div class="ar-row${off ? " off" : ""}"><div class="rl-grow"><b>${l}</b><small>${R.esc(nm)}</small></div><button class="ar-st" data-a="st" data-k="${k}" data-d="-5"${off ? " disabled" : ""}>−5</button><button class="ar-st" data-a="st" data-k="${k}" data-d="-1"${off ? " disabled" : ""}>−</button><b class="ar-n">${q[k] | 0}</b><button class="ar-st" data-a="st" data-k="${k}" data-d="1"${off ? " disabled" : ""}>+</button><button class="ar-st" data-a="st" data-k="${k}" data-d="5"${off ? " disabled" : ""}>+5</button></div>`; }).join("")}
      <div style="text-align:center;margin-top:10px"><button class="rl-btn" data-a="save" data-k="${which}">Save the squad</button></div></div>`; }
  function html() { if (!V) return `<div class="rl-card"><small>Loading…</small></div>`; if (V.err) return `<div class="rl-card"><small>${R.esc(V.err)}</small></div>`;
    const L = league(V.r), nx = LEAGUES.find(x => x[0] > V.r), dl = Math.max(0, V.weekEnds - Date.now());
    const head = `<div class="rl-card ar-head" style="border-color:${L[3]}88"><div class="ar-badge" style="color:${L[3]}">${L[2]}</div><div class="rl-grow"><b style="font:800 18px Georgia,serif;color:${L[3]}">${L[1]} League</b><small>Rating <b>${V.r}</b>${nx ? ` · ${nx[0] - V.r} to ${nx[1]}` : ""} · rank ${V.rank} of ${V.of}</small><small>Week ends in ${Math.floor(dl / DAY)}d ${Math.floor(dl % DAY / 36e5)}h · reward ✦${L[4]}${L[5] ? ` + ${L[5]} 1-Hour Hourglass${L[5] > 1 ? "es" : ""}` : ""}</small></div></div>`;
    const tabs = `<div class="rl-tabs">${[["fight", `Fight ${V.left}/${TICKETS}`], ["squads", "Squads"], ["board", "League table"], ["log", "History"]].map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    let body = "";
    if (tab === "fight") body = (V.def ? "" : `<p class="rl-note">Tip: set a defence squad in Squads. Until then your attack squad defends.</p>`) + `<p class="rl-note">Your attack squad: ${R.esc(sqText(V.atk, V.era))}. ${V.won1 ? "" : "Your first win today earns ✦20 extra."}</p>` +
      V.foes.map(f => { const fl = league(f.r); return `<div class="rl-card"><div class="rl-row"><div class="rl-ic" style="color:${fl[3]}">${fl[2]}</div><div class="rl-grow"><b>${R.esc(f.n)}</b><small>${fl[1]} · ${f.r}${f.bot ? " · AI tribe" : ""} · ${R.esc(R.ERAS.includes(f.era) ? f.era[0].toUpperCase() + f.era.slice(1) + " Age" : "")}</small><small>${R.esc(sqText(f.sq, f.era))}</small><small>Win <span style="color:#9fe07a;font-weight:800">+${f.win}</span> · lose <span style="color:#ff9a8a;font-weight:800">${f.lose}</span></small></div><button class="rl-btn" data-a="fight" data-k="${f.id}"${V.left ? "" : " disabled"}>Fight</button></div></div>`; }).join("") +
      `<div style="text-align:center;margin-top:8px"><button class="rl-btn ghost" data-a="reroll">New rivals</button></div><p class="rl-note">Arena fights use the real battle simulation with squads of your age. No troops are lost.</p>`;
    if (tab === "squads") body = `<div class="rl-tabs ar-sub">${[["atk", "Attack"], ["def", "Defence"]].map(([k, l]) => `<button data-a="which" data-k="${k}" class="${(V.which || "atk") === k ? "on" : ""}">${l}</button>`).join("")}</div>` + editor(V.which || "atk");
    if (tab === "board") body = V.board.map((x, i) => { const bl = league(x.r); return `<div class="rl-card ar-lb${x.me ? " me" : ""}"><b class="ar-rk">${i + 1}</b><span style="color:${bl[3]}">${bl[2]}</span><div class="rl-grow"><b>${R.esc(x.n)}</b>${x.bot ? `<small style="display:block;opacity:.6">AI tribe</small>` : ""}</div><b>${x.r}</b></div>`; }).join("") + (V.rank > 20 ? `<div class="rl-card ar-lb me"><b class="ar-rk">${V.rank}</b><span>${L[2]}</span><div class="rl-grow"><b>You</b></div><b>${V.r}</b></div>` : "");
    if (tab === "log") body = `<p class="rl-note">Attacks ${V.w}–${V.l} · defence ${V.dw}–${V.dl} · best rating ${V.best}</p>` + (V.last ? `<p class="rl-note">Last week: ${R.esc(V.last.lg)} League at ${V.last.r}.</p>` : "") + (V.log.length ? V.log.map(x => `<div class="rl-card"><div class="rl-row"><div class="rl-ic">${x.d ? "🛡️" : "⚔️"}</div><div class="rl-grow"><b>${x.d ? `${R.esc(x.n)} attacked you` : `You attacked ${R.esc(x.n)}`}</b><small>${x.win ? (x.d ? "Your squad held" : "Victory") : (x.d ? "Your squad fell" : "Defeat")} · <b style="color:${x.dr >= 0 ? "#9fe07a" : "#ff9a8a"}">${x.dr >= 0 ? "+" : ""}${x.dr}</b> · ${ago(x.t)}</small></div></div></div>`).join("") : `<p class="rl-note">No fights yet.</p>`);
    return head + tabs + body; }
  async function onClick(el) { const a = el.dataset.a, k = el.dataset.k;
    if (a === "tab") { tab = k; edit = null; return load(); } if (a === "which") { V.which = k; edit = null; return R.refresh(); }
    if (a === "st") { const q = edit, d = +el.dataset.d, n = CLS.reduce((s, [x]) => s + (q[x] | 0), 0); q[k] = Math.max(0, Math.min(20, (q[k] | 0) + Math.min(d, 40 - n))); return R.refresh(); }
    if (a === "save") { const r = await R.cmd("arena", { act: "squad", which: k, q: edit }); if (!r.ok) return R.toast(r.err, "warn"); R.toast(k === "def" ? "Defence squad saved 🛡️" : "Attack squad saved ⚔️"); edit = null; return load(); }
    if (a === "reroll") { const r = await R.cmd("arena", { act: "reroll" }); if (!r.ok) return R.toast(r.err, "warn"); return load(); }
    if (a === "fight") { el.disabled = true; const r = await R.cmd("arena", { act: "fight", id: k }); if (!r.ok) { R.toast(r.err, "warn"); return load(); }
      pend = r.data; R.close(); try { ef.watchReport(r.data.rep); } catch (e) { done(); } } }
  function done() { const d = pend; pend = null; open(); if (d) R.toast(`${d.win ? "🏟️ Victory" : "Defeat"} · ${d.d >= 0 ? "+" : ""}${d.d} rating${d.rw && Object.keys(d.rw).length ? " · " + R.rwText(d.rw) : ""}`, d.win ? "" : "warn"); }
  new MutationObserver(() => { if (pend && !document.body.classList.contains("in-battle")) setTimeout(() => { if (pend && !document.body.classList.contains("in-battle")) done(); }, 400); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  function open() { V = null; edit = null; if (!pend) tab = "fight"; R.page({ key: "arena", kick: "Contest", title: "The Arena", sub: "Squad against squad · weekly Leagues", html, onClick }); load(); }
  const css = document.createElement("style"); css.textContent = `
#rlm .ar-head{display:flex;gap:12px;align-items:center} #rlm .ar-head small{display:block;margin-top:2px}
#rlm .ar-badge{font-size:38px;line-height:1;filter:drop-shadow(0 2px 6px rgba(0,0,0,.5))}
#rlm .ar-row{display:flex;align-items:center;gap:5px;padding:7px 0;border-top:1px solid rgba(255,194,122,.12)} #rlm .ar-row.off{opacity:.45}
#rlm .ar-row small{display:block;opacity:.7;font-size:11px}
#rlm .ar-st{min-width:34px;height:34px;border-radius:8px;border:1px solid rgba(255,194,122,.35);background:rgba(0,0,0,.3);color:#f3e4c4;font:800 13px system-ui;cursor:pointer}
#rlm .ar-n{min-width:26px;text-align:center;font:800 16px system-ui;color:#fff1d2}
#rlm .ar-lb{display:flex;align-items:center;gap:10px;padding:8px 12px} #rlm .ar-lb.me{border-color:#f2b440;background:rgba(242,180,64,.12)}
#rlm .ar-lb .rl-grow{flex:1;min-width:0} #rlm .ar-rk{min-width:24px;text-align:right;opacity:.8} #rlm .ar-sub button{font-size:12px;padding:5px 12px}`;
  document.head.appendChild(css);
  R.add({ key: "arena", order: 6, icon: "🏟️", name: "The Arena", desc: () => { const a = (R.me() || {}).arena; return a ? `${league(a.r)[1]} League · ${a.r}` : "Squad against squad · weekly Leagues"; }, badge: () => { const a = (R.me() || {}).arena; return !a || a.day !== dayOf(Date.now()) ? TICKETS : Math.max(0, TICKETS - (a.used || 0)) || ""; }, open });
  if (window.EOPROF) EOPROF.add({ extra(P, o) { if (P.arena) { o.arl = league(P.arena.r)[1]; o.arr = P.arena.r; } }, chip: x => x.arl ? `${league(x.arr)[2]} ${x.arl} League` : "" });
  window.EOARENA = { open, league, LEAGUES, weekOf };
})();
