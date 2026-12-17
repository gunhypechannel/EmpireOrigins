/* Empire Origins — the Master Forge (v150), EO's take on UDF's Forge.
   Every piece the Forge finishes now rolls a quality: Common, Fine, Superior, Masterwork or Legendary. Quality multiplies
   the piece's bonuses. Legendaries get a name of their own. The forge is fair: ten crafts without a Masterwork or better
   guarantee one, and forty without a Legendary guarantee that. Reforging spends Glyph Fragments and Marble Blocks from
   the Catacombs Wardens and can only ever raise a piece's quality. Hooks: finishCraft and the hero-bonus sum (p150). */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const Q = [["Common", 1, "#cfc6b2", 50], ["Fine", 1.15, "#8fd27a", 28], ["Superior", 1.3, "#6fb6ff", 15], ["Masterwork", 1.5, "#c79cff", 6], ["Legendary", 1.8, "#ffbc52", 1]];
  const NAMES = {
    weapon: ["Sunfang", "Dawnbreaker", "Oathkeeper", "Stormcaller", "Lionheart", "Emberedge", "Riverwrath", "Kingslayer's Rest"],
    armor: ["Bulwark of Ages", "Stonehide", "Dawnmantle", "Lionguard", "Ironvow", "Starcloak", "Hearthwall", "Unbroken"],
    helm: ["Crown of Embers", "Watchful Crest", "Sunhelm", "Ravencrest", "Thinking Cap of Kings", "Mountain's Brow"],
    boots: ["Windstride", "Roadkeeper", "Swiftfoot", "Dustwalker", "Long March", "Riverstep"],
    banner: ["Rallying Flame", "Dawn Standard", "Pride of Kings", "Morning Star", "First Light", "The Unfallen"],
    any: ["Heirloom of the Hall", "Founder's Pride", "Echo of Glory", "The Last Word"] };
  const RF = { mat_glyph: 2, mat_marble: 2 };
  const gears = () => { try { return window.EOGEARS(); } catch (e) { return new Map(); } };
  const qOf = g => Math.max(0, Math.min(4, (g && g.q) | 0));
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function legName(g, d) { const L = NAMES[d && d.slot] || NAMES.any; return L[hash(g.uid) % L.length]; }
  function roll(p, min) { p.fg = p.fg || { n: 0, m: 0 }; let r = Math.random() * 100, q = 0;
    for (let i = 4; i >= 0; i--) { const w = Q.slice(i).reduce((a, x) => a + x[3], 0); if (r < w) { q = i; break; } }
    if (p.fg.m >= 9) q = Math.max(q, 3); if (p.fg.n >= 39) q = 4; q = Math.max(q, min || 0);
    p.fg.m = q >= 3 ? 0 : p.fg.m + 1; p.fg.n = q >= 4 ? 0 : p.fg.n + 1; return q; }
  function stamp(g, q, d) { g.q = q; if (q === 4 && !g.nm) { g.nm = legName(g, d); g.at = Date.now(); } return g; }
  /* engine hooks */
  window.EOFORGE = {
    Q, roll,
    made(p, g) { try { stamp(g, roll(p), gears().get(g.id)); } catch (e) {} return g; },
    mult: g => Q[qOf(g)][1],
    mods(g, d) { const m = Q[qOf(g)][1], o = {}; for (const k in d.mods || {}) o[k] = k === "march.slots" || k === "vision" ? d.mods[k] : Math.round(d.mods[k] * m * 1e4) / 1e4; return o; },
    label(g, d) { const q = qOf(g), c = Q[q][2], nm = g.nm ? `${R.esc(g.nm)} <small style="opacity:.75">(${R.esc(d.name)})</small>` : R.esc(d.name); return q ? `<span style="color:${c}">${nm}</span> <small style="color:${c};opacity:.85">${Q[q][0]}</small>` : nm; },
    text(g, d) { const q = qOf(g); return (g.nm ? `${g.nm} (${d.name})` : d.name) + (q ? ` · ${Q[q][0]}` : ""); }
  };
  R.defOp("forge", (eng, p, c) => { if (c.act !== "reforge") return { ok: false, err: "Unknown action" };
    const g = (p.gear || []).find(x => x.uid === c.uid), d = g && gears().get(g.id); if (!d) return { ok: false, err: "You do not own that piece" };
    const q0 = qOf(g); if (q0 >= 4) return { ok: false, err: "It is already Legendary" };
    const cost = rfCost(d, R.eraIx(p)); for (const k in RF) if ((p.items[k] || 0) < RF[k]) return { ok: false, err: `Needs ${RF[k]} ${R.itemName(k)} (from Catacomb Wardens)` };
    for (const k in cost) if ((p.res[k] || 0) < cost[k]) return { ok: false, err: "Not enough resources" };
    for (const k in RF) p.items[k] -= RF[k]; for (const k in cost) p.res[k] -= cost[k];
    const q = roll(p, q0); stamp(g, q, d); try { eng.game.touch(p); } catch (e) {} return { ok: true, data: { q, up: q > q0, nm: g.nm || null } }; });
  function rfCost(d, a) { const o = {}; for (const k in d.cost || {}) o[k] = Math.round(d.cost[k] * .25); if (!Object.keys(o).length) o.food = 1000 * (a + 1); return o; }

  /* ---------- the page ---------- */
  function pageHTML() { const p = R.me() || {}, G = gears(), list = (p.gear || []).map(g => ({ g, d: G.get(g.id) })).filter(x => x.d).sort((a, b) => qOf(b.g) - qOf(a.g));
    const fg = p.fg || { n: 0, m: 0 }, have = k => (p.items && p.items[k]) || 0;
    const legs = list.filter(x => qOf(x.g) === 4);
    return `<div class="rl-card"><div class="rl-row"><div class="rl-grow"><b style="font:800 16px Georgia,serif">The Master Forge</b><small>Every finished piece rolls a quality. Better quality, bigger bonuses.</small></div><button class="rl-btn" data-a="ws">Craft at the Forge</button></div>
      <div class="fg-q">${Q.map((x, i) => `<span style="color:${x[2]}">${x[0]}<small>×${x[1]}</small></span>`).join("")}</div>
      <small style="display:block;opacity:.75;margin-top:8px">Masterwork or better within ${Math.max(1, 10 - fg.m)} crafts · Legendary within ${Math.max(1, 40 - fg.n)}</small></div>
      ${legs.length ? `<div class="rl-card fg-hall"><b>Hall of Legends</b>${legs.map(x => `<div>${x.d.icon} <b style="color:${Q[4][2]}">${R.esc(x.g.nm)}</b> <small>${R.esc(x.d.name)}</small></div>`).join("")}</div>` : ""}
      <p class="rl-note">Reforging costs ${RF.mat_glyph} Glyph Fragments and ${RF.mat_marble} Marble Blocks (you have ${have("mat_glyph")} and ${have("mat_marble")}; Catacomb Wardens drop them) plus a quarter of the piece's resources. It can only raise quality, never lower it.</p>
      ${list.length ? list.map(({ g, d }) => { const q = qOf(g);
        return `<div class="rl-card rl-row"><div class="rl-ic" style="width:42px;height:42px;font-size:21px;border-color:${Q[q][2]}66">${d.icon}</div><div class="rl-grow"><b>${EOFORGE.label(g, d)}</b><small>${R.esc(Object.entries(EOFORGE.mods(g, d)).map(([k, v]) => k === "march.slots" || k === "vision" ? `+${v} ${k}` : `+${Math.round(v * 1e3) / 10}% ${k.replace(".", " ")}`).join(", "))}</small></div>
          ${q < 4 ? `<button class="rl-btn" data-a="rf" data-k="${g.uid}">Reforge</button>` : `<b style="flex:none;color:${Q[4][2]}">★</b>`}</div>`; }).join("") : `<div class="rl-card"><small>Your armoury is empty. Craft something at the Forge and see what quality it rolls.</small></div>`}`; }
  async function onClick(el) { const a = el.dataset.a;
    if (a === "ws") { R.close(); try { ef.ui.openPanel("forge"); } catch (e) {} return; }
    if (a === "rf") { el.disabled = true; const r = await R.cmd("forge", { act: "reforge", uid: el.dataset.k });
      if (r && r.ok) { R.toast(r.data.up ? (r.data.q === 4 ? `Legendary! It shall be called ${r.data.nm}` : `Reforged to ${Q[r.data.q][0]}`) : "The quality held. Try again another time."); R.sfx(r.data.up ? "chest" : "click"); } else R.toast(r && r.err || "Try again", "bad"); R.refresh(); } }
  function open() { R.page({ key: "forge", kick: "Craft · Roll · Reforge", title: "The Master Forge", sub: "Quality, legends and your armoury", html: pageHTML, onClick }); }
  const css = document.createElement("style"); css.textContent = `#rlm .fg-q{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-weight:800;font-size:13px}#rlm .fg-q small{opacity:.7;margin-left:3px;font-weight:600}
    #rlm .fg-hall{border-color:rgba(255,188,82,.55);background:linear-gradient(90deg,rgba(255,180,60,.12),rgba(0,0,0,.3))}#rlm .fg-hall>div{margin-top:6px}#rlm .fg-hall small{opacity:.65}`;
  document.head.appendChild(css);
  R.add({ key: "forge", order: 30, icon: "⚒️", name: "Master Forge", desc: () => { const p = R.me(), n = ((p && p.gear) || []).filter(g => qOf(g) === 4).length; return n ? `${n} legendar${n > 1 ? "ies" : "y"} forged` : "Quality, legends, reforging"; }, open });
  window.EOFORGE.open = open;
})();
