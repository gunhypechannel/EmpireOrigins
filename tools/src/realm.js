/* Empire Origins — the Realm (v146): the shared frame for the systems brought over from Ultra Deep Field.
   • EOOPS: engine actions. The engine's command switch falls through to EOOPS[op](engine, player, cmd) (patched in p146),
     so every new system changes the player's own record and the engine saves it like any other change.
   • EOREALM.page(): one full-screen page in the game's own card style (header, back, scrolling body).
   • EOREALM.add(feature): a tile on the Realm hub (opened from the Today rail's crown button).
   Nothing here is lore; each feature brings its own words. */
(function () {
  "use strict";
  const R = window.EOREALM = { feats: [] };
  const OPS = window.EOOPS = window.EOOPS || {};
  R.ops = OPS;
  R.me = () => { try { return ef.store.me; } catch (e) { return null; } };
  R.esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  R.fmt = n => Math.floor(+n || 0).toLocaleString();
  R.toast = (m, k) => { try { ef.ui.toast(m, k || "good"); } catch (e) {} };
  R.cmd = async (op, args) => { try { const r = await ef.conn.cmd(Object.assign({ op }, args || {})); return r || { ok: false, err: "No answer" }; } catch (e) { return { ok: false, err: String(e && e.message || e) }; } };
  R.day = t => Math.floor((t ?? Date.now()) / 864e5);
  /* the engine's clock: a number on the command handler, a function elsewhere */
  R.engNow = eng => { try { const n = eng && eng.now; return typeof n === "function" ? n.call(eng) : (typeof n === "number" ? n : Date.now()); } catch (e) { return Date.now(); } };
  /* register an engine action; a mistake inside it comes back as a message instead of breaking the command */
  R.defOp = (k, f) => { OPS[k] = (eng, p, c) => { try { return f(eng, p, c); } catch (e) { console.warn("realm op " + k, e); return { ok: false, err: "Something went wrong (" + k + ")" }; } }; };
  R.ERAS = ["stone", "bronze", "iron", "classical", "medieval", "renaissance", "industrial", "worldwar", "modern", "space"];
  R.eraIx = p => Math.max(0, R.ERAS.indexOf((p || R.me() || {}).era));
  /* a reward the engine understands: {res:{food,wood,stone,...}, gems, items:{id:n}, xp} */
  R.give = (eng, p, rw) => { try { eng.game.giveReward(p, rw); } catch (e) { if (rw.gems) p.gems = (p.gems || 0) + rw.gems; } };
  R.rwText = rw => { const a = []; if (rw.gems) a.push("✦" + R.fmt(rw.gems)); for (const k in rw.res || {}) a.push(R.fmt(rw.res[k]) + " " + k); for (const k in rw.items || {}) a.push((R.itemName(k)) + " ×" + rw.items[k]); return a.join(" · "); };
  R.item = k => { try { return (window.EOITEMS || []).find(x => x && x.id === k) || null; } catch (e) { return null; } };
  R.itemName = k => { const d = R.item(k); return d && d.name ? d.name : String(k).replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()); };
  R.sfx = k => { try { const s = window.EOSND; if (s && s[k]) s[k](); } catch (e) {} };

  /* ---------- the page ---------- */
  const css = document.createElement("style"); css.id = "realm-css";
  css.textContent = `
#rlm button{text-transform:none;letter-spacing:normal;font-family:inherit}
#rlm{position:fixed;inset:0;z-index:60;display:none;background:rgba(6,4,2,.62);backdrop-filter:blur(3px)}
#rlm.on{display:block}
#rlm .rl-pg{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);width:min(640px,calc(100% - 16px));transform:translateX(-50%);
 background:var(--eo-card,linear-gradient(180deg,#2a2017,#100c08));border:1px solid var(--eo-edge,rgba(255,194,122,.42));border-radius:18px;box-shadow:var(--eo-glow,0 24px 70px rgba(0,0,0,.75));display:flex;flex-direction:column;overflow:hidden;color:#f3e4c4}
#rlm .rl-hd{display:flex;align-items:flex-start;gap:10px;padding:14px 14px 10px;border-bottom:1px solid rgba(255,194,122,.18);background:linear-gradient(180deg,rgba(255,190,90,.08),transparent)}
#rlm .rl-hd .rl-t{flex:1;min-width:0}
#rlm .rl-hd small{display:block;font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#e9b765}
#rlm .rl-hd h2{margin:2px 0 0;font:800 22px/1.15 Georgia,"Times New Roman",serif;color:#fff1d2;text-shadow:0 2px 0 rgba(0,0,0,.4)}
#rlm .rl-hd .sub{font:500 12.5px/1.35 system-ui,sans-serif;opacity:.78;margin-top:3px}
#rlm .rl-x,#rlm .rl-bk{flex:none;width:38px;height:38px;border-radius:12px;border:1px solid rgba(255,194,122,.35);background:rgba(0,0,0,.35);color:#f3e4c4;font:700 18px system-ui;cursor:pointer}
#rlm .rl-bk{width:auto;padding:0 12px;font-size:13px}
#rlm .rl-body{flex:1;overflow:auto;padding:12px 14px 18px;-webkit-overflow-scrolling:touch}
#rlm .rl-sec{margin:14px 2px 6px;font:800 11.5px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#e9b765}
#rlm .rl-card{border:1px solid rgba(255,194,122,.22);border-radius:14px;background:rgba(0,0,0,.26);padding:11px 12px;margin:8px 0}
#rlm .rl-row{display:flex;align-items:center;gap:10px}
#rlm .rl-row>.rl-grow{flex:1;min-width:0}
#rlm .rl-row b{display:block;font:700 14px/1.25 system-ui,sans-serif;color:#fff1d2}
#rlm .rl-row small{display:block;font:500 12px/1.35 system-ui,sans-serif;opacity:.75;margin-top:2px}
#rlm .rl-btn{flex:none;border:0;border-radius:11px;padding:9px 14px;font:800 13px system-ui,sans-serif;color:var(--eo-btn-ink,#2b1a04);background:var(--eo-btn,linear-gradient(180deg,#ffdc85,#c9821c));box-shadow:0 2px 0 rgba(0,0,0,.35);cursor:pointer}
#rlm .rl-btn.ghost{background:rgba(0,0,0,.3);color:#f3e4c4;border:1px solid rgba(255,194,122,.35)}
#rlm .rl-btn[disabled]{filter:grayscale(1);opacity:.5;cursor:default}
#rlm .rl-ic{flex:none;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font-size:26px;background:radial-gradient(circle at 35% 30%,rgba(255,220,150,.25),rgba(0,0,0,.25));border:1px solid rgba(255,194,122,.25)}
#rlm .rl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
#rlm .rl-tile{position:relative;text-align:left;border:1px solid rgba(255,194,122,.28);border-radius:14px;padding:12px;background:linear-gradient(160deg,rgba(255,190,90,.10),rgba(0,0,0,.30));color:#f3e4c4;cursor:pointer;min-height:96px}
#rlm .rl-tile .rl-ti{font-size:28px;line-height:1}
#rlm .rl-tile b{display:block;margin-top:6px;font:800 14px system-ui,sans-serif;color:#fff1d2}
#rlm .rl-tile small{display:block;font:500 11.5px/1.3 system-ui,sans-serif;opacity:.72;margin-top:2px}
#rlm .rl-dot{position:absolute;top:8px;right:8px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e0412e;color:#fff;font:800 11px/18px system-ui;text-align:center}
#rlm .rl-bar{height:9px;border-radius:5px;background:rgba(255,255,255,.09);overflow:hidden}
#rlm .rl-bar>i{display:block;height:100%;background:linear-gradient(90deg,#b8822e,#f6d27a)}
#rlm .rl-note{font:500 12.5px/1.45 system-ui,sans-serif;opacity:.8;margin:6px 2px}
#rlm .rl-tabs{display:flex;gap:6px;margin:2px 0 8px;overflow-x:auto}
#rlm .rl-tabs button{flex:none;border:1px solid rgba(255,194,122,.3);background:rgba(0,0,0,.28);color:#f3e4c4;border-radius:10px;padding:7px 12px;font:700 12.5px system-ui;cursor:pointer}
body.eolay-base #eorail>.eorw.w-rlm{display:flex!important}
#rlm .rl-tabs button.on{background:var(--eo-btn,#f2b440);color:var(--eo-btn-ink,#2b1a04);border-color:transparent}
`;
  document.head.appendChild(css);
  const root = document.createElement("div"); root.id = "rlm";
  root.innerHTML = `<div class="rl-pg"><div class="rl-hd"><button class="rl-bk" data-rl="back">‹ Back</button><div class="rl-t"></div><button class="rl-x" data-rl="close" aria-label="Close">✕</button></div><div class="rl-body"></div></div>`;
  const mount = () => { if (!root.isConnected && document.body) document.body.appendChild(root); };
  let cur = null; const stack = [];
  /* open a page: {kick, title, sub, html (string or fn), onClick(el, ev), key} */
  R.page = (pg, push) => { mount(); if (cur && push !== false && cur.key !== pg.key) stack.push(cur); cur = pg; R.render(); root.classList.add("on"); document.body.classList.add("rl-open"); };
  R.render = () => { if (!cur) return; const h = root.querySelector(".rl-t"), b = root.querySelector(".rl-body"), st = b.scrollTop;
    h.innerHTML = `<small>${R.esc(cur.kick || "")}</small><h2>${R.esc(cur.title || "")}</h2>${cur.sub ? `<div class="sub">${R.esc(cur.sub)}</div>` : ""}`;
    let html = ""; try { html = typeof cur.html === "function" ? cur.html() : cur.html; } catch (e) { html = `<p class="rl-note">Something went wrong here.</p>`; console.warn("realm", e); }
    b.innerHTML = html; if (cur.keepScroll) b.scrollTop = st; root.querySelector(".rl-bk").style.display = stack.length ? "" : "none"; try { cur.after && cur.after(b); } catch (e) {} };
  R.refresh = () => { if (cur && root.classList.contains("on")) { cur.keepScroll = true; R.render(); cur.keepScroll = false; } };
  R.close = () => { root.classList.remove("on"); document.body.classList.remove("rl-open"); cur = null; stack.length = 0; };
  R.back = () => { cur = stack.pop() || null; if (cur) R.render(); else R.close(); };
  R.isOpen = k => !!cur && root.classList.contains("on") && (!k || cur.key === k);
  root.addEventListener("click", ev => { const t = ev.target.closest("[data-rl]"); if (t) { const a = t.dataset.rl; if (a === "close") return R.close(); if (a === "back") return R.back(); }
    if (ev.target === root) return R.close(); if (cur && cur.onClick) { const el = ev.target.closest("[data-a]"); if (el && !el.disabled) { try { cur.onClick(el, ev); } catch (e) { console.warn("realm", e); } } } });

  /* ---------- the hub ---------- */
  R.add = f => { R.feats.push(f); R.feats.sort((a, b) => (a.order || 50) - (b.order || 50)); };
  R.badges = () => R.feats.reduce((n, f) => { try { return n + (f.on && !f.on() ? 0 : (+(f.badge && f.badge()) || 0)); } catch (e) { return n; } }, 0);
  R.hub = () => R.page({ key: "hub", kick: "Your realm", title: "The Realm", sub: "Everything beyond the city walls: your wardrobe, the season, the catacombs, the bazaar, the beasts and the old stories.",
    html: () => `<div class="rl-grid">${R.feats.filter(f => !f.on || f.on()).map(f => { const n = +(f.badge && f.badge()) || 0;
      return `<button class="rl-tile" data-a="f" data-k="${f.key}"><div class="rl-ti">${f.icon}</div><b>${R.esc(f.name)}</b><small>${R.esc(typeof f.desc === "function" ? f.desc() : f.desc)}</small>${n ? `<i class="rl-dot">${n}</i>` : ""}</button>`; }).join("")}</div>`,
    onClick: el => { const f = R.feats.find(x => x.key === el.dataset.k); if (f) f.open(); } }, false);
  /* the crown on the left rail, under the wheel */
  function rail() { try { const box = document.querySelector("#eorail"); if (!box) return; let w = box.querySelector("#w-rlm");
      if (!w) { w = document.createElement("div"); w.id = "w-rlm"; w.className = "eorw w-rlm"; w.style.order = "9";
        w.innerHTML = `<button id="rlm-btn" class="eorb" type="button" data-ic="👑" data-lb="Realm" aria-label="The Realm"><i class="eor-badge" style="display:none"></i></button><span class="eor-cap">Realm</span>`;
        w.querySelector("button").addEventListener("click", e => { e.stopPropagation(); R.hub(); }); box.appendChild(w); }
      const n = R.badges(), i = w.querySelector(".eor-badge"); i.style.display = n ? "" : "none"; if (n) i.textContent = n > 9 ? "9+" : String(n); } catch (e) {} }
  setInterval(rail, 1500);
  R.rail = rail;
})();
