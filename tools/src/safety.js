/* Empire Origins — chat safety and the ruler profile (v170), from UDF's chat moderator (v1000) and commander profile.
   Chat safety (kids play, and the Shared Realm puts real players in one chat):
   • UDF's own blocked-word list (69 entries, kept in encoded form), seen through leetspeak, repeats, dots and spaced letters,
     Scunthorpe-safe for whole-word entries. A message with a blocked word is replaced with "removed by the moderator".
   • No personal details: phone numbers, email addresses, street addresses and links are blanked out.
   • The moderator's ladder, as in UDF: warning, 1-hour mute, 24-hour mute, chat ban (one strike a minute at most; strikes
     fade after 30 days). Rulers' and alliance names go through the same filter.
   • The owner sees every strike, and can clear one, in the Battle Lab's new Moderator tab.
   The ruler profile (anyone's, tapping their city): honours under the stats — the title they wear, finales held, the Omen
   Board, and (as later features arrive) friends, the Arena and likes. Later systems add rows with EOPROF.add(fn). */
(function () {
  "use strict";
  let W = [];
  try { W = JSON.parse(atob(window.EOSAFEW || "W10=")).map(([w, whole, sev]) => ({ w: String(w).toLowerCase(), whole: !!whole, sev })); } catch (e) {}
  const LEET = { "0": "o", "1": "i", "!": "i", "|": "i", "3": "e", "4": "a", "@": "a", "5": "s", "$": "s", "7": "t", "+": "t", "8": "b", "9": "g", "6": "g", "2": "z", "€": "e", "(": "c" };
  /* the text as the filter reads it: lower case, look-alikes swapped, accents off, repeats squeezed */
  const fold = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[0-9!|@$+€(]/g, c => LEET[c] || c);
  const squeeze = s => s.replace(/(.)\1{2,}/g, "$1$1");
  function hit(text) { const f = squeeze(fold(text)), words = f.split(/[^a-z]+/).filter(Boolean), joined = f.replace(/[^a-z]/g, ""), squeezed1 = joined.replace(/(.)\1+/g, "$1");
    /* letters spelled out with spaces or dots between them: "b a d" */
    const singles = []; let run = ""; for (const t of f.split(/[^a-z]+/)) { if (t.length === 1) run += t; else { if (run.length > 2) singles.push(run); run = ""; } } if (run.length > 2) singles.push(run);
    for (const x of W) { if (x.whole) { if (words.includes(x.w) || words.some(v => v.replace(/(.)\1+/g, "$1") === x.w.replace(/(.)\1+/g, "$1")) || singles.some(sg => sg === x.w)) return x; }
      else if (joined.includes(x.w) || squeezed1.includes(x.w.replace(/(.)\1+/g, "$1")) || singles.some(sg => sg.includes(x.w))) return x; }
    return null; }
  const PII = [[/\b[\w.+-]+@[\w-]+\.[\w.]{2,}\b/g, "[no emails]"], [/(?:\+?\d[\s().-]*){7,}/g, "[no phone numbers]"], [/\bhttps?:\/\/\S+|\bwww\.\S+|\b\S+\.(?:com|net|org|io|gg|tv|me|co|ly)\b\S*/gi, "[no links]"],
    [/\b\d{1,5}\s+(?:[a-z]+\s){0,3}(?:street|st|avenue|ave|road|rd|lane|ln|drive|dr|court|ct|boulevard|blvd|way|place|pl)\b\.?/gi, "[no addresses]"]];
  function clean(text) { let t = String(text || ""); const x = hit(t); if (x) return { text: "removed by the moderator", blocked: x }; for (const [re, rep] of PII) t = t.replace(re, rep); return { text: t, blocked: null }; }
  const okName = n => !hit(n);
  /* the ladder */
  const STEPS = [{ k: "warn", ms: 0, msg: "⚠️ The moderator removed your message. Please keep chat kind: the next one means a 1-hour mute." }, { k: "mute1", ms: 36e5, msg: "🔇 Muted for 1 hour for offensive language." }, { k: "mute24", ms: 864e5, msg: "🔇 Muted for 24 hours for offensive language." }, { k: "ban", ms: 3650 * 864e5, msg: "⛔ Your chat is switched off for offensive language. Your empire is not affected." }];
  function mod(P) { const M = P.mod = P.mod || { s: [], until: 0, log: [] }; const t = Date.now(); M.s = (M.s || []).filter(a => t - a < 30 * 864e5); return M; }
  function strike(g, P, word) { const M = mod(P), t = Date.now(); if (M.last && t - M.last < 6e4) return; M.last = t; M.s.push(t); const st = STEPS[Math.min(STEPS.length - 1, M.s.length - 1)]; if (st.ms) M.until = Math.max(M.until || 0, t + st.ms);
    M.log = (M.log || []).concat([{ t, k: st.k, sev: word && word.sev }]).slice(-20); try { g.touch(P); g.notice(P.id, "bad", st.msg); } catch (e) {} }
  function muted(P) { const M = P.mod; return M && M.until > Date.now() ? M.until : 0; }
  window.EOSAFE = { clean, hit, okName, strike, muted, mod, STEPS,
    /* called from the engine's chatSend before it posts: returns the text to post, or an error */
    chat(g, P, text) { const u = muted(P); if (u) return { err: u - Date.now() > 300 * 864e5 ? "Your chat is switched off by the moderator." : `You're muted for ${Math.ceil((u - Date.now()) / 6e4)} more minutes.` };
      const c = clean(text); if (c.blocked) strike(g, P, c.blocked); return { text: c.text }; },
    name(n, fallback) { return okName(n) ? n : fallback || "Chieftain"; } };

  /* ---------- the ruler profile's honours ---------- */
  const rows = [];
  const TITLES = () => { try { return window.EOWARDROBE; } catch (e) { return null; } };
  window.EOPROF = {
    add: f => rows.push(f),
    /* engine side: what the profile carries for player P */
    extra(P) { const o = {}; try { const w = TITLES(); if (w && P.wd && P.wd.eq && P.wd.eq.title) { const t = w.find(P, P.wd.eq.title); if (t) o.title = t.name; } } catch (e) {}
      o.fin = P.finHeld || 0; o.omens = P.omb && P.omb.done ? 1 : 0; o.real = !P.bot && !!P.sw; for (const f of rows) { try { f.extra && f.extra(P, o); } catch (e) {} } return o; },
    html(s) { const x = s.eo || {}, R = window.EOREALM, esc = v => R ? R.esc(v) : String(v), chips = [];
      if (x.title) chips.push(`🏷️ “${esc(x.title)}”`); if (x.fin) chips.push(`🔺 ${x.fin} finale${x.fin > 1 ? "s" : ""} held`); if (x.omens) chips.push("🧵 Reader of Omens"); if (x.real) chips.push("🌐 Shared Realm");
      for (const f of rows) { try { const c = f.chip && f.chip(x, s); if (c) chips.push(c); } catch (e) {} }
      let acts = ""; for (const f of rows) { try { acts += (f.acts && f.acts(x, s)) || ""; } catch (e) {} }
      return chips.length || acts ? `<div class="pc-hon">${chips.map(c => `<span>${c}</span>`).join("")}</div>${acts ? `<div class="pc-acts eo-pacts">${acts}</div>` : ""}` : ""; } };
  /* ---------- the owner's moderator desk ---------- */
  const R = window.EOREALM;
  const OWNER = () => { try { return (ef.store.me && ef.store.me.name === "IH IY IP E") || localStorage.getItem("eo.owner") === "1"; } catch (e) { return false; } };
  if (R) { R.defOp("modr", (eng, p, c) => { if (!(p.name === "IH IY IP E" || c.owner)) return { ok: false, err: "Owner only" }; const g = eng.game || eng.g;
      if (c.act === "list") return { ok: true, data: [...g.players.values()].filter(P => P.mod && (P.mod.s || []).length).map(P => ({ id: P.id, n: P.name, s: P.mod.s.length, until: P.mod.until || 0, log: (P.mod.log || []).slice(-5) })) };
      if (c.act === "clear") { const P = g.players.get(c.id); if (!P) return { ok: false, err: "No such ruler" }; P.mod = { s: [], until: 0, log: (P.mod && P.mod.log || []).concat([{ t: Date.now(), k: "cleared" }]) }; g.touch(P); return { ok: true, data: {} }; }
      return { ok: false, err: "Unknown action" }; });
    let L = null;
    const when = t => new Date(t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    R.add({ key: "modr", order: 98, icon: "🛡️", name: "Moderator", desc: "Chat strikes and mutes", on: OWNER, open: async () => { L = null; R.page({ key: "modr", kick: "Owner tools", title: "The Moderator", sub: "Chat strikes, mutes and bans",
      html: () => !L ? `<div class="rl-card"><small>Loading…</small></div>` : !L.length ? `<div class="rl-card"><b>No strikes</b><small style="display:block;opacity:.75">Nobody has been warned. Blocked words are replaced with "removed by the moderator", and phone numbers, emails, addresses and links are blanked out.</small></div>`
        : L.map(x => `<div class="rl-card"><div class="rl-row"><div class="rl-grow"><b>${R.esc(x.n)}</b><small>${x.s} strike${x.s > 1 ? "s" : ""}${x.until > Date.now() ? ` · ${x.until - Date.now() > 300 * 864e5 ? "chat off" : "muted until " + when(x.until)}` : ""}</small><small style="opacity:.7">${x.log.map(l => when(l.t) + " " + l.k).join(" · ")}</small></div><button class="rl-btn ghost" data-a="clear" data-k="${x.id}">Clear</button></div></div>`).join(""),
      onClick: async el => { if (el.dataset.a === "clear") { const r = await R.cmd("modr", { act: "clear", id: el.dataset.k, owner: 1 }); if (!r.ok) return R.toast(r.err, "warn"); const q = await R.cmd("modr", { act: "list", owner: 1 }); L = q.ok ? q.data : []; R.refresh(); } } });
      const q = await R.cmd("modr", { act: "list", owner: 1 }); L = q.ok ? q.data : []; R.refresh(); } }); }
  const css = document.createElement("style"); css.textContent = `.pc-hon{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}.pc-hon span{padding:4px 9px;border-radius:999px;background:rgba(255,206,130,.12);border:1px solid rgba(255,206,130,.32);font:700 11.5px system-ui,sans-serif;color:#ffe3a8}.eo-pacts{margin-top:6px}`;
  document.head.appendChild(css);
})();
