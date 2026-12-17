/* Empire Origins — two more invasion seasons (v159), mirroring UDF's third and fourth invasions.
   - The Continuum (echo of UDF v740 "The Resurrection War"): in every Season of Ruin (cycle 7). A machine legion of black chrome and
     red light camps near every city. While its week-3 raid boss, the Resurrection Ark, stands, its waves come twice as fast and a
     destroyed machine is sometimes rebuilt on the spot. Destroying the Ark is how you win, just as in UDF.
   - The Hollow Choir (echo of UDF v878, "Season of the Dead Stars"): in every Season of Stone Eyes (cycle 9). Pale, bone-white hunters
     that follow the fallen stars; its week-3 raid boss is the Pale Cantor.
   Both are built on the existing invasion engine (EOINV): new kinds, units and raid bosses, hooks in p159. Their names follow UDF;
   the descriptions and arrival lines are drafts for the owner. Units are the existing sculpted rigs in their own colours. */
(function () {
  "use strict";
  const KIND = {
    cont: { cyc: 7, icon: "⚙️", title: "The Continuum", udf: "Season of the Ruin", one: "Continuum Sentinel",
      arrive: "⚙️ The Continuum has come out of the ruins! Black machines with red eyes are camped near every city.",
      wave: "⚙️ More Continuum machines have marched out of the ruins.",
      gone: "⚙️ The last machines go still and dark. The Continuum is gone, for now." },
    choir: { cyc: 9, icon: "🕯️", title: "The Hollow Choir", udf: "Season of the Dead Stars", one: "Null Seeker",
      arrive: "🕯️ The Hollow Choir has followed the fallen stars here. Pale hunters are waiting near every city.",
      wave: "🕯️ More of the Hollow Choir have stepped out of the silence.",
      gone: "🕯️ The Choir falls silent and fades. The stars are quiet again." } };
  const RAID = { cont: "resark", choir: "cantor" };
  const DESC = {
    "Continuum Sentinel": "A machine soldier of black chrome with a single red eye. The Continuum rebuild what you break while their Ark stands.",
    "Continuum Stalker": "A many-legged Continuum hunter that scans everything it passes with a red light. Fast, and it remembers.",
    "Rebuilt Sentinel": "A Continuum machine the Resurrection Ark put back together. Weaker than before, but it came back.",
    "Rebuilt Stalker": "A Continuum hunter the Resurrection Ark put back together. Weaker than before, but it came back.",
    "Null Seeker": "A pale hunter of the Hollow Choir, bone-white and silent. It listens for life the way others listen for music.",
    "Eclipse Reaver": "A winged Choir hunter of obsidian and pale gold. Where it lands, the light goes thin.",
    "Choir Echo": "What a fallen Choir hunter leaves behind: a fading echo, still hunting." };
  const isX = t => !!t && /^(Continuum |Rebuilt |Null Seeker|Eclipse Reaver|Choir Echo|The Resurrection Ark|The Pale Cantor)/.test(t.name || "");
  window.EOINVX = {
    /* which unit camps near a city of age index r at level o */
    unit(kind, r, o, rnd) { if (kind === "cont") return r >= 2 && rnd() < .4 ? { t: "contstalk", lv: o + 1, name: "Continuum Stalker" } : { t: "contsent", lv: o, name: "Continuum Sentinel" };
      if (kind === "choir") return r >= 2 && rnd() < .35 ? { t: "choirreav", lv: o + 1, name: "Eclipse Reaver" } : { t: "choirseek", lv: o, name: "Null Seeker" }; return null; },
    small: (kind, name) => kind === "cont" ? "Rebuilt " + String(name || "Sentinel").replace(/^Continuum /, "") : kind === "choir" ? "Choir Echo" : "Mirror Shard",
    desc: t => DESC[t.name] || "",
    icon: t => /^(Continuum|Rebuilt|The Resurrection Ark)/.test(t.name || "") ? "⚙️" : /^(Null|Eclipse|Choir|The Pale Cantor)/.test(t.name || "") ? "🕯️" : null,
    isX, KIND, RAID };
  /* the units: existing rigs, new colours and fights */
  function defs() { const D = window.ef && ef.beastDefs && ef.beastDefs(); if (!D || !D.golem || !D.spider || !D.wolf || !D.drake) return false; if (D.contsent) return true;
    const a = (base, o) => Object.assign({}, D[base], { count: 0, respawn: 0, lv: [1, 18], inv: 1 }, o);
    const R = (base, o, k) => Object.assign({}, D[base], { count: 0, respawn: 0, raid: 1, hp: (D.brood && D.brood.hp) || 1040000, scale: (D[base].scale || 1) * k }, o);
    Object.assign(D, {
      contsent: a("golem", { id: "contsent", name: "Continuum Sentinel", tint: 0x1b1c22, glow: 0xff2a3a, chrome: 1, desc: DESC["Continuum Sentinel"],
        phases: [{ at: 1, name: "Scan", atk: 120, armor: { ranged: .8, infantry: .95 }, prefers: "largest", attack: "Red Lance" }, { at: .4, name: "Overclock", atk: 200, armor: { ranged: .85 }, prefers: "ranged", attack: "Execution Beam" }],
        reward: { res: { stone: 1800, metal: 600 }, items: { mat_core: 1 }, prestige: 5 }, drops: { mat_core: 1, mat_ore: 3 } }),
      contstalk: a("spider", { id: "contstalk", name: "Continuum Stalker", tint: 0x26272e, glow: 0xff2a3a, chrome: 1, desc: DESC["Continuum Stalker"],
        phases: [{ at: 1, name: "Hunt", atk: 110, armor: { mounted: .9 }, prefers: "ranged", attack: "Needle Burst" }, { at: .4, name: "Lock-On", atk: 180, armor: {}, prefers: "largest", attack: "Twin Needles" }],
        reward: { res: { food: 1200, metal: 500 }, items: { mat_core: 1 }, prestige: 5 }, drops: { mat_core: 1, mat_silk: 1 } }),
      choirseek: a("wolf", { id: "choirseek", name: "Null Seeker", tint: 0x5e5648, glow: 0xffe6a0, desc: DESC["Null Seeker"],
        phases: [{ at: 1, name: "Listening", atk: 95, armor: { ranged: .9 }, prefers: "ranged", attack: "Silent Bite" }, { at: .4, name: "The Hush", atk: 160, armor: {}, prefers: "largest", attack: "Null Howl" }],
        reward: { res: { food: 1300, wood: 700 }, items: { mat_essence: 1 }, prestige: 5 }, drops: { mat_essence: 1, mat_fang: 2 } }),
      choirreav: a("drake", { id: "choirreav", name: "Eclipse Reaver", tint: 0x2a2632, glow: 0xb89aff, desc: DESC["Eclipse Reaver"],
        phases: [{ at: 1, name: "Shadow Wing", atk: 150, armor: { infantry: .85 }, prefers: "largest", attack: "Eclipse Dive" }, { at: .4, name: "Thinning Light", atk: 240, armor: { ranged: .9 }, prefers: "ranged", attack: "Pale Fire" }],
        reward: { res: { stone: 2200, metal: 700 }, items: { mat_essence: 2 }, prestige: 6 }, drops: { mat_essence: 2, mat_scale: 1 } }),
      resark: R("golem", { id: "resark", name: "The Resurrection Ark", tint: 0x1a1214, glow: 0xff2030, chrome: 1, desc: "The Continuum's Resurrection Ark: a towering machine of black chrome with a red heart. Every machine you break, it can rebuild, and while it stands their waves come twice as fast. Destroy it and the Continuum falls apart. Every empire fights it together this week.",
        phases: [{ at: 1, name: "Rebuilding", atk: 600, armor: { ranged: .8 }, prefers: "largest", attack: "Resurrection Beam" }, { at: .6, name: "Execution Grid", atk: 900, armor: { mounted: .85 }, prefers: "ranged", attack: "Red Cage" }, { at: .25, name: "Last Protocol", atk: 1300, armor: {}, prefers: "largest", attack: "Annihilation Lance" }] }, 1.9),
      cantor: R("drake", { id: "cantor", name: "The Pale Cantor", tint: 0xa39a84, glow: 0xffe6a0, desc: "The voice of the Hollow Choir: a great pale winged thing of bone and gold that sings stars out. While it sings, the Choir keeps coming. Every empire fights it together this week.",
        phases: [{ at: 1, name: "The First Note", atk: 580, armor: { infantry: .85 }, prefers: "largest", attack: "Silencing Song" }, { at: .6, name: "Dead Star Chorus", atk: 880, armor: { ranged: .85 }, prefers: "ranged", attack: "Pale Fire" }, { at: .25, name: "The Last Silence", atk: 1280, armor: {}, prefers: "largest", attack: "Star Eater" }] }, 1.7) });
    return true; }
  function join() { if (!window.EOINV || !EOINV.KIND || !EOINV.RAID) return false; Object.assign(EOINV.KIND, KIND); Object.assign(EOINV.RAID, RAID); return true; }
  /* their own light: red for the Continuum, pale gold and violet for the Choir (glow colour and black chrome on top of the rig) */
  function dress(y, p) { try { if (p && p.glow && y && y.glowMat) { y.glowMat.emissive && y.glowMat.emissive.set(p.glow); y.glowMat.color && y.glowMat.color.set(p.glow); }
    if (p && p.chrome && y && y.hullMat) { y.hullMat.metalness = .75; y.hullMat.roughness = .3; } } catch (e) {} }
  function wrap() { if (window.EOBOSS && window.EOBOSS.__x) return true; const prev = window.EOBOSS; const f = function (y, p, c) { const r = prev ? prev.apply(this, arguments) : undefined; if (p && (p.glow || p.chrome)) { dress(y, p); setTimeout(() => dress(y, p), 0); } return r; }; f.__x = 1; window.EOBOSS = f; return true; }
  const t0 = setInterval(() => { try { if (defs() && join() && wrap()) clearInterval(t0); } catch (e) {} }, 400);
})();
