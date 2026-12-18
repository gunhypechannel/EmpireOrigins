/* Empire Origins — eight-week seasons (v165), matching UDF's calendar (UDF v1008): every season now lasts 56 days from the
   same start (9 November 2026), so EO's seasons begin and end on the same days as UDF's. The map arcs keep their four stages
   (two weeks each) with a line for every week, the finale takes the last week, and the Season Road asks twice the XP a tier.
   One-time move of each ruler's season records to the new season numbers (season k under four weeks is season k/2 now). */
(function () {
  "use strict";
  const G = () => { try { return window.EOALIEN && EOALIEN.g && EOALIEN.g.world ? EOALIEN.g : null; } catch (e) { return null; } };
  /* once per world: the rulers already in it when v165 arrives; anyone founded later starts on the new numbers */
  function move() { const g = G(); if (!g || (window.EOSW && EOSW.client && EOSW.client())) return; try { if (g.store.getMeta("sea8")) return; } catch (e) { return; }
    for (const p of g.players.values()) { if (p.bot) continue;
      try { if (p.psx && typeof p.psx.k === "number") p.psx.k = Math.floor(p.psx.k / 2); if (p.echoSea && typeof p.echoSea.k === "number") p.echoSea.k = Math.floor(p.echoSea.k / 2); } catch (e) {}
      try { g.touch(p); } catch (e) {} }
    try { g.store.setMeta("sea8", String(Date.now())); } catch (e) {} }
  setInterval(() => { try { move(); } catch (e) {} }, 3000);
  window.EOSEA8 = { move };
})();
