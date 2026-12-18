/* Empire Origins — fight songs (v164), EO's take on UDF's own music for titan and boss fights.
   Played in code with Web Audio (no recordings, nothing generated elsewhere): war drums, a low drone, a plucked ostinato,
   horns and a soft choir pad, in an ancient-world minor mode. Four songs:
     titan  — the gods, the Elemental Titans and the Convergence (slow, heavy, the choir up front)
     finale — a season finale titan (the horns carry a long tune over the drums)
     boss   — any other giant or world boss (quicker drums, the ostinato up front)
     raid   — an invasion raid boss or invasion camp (metallic, restless)
   A boss or titan battle fades the theme out, plays its song and fades the theme back in when you leave the battle.
   "No music" in the menu keeps fights silent too. Volume is kept low under the battle sounds. */
(function () {
  "use strict";
  let ctx = null, out = null, cur = null, theme = null, themeVol = 1;
  const A = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; out.connect(comp); comp.connect(ctx.destination); } catch (e) { ctx = null; } } return ctx; };
  const mode = () => { try { return window.EOMUSICPICK ? EOMUSICPICK.get() : "theme"; } catch (e) { return "theme"; } };
  let noiseBuf = null;
  const noise = () => { if (noiseBuf) return noiseBuf; const n = ctx.sampleRate * 1.5, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return noiseBuf = b; };
  /* a simple reverb: a decaying noise impulse */
  let verb = null;
  function reverb() { if (verb) return verb; const n = Math.floor(ctx.sampleRate * 2.6), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
    const cv = ctx.createConvolver(); cv.buffer = b; const g = ctx.createGain(); g.gain.value = .35; cv.connect(g); g.connect(out); return verb = cv; }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function env(g, t, a, peak, d) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function send(node, wet) { node.connect(out); if (wet) { const s = ctx.createGain(); s.gain.value = wet; node.connect(s); s.connect(reverb()); } }
  /* instruments */
  function drum(t, big, vol) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(big ? 92 : 140, t); o.frequency.exponentialRampToValueAtTime(big ? 38 : 70, t + .35); env(g, t, .004, vol * (big ? .9 : .5), big ? .9 : .4); o.connect(g); send(g, .25); o.start(t); o.stop(t + 1.2);
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), h = ctx.createGain(); n.buffer = noise(); f.type = "lowpass"; f.frequency.value = big ? 600 : 1400; env(h, t, .002, vol * .22, .18); n.connect(f); f.connect(h); send(h, .2); n.start(t); n.stop(t + .3); }
  function pluck(t, m, vol, bright) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = bright ? "sawtooth" : "triangle"; o.frequency.value = hz(m); f.type = "lowpass"; f.frequency.setValueAtTime(bright ? 2600 : 1800, t); f.frequency.exponentialRampToValueAtTime(300, t + .5); env(g, t, .005, vol, .55); o.connect(f); f.connect(g); send(g, .3); o.start(t); o.stop(t + .7); }
  function horn(t, m, dur, vol) { const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1300, t + dur * .5); f.frequency.linearRampToValueAtTime(700, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .35); g.gain.setValueAtTime(vol, t + dur - .4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .3);
    for (const dt of [-6, 6]) { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + .4); } f.connect(g); send(g, .45); }
  function pad(t, ms, dur, vol) { const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 1.8); g.gain.setValueAtTime(vol, t + dur - 1.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .5);
    for (const m of ms) for (const dt of [-8, 0, 7]) { const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = hz(m); o.detune.value = dt; const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 4.6; vg.gain.value = 3; v.connect(vg); vg.connect(o.detune); o.connect(f); o.start(t); o.stop(t + dur + .6); v.start(t); v.stop(t + dur + .6); } f.connect(g); send(g, .6); }
  function drone(t, m, dur, vol) { const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 260; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 2); g.gain.setValueAtTime(vol, t + dur - 1); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .5);
    for (const k of [0, 12]) { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m + k - 12); o.detune.value = k ? 5 : -5; o.connect(f); o.start(t); o.stop(t + dur + .6); } f.connect(g); send(g, .2); }
  function metal(t, vol) { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise(); f.type = "bandpass"; f.frequency.value = 5200; f.Q.value = 6; env(g, t, .002, vol, .25); n.connect(f); f.connect(g); send(g, .3); n.start(t); n.stop(t + .4); }
  /* the songs: key (MIDI root), mode, tempo, drum pattern (16 steps: 2 big, 1 small), ostinato, chord loop, horn tune */
  const PHRYG = [0, 1, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], HARM = [0, 2, 3, 5, 7, 8, 11];
  const SONG = {
    titan: { root: 45, sc: PHRYG, bpm: 72, dr: "2000100020001010", ost: [0, 4, 3, 4, 0, 4, 1, 4], ch: [[0, 2, 4], [5, 0, 2], [1, 3, 5], [0, 2, 4]], tune: [[4, 4], [3, 2], [1, 2], [0, 8], [4, 4], [5, 2], [4, 2], [3, 8]], pad: .05, horn: .045, ostV: .05, drV: .9 },
    finale: { root: 43, sc: HARM, bpm: 80, dr: "2001002020010010", ost: [0, 2, 4, 2, 0, 2, 6, 2], ch: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [0, 2, 4]], tune: [[0, 2], [2, 2], [4, 4], [5, 2], [4, 2], [6, 4], [7, 6], [4, 2], [5, 2], [4, 2], [2, 4], [0, 8]], pad: .035, horn: .06, ostV: .05, drV: 1 },
    boss: { root: 47, sc: DOR, bpm: 96, dr: "2010101020101011", ost: [0, 4, 2, 4, 0, 4, 3, 4, 0, 4, 2, 4, 1, 4, 3, 4], ch: [[0, 2, 4], [6, 1, 3], [5, 0, 2], [6, 1, 3]], tune: [[4, 6], [3, 2], [2, 4], [1, 4], [0, 8], [2, 8]], pad: .025, horn: .035, ostV: .07, drV: .85 },
    raid: { root: 46, sc: PHRYG, bpm: 104, dr: "2010201020102011", ost: [0, 1, 0, 3, 0, 1, 4, 3], ch: [[0, 2, 4], [1, 3, 5], [0, 2, 4], [6, 1, 3]], tune: [[0, 4], [1, 4], [3, 8], [1, 4], [0, 12]], pad: .02, horn: .03, ostV: .06, drV: .8, metal: 1 } };
  const deg = (S, d, oct) => S.root + Math.floor(d / 7) * 12 + S.sc[((d % 7) + 7) % 7] + (oct || 0) * 12;
  function startSong(k) { const S = SONG[k]; if (!S || !A()) return; const step = 60 / S.bpm / 4, bar = step * 16; let next = ctx.currentTime + .15, n = 0, tn = 0, tt = 0; const id = {};
    const tick = () => { if (cur !== id) return; while (next < ctx.currentTime + 1.2) { const i = n % 16, b = Math.floor(n / 16), c = S.ch[b % S.ch.length];
        const dch = S.dr[i]; if (dch === "2") drum(next, 1, S.drV * .55); else if (dch === "1") drum(next, 0, S.drV * .45); if (S.metal && i % 4 === 2) metal(next, .05);
        if (i % 2 === 0 && b % 8 >= 1) pluck(next, deg(S, c[0] + S.ost[(n / 2 | 0) % S.ost.length], 1), S.ostV, k === "raid");
        if (i === 0) { drone(next, deg(S, c[0], 0), bar, .045); pad(next, c.map(d => deg(S, d, 1)), bar, S.pad); }
        if (b % 8 >= 2 && next >= tt) { const [d, len] = S.tune[tn % S.tune.length]; horn(next, deg(S, d, 1), len * step * 2 - .05, S.horn); tt = next + len * step * 2; tn++; }
        next += step; n++; } cur === id && (id.t = setTimeout(tick, 250)); };
    cur = id; tick(); }
  function fadeTheme(to) { try { const e = window.EOMUSIC && EOMUSIC(), el = e && e.el; if (!el) return; theme = el; if (to < 1 && themeVol === 1) themeVol = el.volume || 1; const from = el.volume, t0 = performance.now(), goal = to < 1 ? 0 : themeVol;
    (function f() { const u = Math.min(1, (performance.now() - t0) / 1800); el.volume = Math.max(0, Math.min(1, from + (goal - from) * u)); if (u < 1) requestAnimationFrame(f); })(); } catch (e) {} }
  const defs = () => { try { return ef.beastDefs(); } catch (e) { return {}; } };
  /* which song a battle report gets, or none */
  function songFor(rep) { try { if (!rep) return null; const B = rep.boss; const ty = (B && (B.type || B.bossType || B.id)) || rep.bossType || null; let ent = null;
      try { if (rep.targetId) ent = ef.store.entities.get(rep.targetId); if (!ent && rep.x != null) for (const e of ef.store.entities.values()) if (e.kind === "boss" && Math.floor(e.x) === Math.floor(rep.x) && Math.floor(e.y) === Math.floor(rep.y)) { ent = e; break; } } catch (e) {}
      const t2 = ty || (ent && ent.bossType); if (!B && rep.targetKind !== "boss" && !(ent && ent.kind === "boss")) return null; const d = defs()[t2] || {};
      if (ent && ent.fin != null) return "finale"; if (d.raid || (B && B.inv) || (ent && ent.inv)) return "raid"; if (d.cc === "god" || d.cc === "titan" || d.cc === "event") return "titan"; return "boss"; } catch (e) { return null; } }
  function start(rep) { const k = typeof rep === "string" ? rep : songFor(rep); if (!k || mode() === "off") return; if (!A()) return; try { ctx.resume(); } catch (e) {} stopNow(); fadeTheme(0);
    out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setValueAtTime(out.gain.value, ctx.currentTime); out.gain.linearRampToValueAtTime(.55, ctx.currentTime + 2.5); startSong(k); window.EOFIGHT.now = k; }
  function stopNow() { if (cur) { clearTimeout(cur.t); cur = null; } }
  function stop() { if (!cur) return; const id = cur; try { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setValueAtTime(out.gain.value, ctx.currentTime); out.gain.linearRampToValueAtTime(0, ctx.currentTime + 2); } catch (e) {} setTimeout(() => { if (cur === id) stopNow(); }, 2100); fadeTheme(1); window.EOFIGHT.now = null; }
  window.EOFIGHT = { start, stop, songFor, SONGS: Object.keys(SONG), now: null };
})();
