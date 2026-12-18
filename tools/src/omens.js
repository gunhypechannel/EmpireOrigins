/* Empire Origins — the Omen Board (v163), EO's take on UDF's Omen Investigation Board.
   Twelve omens from the Season of Omens, pinned to a board in four threads of three. Each omen is sealed until you have
   done something in the world that would turn it up (scouting, exploring ruins, hunting giants, building, training...),
   counted from the day you first open the board. Examine it to read the clue. When a thread's three clues are read,
   pull the string tight to connect them and read what they mean together. Connect all four threads to earn the title
   Reader of Omens. Earn-only rewards. Every clue and conclusion is a DRAFT for the owner's approval. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  /* [name, icon, counter, how many, how, clue] */
  const OM = [
    ["The Backward Tail", "☄️", "scout", 3, "Scout 3 times", "Every comet this year has its tail pointing toward the pyramid, against the wind of the sun."],
    ["The Shepherd's Chart", "🗺️", "explore", 1, "Explore a ruin", "A shepherd's chart from three generations back shows the same comets, in the same places."],
    ["The Count of Nights", "🌙", "research", 2, "Finish 2 research", "The comets come back the same number of nights apart, every time, to the night. Someone is keeping time."],
    ["Fires Nobody Lit", "🔥", "gatherRuns", 5, "Send 5 gathering trips", "The hill fires round the pyramid burn without wood. The ash is warm, and there is no fuel in it."],
    ["The Ring Stones", "🪨", "explore", 2, "Explore 2 ruins", "Each fire sits on an older stone, carved in the same script as the pyramid."],
    ["The Shape of the Ring", "⭕", "scout", 6, "Scout 6 times", "Seen from the heights, the fires make a ring with one gap in it, facing the sunrise."],
    ["Beasts at the Walls", "🐺", "campWin", 2, "Win 2 camp battles", "Wolves and sabres gather at the edge of the city and stare toward the pyramid, all of them, at the same hour."],
    ["The Giants' Watch", "🗿", "boss", 1, "Fight a boss", "The great beasts no longer roam. They stand still, facing the pyramid, like guards."],
    ["The Mark on the Hide", "🩸", "boss", 3, "Fight 3 bosses", "The giant we fought carried a mark burned into its hide, in the same script as the ring stones."],
    ["The Humming Stone", "🔊", "train", 50, "Train 50 troops", "The old obelisks hum at night. Up close, it sounds like counting."],
    ["The Builders' Hands", "✋", "build", 5, "Finish 5 constructions", "The pyramid's oldest stones bear handprints far larger than ours."],
    ["Words by the Door", "🚪", "battle", 5, "Fight 5 battles", "Someone carved one line beside the pyramid door: \u201cWhen the count ends, hold the door.\u201d"]];
  const TH = [
    ["The Backward Comets", "The comets aren't omens of what's coming. They're a clock, and it was wound long before us."],
    ["The Unlit Fires", "The ring of fires is a seal, and the gap in it is a door that someone left open."],
    ["The Restless Wild", "The giants aren't hunting us. They're guarding something, and they're afraid of it."],
    ["The Voice in the Stone", "The pyramid was built to keep something shut. We were never meant to be its first guards, only its next."]];
  const GEMS_T = 40, GEMS_ALL = 200;
  const cnt = (p, k) => { try { return (p.prog && p.prog.counters && p.prog.counters[k]) || 0; } catch (e) { return 0; } };
  const st = p => p.omb || null;
  const prog = (p, i) => { const S = st(p); if (!S) return 0; const o = OM[i]; return Math.max(0, cnt(p, o[2]) - (S.base[o[2]] || 0)); };
  const ready = (p, i) => prog(p, i) >= OM[i][3];

  R.defOp("omen", (eng, p, c) => { const t = R.engNow(eng);
    if (c.act === "start") { if (!p.omb) { const base = {}; for (const o of OM) base[o[2]] = cnt(p, o[2]); p.omb = { at: t, base, got: {}, th: {} }; } return { ok: true, data: {} }; }
    const S = p.omb; if (!S) return { ok: false, err: "Open the board first" };
    if (c.act === "exam") { const i = c.i | 0; if (!OM[i]) return { ok: false, err: "No such omen" }; if (S.got[i]) return { ok: true, data: {} }; if (!ready(p, i)) return { ok: false, err: OM[i][4] + " first" }; S.got[i] = t; return { ok: true, data: { i } }; }
    if (c.act === "link") { const j = c.j | 0; if (!TH[j]) return { ok: false, err: "No such thread" }; if (S.th[j]) return { ok: true, data: {} }; for (let i = j * 3; i < j * 3 + 3; i++) if (!S.got[i]) return { ok: false, err: "Read all three clues first" };
      S.th[j] = t; R.give(eng, p, { gems: GEMS_T }); let all = false;
      if (TH.every((x, q) => S.th[q]) && !S.done) { S.done = t; all = true; R.give(eng, p, { gems: GEMS_ALL }); const W = p.wd = p.wd || {}; W.own = W.own || {}; W.sea = W.sea || {}; W.own.ttl_omens = t; W.sea.ttl_omens = { slot: "title", name: "Reader of Omens", look: {}, how: "Connect every thread on the Omen Board" };
        try { window.EOARCH && EOARCH.log(p, "omens", "Read every omen", t); } catch (e) {} }
      return { ok: true, data: { j, all } }; }
    return { ok: false, err: "Unknown action" }; });

  /* ---------- the board ---------- */
  const css = document.createElement("style"); css.textContent = `
#rlm .ob-board{position:relative;border-radius:14px;padding:10px 8px;background:#3a2a1a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .22 0 0 0 0 .12 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");box-shadow:inset 0 0 0 3px #5a3f22,inset 0 0 30px rgba(0,0,0,.6);margin:8px 0}
#rlm .ob-th{position:relative;margin:4px 0 14px}
#rlm .ob-th>small{display:block;font:800 11px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#f2cf8a;text-shadow:0 1px 2px #000;margin:2px 4px 6px}
#rlm .ob-row{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#rlm .ob-row svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;overflow:visible}
#rlm .ob-c{position:relative;z-index:1;border-radius:6px;padding:9px 8px 10px;min-height:118px;background:#e9dcbf url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .3 0 0 0 0 .18 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E");color:#2b1d10;box-shadow:0 3px 6px rgba(0,0,0,.5);transform:rotate(var(--r,0deg));text-align:left;border:0;font:inherit;cursor:pointer}
#rlm .ob-c::before{content:"";position:absolute;top:-5px;left:50%;width:11px;height:11px;margin-left:-5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8a7a,#9a1d12);box-shadow:0 2px 2px rgba(0,0,0,.5)}
#rlm .ob-c .ic{font-size:22px;line-height:1}
#rlm .ob-c b{display:block;font:800 12.5px/1.2 Georgia,serif;margin:4px 0 3px;color:#2b1d10}
#rlm .ob-c p{margin:0;font:italic 500 11.5px/1.35 Georgia,serif;color:#3a2814}
#rlm .ob-c small{display:block;font:600 10.5px/1.3 system-ui,sans-serif;color:#5a4128}
#rlm .ob-c.seal{background:#5a4a36;color:#d9c9a8;filter:saturate(.7)}
#rlm .ob-c.seal b,#rlm .ob-c.seal small{color:#e8d8b4}
#rlm .ob-c.ready{box-shadow:0 0 0 2px #f2b440,0 3px 8px rgba(0,0,0,.5)}
#rlm .ob-c .go{display:inline-block;margin-top:6px;padding:4px 8px;border-radius:7px;background:linear-gradient(180deg,#ffdc85,#c9821c);color:#2b1a04;font:800 11px system-ui}
#rlm .ob-bar{height:5px;border-radius:3px;background:rgba(0,0,0,.35);margin-top:6px;overflow:hidden}#rlm .ob-bar i{display:block;height:100%;background:#f2b440}
#rlm .ob-con{margin:8px 2px 0;padding:8px 10px;border-radius:8px;background:rgba(0,0,0,.42);border-left:3px solid #c0392b;font:italic 500 13px/1.4 Georgia,serif;color:#fbe9c6}
@media(max-width:430px){#rlm .ob-c{min-height:132px;padding:8px 6px}#rlm .ob-c b{font-size:11.5px}#rlm .ob-c p{font-size:11px}}`;
  document.head.appendChild(css);
  const tilt = i => [-1.6, 1.1, -.6, 1.4, -1.2, .8, -.4, 1.5, -1.4, .6, -1, 1.2][i] + "deg";
  function string(j, S) { const n = [0, 1, 2].filter(q => S.got[j * 3 + q]).length; if (n < 2 && !S.th[j]) return "";
    /* a red string from pin to pin, sagging a little; taut once the thread is connected */
    const pts = [1 / 6, 1 / 2, 5 / 6].filter((x, q) => S.got[j * 3 + q]), sag = S.th[j] ? 2 : 9; let d = ""; for (let q = 0; q < pts.length - 1; q++) { const a = pts[q] * 100, b = pts[q + 1] * 100; d += `M${a} 0 Q${(a + b) / 2} ${sag} ${b} 0 `; }
    return `<svg viewBox="0 -2 100 40" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#a01e14" stroke-width="1.3" vector-effect="non-scaling-stroke" style="stroke-width:2.4px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))"/></svg>`; }
  function html() { const p = R.me(); if (!p) return ""; const S = st(p); if (!S) return `<div class="rl-card"><small>Opening the board…</small></div>`;
    const read = Object.keys(S.got).length, linked = Object.keys(S.th).length;
    return `<div class="rl-card"><div class="rl-row"><div class="rl-grow"><b>${read} of 12 omens read · ${linked} of 4 threads connected</b><small>Omens turn up as you scout, explore, fight and build. Examine each one, then connect the three clues of a thread to see what they mean. ${S.done ? "You read every omen." : `✦${GEMS_T} a thread, ✦${GEMS_ALL} and the title Reader of Omens for all four.`}</small></div></div></div>
      <div class="ob-board">${TH.map((t, j) => { const all3 = [0, 1, 2].every(q => S.got[j * 3 + q]);
        return `<div class="ob-th"><small>${R.esc(t[0])}</small><div class="ob-row">${string(j, S)}${[0, 1, 2].map(q => { const i = j * 3 + q, o = OM[i], got = S.got[i], rd = !got && ready(p, i), pr = Math.min(o[3], prog(p, i));
          return got ? `<div class="ob-c" style="--r:${tilt(i)}"><div class="ic">${o[1]}</div><b>${R.esc(o[0])}</b><p>${R.esc(o[5])}</p></div>`
            : `<button class="ob-c seal${rd ? " ready" : ""}" style="--r:${tilt(i)}" data-a="exam" data-k="${i}"><div class="ic">${rd ? o[1] : "❔"}</div><b>${rd ? R.esc(o[0]) : "Sealed omen"}</b><small>${R.esc(o[4])}</small><div class="ob-bar"><i style="width:${pr / o[3] * 100}%"></i></div>${rd ? `<span class="go">Examine</span>` : `<small style="margin-top:4px">${pr} / ${o[3]}</small>`}</button>`; }).join("")}</div>
          ${S.th[j] ? `<div class="ob-con">${R.esc(t[1])}</div>` : all3 ? `<div style="text-align:center;margin-top:10px"><button class="rl-btn" data-a="link" data-k="${j}">Connect the thread</button></div>` : ""}</div>`; }).join("")}</div>`; }
  async function onClick(el) { const a = el.dataset.a, k = +el.dataset.k;
    if (a === "exam") { const r = await R.cmd("omen", { act: "exam", i: k }); if (!r.ok) return R.toast(r.err, "warn"); R.sfx("click"); return R.refresh(); }
    if (a === "link") { const r = await R.cmd("omen", { act: "link", j: k }); if (!r.ok) return R.toast(r.err, "warn"); R.toast(r.data.all ? `Every thread connected. You are a Reader of Omens! ✦${GEMS_T + GEMS_ALL}` : `Thread connected: ${TH[k][0]} · ✦${GEMS_T}`); return R.refresh(); } }
  async function open() { const p = R.me(); R.page({ key: "omens", kick: "The Season of Omens", title: "The Omen Board", sub: "Twelve omens, four threads. What were they warning us about?", html, onClick });
    if (p && !p.omb) { await R.cmd("omen", { act: "start" }); setTimeout(R.refresh, 300); } }
  R.add({ key: "omens", order: 42, icon: "🧵", name: "Omen Board", desc: () => { const p = R.me(), S = p && st(p); return S ? `${Object.keys(S.got).length} of 12 omens read` : "Twelve omens to investigate"; },
    badge: () => { const p = R.me(), S = p && st(p); if (!S) return 1; let n = 0; for (let i = 0; i < 12; i++) if (!S.got[i] && ready(p, i)) n++; TH.forEach((t, j) => { if (!S.th[j] && [0, 1, 2].every(q => S.got[j * 3 + q])) n++; }); return n; }, open });
  window.EOOMENS = { OM, TH, open, ready, prog };
})();
