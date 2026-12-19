/* Empire Origins — the Realm Herald and the Season Log (v161), EO's take on UDF's Galactic News and "Read the whole season".
   Nothing here is new lore: the Herald gathers what the other systems already know (the hero's line for this week, the
   season's finale, the titan of the moment, the record of finales, the Catacombs, the Bazaar, festivals and invasions)
   onto one page, and the Season Log keeps every weekly line the hero has said, season by season, so nothing is lost
   once it has been spoken. Later systems add their own news with EOHERALD.add({order, html}). */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const DAY = 864e5, HOUR = 36e5, WEEK = 7 * DAY;
  const E = () => window.EOECHO, A = () => window.EOARCS;
  const ext = [];
  const left = ms => { ms = Math.max(0, ms); const d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / HOUR), m = Math.floor(ms % HOUR / 6e4); return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`; };
  const dd = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const weeksOf = () => { const e = E(); return e ? Math.max(1, Math.round(e.VP_LEN / WEEK)) : 4; };
  /* the season at time T, with its arc and its lines */
  function seaAt(T) { const e = E(), a = A(); if (!e || !a) return null; const s = e.season(T), id = a.idOf(s), D = a.ARCS[id]; return { s, id, D, say: (D && D.say) || [] }; }
  /* which week of the season (1..n), or 0 for the teaser */
  function weekNow(T) { const st = A() && A().state ? A().state(T) : null; return st && !st.prev ? st : null; }
  /* the line of a week: an eight-week season carries nine lines; a four-week one carries five */
  const lineOf = (say, w) => say[w] || "";

  /* ---------- the Herald ---------- */
  function finaleCard(T) { try { if (window.EOFIN && EOFIN.heraldCard) return EOFIN.heraldCard(T); } catch (e) {}
    const x = seaAt(T); if (!x) return ""; return `<div class="rl-card"><div class="rl-row"><div class="rl-ic">⏳</div><div class="rl-grow"><b>${R.esc(x.s.echo || x.s.name)} ends in ${left(x.s.end - T)}</b><small>The next season begins ${dd(x.s.end)}.</small></div></div></div>`; }
  function titanCard() { try { const c = window.EOTITAN && EOTITAN.current(); if (!c) return ""; const pct = Math.max(0, Math.round(c.f * 100));
    return `<div class="rl-card"><div class="rl-row"><div class="rl-ic">⚔️</div><div class="rl-grow"><b>${R.esc(c.e.name || (c.d && c.d.name) || "A titan")}</b><small>${pct}% health left${c.e.expires ? ` · leaves in ${left(c.e.expires - Date.now())}` : ""}</small><div class="rl-bar" style="margin-top:6px"><i style="width:${pct}%"></i></div></div><button class="rl-btn" data-a="go" data-k="titan">War Room</button></div></div>`; } catch (e) { return ""; } }
  function weekCard(T) { const x = seaAt(T), st = weekNow(T); if (!x || !st) return ""; const say = A().sayOf ? A().sayOf(st.id, st.k) : (A().ARCS[st.id] || {}).say || [], n = weeksOf(), ln = lineOf(say, st.w);
    return `<div class="rl-card hr-lead"><small class="hr-k">${st.w ? `Week ${st.w} of ${n}` : "Before the season"} · ${R.esc((A().ARCS[st.id] || {}).kick || x.s.echo)}</small>
      ${ln ? `<p class="hr-q">“${R.esc(ln)}”</p>` : `<p class="hr-q" style="opacity:.6">The land is quiet this week.</p>`}<div class="rl-row"><small class="rl-grow" style="opacity:.7">The hero's word on the map this week</small><button class="rl-btn ghost" data-a="log">Read the whole season</button></div></div>`; }
  function recentCard(p) { const L = []; try { if (window.EOFIN && EOFIN.recent) L.push(...EOFIN.recent(4)); } catch (e) {}
    for (const r of ((p && p.titans) || []).slice(-4).reverse()) L.push({ t: r.at, ic: r.me ? "⚔️" : "🛡️", x: r.me ? `You landed the killing blow on ${r.n}` : `${r.n} fell (${r.kb} struck last; you were #${r.rank} of ${r.of})` });
    if (!L.length) return ""; L.sort((a, b) => b.t - a.t);
    return `<div class="rl-sec">Recent results</div>` + L.slice(0, 6).map(e => `<div class="rl-card"><div class="rl-row"><div class="rl-ic" style="width:38px;height:38px;font-size:20px">${e.ic}</div><div class="rl-grow"><b>${R.esc(e.x)}</b><small>${dd(e.t)}${e.sub ? " · " + R.esc(e.sub) : ""}</small></div>${e.go ? `<button class="rl-btn ghost" data-a="go" data-k="${e.go}">${e.goL || "Open"}</button>` : ""}</div></div>`).join(""); }
  function worldCards(p, T) { const out = [];
    try { const F = window.EOFEST && EOFEST.fest(); if (F && F.k && EOFEST.FEST[F.k]) { const f = EOFEST.FEST[F.k]; out.push([f.icon || "🎁", `The ${f.name} is on`, `Ends in ${left(F.end - T)}`, "fest", "Festivals"]); } } catch (e) {}
    try { let n = 0, ic = "🛡️"; for (const e of ef.store.entities.values()) if (e.inv && (e.hp ?? 1) > 0) { n++; try { ic = EOINV.icon(e) || ic; } catch (x) {} } if (n) out.push([ic, `${n} invader camp${n > 1 ? "s" : ""} on the map`, "Break them before the next wave", null]); } catch (e) {}
    try { const C = window.EOCATA; if (C) { const t = R.feats.find(f => f.key === "cata"); if (t) out.push(["🏛️", "The Catacombs", typeof t.desc === "function" ? t.desc() : t.desc, "cata", "Descend"]); } } catch (e) {}
    try { const w = 6 * HOUR, nx = (Math.floor(T / w) + 1) * w; out.push(["🐪", "The Grand Bazaar", `New caravans in ${left(nx - T)}`, "bazaar", "Trade"]); } catch (e) {}
    try { const t = R.feats.find(f => f.key === "pass"); if (t) out.push(["🛤️", "Season Road", typeof t.desc === "function" ? t.desc() : t.desc, "pass", "Open"]); } catch (e) {}
    return out.length ? `<div class="rl-sec">Around the realm</div>` + out.map(([ic, b, s, k, l]) => `<div class="rl-card"><div class="rl-row"><div class="rl-ic" style="width:38px;height:38px;font-size:20px">${ic}</div><div class="rl-grow"><b>${R.esc(b)}</b><small>${R.esc(s || "")}</small></div>${k ? `<button class="rl-btn ghost" data-a="go" data-k="${k}">${l}</button>` : ""}</div></div>`).join("") : ""; }
  function heraldHTML() { const p = R.me(), T = Date.now(); let x = "";
    for (const f of ext.slice().sort((a, b) => (a.order || 50) - (b.order || 50))) { try { x += f.html(p, T) || ""; } catch (e) {} }
    return weekCard(T) + finaleCard(T) + titanCard() + x + recentCard(p) + worldCards(p, T); }
  function onClick(el) { const a = el.dataset.a;
    if (a === "log") return openLog();
    if (a === "go") { const f = R.feats.find(z => z.key === el.dataset.k); if (f) f.open(); return; }
    if (a === "sea") { logOpen = logOpen === +el.dataset.k ? -1 : +el.dataset.k; return R.refresh(); }
    if (a === "film" && window.EOFIN && EOFIN.film) return EOFIN.film(el.dataset.k);
    if (a === "record" && window.EOFIN && EOFIN.openRecord) return EOFIN.openRecord(); }
  function open() { R.page({ key: "herald", kick: "News of the realm", title: "The Realm Herald", sub: "This week in your world, in one place", html: heraldHTML, onClick }); }

  /* ---------- the Season Log ---------- */
  let logOpen = -1;
  function seasons(T) { const e = E(); if (!e) return []; const now = e.season(T), out = []; for (let k = now.k; k >= 0; k--) out.push(e.season(e.SRV0 + k * e.VP_LEN + HOUR)); return out; }
  function logHTML() { const T = Date.now(), e = E(), a = A(); if (!e || !a) return `<div class="rl-card"><small>The season calendar isn't loaded.</small></div>`;
    const st = weekNow(T), n = weeksOf(), L = seasons(T); if (logOpen < 0 && L[0]) logOpen = L[0].k;
    return `<p class="rl-note">Every line your hero has said about the land, season by season. Weeks still to come stay sealed until they arrive.</p>` + L.map(s => { const id = a.idOf(s), D = a.ARCS[id] || {}, say = a.sayOf ? a.sayOf(id, s.k) : D.say || [], cur = s.k === (st && st.k), open = s.k === logOpen;
      const reached = cur ? (st ? st.w : 0) : n, fin = window.EOFIN && EOFIN.resultOf ? EOFIN.resultOf(s.k) : null;
      const rows = []; for (let w = 1; w <= n; w++) { const ln = lineOf(say, w), wk = s.start + (w - 1) * WEEK;
        rows.push(w <= reached && ln ? `<div class="sl-w"><small>Week ${w} · ${dd(wk)}</small><p>“${R.esc(ln)}”</p></div>` : `<div class="sl-w lock"><small>Week ${w} · ${dd(wk)}</small><p>${w <= reached ? "The land was quiet this week." : "Sealed until it arrives."}</p></div>`); }
      if (say[0]) rows.unshift(`<div class="sl-w"><small>The day before it began</small><p>“${R.esc(say[0])}”</p></div>`);
      return `<div class="rl-card sl-s${cur ? " cur" : ""}"><button class="sl-hd" data-a="sea" data-k="${s.k}"><div class="rl-grow"><small>${s.prologue ? "Prologue" : "Season " + (s.k - 1)} · ${dd(s.start)} – ${dd(s.end - 1)}${cur ? " · now" : ""}</small><b>${R.esc(s.echo || s.name)}</b>${fin ? `<small style="color:${fin.r.r === "witnessed" ? "#8ff0e0" : fin.held ? "#ffd56a" : "#d98a7a"}">${fin.r.r === "witnessed" ? "Finale witnessed" : fin.held ? "Finale held" : "Finale lost"}</small>` : ""}</div><span>${open ? "▾" : "▸"}</span></button>
        ${open ? `<div class="sl-body">${rows.join("")}${fin && window.EOFIN.film ? `<button class="rl-btn ghost" style="margin-top:8px" data-a="film" data-k="${s.k}">▶ Watch the finale</button>` : ""}</div>` : ""}</div>`; }).join(""); }
  function openLog() { R.page({ key: "slog", kick: "The Realm Herald", title: "The Season Log", sub: "Read the whole season", html: logHTML, onClick }); }

  const css = document.createElement("style"); css.textContent = `
#rlm .hr-lead{background:linear-gradient(160deg,rgba(255,196,110,.13),rgba(0,0,0,.32));border-color:rgba(255,206,130,.4)}
#rlm .hr-k{display:block;font:800 11px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#e9b765}
#rlm .hr-q{margin:8px 0 10px;font:italic 500 16px/1.45 Georgia,"Times New Roman",serif;color:#fff1d2}
#rlm .sl-hd{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;color:inherit;text-align:left;padding:0;cursor:pointer}
#rlm .sl-hd b{display:block;font:800 16px Georgia,serif;color:#fff1d2;margin-top:2px}
#rlm .sl-hd small{display:block;font:600 11.5px system-ui,sans-serif;opacity:.78}
#rlm .sl-hd span{font-size:18px;opacity:.7}
#rlm .sl-hd .rl-grow{flex:1;min-width:0}
#rlm .sl-s.cur{border-color:rgba(255,206,130,.5)}
#rlm .sl-body{margin-top:8px;border-top:1px solid rgba(255,194,122,.16);padding-top:4px}
#rlm .sl-w{padding:8px 2px;border-bottom:1px solid rgba(255,194,122,.08)}
#rlm .sl-w small{font:700 11px system-ui,sans-serif;letter-spacing:.06em;color:#e9b765}
#rlm .sl-w p{margin:3px 0 0;font:italic 500 14.5px/1.45 Georgia,serif;color:#f6e7c8}
#rlm .sl-w.lock p{font:500 12.5px system-ui,sans-serif;font-style:normal;opacity:.5}`;
  document.head.appendChild(css);
  R.add({ key: "herald", order: 1, icon: "📯", name: "Realm Herald", desc: () => { const st = weekNow(Date.now()); return st && st.w ? `Week ${st.w} of ${weeksOf()} · news and the Season Log` : "News of the realm"; }, open });
  window.EOHERALD = { open, openLog, add: f => ext.push(f), left, weeksOf };
})();
