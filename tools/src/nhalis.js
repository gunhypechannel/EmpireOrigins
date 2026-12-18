/* Empire Origins — Nhalis in the sky (v169). Our world shares its sky with Nhalis, the quiet planet of UDF's Middle Reach
   (owner: "a planet near the players world is the planet that got struck"). When you look out over the world, past the
   edge of the land into the far haze, Nhalis hangs there, larger than any star and turning very slowly: a pale grey-green
   world with no lights, a soft night side and a thin rim of air. It stays quiet for years; the Aetherion seasons (summer
   2030, the same days as UDF's) will change it. No words yet: its lines wait for the owner's approval.
   It is painted on its own small canvas just above the map (the map's own haze pass would wash a 3D planet out), only when
   that part of the view really looks past the edge of the world; never in the base or a battle; it turns once every
   twenty-five minutes or so and fades in and out slowly. */
(function () {
  "use strict";
  const TAU = Math.PI * 2, NX = .12, NY = .7; /* where it sits in the view: a little right of centre, near the top */
  let cv = null, ctx = null, tex = null, op = 0, last = 0, rot = 0, V = null, tPrev = 0;
  function makeTex() { const W = 512, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); let s = 9173; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = "#7c8c7a"; g.fillRect(0, 0, W, H);
    const blob = (x, y, rad, col) => { for (const dx of [-W, 0, W]) { const G = g.createRadialGradient(x + dx, y, 0, x + dx, y, rad); G.addColorStop(0, col); G.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = G; g.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2); } };
    for (let i = 0; i < 26; i++) blob(r() * W, 30 + r() * (H - 60), 18 + r() * 60, `rgba(${42 + r() * 20},${60 + r() * 20},${54 + r() * 16},${.4 + r() * .3})`);
    for (let i = 0; i < 30; i++) blob(r() * W, r() * H, 10 + r() * 40, `rgba(${176 + r() * 30},${186 + r() * 30},${164 + r() * 25},${.2 + r() * .2})`);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? "20,28,24" : "225,236,218"},${.05 + r() * .09})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    for (let i = 0; i < 70; i++) { const x = r() * W, y = 14 + r() * (H - 28), R = 1.5 + Math.pow(r(), 2.4) * 11; g.strokeStyle = `rgba(232,240,224,${.2 + r() * .2})`; g.lineWidth = Math.max(1, R * .25); g.beginPath(); g.arc(x, y, R, Math.PI * .9, Math.PI * 1.9); g.stroke(); g.fillStyle = `rgba(30,40,34,${.2 + r() * .2})`; g.beginPath(); g.arc(x + R * .12, y + R * .12, R * .8, 0, TAU); g.fill(); }
    for (let i = 0; i < 40; i++) { const y = r() < .5 ? 10 + r() * 34 : H - 10 - r() * 34; g.fillStyle = `rgba(238,242,234,${.06 + r() * .07})`; g.fillRect(0, y, W, 1 + r() * 3); }
    return g.getImageData(0, 0, W, H); }
  function ensure() { if (cv) return true; const st = document.getElementById("stage"); if (!st) return false;
    cv = document.createElement("canvas"); cv.id = "eo-nhalis"; cv.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;opacity:0;z-index:1;display:none"; st.appendChild(cv); ctx = cv.getContext("2d"); tex = makeTex(); return true; }
  /* paint the globe: an orthographic view of the turning map, a soft terminator (light from upper left), a thin rim of air */
  function paint(px) { const n = Math.max(24, Math.round(px)), S = n + 8; if (cv.width !== S) { cv.width = cv.height = S; }
    const img = ctx.createImageData(S, S), d = img.data, T = tex.data, TW = tex.width, TH = tex.height, R = n / 2, cx = S / 2, tilt = .32, ct = Math.cos(tilt), stt = Math.sin(tilt);
    const L = [-.68, -.34, .65], Ll = Math.hypot(L[0], L[1], L[2]); L[0] /= Ll; L[1] /= Ll; L[2] /= Ll;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const nx = (x + .5 - cx) / R, ny = (y + .5 - cx) / R, r2 = nx * nx + ny * ny, i4 = (y * S + x) * 4;
      if (r2 > 1) { const e = Math.sqrt(r2); if (e < 1.07) { const a = 1 - (e - 1) / .07; d[i4] = 190; d[i4 + 1] = 225; d[i4 + 2] = 210; d[i4 + 3] = Math.round(a * a * 70 * Math.max(0, -(nx * L[0] + ny * L[1]) + .3)); } continue; }
      const nz = Math.sqrt(1 - r2);
      const yy = ny * ct - nz * stt, zz = ny * stt + nz * ct, lat = Math.asin(Math.max(-1, Math.min(1, -yy))), lon = Math.atan2(nx, zz) + rot;
      const u = ((lon / TAU) % 1 + 1) % 1, v = .5 - lat / Math.PI, ti = (Math.min(TH - 1, Math.max(0, Math.floor(v * TH))) * TW + Math.floor(u * TW) % TW) * 4;
      const dl = nx * L[0] + ny * L[1] + nz * L[2], k = Math.min(1, Math.max(0, (dl + .18) / .62)), sh = .07 + 1.12 * k * k * (3 - 2 * k), limb = .82 + .18 * nz, rim = Math.pow(1 - nz, 3) * .25 * k;
      d[i4] = Math.min(255, T[ti] * sh * limb + 150 * rim); d[i4 + 1] = Math.min(255, T[ti + 1] * sh * limb + 200 * rim); d[i4 + 2] = Math.min(255, T[ti + 2] * sh * limb + 180 * rim);
      d[i4 + 3] = Math.round(255 * Math.min(1, (1 - Math.sqrt(r2)) * R * 1.2)); }
    ctx.putImageData(img, 0, 0); }
  function frame(now) { requestAnimationFrame(frame); try { const m = window.ef && ef.map; if (!m || !m.camera || !m.controls || !window.EO3 || !ensure()) return;
      const B = document.body.classList, hide = B.contains("eolay-base") || B.contains("in-battle") || document.hidden;
      const c = m.camera.position; V = V || new EO3.Vector3(); const v = V.set(NX, NY, .5).unproject(m.camera).sub(c).normalize();
      const half = ((m.terrain && m.terrain.size) || 448) / 2 + 60, tHit = v.y < -1e-4 ? -c.y / v.y : Infinity, hx = c.x + v.x * tHit, hz = c.z + v.z * tHit;
      const open = !hide && (!isFinite(tHit) || Math.max(Math.abs(hx), Math.abs(hz)) > half);
      const dt = tPrev ? Math.min(250, now - tPrev) : 16; tPrev = now; op += ((open ? 1 : 0) - op) * Math.min(1, dt / 1600);
      if (op < .01) { op = open ? op : 0; cv.style.display = "none"; return; } cv.style.display = "block"; cv.style.opacity = op.toFixed(3);
      const st = cv.parentElement.getBoundingClientRect(), W = st.width, H = st.height, dpr = Math.min(2, devicePixelRatio || 1), size = Math.min(W, H) * .17;
      cv.style.width = cv.style.height = (size + 8 / dpr) + "px"; cv.style.left = ((NX + 1) / 2 * W - size / 2) + "px"; cv.style.top = ((1 - NY) / 2 * H - size / 2) + "px";
      if (now - last > 700) { last = now; rot = (performance.now() / 1000) * TAU / 1500; paint(size * dpr); }
    } catch (e) {} }
  requestAnimationFrame(frame);
  window.EONHALIS = { get: () => ({ cv, op }) };
})();
