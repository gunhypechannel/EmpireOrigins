/* Empire Origins — the Showcase, likes and friend codes (v174), from UDF's Showcase and referral codes.
   • Likes: a 👍 on any ruler's profile card, once a day for each ruler. Each like you get is worth ✦2 (up to ✦20 a day).
     The Showcase lists the most liked rulers this week and all time, with a button to fly to their city and look.
     The AI tribes like cities too, now and then, so single-player has visitors.
   • Friend codes: every ruler has a code like EO-7KQ2MD. A new ruler (Stone or Bronze Age) can enter a friend's code once:
     both get ✦50 and a crate of food, wood and stone. A ruler can be thanked for up to 10 friends. Codes only match rulers
     in the same realm (the Shared Realm), so they're for bringing friends and family in.
   Earn-only; nothing is bought. Player state: P.lk (likes), P.ref (codes). */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const DAY = 864e5, dayOf = t => Math.floor(t / DAY), weekOf = t => Math.floor((t / DAY + 3) / 7);
  const ABC = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const codeOf = id => { let h = hash("eo-ref:" + id), h2 = hash(id + ":ref"), s = ""; for (let i = 0; i < 6; i++) { s += ABC[(i < 3 ? h : h2) % 32]; i < 3 ? h = Math.floor(h / 32) : h2 = Math.floor(h2 / 32); } return "EO-" + s; };
  const LK = P => { const l = P.lk = P.lk || {}; l.n = l.n || 0; l.by = l.by || {}; return l; };
  function got(g, P, from, t) { const l = LK(P), wk = weekOf(t), d = dayOf(t); l.n++; if (l.wk !== wk) { l.wk = wk; l.w = 0; } l.w++; if (l.d !== d) { l.d = d; l.dg = 0; }
    if (!P.bot && l.dg < 10) { l.dg++; try { g.giveReward(P, { gems: 2 }); } catch (e) { P.gems = (P.gems || 0) + 2; } try { g.notice(P.id, "good", `👍 ${from} liked your city (+✦2).`); } catch (e) {} } try { g.touch(P); } catch (e) {} }
  R.defOp("like", (eng, p, c) => { const g = eng.game || eng.g, t = R.engNow(eng), d = dayOf(t);
    if (c.act === "like") { const Q = g.players.get(c.id); if (!Q) return { ok: false, err: "No such ruler" }; if (Q === p) return { ok: false, err: "You can't like your own city" };
      const l = LK(p); if (l.gd !== d) { l.gd = d; l.gv = {}; } if (l.gv[Q.id]) return { ok: false, err: "You've liked them today. Again tomorrow!" }; l.gv[Q.id] = 1; got(g, Q, p.name, t); try { g.touch(p); } catch (e) {} return { ok: true, data: { n: LK(Q).n } }; }
    if (c.act === "show") { const wk = weekOf(t), all = [...g.players.values()].filter(P => P.name && P.lk && P.lk.n);
      const row = P => ({ id: P.id, n: P.name, era: P.era || "stone", bot: !!P.bot, x: P.x, y: P.y, w: P.lk.wk === wk ? P.lk.w : 0, all: P.lk.n, me: P === p, today: !!(LK(p).gd === d && LK(p).gv[P.id]) });
      const r = p.ref || {};
      return { ok: true, data: { week: all.filter(P => P.lk.wk === wk && P.lk.w).sort((a, b) => b.lk.w - a.lk.w).slice(0, 15).map(row), ever: all.sort((a, b) => b.lk.n - a.lk.n).slice(0, 10).map(row), mine: { n: LK(p).n, w: LK(p).wk === wk ? LK(p).w : 0 },
        code: codeOf(p.id), used: r.used || null, canUse: !r.used && R.eraIx(p) <= 1, thanked: r.n || 0 } }; }
    if (c.act === "refer") { const code = String(c.code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/^EO/, ""); const r = p.ref = p.ref || {};
      if (r.used) return { ok: false, err: "You've already used a friend code" }; if (R.eraIx(p) > 1) return { ok: false, err: "Friend codes are for new rulers (Stone and Bronze Age)" };
      if (code.length !== 6) return { ok: false, err: "Codes look like EO-7KQ2MD" }; if (codeOf(p.id) === "EO-" + code) return { ok: false, err: "That's your own code" };
      const Q = [...g.players.values()].find(P => !P.bot && codeOf(P.id) === "EO-" + code); if (!Q) return { ok: false, err: "No ruler with that code in this realm" };
      const q = Q.ref = Q.ref || {}; const rw = { gems: 50, res: { food: 1000, wood: 1000, stone: 800 } }; r.used = { id: Q.id, n: Q.name, t }; R.give(eng, p, rw);
      if ((q.n || 0) < 10) { q.n = (q.n || 0) + 1; try { g.giveReward(Q, rw); g.notice(Q.id, "good", `🤝 ${p.name} joined with your friend code! ${R.rwText(rw)}.`); } catch (e) {} } try { g.touch(Q); g.touch(p); } catch (e) {}
      return { ok: true, data: { n: Q.name, rw } }; }
    return { ok: false, err: "Unknown action" }; });
  /* AI tribes visit and like real cities now and then (where the world runs) */
  setInterval(() => { try { if (window.EOSW && EOSW.client && EOSW.client()) return; const g = window.EOALIEN && EOALIEN.g; if (!g || !g.players) return; if (Math.random() > .15) return;
    const real = [...g.players.values()].filter(P => !P.bot && P.name), bots = [...g.players.values()].filter(P => P.bot); if (!real.length || !bots.length) return; const P = real[Math.floor(Math.random() * real.length)], t = Date.now(), l = LK(P), d = dayOf(t);
    if (l.bd !== d) { l.bd = d; l.bn = 0; } if (l.bn >= 4) return; l.bn++; got(g, P, bots[Math.floor(Math.random() * bots.length)].name, t); } catch (e) {} }, 6e4);

  /* ---------- the page ---------- */
  let V = null, tab = "week";
  async function load() { const r = await R.cmd("like", { act: "show" }); V = r.ok ? r.data : null; R.refresh(); }
  const row = (x, i, k) => `<div class="rl-card sc-row${x.me ? " me" : ""}"><b class="sc-rk">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</b><div class="rl-grow"><b>${R.esc(x.n)}</b><small>${x.bot ? "AI tribe · " : ""}${R.esc(x.era[0].toUpperCase() + x.era.slice(1))} Age · 👍 ${k === "w" ? x.w + " this week" : x.all + " in all"}</small></div>
    <button class="rl-btn ghost sc-b" data-a="visit" data-x="${x.x}" data-y="${x.y}">Visit</button>${x.me ? "" : `<button class="rl-btn sc-b" data-a="like" data-k="${x.id}"${x.today ? " disabled" : ""}>${x.today ? "✓" : "👍"}</button>`}</div>`;
  function html() { if (!V) return `<div class="rl-card"><small>Loading…</small></div>`;
    const tabs = `<div class="rl-tabs">${[["week", "This week"], ["ever", "All time"], ["code", "Friend codes"]].map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    const mine = `<p class="rl-note">Your city has 👍 ${V.mine.n} like${V.mine.n === 1 ? "" : "s"} (${V.mine.w} this week). Each like is worth ✦2, up to ✦20 a day. Like other rulers from here or from their profile card.</p>`;
    if (tab === "code") return tabs + `<div class="rl-card" style="text-align:center"><small style="opacity:.8">Your friend code</small><div class="sc-code">${V.code}</div><button class="rl-btn ghost" data-a="copy">Copy</button>
      <p class="rl-note" style="text-align:left">Give it to a friend or family member when they start. When they enter it, you both get ✦50 and a crate of food, wood and stone.${V.thanked ? ` ${V.thanked} friend${V.thanked > 1 ? "s have" : " has"} joined with it.` : ""} Codes work between rulers in the same realm, so play in the Shared Realm together.</p></div>` +
      (V.used ? `<p class="rl-note">You joined with ${R.esc(V.used.n)}'s code.</p>` : V.canUse ? `<div class="rl-card"><b>Got a friend's code?</b><div class="sc-in"><input id="sc-code" placeholder="EO-XXXXXX" maxlength="10" autocapitalize="characters" spellcheck="false"><button class="rl-btn" data-a="refer">Use it</button></div></div>` : `<p class="rl-note">Friend codes can be entered by new rulers in the Stone and Bronze Ages.</p>`);
    const L = tab === "week" ? V.week : V.ever; return tabs + mine + (L.length ? L.map((x, i) => row(x, i, tab === "week" ? "w" : "a")).join("") : `<p class="rl-note">No likes yet this week.</p>`); }
  async function onClick(el) { const a = el.dataset.a;
    if (a === "tab") { tab = el.dataset.k; return R.refresh(); }
    if (a === "visit") { R.close(); try { ef.setTab("map"); setTimeout(() => ef.map.flyTo(+el.dataset.x + .5, +el.dataset.y + .5, 40, true), 400); } catch (e) {} return; }
    if (a === "like") { el.disabled = true; const r = await R.cmd("like", { act: "like", id: el.dataset.k }); R.toast(r.ok ? "👍 Liked" : r.err, r.ok ? "" : "warn"); return load(); }
    if (a === "copy") { try { await navigator.clipboard.writeText(V.code); R.toast("Copied " + V.code); } catch (e) { R.toast(V.code); } return; }
    if (a === "refer") { const v = (document.getElementById("sc-code") || {}).value; const r = await R.cmd("like", { act: "refer", code: v }); if (!r.ok) return R.toast(r.err, "warn"); R.toast(`🤝 Welcome! You and ${r.data.n} each got ${R.rwText(r.data.rw)}`); return load(); } }
  function open() { V = null; tab = "week"; R.page({ key: "showcase", kick: "Visit & like", title: "The Showcase", sub: "The realm's most liked cities, and friend codes", html, onClick }); load(); }
  const css = document.createElement("style"); css.textContent = `
#rlm .sc-row{display:flex;align-items:center;gap:8px;padding:8px 10px} #rlm .sc-row.me{border-color:#f2b440;background:rgba(242,180,64,.12)}
#rlm .sc-row .rl-grow{flex:1;min-width:0} #rlm .sc-rk{min-width:26px;text-align:center} #rlm .sc-row small{display:block;opacity:.75} #rlm .sc-b{padding:7px 11px;min-width:0}
#rlm .sc-code{font:800 28px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.12em;color:#ffd98a;margin:6px 0 10px}
#rlm .sc-in{display:flex;gap:8px;margin-top:8px} #rlm .sc-in input{flex:1;min-width:0;background:#120d08;border:1px solid rgba(255,194,122,.4);border-radius:8px;color:#fff1d2;padding:9px;font:700 15px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}`;
  document.head.appendChild(css);
  R.add({ key: "showcase", order: 4, icon: "👍", name: "The Showcase", desc: () => { const l = (R.me() || {}).lk; return l && l.n ? `👍 ${l.n} likes · friend codes` : "Most liked cities · friend codes"; }, open });
  if (window.EOPROF) EOPROF.add({ extra(P, o) { o.lk = (P.lk && P.lk.n) || 0; }, chip: x => x.lk ? `👍 ${x.lk}` : "",
    acts(x, s) { return s.me ? "" : `<button data-eolk="${R.esc(s.id)}">👍 Like</button>`; } });
  document.addEventListener("click", async ev => { const b = ev.target.closest && ev.target.closest("[data-eolk]"); if (!b) return; ev.stopPropagation(); b.disabled = true; const r = await R.cmd("like", { act: "like", id: b.dataset.eolk }); R.toast(r.ok ? "👍 Liked" : r.err, r.ok ? "" : "warn"); }, true);
  window.EOSHOW = { open, codeOf };
})();
