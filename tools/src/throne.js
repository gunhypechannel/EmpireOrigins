/* Empire Origins — the Throne of the Pyramid (v174), EO's take on UDF's Throne.
   The Ancient Pyramid already changes hands all week. Now the realm keeps time: every minute an alliance (or a lone
   ruler) holds the pyramid counts toward the week's Throne. When the week closes (Monday 00:00 UTC) the alliance that
   held it longest is crowned: every member gets ✦ Starshards and hourglasses, a 👑 crown on their profile for the week,
   and the realm is told. Second and third get smaller shares. Past crowns are kept in the Hall of Crowns.
   Only the world's host keeps the clock (in single-player, your own game). World meta "eothr". Earn-only. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const DAY = 864e5, weekOf = t => Math.floor((t / DAY + 3) / 7), weekEnd = wk => (wk + 1) * 7 * DAY - 3 * DAY;
  const PRIZE = [[300, 3], [150, 2], [75, 1]];
  const G = () => window.EOALIEN && EOALIEN.g;
  function M(g) { let m = null; try { m = JSON.parse(g.store.getMeta("eothr") || "null"); } catch (e) {} return m && m.v === 1 ? m : { v: 1, wk: weekOf(Date.now()), T: {}, hall: [], at: 0 }; }
  function S(g, m) { m.hall = m.hall.slice(0, 30); try { g.store.setMeta("eothr", JSON.stringify(m)); } catch (e) {} }
  const keyOf = (g, P) => { const al = P.allianceId && g.alliances && g.alliances.get(P.allianceId); return al ? { k: "a:" + al.id, n: al.name, tag: al.tag || "", ids: (al.members || [P.id]).slice() } : { k: "p:" + P.id, n: P.name, tag: "", ids: [P.id] }; };
  function crown(g, m) { const rows = Object.entries(m.T).sort((a, b) => b[1].s - a[1].s).slice(0, 3); if (!rows.length) return;
    const wk = m.wk, rec = { wk, top: rows.map(([k, x]) => ({ k, n: x.n, tag: x.tag, s: Math.round(x.s) })) }; m.hall.unshift(rec);
    rows.forEach(([k, x], i) => { const [gems, h] = PRIZE[i], rw = { gems, items: { speed_1h: h } };
      for (const id of x.ids || []) { const P = g.players.get(id); if (!P) continue; try { g.giveReward(P, rw); } catch (e) {} if (i === 0) P.crownWk = wk + 1; try { if (!P.bot) g.notice(P.id, "good", i === 0 ? `👑 Your ${k[0] === "a" ? "alliance" : "rule"} held the Pyramid longest this week and takes the Throne! ${R.rwText(rw)}.` : `🔺 Your ${k[0] === "a" ? "alliance" : "rule"} came ${i === 1 ? "second" : "third"} for the Throne of the Pyramid. ${R.rwText(rw)}.`); g.touch(P); } catch (e) {} } });
    try { g.sink.all({ t: "notice", kind: "good", text: `👑 The Throne of the Pyramid: ${rows[0][1].n} held it longest this week and is crowned!` }); } catch (e) {} }
  /* the clock */
  function tick() { try { if (window.EOSW && EOSW.client && EOSW.client()) return; const g = G(); if (!g || !g.store || !g.world) return; const t = Date.now(), m = M(g), wk = weekOf(t); let ch = false;
    if (m.wk !== wk) { crown(g, m); m.wk = wk; m.T = {}; ch = true; }
    const py = [...g.world.entities.values()].find(e => e.kind === "pyramid"), P = py && py.owner && ["controlled", "conquered"].includes(py.pstate) && g.players.get(py.owner);
    if (P && m.at) { const dt = Math.min(t - m.at, 5 * 6e4) / 6e4, o = keyOf(g, P), x = m.T[o.k] = m.T[o.k] || { s: 0 }; x.s += dt; x.n = o.n; x.tag = o.tag; x.ids = o.ids; x.last = t; ch = true; }
    m.at = t; m.cur = P ? keyOf(g, P).k : null; m.curN = P ? (keyOf(g, P).n) : null; m.ps = py ? py.pstate : null; if (ch || Math.random() < .1) S(g, m); } catch (e) { console.warn("throne", e); } }
  setInterval(tick, 3e4); setTimeout(tick, 5e3);
  R.defOp("throne", (eng, p, c) => { const g = eng.game || eng.g, m = M(g), me = keyOf(g, p).k;
    const rows = Object.entries(m.T).sort((a, b) => b[1].s - a[1].s).map(([k, x]) => ({ n: x.n, tag: x.tag, s: Math.round(x.s), me: k === me, now: k === m.cur }));
    return { ok: true, data: { rows: rows.slice(0, 15), mine: rows.find(r => r.me) || null, rank: rows.findIndex(r => r.me) + 1, curN: m.curN, ps: m.ps, hall: m.hall.slice(0, 10), end: weekEnd(m.wk), crowned: (p.crownWk || 0) === weekOf(R.engNow(eng)) } }; });
  /* ---------- the page ---------- */
  let V = null;
  const hm = mins => { mins = Math.round(mins); return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`; };
  const PS = { awakening: "Its pylons are awake: break them to open it", unlocked: "Open: whoever seizes it starts the clock", controlled: "Held: the clock is running", conquered: "Conquered: the clock is running until it resets", discovered: "Discovered: its defences will awaken soon", dormant: "Asleep: no one has found it yet" };
  function html() { if (!V) return `<div class="rl-card"><small>Loading…</small></div>`; const dl = Math.max(0, V.end - Date.now());
    const head = `<div class="rl-card th-head"><div class="th-crown">👑</div><div class="rl-grow"><b style="font:800 17px Georgia,serif">${V.curN ? `${R.esc(V.curN)} holds the Pyramid` : "No one holds the Pyramid"}</b><small>${R.esc(PS[V.ps] || "")}</small><small>The Throne is decided in ${Math.floor(dl / DAY)}d ${Math.floor(dl % DAY / 36e5)}h. Most time held wins.</small></div></div>`;
    const prize = `<p class="rl-note">Crowned: ✦300 + 3 one-hour hourglasses for every member · second ✦150 + 2 · third ✦75 + 1.${V.crowned ? " Your alliance wears the crown this week 👑" : ""}</p>`;
    const tbl = V.rows.length ? V.rows.map((x, i) => `<div class="rl-card th-row${x.me ? " me" : ""}"><b class="th-rk">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</b><div class="rl-grow"><b>${x.tag ? `[${R.esc(x.tag)}] ` : ""}${R.esc(x.n)}</b>${x.now ? `<small style="color:#9fe07a">holding it now</small>` : ""}</div><b>${hm(x.s)}</b></div>`).join("") : `<p class="rl-note">No one has held the Pyramid this week yet. Find it on the map, break its pylons and seize it.</p>`;
    const hall = V.hall.length ? `<h4 class="th-h">Hall of Crowns</h4>` + V.hall.map(h => `<div class="rl-card th-row"><b class="th-rk">👑</b><div class="rl-grow"><b>${h.top[0].tag ? `[${R.esc(h.top[0].tag)}] ` : ""}${R.esc(h.top[0].n)}</b><small>week of ${new Date(weekEnd(h.wk) - 7 * DAY).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })} · held ${hm(h.top[0].s)}</small></div></div>`).join("") : "";
    return head + prize + `<h4 class="th-h">This week</h4>` + tbl + hall + `<div style="text-align:center;margin-top:10px"><button class="rl-btn ghost" data-a="go">🔺 Show me the Pyramid</button></div>`; }
  async function onClick(el) { if (el.dataset.a === "go") { R.close(); try { const p = [...ef.store.entities.values()].find(e => e.kind === "pyramid"); ef.setTab("map"); if (p) setTimeout(() => ef.map.flyTo(p.x + .5, p.y + .5, 60, true), 400); } catch (e) {} } }
  async function load() { const r = await R.cmd("throne", {}); V = r.ok ? r.data : null; R.refresh(); }
  function open() { V = null; R.page({ key: "throne", kick: "Weekly crown", title: "Throne of the Pyramid", sub: "Hold the Pyramid longest this week to be crowned", html, onClick }); load(); }
  const css = document.createElement("style"); css.textContent = `
#rlm .th-head{display:flex;gap:12px;align-items:center} #rlm .th-head small{display:block;margin-top:3px}
#rlm .th-crown{font-size:40px;filter:drop-shadow(0 2px 8px rgba(242,180,64,.45))}
#rlm .th-row{display:flex;align-items:center;gap:10px;padding:9px 12px} #rlm .th-row.me{border-color:#f2b440;background:rgba(242,180,64,.12)}
#rlm .th-row .rl-grow{flex:1;min-width:0} #rlm .th-rk{min-width:26px;text-align:center} #rlm .th-row small{display:block;opacity:.75}
#rlm .th-h{font:800 12px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#e9b765;margin:14px 2px 6px}`;
  document.head.appendChild(css);
  R.add({ key: "throne", order: 7, icon: "👑", name: "Throne of the Pyramid", desc: () => "Hold the Pyramid longest to be crowned", open });
  if (window.EOPROF) EOPROF.add({ extra(P, o) { if ((P.crownWk || 0) === weekOf(Date.now())) o.crown = 1; }, chip: x => x.crown ? "👑 Throne of the Pyramid" : "" });
  window.EOTHRONE = { open, tick, weekOf };
})();
