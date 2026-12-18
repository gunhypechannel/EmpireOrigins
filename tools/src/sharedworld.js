/* Empire Origins — The Shared Realm (v168): one world map for every tester, like UDF's shared galaxy.
   How it works (no game server: Supabase stores the world and carries the messages, in Empire Origins' own walled-off
   schema "eo" and its own eo:... channels, apart from UDF's data):
   • Sign in with your UDF account (the same Supabase sign-in; on the website it is shared with UDF).
   • Whoever is playing runs the world: the first player online holds a 40-second lease that their device renews while it
     plays (the HOST). The host's device runs the same engine as single-player, loaded from the last save in Supabase, and
     saves it back every minute and when it closes. If the host leaves, the next player online takes over within about a
     minute; with nobody online the world waits and catches up when someone returns.
   • Everyone else is a PLAYER: their commands go to Supabase (eo_cmd, which stamps who sent them), the host's engine
     runs them, and the host sends each player what their screen needs on their own private channel (eo:u:<id>).
   • Joining brings your current empire along (buildings, troops, research, items) to a new spot on the shared map; your
     single-player world is kept safe on this device and comes back when you leave the Shared Realm.
   • Real players can raid each other, with a 3-day shield for newcomers and a 12-hour shield after being raided.
   Local test transport: localStorage "eo.sw.test" = "1" uses a BroadcastChannel between tabs instead of Supabase. */
(function () {
  "use strict";
  const WORLD = "main", LS = { mode: "eo.sw.mode", solo: "eo.sw.solo", test: "eo.sw.test" };
  const SB_URL = "https://slubtpfnimxtrfcozvhk.supabase.co", SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsdWJ0cGZuaW14dHJmY296dmhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0NzQ4MjEsImV4cCI6MjEwOTA1MDgyMX0.WL1KcDXjxF2hrUpjojUSooiMwffCI8HSzuVhlX3bQZw";
  const PERS = ["ef.offline.v2", "ef.empire.v3", "ef.token"];
  const TAB = /^eo\.sw\.(mode|tuid|joined)/, st = k => { try { return localStorage.getItem("eo.sw.test") === "1" && TAB.test(k) ? sessionStorage : localStorage; } catch (e) { return localStorage; } };
  const get = k => { try { return st(k).getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { v == null ? st(k).removeItem(k) : st(k).setItem(k, v); } catch (e) {} };
  const on = () => get(LS.mode) === "host" || get(LS.mode) === "player";
  let role = null; /* "host" | "player", decided at load */
  const log = (...a) => { try { console.log("[shared]", ...a); } catch (e) {} };
  /* ---------- compression ---------- */
  async function gz(s) { const cs = new CompressionStream("gzip"), w = cs.writable.getWriter(); w.write(new TextEncoder().encode(s)); w.close(); const b = new Uint8Array(await new Response(cs.readable).arrayBuffer()); let o = ""; for (let i = 0; i < b.length; i += 32768) o += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(o); }
  async function gunz(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const ds = new DecompressionStream("gzip"), w = ds.writable.getWriter(); w.write(u); w.close(); return await new Response(ds.readable).text(); }
  const chunks = (s, n) => { const o = []; for (let i = 0; i < s.length; i += n) o.push(s.slice(i, i + n)); return o.length ? o : [""]; };

  /* ---------- transport: Supabase, or a BroadcastChannel for tests ---------- */
  function sbLib() { return new Promise((ok, no) => { if (window.supabase && window.supabase.createClient) return ok(window.supabase); const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"; s.onload = () => ok(window.supabase); s.onerror = () => no(new Error("Couldn't load the sign-in library")); document.head.appendChild(s); }); }
  let SB = null;
  async function sb() { if (SB) return SB; const L = await sbLib(); SB = L.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "udf.auth" } }); try { const { data } = await SB.auth.getSession(); if (data && data.session) SB.realtime.setAuth(data.session.access_token); } catch (e) {} SB.auth.onAuthStateChange((_, s) => { try { s && SB.realtime.setAuth(s.access_token); } catch (e) {} }); return SB; }
  const T = { /* the active transport */
    test: () => get(LS.test) === "1",
    uid: null,
    async user() { if (this.test()) { let u = get("eo.sw.tuid"); if (!u) { u = "t-" + Math.random().toString(36).slice(2, 10); set("eo.sw.tuid", u); } return { id: u, email: "tester@local" }; }
      const c = await sb(); const { data } = await c.auth.getUser(); return data && data.user || null; },
    async rpc(fn, args) { if (this.test()) return testRpc(fn, args); const c = await sb(); const { data, error } = await c.rpc(fn, args); if (error) throw new Error(error.message); return data; },
    /* listen on a topic; returns a stop function */
    async listen(topic, cb) { if (this.test()) { const bc = new BroadcastChannel("eo-sw:" + topic); bc.onmessage = ev => cb(ev.data.event, ev.data.payload); return () => bc.close(); }
      const c = await sb(), ch = c.channel(topic, { config: { private: true, broadcast: { self: false } } }); ch.on("broadcast", { event: "*" }, m => cb(m.event, m.payload)); await new Promise((ok, no) => ch.subscribe(st => { if (st === "SUBSCRIBED") ok(); else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") no(new Error("Channel " + st)); })); return () => c.removeChannel(ch); },
    senders: new Map(),
    async send(topic, event, payload) { if (this.test()) { const bc = new BroadcastChannel("eo-sw:" + topic); bc.postMessage({ event, payload }); bc.close(); return; }
      const c = await sb(); let ch = this.senders.get(topic); if (!ch) { ch = c.channel(topic, { config: { private: true } }); this.senders.set(topic, ch); } await ch.send({ type: "broadcast", event, payload }); } };
  /* the test transport's tiny stand-in for the server functions (one shared localStorage plays the database) */
  function testRpc(fn, a) { const db = JSON.parse(get("eo.sw.tdb") || '{"w":{"parts":0},"p":{},"m":{}}'), now = Date.now(), uid = get("eo.sw.tuid"), save = () => set("eo.sw.tdb", JSON.stringify(db)), W = db.w;
    if (fn === "eo_world_join") { db.m[uid] = a.p_name || ""; save(); return { uid, host: W.host || null, lease_until: W.lease ? new Date(W.lease).toISOString() : null, parts: W.parts, members: Object.keys(db.m).length }; }
    if (fn === "eo_world_claim") { let won = false; if (!W.host || !W.lease || W.lease < now || W.host === uid) { W.host = uid; W.lease = now + 4e4; won = true; save(); } return { won, host: W.host, lease_until: new Date(W.lease).toISOString(), parts: W.parts }; }
    if (fn === "eo_world_release") { if (W.host === uid) { W.lease = now; save(); } return null; }
    if (fn === "eo_world_save_part") { db.p[a.p_part] = a.p_data; save(); return null; }
    if (fn === "eo_world_seal") { W.parts = a.p_parts; W.sig = a.p_sig; W.saved = now; save(); return new Date().toISOString(); }
    if (fn === "eo_world_load") { const o = []; for (let i = 0; i < W.parts; i++) o.push({ part: i, data: db.p[i], parts: W.parts, sig: W.sig }); return o; }
    if (fn === "eo_cmd") { const bc = new BroadcastChannel("eo-sw:eo:host:" + WORLD); bc.postMessage({ event: "cmd", payload: { id: now, uid, p: a.p_payload } }); bc.close(); return now; }
    throw new Error("no " + fn); }

  /* ---------- keeping the single-player world safe ---------- */
  function backupSolo() { if (get(LS.solo)) return; const o = {}; for (const k of PERS) o[k] = get(k); set(LS.solo, JSON.stringify(o)); }
  function soloEmpire() { try { const o = JSON.parse(get(LS.solo) || "{}"); return o["ef.empire.v3"] ? JSON.parse(o["ef.empire.v3"]) : null; } catch (e) { return null; } }
  function restoreSolo() { try { const o = JSON.parse(get(LS.solo) || "null"); if (o) for (const k of PERS) set(k, o[k]); } catch (e) {} set(LS.solo, null); }
  function leave() { try { if (role === "host") { saveWorld(true).finally(() => T.rpc("eo_world_release", { p_world: WORLD }).catch(() => {})); } } catch (e) {} set(LS.mode, null); restoreSolo(); setTimeout(() => location.reload(), 1200); }

  /* ---------- HOST ---------- */
  let conn = null, eng = null, remotes = new Map(), hostTimers = [], lastSave = 0, uid = null, me = null;
  const SEC = ["sw.t.", "playerToken"]; /* never sent to players */
  async function loadWorld() { const rows = await T.rpc("eo_world_load", { p_world: WORLD }); if (!rows || !rows.length) return null; rows.sort((a, b) => a.part - b.part); const b64 = rows.map(r => r.data).join(""); return await gunz(b64); }
  let saving = null;
  async function saveWorld(force) { if (role !== "host" || !conn || !eng) return; if (saving) return saving; if (!force && Date.now() - lastSave < 55e3) return;
    saving = (async () => { try { const s = conn.store.serialize(), z = await gz(s), P = chunks(z, 800000); for (let i = 0; i < P.length; i++) await T.rpc("eo_world_save_part", { p_world: WORLD, p_part: i, p_data: P[i] }); await T.rpc("eo_world_seal", { p_world: WORLD, p_parts: P.length, p_sig: String(s.length) }); lastSave = Date.now(); log("saved", Math.round(z.length / 1024) + " kB"); }
      catch (e) { log("save failed", e.message); } finally { saving = null; } })(); return saving; }
  /* the world as a player may see it: no sign-in tokens */
  function publicSnapshot() { const o = JSON.parse(conn.store.serialize()); for (const k in o.meta) if (SEC.some(s => k.startsWith(s))) delete o.meta[k]; if (o.objects) o.objects.token = {}; return JSON.stringify(o); }
  async function toUser(u, event, payload) { try { await T.send("eo:u:" + u, event, payload); } catch (e) { log("send", e.message); } }
  /* one sink per remote player, fed by the host's own sink */
  function fanOut(sink) { if (sink.__sw) return; sink.__sw = 1; const ob = sink.battle; sink.battle = function (msg, mr) { shieldOnRaid(msg, mr); return ob.apply(this, arguments); }; for (const m of ["toPlayer", "all", "entity", "entityGone", "march", "marchGone", "battle", "allianceChanged"]) { const o = sink[m]; sink[m] = function () { const r = o.apply(this, arguments); for (const R of remotes.values()) { try { R.sink[m].apply(R.sink, arguments); } catch (e) {} } return r; }; } }
  function newSink(pid, u) { const S = new conn.sink.constructor(); S.game = eng; S.viewer = pid; const R = { u, pid, sink: S, q: [], at: Date.now() }; S.out = msg => R.q.push(msg); return R; }
  async function flushRemote(R) { R.sink.flush(); if (!R.q.length) return; const q = R.q; R.q = []; const s = JSON.stringify(q); if (s.length < 90000) return toUser(R.u, "m", { list: q }); const z = await gz(s), P = chunks(z, 90000), id = Math.random().toString(36).slice(2, 8); for (let i = 0; i < P.length; i++) await toUser(R.u, "mz", { id, i, n: P.length, d: P[i] }); }
  function nameOk(n) { return String(n || "").trim().replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 18) || "Chieftain"; }
  async function hello(u, p) { const g = eng, st = conn.store; let pid = st.getMeta("sw.p." + u), P = pid ? g.players.get(pid) : null, token = st.getMeta("sw.t." + u);
    if (!P) { let made; const rec = p.empire && p.empire.token && p.empire.player ? p.empire : null; made = g.createPlayer(nameOk(p.name), rec ? { token: rec.token } : undefined); P = made.player; token = made.token || (rec && rec.token);
      if (rec) { try { conn.restoreEmpire(P, JSON.parse(rec.player)); } catch (e) { log("bring along", e.message); } }
      P.shieldUntil = Math.max(P.shieldUntil || 0, Date.now() + 3 * 864e5); P.sw = { uid: u, at: Date.now() }; st.setMeta("sw.p." + u, P.id); st.setMeta("sw.t." + u, token); g.touch(P); }
    try { g.refresh(P); } catch (e) {}
    const R = newSink(P.id, u); remotes.set(u, R);
    const snap = await gz(publicSnapshot()), parts = chunks(snap, 90000), sid = Math.random().toString(36).slice(2, 8);
    for (let i = 0; i < parts.length; i++) await toUser(u, "snap", { id: sid, i, n: parts.length, d: parts[i] });
    await toUser(u, "m", { list: [{ t: "welcome", token, you: P, world: g.info(), now: Date.now(), mail: g.eco.mailFor(P.id), reports: g.summaries.get(P.id) ?? [], alliance: P.allianceId ? g.alliances.get(P.allianceId) ?? null : null, chat: g.chatFor(P), myMarches: g.marchesOf(P.id).map(o => g.publicMarch(o, P)) }] });
    R.sink.snapshot(); pushMe(R); await flushRemote(R); log("player joined", P.name); }
  const rl = new Map();
  async function onCmd(ev, x) { if (ev !== "cmd" || !x || !x.uid || !x.p) return; const u = x.uid, p = x.p;
    if (p.k === "hello") return hello(u, p).catch(e => log("hello", e.message));
    if (p.k === "bye") { remotes.delete(u); return; }
    if (p.k === "cmd") { const R = remotes.get(u); if (!R) return toUser(u, "r", { rid: p.rid, res: { ok: false, err: "Reconnecting…" } }); R.at = Date.now();
      const q = rl.get(u) || []; const n = performance.now(); while (q.length && n - q[0] > 1e3) q.shift(); if (q.length >= 25) return toUser(u, "r", { rid: p.rid, res: { ok: false, err: "Slow down — too many actions" } }); q.push(n); rl.set(u, q);
      let res; try { const r = eng.handle(R.pid, "s" + p.rid, p.cmd); res = { ok: r.ok, err: r.err, data: r.data }; } catch (e) { res = { ok: false, err: String(e.message || e) }; }
      pushMe(R); conn.sink.flush(); await toUser(u, "r", { rid: p.rid, res }); return flushRemote(R); } }
  /* a player's own record: on their device it is a copy, so the host sends it after each command and every couple of seconds */
  function pushMe(R) { try { const P = eng.players.get(R.pid); if (P) R.sink.toPlayer(R.pid, { t: "me", s: P }); } catch (e) {} }
  async function started(c) { if (role !== "host") return; conn = c; eng = c.game; fanOut(c.sink);
    const P = eng.players.get(c.sink.viewer); if (P && uid) { c.store.setMeta("sw.p." + uid, P.id); c.store.setMeta("sw.t." + uid, c.store.getMeta("playerToken")); if (!P.sw) { P.sw = { uid, at: Date.now() }; P.shieldUntil = Math.max(P.shieldUntil || 0, Date.now() + 3 * 864e5); eng.touch(P); } }
    await T.listen("eo:host:" + WORLD, onCmd);
    hostTimers.push(setInterval(() => { for (const R of remotes.values()) flushRemote(R); }, 350));
    hostTimers.push(setInterval(() => { for (const R of remotes.values()) { try { const P = eng.players.get(R.pid); P && eng.refresh(P); } catch (e) {} pushMe(R); } }, 2000));
    hostTimers.push(setInterval(() => { T.rpc("eo_world_claim", { p_world: WORLD }).then(r => { if (r && !r.won) { log("lost the lease"); hostLost(); } }).catch(() => {}); T.send("eo:w:" + WORLD, "hb", { host: uid, at: Date.now(), n: remotes.size + 1, meta: pubMeta() }).catch(() => {}); for (const [u, R] of remotes) if (Date.now() - R.at > 30 * 6e4) remotes.delete(u); }, 12e3));
    hostTimers.push(setInterval(() => saveWorld(false), 6e4));
    addEventListener("pagehide", () => { saveWorld(true); T.rpc("eo_world_release", { p_world: WORLD }).catch(() => {}); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveWorld(true); });
    saveWorld(true); status("host"); }
  function pubMeta() { try { const m = {}, M = conn.store.meta; for (const k of ["eofin", "sea8", "deep"]) if (M[k] != null) m[k] = M[k]; return m; } catch (e) { return {}; } }
  function hostLost() { hostTimers.forEach(clearInterval); hostTimers = []; set(LS.mode, "player"); toast("Another device is running the Shared Realm now. Reconnecting…"); setTimeout(() => location.reload(), 2500); }
  /* shields: a real player whose city is raided gets 12 hours */
  function shieldOnRaid(msg, mr) { try { if (role !== "host" || !eng || !mr || mr.kind !== "attack" || !mr.targetOwner) return; const P = eng.players.get(mr.targetOwner), A = eng.players.get(mr.owner); if (!P || !P.sw || P.bot || !A || A.bot) return;
    const ent = eng.world.entities.get(mr.targetId); if (ent && ent.kind !== "base") return; P.shieldUntil = Math.max(P.shieldUntil || 0, Date.now() + 12 * 36e5); eng.touch(P); try { eng.notice(P.id, "info", `🛡️ ${A.name} raided your city. You have a 12-hour shield.`); } catch (e) {} } catch (e) {} }
  /* ---------- PLAYER ---------- */
  let pend = new Map(), rid = 1, snapBuf = {}, zBuf = {}, lastHb = 0, replicaReady = null, welcome = null, gotSnap = null;
  async function onUser(ev, x) {
    if (ev === "snap") { const B = snapBuf[x.id] = snapBuf[x.id] || []; B[x.i] = x.d; if (B.filter(v => v != null).length === x.n) { delete snapBuf[x.id]; const s = await gunz(B.join("")); gotSnap && gotSnap(s); } return; }
    if (ev === "mz") { const B = zBuf[x.id] = zBuf[x.id] || []; B[x.i] = x.d; if (B.filter(v => v != null).length === x.n) { delete zBuf[x.id]; deliver(JSON.parse(await gunz(B.join("")))); } return; }
    if (ev === "m") return deliver(x.list);
    if (ev === "r") { const f = pend.get(x.rid); if (f) { pend.delete(x.rid); f(x.res); } } }
  const early = [];
  function deliver(list) { for (const m of list) { if (m.t === "welcome" && !welcome) { welcome = m; } if (!conn || !conn.__swLive) { early.push(m); continue; } mirror(m); try { conn.onMsg(m); } catch (e) { log("msg", e.message); } } }
  /* keep the read-only copy of the world in step for the screens that read it */
  function mirror(m) { try { if (!eng) return; if (m.t === "ents") for (const e of m.list) { const x = eng.world.entities.get(e.id); if (x) Object.assign(x, e); }
      else if (m.t === "entGone") for (const id of m.ids) { const x = eng.world.entities.get(id); if (x) x.hp = 0; }
      else if (m.t === "me" && m.s) { const P = eng.players.get(m.s.id); if (P) Object.assign(P, m.s); } } catch (e) {} }
  async function onWorld(ev, x) { if (ev === "hb") { lastHb = Date.now(); try { if (eng && x.meta) for (const k in x.meta) conn.store.meta[k] = x.meta[k]; } catch (e) {} } }
  function cmd(c) { return new Promise(ok => { const r = rid++; pend.set(r, ok); T.rpc("eo_cmd", { p_world: WORLD, p_payload: { k: "cmd", rid: r, cmd: c } }).catch(e => { pend.delete(r); ok({ ok: false, err: "Couldn't reach the Shared Realm" }); }); setTimeout(() => { if (pend.has(r)) { pend.delete(r); ok({ ok: false, err: "The Shared Realm didn't answer. Try again." }); } }, 12e3); }); }
  /* the player's page: boot the engine on the copy, without its clock, and never save it as the single-player world */
  async function connect(c) { conn = c; await c.ready; c.status = "connecting"; c.onStatus(c.status); await (replicaReady || Promise.resolve());
    const si = window.setInterval; window.setInterval = () => 0; try { eng = c.boot(); } finally { window.setInterval = si; }
    c.sink.out = () => {}; c.store.flush = () => {}; c.store.onFlush = () => {}; c.saveNow = () => {}; c.writeEmpire = () => {}; c.uploadWorld = () => {};
    const w = welcome || await new Promise(ok => { const t = setInterval(() => { if (welcome) { clearInterval(t); ok(welcome); } }, 200); });
    try { c.sink.viewer = w.you.id; } catch (e) {}
    c.__swLive = 1; c.status = "online"; c.onStatus("online"); const E = early.splice(0); for (const m of E) { mirror(m); try { c.onMsg(m); } catch (e) {} }
    status("player");
    /* no heartbeat from the host for 45 s: try to take over */
    setInterval(() => { if (Date.now() - lastHb > 45e3 && lastHb) { lastHb = Date.now(); T.rpc("eo_world_claim", { p_world: WORLD }).then(r => { if (r && r.won) { set(LS.mode, "host"); toast("The host left. Your device is running the Shared Realm now."); setTimeout(() => location.reload(), 1500); } }).catch(() => {}); } }, 1e4); }

  /* ---------- page load in shared mode (LocalConn.prepare calls this instead of its own) ---------- */
  async function prepare(c) { conn = c; c.cloud = null; backupSolo();
    let u; try { u = await T.user(); } catch (e) { u = null; } if (!u) { set(LS.mode, null); restoreSolo(); toast("Sign in again to play in the Shared Realm."); setTimeout(() => location.reload(), 1500); return await new Promise(() => {}); }
    uid = u.id; let tn = null; try { tn = T.test() && sessionStorage.getItem("eo.sw.tname"); } catch (e) {}
    const name = tn || (soloEmpire() && soloEmpire().name) || "Chieftain";
    const j = await T.rpc("eo_world_join", { p_world: WORLD, p_name: name });
    const cl = await T.rpc("eo_world_claim", { p_world: WORLD });
    if (cl && cl.won) { role = "host"; set(LS.mode, "host");
      const txt = await loadWorld().catch(e => { log("load", e.message); return null; });
      c.store = new c.store.constructor(); if (txt && !c.store.load(txt)) c.store = new c.store.constructor(); c.store.onFlush = () => {};
      const tok = c.store.getMeta("sw.t." + uid); c.store.setMeta("playerToken", tok || ""); set("ef.empire.v3", null);
      c.empire = tok ? null : soloEmpire(); /* first time in: bring the single-player empire along */
      if (tok) { const P = c.store.get("player", c.store.getMeta("sw.p." + uid)); return P ? { name: P.name, era: P.era, level: P.level || 1, savedAt: Date.now(), where: "shared" } : null; }
      const e = c.empire; return e ? { name: e.name, era: e.era, level: e.level, savedAt: e.savedAt, where: "shared" } : null; }
    role = "player"; set(LS.mode, "player");
    await T.listen("eo:u:" + uid, onUser); await T.listen("eo:w:" + WORLD, onWorld); lastHb = Date.now();
    const snapP = new Promise(ok => { gotSnap = ok; });
    const first = !get("eo.sw.joined." + uid), emp = first && !tn ? soloEmpire() : null;
    await T.rpc("eo_cmd", { p_world: WORLD, p_payload: { k: "hello", name, empire: emp } });
    replicaReady = (async () => { const txt = await Promise.race([snapP, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 45e3))]).catch(() => null);
      if (!txt) { toast("The Shared Realm's host isn't answering. Trying again…"); setTimeout(() => location.reload(), 4000); return await new Promise(() => {}); }
      c.store = new c.store.constructor(); c.store.load(txt); set("eo.sw.joined." + uid, "1"); })();
    await replicaReady;
    return { name, era: "stone", level: 1, savedAt: Date.now(), where: "shared" }; }
  addEventListener("pagehide", () => { if (role === "player") T.rpc("eo_cmd", { p_world: WORLD, p_payload: { k: "bye" } }).catch(() => {}); });

  /* ---------- small UI: a status chip, toasts, and the Realm page ---------- */
  function toast(t) { try { window.EOREALM ? EOREALM.toast(t) : console.log(t); } catch (e) {} }
  function status(r) { let el = document.getElementById("sw-chip"); if (!el) { el = document.createElement("div"); el.id = "sw-chip"; document.body.appendChild(el); el.onclick = () => window.EOREALM && open(); }
    el.textContent = r === "host" ? "🌐 Shared Realm · your device runs it" : "🌐 Shared Realm"; }
  const css = document.createElement("style"); css.textContent = `#sw-chip{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);z-index:40;padding:4px 10px;border-radius:999px;background:rgba(12,24,22,.72);border:1px solid rgba(120,235,215,.45);color:#c8fff0;font:700 11px system-ui,sans-serif;pointer-events:auto;cursor:pointer}
#rlm .sw-in{width:100%;box-sizing:border-box;background:#120d08;border:1px solid rgba(255,194,122,.4);border-radius:10px;color:#fff1d2;padding:10px 12px;font:600 15px system-ui;margin:4px 0}`;
  document.head.appendChild(css);
  let acct = null, err = "", busy = false, emailOpen = false;
  async function refreshAcct() { try { acct = await T.user(); } catch (e) { acct = null; } R && R.isOpen("shared") && R.refresh(); }
  const R = window.EOREALM;
  function html() { const p = R.me();
    if (window.claude && window.claude.use) return `<div class="rl-card"><div class="rl-row"><div class="rl-ic">🌐</div><div class="rl-grow"><b>The Shared Realm is on the website and in the desktop app</b><small>This copy inside Claude keeps its own world. To play on the shared map with everyone else, open Empire Origins at gunhypechannel.github.io/EmpireOrigins and sign in with your Ultra Deep Field account.</small></div></div></div>`;
    if (on()) return `<div class="rl-card"><div class="rl-row"><div class="rl-ic">🌐</div><div class="rl-grow"><b>You're in the Shared Realm</b><small>${role === "host" ? "Your device is running the world right now. It saves to the cloud every minute; if you close the game, the next player online takes over." : "Another player's device is running the world. If they leave, a player who's online takes over within about a minute."}</small></div></div></div>
      <div class="rl-card"><b>Raids and shields</b><small style="display:block;opacity:.8;margin-top:4px">Real players can raid each other. Newcomers have a 3-day shield, and anyone who is raided gets 12 hours of shield.</small></div>
      <div style="text-align:center;margin-top:10px"><button class="rl-btn ghost" data-a="leave">Leave the Shared Realm</button></div><p class="rl-note">Leaving brings back your single-player world on this device, exactly as you left it. Your empire in the Shared Realm stays there for next time.</p>`;
    return `<div class="rl-card"><div class="rl-row"><div class="rl-ic">🌐</div><div class="rl-grow"><b>One world for every tester</b><small>Play on the same map as everyone else: ally, trade, fight titans and finales together, and raid each other (with shields). Your empire comes with you to a new spot on the shared map. Your single-player world stays safe on this device.</small></div></div></div>
      ${acct ? `<div class="rl-card"><div class="rl-row"><div class="rl-grow"><b>Signed in</b><small>${R.esc(acct.email || "your UDF account")}</small></div><button class="rl-btn ghost" data-a="out">Sign out</button></div><div style="text-align:center;margin-top:10px"><button class="rl-btn" data-a="join"${busy ? " disabled" : ""}>${busy ? "Joining…" : "Join the Shared Realm"}</button></div></div>`
        : `<div class="rl-card"><b>Sign in with your Ultra Deep Field account</b><small style="display:block;opacity:.8;margin:4px 0 10px">The same account works in both games. On this website, if you're signed in to UDF you're already signed in here.</small>
          <div style="text-align:center"><button class="rl-btn" data-a="google">Sign in with Google</button></div>
          ${emailOpen ? `<input class="sw-in" id="sw-em" type="email" placeholder="Email" autocomplete="username"><input class="sw-in" id="sw-pw" type="password" placeholder="Password" autocomplete="current-password"><div style="text-align:center"><button class="rl-btn ghost" data-a="email">Sign in</button></div>` : `<div style="text-align:center;margin-top:6px"><button class="rl-btn ghost" data-a="emailopen" style="font-size:12px">Use email and password</button></div>`}</div>`}
      ${err ? `<p class="rl-note" style="color:#ff9a7a">${R.esc(err)}</p>` : ""}`; }
  async function onClick(el) { const a = el.dataset.a; err = "";
    try {
      if (a === "google") { const c = await sb(); await c.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } } }); return; }
      if (a === "emailopen") { emailOpen = true; return R.refresh(); }
      if (a === "email") { const c = await sb(), em = document.getElementById("sw-em").value.trim(), pw = document.getElementById("sw-pw").value; const { error } = await c.auth.signInWithPassword({ email: em, password: pw }); if (error) throw error; await refreshAcct(); return; }
      if (a === "out") { const c = await sb(); await c.auth.signOut(); acct = null; return R.refresh(); }
      if (a === "join") { busy = true; R.refresh(); await T.rpc("eo_world_join", { p_world: WORLD, p_name: (R.me() && R.me().name) || "Chieftain" }); try { conn0().saveNow(); } catch (e) {} backupSolo(); set(LS.mode, "player"); toast("Joining the Shared Realm…"); setTimeout(() => location.reload(), 900); return; }
      if (a === "leave") { toast("Leaving the Shared Realm…"); return leave(); }
    } catch (e) { err = /fetch|network|load/i.test(String(e.message)) ? "Couldn't reach the Shared Realm from here." : String(e.message || e); busy = false; R.refresh(); } }
  const conn0 = () => conn;
  function open() { refreshAcct(); R.page({ key: "shared", kick: "Play together", title: "The Shared Realm", sub: "One world map for every tester", html, onClick }); }
  if (R) R.add({ key: "shared", order: 2, icon: "🌐", name: "Shared Realm", desc: () => on() ? (role === "host" ? "You're in · your device runs it" : "You're in") : "One world for every tester", open });
  /* the claude.ai copy can't sign in: the Shared Realm is for the website and the desktop app */
  window.EOSW = { on: () => on() && !(window.claude && window.claude.use), host: () => role === "host", client: () => role === "player", prepare, connect, cmd, started, leave, open, saveWorld, T, _remotes: remotes, _conn: () => conn };
})();
