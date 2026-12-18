/* Empire Origins — the Season Road (v148), Empire Origins' own take on UDF's Void Pass.
   One road per Echo Season (56 days since v165, the seasons EO shares with UDF): 40 tiers of 800 XP. Season XP is ruler XP
   (every build, study, gather, battle, giant and new age), counted by the engine as it is granted (EOPASS.xp is called
   from grantPlayerXp, patched in p148), so nothing is missed between visits. Every 10th tier is a Road Cache; tiers 10,
   20 and 30 also give the season's own banner, frame and title for the Royal Wardrobe. Free for everyone, earn only. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const TIERS = 40, PER = 800; /* v165: eight-week seasons, twice the XP a tier */
  const sea = t => { try { return EOECHO.season(t); } catch (e) { const L = 56 * 864e5, k = Math.floor((t - 1794182400000) / L); return { k, name: "Season " + (k + 1), echo: "", start: 1794182400000 + k * L, end: 1794182400000 + (k + 1) * L }; } };
  /* called by the engine for every bit of ruler XP */
  window.EOPASS = { xp(p, n, now) { if (!(n > 0)) return; const s = sea(now || Date.now()); const S = p.psx && p.psx.k === s.k ? p.psx : (p.psx = { k: s.k, x: 0, got: [] }); S.x += n; } };
  const cur = (p, t) => { const s = sea(t); return p && p.psx && p.psx.k === s.k ? p.psx : { k: s.k, x: 0, got: [] }; };
  const tierOf = x => Math.min(TIERS, Math.floor(x / PER));
  /* the season's keepsakes: colours and emblem picked from the season number */
  const SEA_LOOK = [["#2a1a3a", "#e0c070", "stars"], ["#123a3a", "#9ff0e0", "compass"], ["#3a1414", "#ffb070", "sun"], ["#1a2a14", "#d8f08a", "laurel"], ["#141e3a", "#a8c0ff", "rise"], ["#3a2a12", "#ffd890", "tower"], ["#24143a", "#d0a8ff", "obelisk"], ["#123048", "#b0e8ff", "snow"]];
  function seaPieces(s) { const L = SEA_LOOK[((s.k % 8) + 8) % 8], nm = String(s.echo || s.name || "the Season").replace(/^The\s+/i, ""), k = s.k;
    return [{ id: `sea${k}_ban`, slot: "banner", name: `${nm} Standard`, look: { c: [L[0], L[1]], e: L[2] }, how: `Season Road tier 10 · ${s.name}`, sea: 1 },
      { id: `sea${k}_frm`, slot: "frame", name: `${nm} Ring`, look: { k: "sea" + (((k % 8) + 8) % 8) }, how: `Season Road tier 20 · ${s.name}`, sea: 1 },
      { id: `sea${k}_ttl`, slot: "title", name: `Veteran of ${/^the\s/i.test(s.echo || "") ? "the " + nm : nm}`, look: {}, how: `Season Road tier 30 · ${s.name}`, sea: 1 }]; }
  /* the reward for tier i (1-based) at age a */
  function tierRw(i, a, s) { const n = a + 1;
    if (i % 10 === 0) { const rw = { res: { food: 2000 * n, wood: 2000 * n, stone: 1500 * n }, gems: i === 40 ? 60 : 25, items: { speed_3h: 1 } }; if (i === 40) rw.items.tome_xp = 3; if (i < 40) rw.keep = seaPieces(s)[i / 10 - 1]; return rw; }
    if (i % 5 === 0) return { items: i % 10 === 5 && i > 20 ? { speed_1h: 2 } : { tome_xp: 1 } };
    const m = i % 4; return m === 1 ? { res: { food: 600 * n, wood: 600 * n } } : m === 2 ? { items: { speed_5m: 2 } } : m === 3 ? { res: { stone: 500 * n }, gems: 5 } : { items: { mat_ore: 3, mat_hide: 3 } }; }
  R.defOp("pass", (eng, p, c) => { const t = R.engNow(eng), s = sea(t), S = cur(p, t); p.psx = S; S.got = S.got || []; const have = tierOf(S.x), a = R.eraIx(p);
    const list = c.act === "all" ? Array.from({ length: have }, (_, j) => j + 1).filter(i => !S.got.includes(i)) : [+c.tier];
    const out = { res: {}, items: {}, gems: 0 }, keeps = [];
    for (const i of list) { if (!(i >= 1 && i <= have) || S.got.includes(i)) continue; const rw = tierRw(i, a, s); S.got.push(i);
      if (rw.keep) { p.wd = p.wd || {}; p.wd.own = p.wd.own || {}; p.wd.own[rw.keep.id] = t; p.wd.sea = p.wd.sea || {}; p.wd.sea[rw.keep.id] = { slot: rw.keep.slot, name: rw.keep.name, look: rw.keep.look, how: rw.keep.how }; keeps.push(rw.keep.name); }
      R.give(eng, p, { res: rw.res, items: rw.items, gems: rw.gems }); for (const k in rw.res || {}) out.res[k] = (out.res[k] || 0) + rw.res[k]; for (const k in rw.items || {}) out.items[k] = (out.items[k] || 0) + rw.items[k]; out.gems += rw.gems || 0; }
    if (!list.some(i => S.got.includes(i))) return { ok: false, err: "Nothing to claim yet" }; return { ok: true, data: { rw: out, keeps, n: list.length } }; });

  /* ---------- the page ---------- */
  const left = ms => { const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24; return d ? `${d}d ${h}h` : `${h}h ${Math.floor(ms / 6e4) % 60}m`; };
  function rwShort(rw) { const a = rw.keep ? [rw.keep.name] : []; if (rw.gems) a.push("✦" + rw.gems); for (const k in rw.res || {}) a.push(R.fmt(rw.res[k]) + " " + k); for (const k in rw.items || {}) a.push(R.itemName(k) + " ×" + rw.items[k]); return a.slice(0, rw.keep ? 4 : 3).join(" · "); }
  function icon(i, rw) { return rw.keep ? (rw.keep.slot === "banner" ? "🚩" : rw.keep.slot === "frame" ? "🖼️" : "📜") : i % 10 === 0 ? "🎁" : rw.gems ? "✦" : rw.items && rw.items.tome_xp ? "📘" : rw.items && (rw.items.speed_5m || rw.items.speed_1h) ? "⏳" : rw.items && rw.items.mat_ore ? "⛏️" : "🌾"; }
  function pageHTML() { const p = R.me() || {}, t = Date.now(), s = sea(t), S = cur(p, t), have = tierOf(S.x), a = R.eraIx(p), got = S.got || [], open = Array.from({ length: have }, (_, j) => j + 1).filter(i => !got.includes(i)).length;
    const inTier = have >= TIERS ? PER : S.x - have * PER;
    const rows = Array.from({ length: TIERS }, (_, j) => { const i = j + 1, rw = tierRw(i, a, s), done = got.includes(i), ready = i <= have && !done, big = i % 10 === 0;
      return `<div class="rl-card rl-row" data-tier="${i}" style="${big ? "border-color:rgba(255,206,110,.6);background:linear-gradient(90deg,rgba(255,190,80,.13),rgba(0,0,0,.28))" : ""}${i > have ? ";opacity:.62" : ""}"><div class="rl-ic" style="width:40px;height:40px;font-size:20px">${icon(i, rw)}</div>
        <div class="rl-grow"><b>Tier ${i}${big ? (i === 40 ? " · Season Chest" : " · Road Cache") : ""}</b><small>${R.esc(rwShort(rw))}</small></div>${done ? `<b style="flex:none;color:#9fe07a">✓</b>` : ready ? `<button class="rl-btn" data-a="t" data-k="${i}">Claim</button>` : `<small style="flex:none;opacity:.6">${R.fmt(i * PER)} XP</small>`}</div>`; }).join("");
    return `<div class="rl-card"><div class="rl-row"><div class="rl-grow"><b style="font:800 16px Georgia,serif">${R.esc(s.name)}</b><small>Tier ${have} of ${TIERS} · ends in ${left(s.end - t)}</small></div>${open ? `<button class="rl-btn" data-a="all">Claim all (${open})</button>` : ""}</div>
      <div class="rl-bar" style="margin-top:10px"><i style="width:${Math.round(inTier / PER * 100)}%"></i></div><small style="display:block;opacity:.7;margin-top:5px">${have >= TIERS ? "The road is complete." : `${R.fmt(inTier)} / ${PER} XP to tier ${have + 1}`} · ${R.fmt(S.x)} season XP</small></div>
      <p class="rl-note">Everything you do earns XP: building, studying, gathering, battles, giants and new ages. Tiers 10, 20 and 30 bring this season's banner, frame and title.</p>${rows}`; }
  async function onClick(el) { const a = el.dataset.a; if (a !== "t" && a !== "all") return; el.disabled = true;
    const r = await R.cmd("pass", a === "all" ? { act: "all" } : { act: "one", tier: +el.dataset.k });
    if (r && r.ok) { R.toast(R.rwText(r.data.rw) || "Claimed"); for (const k of r.data.keeps || []) setTimeout(() => R.toast(`New for the Royal Wardrobe: ${k}`), 900); R.sfx("chest"); } else R.toast(r && r.err || "Try again", "bad"); R.refresh(); }
  function open() { R.page({ key: "pass", kick: "Echo Season", title: "The Season Road", sub: "Forty tiers, one season. Play, climb, claim.", html: pageHTML, onClick, keepScroll: true, after: b => { if (b.scrollTop > 0) return; const p = R.me(), S = cur(p, Date.now()), have = tierOf(S.x), got = S.got || []; let i = 1; while (i <= have && got.includes(i)) i++; const el = b.querySelector(`[data-tier="${Math.max(1, i - 1)}"]`); if (el && i > 2) setTimeout(() => { if (b.scrollTop === 0) b.scrollTop = el.offsetTop - b.offsetTop - 8; }, 80); } }); }
  R.add({ key: "pass", order: 8, icon: "🛤️", name: "Season Road", desc: () => { const p = R.me(), S = cur(p, Date.now()); return `Tier ${tierOf(S.x)} of ${TIERS}`; },
    badge: () => { const p = R.me(); if (!p) return 0; const S = cur(p, Date.now()), have = tierOf(S.x); return Array.from({ length: have }, (_, j) => j + 1).filter(i => !(S.got || []).includes(i)).length ? 1 : 0; }, open });
  window.EOPASS.open = open; window.EOPASS.sea = sea; window.EOPASS.seaPieces = seaPieces;
})();
