/* Empire Origins — Wheel bets and Free Games (v154), EO's take on UDF's v1159 Glyph Wheel bets.
   On the Lucky Wheel a single spin can be bet ×2 or ×3: the bet costs food and wood (earned resources only, never
   Starshards or ◆) and multiplies whatever the wheel gives. Any Lucky spin you didn't get for free has a 6% chance
   of FREE GAMES: three free spins on the house. Engine side is in p154 (eoWheel: bet and fg). */
(function () {
  "use strict";
  const COST = { 2: 3000, 3: 8000 };
  const ERA = ["stone", "bronze", "iron", "classical", "medieval", "renaissance", "industrial", "worldwar", "modern", "space"];
  const sc = () => { try { const i = ERA.indexOf(ef.store.me.era); return 1 + .5 * Math.max(0, i); } catch (e) { return 1; } };
  const cost = b => Math.round(COST[b] * sc());
  let bet = 1;
  const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n);
  const can = b => { try { const r = ef.store.me.res; return b === 1 || ((r.food || 0) >= cost(b) && (r.wood || 0) >= cost(b)); } catch (e) { return b === 1; } };
  window.EOWBET = { get: () => (can(bet) ? bet : 1), set: b => { bet = b; draw(); } };
  const css = document.createElement("style"); css.textContent = `
    #eowheel .wbet{display:flex;gap:6px;justify-content:center;margin:2px 0 8px}#eowheel.gold .wbet{display:none}
    #eowheel .wbet button{flex:1;max-width:120px;padding:7px 6px;border-radius:12px;border:1px solid rgba(255,214,120,.45);background:rgba(30,18,6,.75);color:#f5e6c8;font:800 14px var(--f-display,system-ui);line-height:1.1;text-transform:none}
    #eowheel .wbet button small{display:block;font:600 10px var(--f-body,system-ui);opacity:.75;margin-top:2px}
    #eowheel .wbet button.on{background:linear-gradient(180deg,#ffdc85,#c9821c);color:#2b1a04;border-color:#ffe6a6}#eowheel .wbet button.on small{color:#3a2306;opacity:.9}#eowheel .wbet button:disabled{opacity:.4}
    #eofg{position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity 1.2s ease}
    #eofg.on{opacity:1}#eofg div{padding:18px 28px;border-radius:20px;background:radial-gradient(circle at 50% 30%,rgba(90,50,10,.96),rgba(30,14,4,.96));border:2px solid #ffd36b;box-shadow:0 10px 40px rgba(0,0,0,.6),0 0 30px rgba(255,190,80,.25);text-align:center;color:#fff3d0}
    #eofg b{display:block;font:900 30px Georgia,serif;letter-spacing:.06em;color:#ffd36b}#eofg small{font:600 14px var(--f-body,system-ui);opacity:.9}`;
  document.head.appendChild(css);
  function draw() { const W = document.getElementById("eowheel"); if (!W) return; let el = W.querySelector(".wbet"); const ctl = W.querySelector(".ctl"), row = ctl && ctl.querySelector(".row"); if (!row) return;
    if (!el) { el = document.createElement("div"); el.className = "wbet"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Bet"); ctl.insertBefore(el, row);
      el.addEventListener("click", e => { const b = e.target.closest("[data-b]"); if (!b) return; e.stopPropagation(); bet = +b.dataset.b; draw(); }); }
    if (bet > 1 && !can(bet)) bet = 1;
    el.innerHTML = [1, 2, 3].map(b => `<button data-b="${b}" class="${bet === b ? "on" : ""}"${can(b) ? "" : " disabled"}>×${b}<small>${b === 1 ? "No bet" : `${fmt(cost(b))} food + wood`}</small></button>`).join(""); }
  new MutationObserver(() => { if (document.getElementById("eowheel") && !document.querySelector("#eowheel .wbet")) draw(); }).observe(document.body, { childList: true });
  setInterval(() => { if (document.getElementById("eowheel")) draw(); }, 3000);
  /* free games: celebrate once the wheel has settled */
  function freeGames() { const el = document.createElement("div"); el.id = "eofg"; el.innerHTML = `<div><b>FREE GAMES!</b><small>3 free spins on the house</small></div>`; document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("on"))); try { EOSND && EOSND.kaching && EOSND.kaching(); } catch (e) {}
    setTimeout(() => el.classList.remove("on"), 2600); setTimeout(() => el.remove(), 4000); }
  const hook = () => { try { const c = ef.conn; if (!c || c.__wx) return; const f = c.cmd.bind(c); c.cmd = async a => { const r = await f(a); try { if (a && a.op === "wheelSpin" && !a.act && r && r.ok && r.data) { if (r.data.fg) setTimeout(freeGames, 6500); if (r.data.bet > 1) bet = can(bet) ? bet : 1; setTimeout(draw, 500); } } catch (e) {} return r; }; c.__wx = 1; } catch (e) {} };
  setInterval(hook, 1000);
  window.EOWBET.freeGames = freeGames;
})();
