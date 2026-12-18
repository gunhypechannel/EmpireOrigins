/* Empire Origins — Cloud Save (v166), the first step toward UDF's shared online world: your world, saved to the same
   Supabase project as Ultra Deep Field under a private cloud code, so it can be loaded on any device (the website, the
   desktop app, a phone).
   • Make a cloud code: the world is uploaded and the code is shown once to write down; this device then backs up by itself
     every 15 minutes while you play (and when you tap Back up now).
   • Load on another device: type the code, check the name and date, and replace that device's world with it.
   • Only the code's SHA-256 is stored on the server; the table can't be listed or read without the code (row-level
     security with no policies; three functions do the work: eo_cloud_put, eo_cloud_get, eo_cloud_info).
   The claude.ai copy already saves to your Claude account by itself; it can make and back up a code, and loading a code
   works on the website and in the desktop app. A shared world for everyone is the next step after this. */
(function () {
  "use strict";
  const R = window.EOREALM; if (!R) return;
  const URL0 = "https://slubtpfnimxtrfcozvhk.supabase.co", KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsdWJ0cGZuaW14dHJmY296dmhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0NzQ4MjEsImV4cCI6MjEwOTA1MDgyMX0.WL1KcDXjxF2hrUpjojUSooiMwffCI8HSzuVhlX3bQZw";
  const LS = { code: "eo.cloud.code", at: "eo.cloud.at", sv: "eo.cloud.sv" }, W = "ef.offline.v2", EMP = "ef.empire.v3", TOK = "ef.token";
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const inClaude = () => !!(window.claude && window.claude.use);
  async function rpc(fn, body) { if (window.__eoCloudMock) return window.__eoCloudMock(fn, body); const r = await fetch(`${URL0}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) { let m = ""; try { m = (await r.json()).message; } catch (e) {} throw new Error(m || "The cloud answered " + r.status); } return r.json(); }
  const A = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  function newCode() { const b = new Uint8Array(16); crypto.getRandomValues(b); let s = ""; for (let i = 0; i < 16; i++) { s += A[b[i] % A.length]; if (i % 4 === 3 && i < 15) s += "-"; } return s; }
  const norm = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(?=.)/g, "$1-");
  /* the world as this device keeps it, freshly written */
  async function snapshot() { try { const g = window.EOALIEN && EOALIEN.g; g && g.store && g.store.flush && g.store.flush(true); } catch (e) {} await new Promise(z => setTimeout(z, 1800));
    const w = get(W); if (!w) throw new Error("There's no world on this device to save yet"); const me = R.me();
    return { s: JSON.stringify({ v: 1, eo: 1, at: Date.now(), world: w, empire: get(EMP), token: get(TOK), name: me ? me.name : "" }), name: me ? me.name : "" }; }
  let busy = false, last = { at: +get(LS.at) || 0, err: "" };
  async function backup(code, quiet) { if (busy) return false; busy = true; try { const S = await snapshot(); await rpc("eo_cloud_put", { p_code: code, p_data: S.s, p_name: S.name }); last = { at: Date.now(), err: "", kb: Math.round(S.s.length / 1024) }; set(LS.at, String(last.at)); if (!quiet) R.toast("Saved to the cloud ☁️"); return true; }
    catch (e) { last.err = String(e.message || e); if (!quiet) R.toast(/Failed to fetch|NetworkError|Load failed/.test(last.err) ? "Couldn't reach the cloud from here" : last.err, "warn"); return false; } finally { busy = false; R.isOpen("cloud") && R.refresh(); } }
  /* back up on its own every 15 minutes while linked */
  setInterval(() => { const c = get(LS.code); if (window.EOSW && EOSW.on && EOSW.on()) return; if (c && !document.hidden && Date.now() - (+get(LS.at) || 0) > 15 * 6e4) backup(c, true); }, 6e4);
  async function restore(code) { const r = await rpc("eo_cloud_get", { p_code: code }); const row = r && r[0]; if (!row) throw new Error("No world saved under that code"); const d = JSON.parse(row.data); if (!d || !d.world) throw new Error("That save can't be read");
    set(W, d.world); set(EMP, d.empire || null); if (d.token) set(TOK, d.token); set(LS.code, code); set(LS.at, String(Date.now())); return d; }

  /* ---------- the page ---------- */
  let show = false, look = null, typed = "", step = 0;
  const when = t => t ? new Date(t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "never";
  function html() { const code = get(LS.code);
    const top = code ? `<div class="rl-card"><div class="rl-row"><div class="rl-ic">☁️</div><div class="rl-grow"><b>This world is backed up</b><small>Last backup: ${when(+get(LS.at))}${last.kb ? ` · ${last.kb.toLocaleString()} KB` : ""} · backs up by itself every 15 minutes while you play</small>${last.err ? `<small style="color:#ff9a7a">${R.esc(/Failed to fetch|NetworkError|Load failed/.test(last.err) ? "Couldn't reach the cloud from here" : last.err)}</small>` : ""}</div></div>
        <div class="cs-code">${show ? R.esc(code) : "••••-••••-••••-••••"}</div><div class="rl-row" style="gap:6px;justify-content:center;flex-wrap:wrap"><button class="rl-btn ghost" data-a="show">${show ? "Hide code" : "Show code"}</button><button class="rl-btn ghost" data-a="copy">Copy code</button><button class="rl-btn" data-a="now"${busy ? " disabled" : ""}>${busy ? "Saving…" : "Back up now"}</button></div>
        <p class="rl-note">Keep the code private: anyone who has it can load your world. To play on another device, open Cloud Save there and type the code.</p><div style="text-align:center"><button class="rl-btn ghost" data-a="unlink" style="font-size:12px">Stop backing up on this device</button></div></div>`
      : `<div class="rl-card"><div class="rl-row"><div class="rl-ic">☁️</div><div class="rl-grow"><b>Save this world to the cloud</b><small>You get a private cloud code. Type it on any other device (the website, the desktop app, a phone) to carry on there.${inClaude() ? " This copy already saves to your Claude account by itself; the code lets you take the world elsewhere." : ""}</small></div></div><div style="text-align:center;margin-top:10px"><button class="rl-btn" data-a="make"${busy ? " disabled" : ""}>${busy ? "Saving…" : "Make a cloud code"}</button></div></div>`;
    const load = `<div class="rl-sec">Load a world from another device</div><div class="rl-card"><input class="cs-in" id="cs-in" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${R.esc(typed)}"><div style="text-align:center;margin-top:8px"><button class="rl-btn ghost" data-a="find">Find the save</button></div>
      ${look ? look.err ? `<p class="rl-note" style="color:#ff9a7a">${R.esc(look.err)}</p>` : `<div class="rl-row" style="margin-top:10px"><div class="rl-grow"><b>${R.esc(look.name || "A world")}</b><small>Saved ${when(Date.parse(look.updated_at))} · ${Math.round((look.bytes || 0) / 1024).toLocaleString()} KB</small></div></div>
        ${inClaude() ? `<p class="rl-note">Loading a cloud code works on the website and in the desktop app. This copy keeps its own world in your Claude account.</p>` : step ? `<p class="rl-note" style="color:#ffd56a">This replaces the world on this device with the one above. The world here now is lost unless it has its own cloud code.</p><div style="text-align:center"><button class="rl-btn" data-a="load2">Yes, replace it and reload</button> <button class="rl-btn ghost" data-a="cancel">Cancel</button></div>` : `<div style="text-align:center;margin-top:8px"><button class="rl-btn" data-a="load1">Load this world here</button></div>`}` : ""}</div>`;
    return top + load; }
  function after(b) { const i = b.querySelector("#cs-in"); if (i) i.oninput = () => { typed = i.value; look = null; step = 0; }; }
  async function onClick(el) { const a = el.dataset.a, code = get(LS.code);
    if (a === "make") { const c = newCode(); const ok = await backup(c); if (ok) { set(LS.code, c); show = true; } return R.refresh(); }
    if (a === "now" && code) return backup(code);
    if (a === "show") { show = !show; return R.refresh(); }
    if (a === "copy" && code) { try { await navigator.clipboard.writeText(code); R.toast("Code copied"); } catch (e) { show = true; R.refresh(); R.toast("Copy it from the screen", "warn"); } return; }
    if (a === "unlink") { set(LS.code, null); set(LS.at, null); show = false; R.toast("This device won't back up anymore. The cloud save is still there."); return R.refresh(); }
    if (a === "find") { const c = norm(typed); typed = c; step = 0; if (c.replace(/-/g, "").length < 16) { look = { err: "A cloud code has 16 letters and numbers" }; return R.refresh(); }
      try { const r = await rpc("eo_cloud_info", { p_code: c }); look = r && r[0] ? r[0] : { err: "No world saved under that code" }; } catch (e) { look = { err: /Failed to fetch|NetworkError|Load failed/.test(String(e.message)) ? "Couldn't reach the cloud from here" : String(e.message) }; } return R.refresh(); }
    if (a === "load1") { step = 1; return R.refresh(); } if (a === "cancel") { step = 0; return R.refresh(); }
    if (a === "load2" && !inClaude()) { try { await restore(norm(typed)); R.toast("World loaded. Reloading…"); setTimeout(() => location.reload(), 900); } catch (e) { look = { err: String(e.message || e) }; step = 0; R.refresh(); } } }
  function open() { show = false; R.page({ key: "cloud", kick: "Your realm", title: "Cloud Save", sub: "Carry your world to any device", html, onClick, after }); }
  const css = document.createElement("style"); css.textContent = `
#rlm .cs-code{margin:12px 0 10px;text-align:center;font:800 22px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;color:#ffe3a0;background:rgba(0,0,0,.35);border:1px dashed rgba(255,194,122,.45);border-radius:12px;padding:12px 6px;user-select:all}
#rlm .cs-in{width:100%;box-sizing:border-box;background:#120d08;border:1px solid rgba(255,194,122,.4);border-radius:10px;color:#fff1d2;padding:11px 12px;font:700 17px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;text-align:center;text-transform:uppercase}`;
  document.head.appendChild(css);
  R.add({ key: "cloud", order: 95, icon: "☁️", name: "Cloud Save", desc: () => get(LS.code) ? `Backed up ${when(+get(LS.at))}` : "Carry your world to any device", open });
  window.EOCLOUD = { open, backup, restore, newCode, norm, rpc };
})();
