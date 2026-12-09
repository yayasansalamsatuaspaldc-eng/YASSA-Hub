/* YASSA – Intro login 3D WebGL "Gerbang Harapan Satu Aspal" (Three.js ESM + Fallback Otomatis).
   Menampilkan diorama 3D interaktif: jalan aspal berliku menuju gerbang lengkung YASSA,
   monumen hati emas berputar, motor kurir kemanusiaan, dan lentera harapan yang melayang.
   - Ketuk monumen 3D atau "Donasi untuk Anak Yatim" -> kamera mendekat ke hati emas + sheet Kitabisa
   - Klik "Masuk Portal Pengurus" -> kamera meluncur menembus gerbang 3D ke form #loginScreen
   - Saat tombol Masuk ditekan -> layar fokus cincin orbit presisi ("Sedang masuk...")
   Matikan: tambahkan ?intro=0 di URL. Tidak mengubah isi atau cara kerja login.
   (Nama file tetap login-motor.js supaya index.html tidak perlu diubah.) */
(function () {
  try { if (new URLSearchParams(location.search).get("intro") === "0") return; } catch (e) {}

  var KITABISA_URL = window.YASSA_KITABISA_URL || "https://kitabisa.com/campaign/gojekbantuyatim?utm_source=socialsharing_donor_web_undefined&utm_medium=share_campaign_whatsapp&utm_campaign=share_detail_campaign";
  if (!/^https?:\/\//i.test(KITABISA_URL)) KITABISA_URL = "https://kitabisa.com/";
  KITABISA_URL = KITABISA_URL.replace(/["'<>\s]/g, "");

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var shown = false, overlay = null, mode = "intro", timers = [], themeObs = null;
  var cleanupScene = null;

  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
  function isLight() { return document.documentElement.getAttribute("data-theme") === "light"; }
  function isLite() { return document.documentElement.classList.contains("lite-mode"); }

  function syncThemeClass() {
    if (!overlay) return;
    if (isLight()) overlay.classList.add("light");
    else overlay.classList.remove("light");
    if (overlay.__syncTheme) overlay.__syncTheme(isLight() ? "light" : "dark", isLite() || reduce);
  }

  /* ---------- CSS (Tanpa backdrop-filter di atas kanvas WebGL aktif) ---------- */
  var css = document.getElementById("ysIntroStyles");
  if (!css) {
    css = document.createElement("style");
    css.id = "ysIntroStyles";
    document.head.appendChild(css);
  }
  css.textContent = `
#ysOverlay{
  --ys-bg:#060B14;
  --ys-ink:#F8FAFC;
  --ys-sub:rgba(203,213,225,.84);
  --ys-muted:rgba(148,163,184,.82);
  --ys-accent:#34D399;
  --ys-amber:#FFC20E;
  --ys-panel-bg:rgba(11,18,32,.94);
  --ys-panel-bd:rgba(255,255,255,.14);
  --ys-row-bg:rgba(255,255,255,.06);
  --ys-row-hover:rgba(255,255,255,.11);
  --ys-divider:rgba(255,255,255,.1);
  --ys-skip-bg:rgba(13,21,36,.92);
  --ys-skip-bd:rgba(255,255,255,.2);
  position:fixed;inset:0;z-index:9000;overflow-y:auto;overflow-x:hidden;
  color:var(--ys-ink);
  font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;
  background:var(--ys-bg);
  transition:opacity .45s cubic-bezier(.16,1,.3,1);
}
#ysOverlay.light{
  --ys-bg:#ECE6D8;
  --ys-ink:#111922;
  --ys-sub:rgba(30,41,59,.8);
  --ys-muted:rgba(71,85,105,.86);
  --ys-accent:#0B7A4B;
  --ys-amber:#B45309;
  --ys-panel-bg:rgba(252,251,247,.95);
  --ys-panel-bd:rgba(17,25,34,.12);
  --ys-row-bg:rgba(17,25,34,.04);
  --ys-row-hover:rgba(255,255,255,.98);
  --ys-divider:rgba(17,25,34,.1);
  --ys-skip-bg:rgba(246,242,233,.94);
  --ys-skip-bd:rgba(17,25,34,.16);
}
#ysOverlay.out{opacity:0;pointer-events:none}
#ys3dHost{position:fixed;inset:0;width:100%;height:100%;overflow:hidden}
#ys3dHost canvas{display:block;width:100%;height:100%}

.ys-scrim{
  position:fixed;inset:0;pointer-events:none;
  background:linear-gradient(180deg,rgba(6,11,20,.62) 0%,rgba(6,11,20,.08) 42%,rgba(6,11,20,.82) 100%);
}
#ysOverlay.light .ys-scrim{
  background:linear-gradient(180deg,rgba(240,234,222,.58) 0%,rgba(240,234,222,.06) 40%,rgba(240,234,222,.78) 100%);
}

.ys-skip{
  position:fixed;top:calc(14px + env(safe-area-inset-top,0px));right:16px;z-index:6;
  min-height:42px;padding:0 16px;border-radius:999px;
  border:1px solid var(--ys-skip-bd);background:var(--ys-skip-bg);
  color:inherit;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;
  display:inline-flex;align-items:center;gap:6px;
  transition:opacity .25s ease,transform .18s ease;
}
.ys-skip:active{transform:scale(.97)}
#ysOverlay.open .ys-skip,#ysOverlay.choose .ys-skip{opacity:0;pointer-events:none}

.ys-shell{
  position:relative;z-index:3;min-height:100%;max-width:1152px;margin:0 auto;
  display:flex;flex-direction:column;justify-content:space-between;gap:24px;
  padding:calc(68px + env(safe-area-inset-top,0px)) 20px calc(28px + env(safe-area-inset-bottom,0px));
  transition:opacity .45s ease,transform .75s cubic-bezier(.16,1,.3,1);
}
#ysOverlay.open .ys-shell,#ysOverlay.donasi .ys-shell{opacity:0;transform:scale(1.02);pointer-events:none}

.ys-hero{max-width:460px}
.ys-wordmark{display:flex;align-items:baseline;gap:10px;opacity:0;transform:translateY(10px);transition:opacity .55s ease,transform .55s ease}
.ys-wordmark b{font-size:20px;font-weight:800;letter-spacing:-.02em}
.ys-wordmark b i{font-style:normal;color:var(--ys-accent)}
.ys-wordmark span{font-size:12.5px;font-weight:600;color:var(--ys-muted)}
.ys-headline{
  margin:10px 0 0;font-family:'Fraunces',Georgia,serif;
  font-size:clamp(26px,4.5vw,42px);font-weight:600;line-height:1.14;letter-spacing:-.025em;
  opacity:0;transform:translateY(14px);transition:opacity .7s .1s ease,transform .7s .1s ease;
}
.ys-headline em{font-style:italic;color:var(--ys-amber);font-weight:600}
#ysOverlay.brand .ys-wordmark,#ysOverlay.brand .ys-headline{opacity:1;transform:none}

.ys-gateway{
  width:100%;max-width:340px;align-self:center;
  border-radius:24px;padding:14px;background:var(--ys-panel-bg);border:1px solid var(--ys-panel-bd);
  box-shadow:0 24px 60px -15px rgba(0,0,0,.62);
  opacity:0;transform:translateY(22px);
  transition:opacity .55s .2s cubic-bezier(.16,1,.3,1),transform .55s .2s cubic-bezier(.16,1,.3,1);
}
#ysOverlay.light .ys-gateway{box-shadow:0 24px 60px -15px rgba(15,23,42,.2)}
#ysOverlay.choose .ys-gateway{opacity:1;transform:none}

.ys-actions{display:flex;flex-direction:column;gap:10px}

.ys-act{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  width:100%;min-height:56px;padding:12px 16px;border-radius:16px;font:inherit;text-align:left;cursor:pointer;
  transition:transform .18s ease,border-color .18s ease,background .18s ease;
}
.ys-act:active{transform:scale(.985)}
.ys-act.donasi{background:linear-gradient(135deg,#FFC20E 0%,#F59E0B 100%);color:#111820;border:1px solid rgba(255,255,255,.35);box-shadow:0 12px 28px -10px rgba(245,158,11,.55)}
.ys-act.login{background:var(--ys-row-bg);color:var(--ys-ink);border:1px solid var(--ys-panel-bd)}
.ys-act.login:hover{background:var(--ys-row-hover);border-color:rgba(52,211,153,.45)}
.ys-act-left{display:flex;align-items:center;gap:12px;min-width:0}
.ys-act-ico{flex-shrink:0;width:36px;height:36px;border-radius:12px;display:flex;align-items:center;justify-content:center}
.ys-act.donasi .ys-act-ico{background:rgba(17,24,32,.1)}
.ys-act.login .ys-act-ico{background:rgba(11,122,75,.16);color:var(--ys-accent)}
.ys-act-ico svg{width:18px;height:18px;display:block}
.ys-act-label{display:block;font-size:15px;font-weight:700;line-height:1.2}
.ys-act-arrow{flex-shrink:0;width:18px;height:18px;opacity:.75}

.ys-bloom{
  position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;
  background:radial-gradient(circle at 50% 46%,rgba(255,226,148,.96) 0%,rgba(245,158,11,.58) 42%,transparent 80%);
  transition:opacity .7s .15s ease;
}
#ysOverlay.light .ys-bloom{background:radial-gradient(circle at 50% 46%,rgba(255,248,228,.98) 0%,rgba(255,216,120,.72) 44%,transparent 82%)}
#ysOverlay.open .ys-bloom{opacity:1}

.ys-backdrop{position:fixed;inset:0;z-index:4;background:rgba(5,8,17,.58);opacity:0;pointer-events:none;transition:opacity .32s ease}
#ysOverlay.donasi .ys-backdrop{opacity:1;pointer-events:auto}
.ys-sheet{
  position:fixed;left:0;right:0;bottom:0;max-width:480px;margin:0 auto;
  padding:16px 22px calc(26px + env(safe-area-inset-bottom,0px));
  border-radius:24px 24px 0 0;background:#0D1524;color:#F8FAFC;border-top:1px solid rgba(255,255,255,.15);
  box-shadow:0 -20px 56px rgba(0,0,0,.6);transform:translateY(105%);transition:transform .42s cubic-bezier(.16,1,.3,1);z-index:5;
}
#ysOverlay.light .ys-sheet{background:#FFFFFF;color:#111922;border-top-color:rgba(17,25,34,.08);box-shadow:0 -18px 48px rgba(15,23,42,.15)}
#ysOverlay.donasi .ys-sheet{transform:none}
.ys-sheet-kicker{font-size:12px;font-weight:700;color:#FFC20E;margin-bottom:4px}
#ysOverlay.light .ys-sheet-kicker{color:#B45309}
.ys-sheet h2{margin:0 0 6px;font-family:'Fraunces',Georgia,serif;font-size:22px;font-weight:600}
.ys-sheet p{margin:0 0 16px;font-size:13.5px;line-height:1.58;opacity:.84}
.ys-link{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border-radius:14px;border:1px solid rgba(255,194,14,.38);background:rgba(255,194,14,.08);margin-bottom:14px}
.ys-link a{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:inherit;font-size:12.5px;font-weight:600;text-decoration:none}
.ys-link button{flex-shrink:0;min-height:38px;padding:0 14px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:rgba(255,255,255,.1);color:inherit;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
#ysOverlay.light .ys-link button{background:#fff}
.ys-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:48px;padding:12px 16px;border-radius:14px;border:none;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;text-decoration:none;margin-top:10px}
.ys-btn.p{background:#FFC20E;color:#111820;font-weight:800}.ys-btn.g{background:#0B7A4B;color:#FFFFFF}.ys-btn.o{background:transparent;color:inherit;border:1px solid rgba(148,163,184,.36)}

#ysTruck{position:fixed;inset:0;z-index:9100;display:none;align-items:center;justify-content:center;flex-direction:column;gap:16px;background:rgba(6,11,20,.92);color:#F8FAFC;font-family:'Plus Jakarta Sans',system-ui,sans-serif;opacity:0;transition:opacity .28s ease}
html[data-theme=light] #ysTruck{background:rgba(236,230,216,.92);color:#111922}
#ysTruck.on{display:flex}#ysTruck.vis{opacity:1}
.yt-orbit{position:relative;width:76px;height:76px}.yt-orbit svg{display:block;width:100%;height:100%}
.yt-ring-a{transform-origin:center;animation:ytSpin 2.2s linear infinite}.yt-ring-b{transform-origin:center;animation:ytSpinRev 3.2s linear infinite}
@keyframes ytSpin{to{transform:rotate(360deg)}}@keyframes ytSpinRev{to{transform:rotate(-360deg)}}
#ysTruckText{font-size:14.5px;font-weight:600;text-align:center;padding:0 24px}

@media (min-width:860px){
  .ys-scrim{background:linear-gradient(90deg,rgba(6,11,20,.72) 0%,rgba(6,11,20,.16) 48%,rgba(6,11,20,.38) 100%)}
  #ysOverlay.light .ys-scrim{background:linear-gradient(90deg,rgba(240,234,222,.72) 0%,rgba(240,234,222,.18) 46%,rgba(240,234,222,.34) 100%)}
  .ys-shell{flex-direction:row;align-items:flex-end;justify-content:space-between;padding:48px 40px}
  .ys-hero{align-self:flex-start;padding-top:24px}
  .ys-gateway{align-self:flex-end}
  .ys-sheet{bottom:auto;top:50%;transform:translateY(-44%) scale(.96);opacity:0;border-radius:24px;border:1px solid rgba(255,255,255,.15);padding:24px;transition:transform .4s cubic-bezier(.16,1,.3,1),opacity .3s ease}
  #ysOverlay.donasi .ys-sheet{transform:translateY(-50%) scale(1);opacity:1}
}
@media (prefers-reduced-motion:reduce){.yt-ring-a,.yt-ring-b{animation:none!important}}
`;

  var HEART_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
  var SHIELD_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/></svg>';
  var CHEVRON_ICO = '<svg class="ys-act-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  var ORBIT_SVG = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="32" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="1.5"/><g class="yt-ring-a"><circle cx="40" cy="40" r="32" fill="none" stroke="#0B7A4B" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="64 140"/></g><g class="yt-ring-b"><circle cx="40" cy="40" r="22" fill="none" stroke="#FFC20E" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="38 100"/></g><circle cx="40" cy="40" r="5" fill="#FFC20E"/></svg>';

  /* ---------- Fallback 2D Ringan jika Offline / Non-WebGL ---------- */
  function mount2DFallback(host) {
    var canvas = document.createElement("canvas");
    host.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var raf = 0, w = 0, h = 0;
    function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    function draw(t) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      var cx = w * 0.5, cy = h * 0.42;
      var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(w, h) * 0.45);
      g.addColorStop(0, "rgba(255,194,14,.28)");
      g.addColorStop(0.5, "rgba(11,122,75,.12)");
      g.addColorStop(1, "rgba(6,11,20,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,194,14,.22)";
      ctx.lineWidth = 1.4;
      for (var i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * w * 0.14, h);
        ctx.quadraticCurveTo(cx + i * w * 0.04, h * 0.62, cx, cy);
        ctx.stroke();
      }
      if (!isLite() && !reduce) raf = requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);
    return function () { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); if (canvas.parentNode) canvas.parentNode.removeChild(canvas); };
  }

  /* ---------- Adegan 3D WebGL Three.js ESM ---------- */
  function init3DScene(host) {
    var alive = true, cleanup = null;
    var activeMode = "intro", activeTheme = isLight() ? "light" : "dark", activeLite = isLite() || reduce;

    overlay.__syncTheme = function (th, lt) { activeTheme = th; activeLite = lt; };
    overlay.__setSceneMode = function (m) { activeMode = m; };

    import("https://cdn.jsdelivr.net/npm/three@0.174.0/+esm").then(function (THREE) {
      if (!alive || !host.isConnected) return;
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      } catch (e) {
        cleanup = mount2DFallback(host);
        return;
      }

      var w = host.clientWidth || window.innerWidth, h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      host.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      var nightBg = new THREE.Color(0x060B14), dayBg = new THREE.Color(0xECE6D8);
      var bgCol = (activeTheme === "light" ? dayBg : nightBg).clone();
      scene.background = bgCol;
      var fog = new THREE.FogExp2(bgCol.getHex(), 0.02);
      scene.fog = fog;

      var camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 160);
      camera.position.set(1.5, 1.4, 14);

      var hemi = new THREE.HemisphereLight(0x6c90cf, 0x101824, 0.85);
      var key = new THREE.DirectionalLight(0xffe1a8, 1.45);
      key.position.set(12, 16, 10);
      var rim = new THREE.DirectionalLight(0x34d399, 0.8);
      rim.position.set(-10, 6, -12);
      scene.add(hemi, key, rim);

      function roadX(z) { return Math.sin(z * 0.065) * 1.8; }

      /* Jalan Aspal Berliku + Garis Tengah Emas */
      var roadMat = new THREE.MeshStandardMaterial({ color: 0x1e2531, roughness: 0.36, metalness: 0.18 });
      var verts = [], idx = [], segs = 80;
      for (var i = 0; i <= segs; i++) {
        var z = THREE.MathUtils.lerp(32, -62, i / segs), rx = roadX(z);
        verts.push(rx - 2.3, 0.02, z, rx + 2.3, 0.02, z);
        if (i < segs) { var a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
      var rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      rGeo.setIndex(idx);
      rGeo.computeVertexNormals();
      scene.add(new THREE.Mesh(rGeo, roadMat));

      var ground = new THREE.Mesh(
        new THREE.PlaneGeometry(160, 160),
        new THREE.MeshStandardMaterial({ color: 0x0f1a24, roughness: 0.94 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.02;
      scene.add(ground);

      /* Gerbang Lengkung & Monumen Hati Emas */
      var monZ = -3.8, monX = roadX(monZ);
      var monument = new THREE.Group();
      monument.position.set(monX, 0, monZ);
      scene.add(monument);

      var archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4, 0.2, 0), new THREE.Vector3(-3.4, 3.6, 0),
        new THREE.Vector3(0, 6.2, 0), new THREE.Vector3(3.4, 3.6, 0), new THREE.Vector3(4, 0.2, 0)
      ]);
      var archMat = new THREE.MeshPhysicalMaterial({ color: 0x0B7A4B, roughness: 0.24, metalness: 0.35, clearcoat: 0.85 });
      monument.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 48, 0.24, 14, false), archMat));

      var hs = new THREE.Shape();
      hs.moveTo(0, -0.68);
      hs.bezierCurveTo(0.18, -0.52, 0.88, -0.08, 0.88, 0.42);
      hs.bezierCurveTo(0.88, 0.82, 0.46, 0.98, 0.16, 0.72);
      hs.bezierCurveTo(0.05, 0.62, 0.01, 0.55, 0, 0.5);
      hs.bezierCurveTo(-0.01, 0.55, -0.05, 0.62, -0.16, 0.72);
      hs.bezierCurveTo(-0.46, 0.98, -0.88, 0.82, -0.88, 0.42);
      hs.bezierCurveTo(-0.88, -0.08, -0.18, -0.52, 0, -0.68);
      var hGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.24, bevelEnabled: true, bevelSegments: 4, bevelSize: 0.09, bevelThickness: 0.09 });
      hGeo.center();
      var heart = new THREE.Mesh(hGeo, new THREE.MeshStandardMaterial({ color: 0xFFC20E, emissive: 0xD97706, emissiveIntensity: 0.85, roughness: 0.2, metalness: 0.78 }));
      heart.position.y = 4.1;
      heart.scale.setScalar(0.82);
      monument.add(heart);

      var ring = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.045, 12, 56), new THREE.MeshStandardMaterial({ color: 0xF4B925, roughness: 0.28, metalness: 0.85 }));
      ring.position.y = 4.1;
      monument.add(ring);

      var beacon = new THREE.PointLight(0xffbe3b, 12, 22, 1.5);
      beacon.position.set(monX, 4.1, monZ + 0.5);
      scene.add(beacon);

      /* Lentera Instanced */
      var lCount = 48;
      var lanterns = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.11, 1), new THREE.MeshBasicMaterial({ color: 0xffd166 }), lCount);
      var lData = [];
      for (var k = 0; k < lCount; k++) {
        var ang = (k / lCount) * Math.PI * 6, rad = 1.6 + (k % 6) * 1.4;
        lData.push({ x: monX + Math.cos(ang) * rad, z: monZ + Math.sin(ang) * rad, p: (k * 0.37) % 1, s: 0.04 + (k % 4) * 0.01 });
      }
      scene.add(lanterns);

      var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
      function onMove(e) {
        ptr.tx = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
        ptr.ty = THREE.MathUtils.clamp(-(e.clientY / window.innerHeight) * 2 + 1, -1, 1);
      }
      function onResize() {
        var nw = host.clientWidth || window.innerWidth, nh = host.clientHeight || window.innerHeight;
        camera.aspect = nw / nh; camera.updateProjectionMatrix(); renderer.setSize(nw, nh);
      }
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("resize", onResize);

      var dummy = new THREE.Object3D(), camPos = camera.position.clone(), camLook = new THREE.Vector3(monX, 2.2, monZ);
      var desPos = new THREE.Vector3(), desLook = new THREE.Vector3(), last = performance.now(), animT = 0, rafId = 0, tLerp = activeTheme === "light" ? 1 : 0;

      function tick() {
        if (!alive) return;
        var now = performance.now(), dt = Math.min((now - last) / 1000, 0.08); last = now;
        animT += dt * (activeLite ? 0.15 : 1);
        tLerp = THREE.MathUtils.damp(tLerp, activeTheme === "light" ? 1 : 0, 4.5, dt);
        bgCol.copy(nightBg).lerp(dayBg, tLerp);
        fog.color.copy(bgCol);
        ground.material.color.setHex(0x0f1a24).lerp(new THREE.Color(0xcfd6c4), tLerp);

        heart.rotation.y = animT * 0.55;
        heart.position.y = 4.1 + Math.sin(animT * 1.4) * 0.14;
        ring.rotation.y = animT * 0.35;

        for (var j = 0; j < lCount; j++) {
          var d = lData[j];
          d.p = (d.p + d.s * dt * (activeLite ? 0.15 : 1)) % 1;
          dummy.position.set(d.x + Math.sin(animT + j) * 0.35, 0.5 + d.p * 9.5, d.z);
          dummy.rotation.set(animT + j, animT, 0);
          dummy.scale.setScalar(0.75 * Math.sin(d.p * Math.PI));
          dummy.updateMatrix();
          lanterns.setMatrixAt(j, dummy.matrix);
        }
        lanterns.instanceMatrix.needsUpdate = true;

        ptr.x = THREE.MathUtils.damp(ptr.x, ptr.tx, 4.5, dt);
        ptr.y = THREE.MathUtils.damp(ptr.y, ptr.ty, 4.5, dt);
        var wide = window.innerWidth >= 860;
        if (activeMode === "donasi") {
          desPos.set(monX + 0.5 + ptr.x * 0.7, 3.1 + ptr.y * 0.3, 2.5);
          desLook.set(monX, 3.85, monZ);
        } else if (activeMode === "open") {
          desPos.set(monX, 2.25, -14.5);
          desLook.set(roadX(-26), 2.1, -26);
        } else {
          desPos.set(monX + (wide ? 1.15 : 0.4) + ptr.x, 2.75 + ptr.y * 0.38, wide ? 8.7 : 10.4);
          desLook.set(monX + (wide ? 1.4 : -0.3), wide ? 2.35 : 1.65, monZ + 0.5);
        }

        var lam = activeMode === "open" ? 2.4 : 3.5;
        camPos.lerp(desPos, 1 - Math.exp(-lam * dt));
        camLook.lerp(desLook, 1 - Math.exp(-lam * dt));
        camera.position.copy(camPos);
        camera.lookAt(camLook);
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      }
      rafId = requestAnimationFrame(tick);

      cleanup = function () {
        cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", onResize);
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) { if (Array.isArray(o.material)) o.material.forEach(function (m) { m.dispose(); }); else o.material.dispose(); }
        });
        renderer.dispose();
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    }).catch(function () {
      if (alive && host.isConnected) cleanup = mount2DFallback(host);
    });

    return function () {
      alive = false;
      if (cleanup) { cleanup(); cleanup = null; }
    };
  }

  /* ---------- Alur Interaksi ---------- */
  function enterChoose() {
    if (!overlay || mode !== "intro") return;
    mode = "choose";
    overlay.classList.add("brand", "choose");
    if (overlay.__setSceneMode) overlay.__setSceneMode("choose");
  }
  function masukLogin() {
    if (!overlay || (mode !== "choose" && mode !== "donasi")) return;
    mode = "busy";
    overlay.classList.remove("choose", "donasi");
    overlay.classList.add("open");
    if (overlay.__setSceneMode) overlay.__setSceneMode("open");
    later(keLogin, reduce ? 100 : 920);
  }
  function pilihDonasi() {
    if (!overlay || mode !== "choose") return;
    mode = "donasi";
    overlay.classList.remove("choose");
    overlay.classList.add("donasi");
    if (overlay.__setSceneMode) overlay.__setSceneMode("donasi");
  }
  function keLogin() {
    if (!overlay) return;
    overlay.classList.add("out");
    later(function () {
      clearTimers();
      if (cleanupScene) { cleanupScene(); cleanupScene = null; }
      if (themeObs) { try { themeObs.disconnect(); } catch (e) {} themeObs = null; }
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      overlay = null; mode = "intro";
      try {
        var card = document.querySelector("#loginScreen .login-card");
        if (card) { card.classList.remove("is-entering"); void card.offsetWidth; card.classList.add("is-entering"); }
      } catch (e) {}
    }, 440);
  }
  function kembaliKePersimpangan() {
    if (!overlay || mode !== "donasi") return;
    overlay.classList.remove("donasi");
    mode = "choose";
    overlay.classList.add("choose");
    if (overlay.__setSceneMode) overlay.__setSceneMode("choose");
  }
  function salin(btn) {
    var done = function () { btn.textContent = "Tersalin"; setTimeout(function () { btn.textContent = "Salin"; }, 1800); };
    function fallbackCopy() {
      try {
        var ta = document.createElement("textarea"); ta.value = KITABISA_URL; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta);
        ta.select(); document.execCommand("copy"); document.body.removeChild(ta); done();
      } catch (e) {}
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(KITABISA_URL).then(done, fallbackCopy); return; } } catch (e) {}
    fallbackCopy();
  }

  function startSplash(force) {
    if (shown && !force) return;
    if (cleanupScene) { cleanupScene(); cleanupScene = null; }
    if (overlay) { clearTimers(); if (overlay.parentNode) overlay.parentNode.removeChild(overlay); overlay = null; }
    shown = true; mode = "intro";
    try {
      overlay = document.createElement("div");
      overlay.id = "ysOverlay";
      syncThemeClass();
      if (window.MutationObserver) {
        if (themeObs) themeObs.disconnect();
        themeObs = new MutationObserver(syncThemeClass);
        themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
      }
      var teks = KITABISA_URL.replace(/^https?:\/\//i, "").replace(/\/$/, "");
      var HREF = KITABISA_URL.replace(/&/g, "&amp;");
      overlay.innerHTML =
        '<div id="ys3dHost" aria-hidden="true"></div>' +
        '<div class="ys-scrim" aria-hidden="true"></div>' +
        '<button type="button" class="ys-skip">Lewati &rsaquo;</button>' +
        '<div class="ys-shell">' +
          '<header class="ys-hero">' +
            '<div class="ys-wordmark"><b>YAS<i>SA</i></b><span>Yayasan Salam Satu Aspal</span></div>' +
            '<h1 class="ys-headline">Satu aspal, <em>satu harapan.</em></h1>' +
          '</header>' +
          '<section class="ys-gateway" aria-label="Pilihan Masuk YASSA">' +
            '<div class="ys-actions">' +
              '<button type="button" class="ys-act donasi" data-ys="donasi"><span class="ys-act-left"><span class="ys-act-ico">' + HEART_ICO + '</span><span class="ys-act-label">Donasi Anak Yatim</span></span>' + CHEVRON_ICO + '</button>' +
              '<button type="button" class="ys-act login" data-ys="login"><span class="ys-act-left"><span class="ys-act-ico">' + SHIELD_ICO + '</span><span class="ys-act-label">Masuk Pengurus</span></span>' + CHEVRON_ICO + '</button>' +
            '</div>' +
          '</section>' +
        '</div>' +
        '<div class="ys-bloom"></div>' +
        '<div class="ys-backdrop" data-ys="kembali" aria-hidden="true"></div>' +
        '<div class="ys-sheet" role="dialog" aria-label="Donasi lewat Kitabisa">' +
          '<div class="ys-sheet-kicker">Yayasan Salam Satu Aspal · Kitabisa</div>' +
          '<h2>Salurkan kebaikanmu</h2>' +
          '<p>Donasimu untuk anak yatim, yatim piatu, dan saudara disabilitas disalurkan resmi lewat Kitabisa.</p>' +
          '<div class="ys-link"><a href="' + HREF + '" target="_blank" rel="noopener noreferrer">' + teks + '</a><button type="button" data-ys="salin">Salin</button></div>' +
          '<a class="ys-btn p" href="' + HREF + '" target="_blank" rel="noopener noreferrer">Buka Halaman Kitabisa</a>' +
          '<button type="button" class="ys-btn g" data-ys="keLogin">Lanjut ke Login Portal</button>' +
          '<button type="button" class="ys-btn o" data-ys="kembali">Kembali</button>' +
        '</div>';
      document.body.appendChild(overlay);
      var hostEl = overlay.querySelector("#ys3dHost");
      if (hostEl) cleanupScene = init3DScene(hostEl);

      overlay.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("[data-ys],.ys-skip") : null;
        if (!t) return;
        if (t.classList.contains("ys-skip")) { enterChoose(); return; }
        var k = t.getAttribute("data-ys");
        if (k === "donasi") pilihDonasi();
        else if (k === "login" || k === "keLogin") masukLogin();
        else if (k === "salin") salin(t);
        else if (k === "kembali") kembaliKePersimpangan();
      });
      if (reduce) { enterChoose(); return; }
      later(function () { if (overlay && mode === "intro") overlay.classList.add("brand"); }, 100);
      later(enterChoose, 600);
    } catch (err) {
      try { if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); } catch (e2) {}
      overlay = null;
    }
  }

  /* ---------- Layar Loading Presisi ("Sedang masuk...") ---------- */
  var truck = null, hideT = 0;
  function ensureTruck() {
    if (truck) return truck;
    truck = document.createElement("div");
    truck.id = "ysTruck";
    truck.setAttribute("role", "status");
    truck.setAttribute("aria-live", "polite");
    truck.innerHTML = '<div class="yt-orbit">' + ORBIT_SVG + '</div><div id="ysTruckText">Sedang masuk...</div>';
    document.body.appendChild(truck);
    return truck;
  }
  function showTruck(text) {
    try {
      var t = ensureTruck(); clearTimeout(hideT);
      document.getElementById("ysTruckText").textContent = text || "Sedang masuk...";
      t.classList.add("on"); void t.offsetWidth; t.classList.add("vis");
    } catch (e) {}
  }
  function hideTruck(berhasil) {
    try {
      if (!truck) return; clearTimeout(hideT);
      hideT = setTimeout(function () {
        truck.classList.remove("vis");
        setTimeout(function () { truck.classList.remove("on"); }, 300);
      }, berhasil ? 650 : 80);
    } catch (e) {}
  }
  function sudahMasuk() {
    var l = document.getElementById("loginScreen");
    return !!l && l.style.display === "none";
  }

  function bungkus(nama, bikin) {
    var o = window[nama];
    if (typeof o !== "function" || o.__ys) return;
    var f = bikin(o); f.__ys = true; window[nama] = f;
  }
  function pasang() {
    bungkus("showLoginScreen", function (o) { return function () { var r = o.apply(this, arguments); startSplash(); return r; }; });
    bungkus("setLoginBtnLoading_", function (o) { return function (btn, text) { var r = o.apply(this, arguments); showTruck(text); return r; }; });
    bungkus("resetLoginBtn_", function (o) { return function () { var r = o.apply(this, arguments); hideTruck(sudahMasuk()); return r; }; });
    bungkus("setGoogleLoginLoading", function (o) { return function (on) { var r = o.apply(this, arguments); if (on) showTruck("Masuk dengan Google..."); else hideTruck(sudahMasuk()); return r; }; });
  }
  pasang();

  window.YASSA_REPLAY_INTRO = function () { startSplash(true); };

  try {
    var tok = localStorage.getItem("yassa_token"), usr = localStorage.getItem("yassa_user");
    if (!tok || !usr) startSplash();
  } catch (e) {}
})();
