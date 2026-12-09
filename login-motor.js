/* YASSA – Intro login 3D WebGL "Gerbang Harapan Satu Aspal" (Three.js ESM + Fallback Otomatis).
   Menampilkan diorama 3D interaktif yang responsif untuk layar HP maupun desktop:
   jalan aspal berliku dengan marka emas & lampu taman, gerbang lengkung arsitektural,
   monumen hati emas yang berayun menghadap ke depan, motor kurir kemanusiaan, dan lentera harapan.
   - Ketuk monumen 3D atau "Donasi Anak Yatim" -> kamera mendekat ke hati emas + sheet Kitabisa
   - Klik "Masuk Pengurus" -> kamera meluncur menembus gerbang 3D ke form #loginScreen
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
  --ys-bg:#091221;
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
  background:linear-gradient(180deg,rgba(6,11,20,.55) 0%,rgba(6,11,20,0) 28%,rgba(6,11,20,0) 72%,rgba(6,11,20,.72) 100%);
}
#ysOverlay.light .ys-scrim{
  background:linear-gradient(180deg,rgba(240,234,222,.52) 0%,rgba(240,234,222,0) 28%,rgba(240,234,222,0) 70%,rgba(240,234,222,.68) 100%);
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
  position:relative;z-index:3;min-height:100%;max-width:1152px;margin:0 auto;box-sizing:border-box;
  display:flex;flex-direction:column;justify-content:space-between;gap:20px;
  padding:calc(52px + env(safe-area-inset-top,0px)) 20px calc(24px + env(safe-area-inset-bottom,0px));
  transition:opacity .45s ease,transform .75s cubic-bezier(.16,1,.3,1);
}
#ysOverlay.open .ys-shell,#ysOverlay.donasi .ys-shell{opacity:0;transform:scale(1.02);pointer-events:none}

.ys-hero{max-width:460px}
.ys-wordmark{display:flex;align-items:baseline;gap:10px;opacity:0;transform:translateY(10px);transition:opacity .55s ease,transform .55s ease}
.ys-wordmark b{font-size:20px;font-weight:800;letter-spacing:-.02em}
.ys-wordmark b i{font-style:normal;color:var(--ys-accent)}
.ys-wordmark span{font-size:12.5px;font-weight:600;color:var(--ys-muted)}
.ys-headline{
  margin:8px 0 0;font-family:'Fraunces',Georgia,serif;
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
  .ys-scrim{background:linear-gradient(90deg,rgba(6,11,20,.68) 0%,rgba(6,11,20,.12) 46%,rgba(6,11,20,.28) 100%)}
  #ysOverlay.light .ys-scrim{background:linear-gradient(90deg,rgba(240,234,222,.68) 0%,rgba(240,234,222,.12) 45%,rgba(240,234,222,.24) 100%)}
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
    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      var cx = w * 0.5, cy = h * 0.42;
      var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(w, h) * 0.45);
      g.addColorStop(0, "rgba(255,194,14,.28)");
      g.addColorStop(0.5, "rgba(11,122,75,.12)");
      g.addColorStop(1, "rgba(6,11,20,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,194,14,.25)";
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

  /* ---------- Adegan 3D WebGL Penuh (Three.js ESM) ---------- */
  function init3DScene(host) {
    var alive = true, cleanup = null;
    var activeMode = "intro", activeTheme = isLight() ? "light" : "dark", activeLite = isLite() || reduce;
    var donateBoost = 0;

    overlay.__syncTheme = function (th, lt) { activeTheme = th; activeLite = lt; };
    overlay.__setSceneMode = function (m) {
      activeMode = m;
      if (m === "donasi") donateBoost = 1.25;
    };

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
      var asp = w / Math.max(h, 1);
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = activeTheme === "light" ? 1.18 : 1.14;
      host.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      var nightBg = new THREE.Color(0x091221), dayBg = new THREE.Color(0xECE6D8);
      var bgCol = (activeTheme === "light" ? dayBg : nightBg).clone();
      scene.background = bgCol;
      var fog = new THREE.FogExp2(bgCol.getHex(), activeTheme === "light" ? 0.0135 : 0.0165);
      scene.fog = fog;

      /* Procedural Studio PMREM Environment tanpa butuh file addon terpisah */
      var pmrem = new THREE.PMREMGenerator(renderer);
      var envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x1f2d42);
      var envDome = new THREE.Mesh(
        new THREE.SphereGeometry(20, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0x3b5882, side: THREE.BackSide })
      );
      var envWarmLight = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 8),
        new THREE.MeshBasicMaterial({ color: 0xffdf9e, side: THREE.DoubleSide })
      );
      envWarmLight.position.set(8, 9, 8);
      envWarmLight.lookAt(0, 0, 0);
      var envCoolLight = new THREE.Mesh(
        new THREE.PlaneGeometry(16, 8),
        new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })
      );
      envCoolLight.position.set(-9, 6, -8);
      envCoolLight.lookAt(0, 0, 0);
      envScene.add(envDome, envWarmLight, envCoolLight);
      var envRT = pmrem.fromScene(envScene, 0.05);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.72;
      envDome.geometry.dispose(); envDome.material.dispose();
      envWarmLight.geometry.dispose(); envWarmLight.material.dispose();
      envCoolLight.geometry.dispose(); envCoolLight.material.dispose();
      pmrem.dispose();

      var initFov = THREE.MathUtils.clamp(46 + (1 - Math.min(asp, 1)) * 22, 46, 58);
      var camera = new THREE.PerspectiveCamera(initFov, asp, 0.1, 180);
      camera.position.set(1.2, 2.5, 18);

      var hemi = new THREE.HemisphereLight(0x6b93d6, 0x162234, activeTheme === "light" ? 1.05 : 0.92);
      var key = new THREE.DirectionalLight(0xffe4ad, activeTheme === "light" ? 2.1 : 1.4);
      key.position.set(14, 18, 12);
      var rim = new THREE.DirectionalLight(0x34d399, 0.95);
      rim.position.set(-12, 7, -14);
      scene.add(hemi, key, rim);

      function roadX(z) { return Math.sin(z * 0.065) * 1.8; }

      /* Sprite Halo Senja di Horizon */
      var sc = document.createElement("canvas"); sc.width = sc.height = 64;
      var sctx = sc.getContext("2d");
      var sg = sctx.createRadialGradient(32, 32, 1, 32, 32, 30);
      sg.addColorStop(0, "rgba(255,255,255,1)");
      sg.addColorStop(0.35, "rgba(255,232,168,0.68)");
      sg.addColorStop(1, "rgba(255,255,255,0)");
      sctx.fillStyle = sg; sctx.fillRect(0, 0, 64, 64);
      var sparkTex = new THREE.CanvasTexture(sc);
      sparkTex.colorSpace = THREE.SRGBColorSpace;

      var horizonMat = new THREE.SpriteMaterial({
        map: sparkTex, color: 0xffb347, transparent: true, opacity: 0.38,
        depthWrite: false, blending: THREE.AdditiveBlending
      });
      var horizonSprite = new THREE.Sprite(horizonMat);
      horizonSprite.position.set(roadX(-34), 4.4, -34);
      horizonSprite.scale.set(42, 22, 1);
      scene.add(horizonSprite);

      /* Medan & Jalan Aspal Berliku + Trotoar + Marka Emas */
      var groundMat = new THREE.MeshStandardMaterial({ color: 0x132032, roughness: 0.92, metalness: 0.04 });
      var ground = new THREE.Mesh(new THREE.PlaneGeometry(170, 170), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.04;
      scene.add(ground);

      var roadMat = new THREE.MeshStandardMaterial({ color: 0x263142, roughness: 0.34, metalness: 0.2 });
      var curbMat = new THREE.MeshStandardMaterial({ color: 0x4c5a6e, roughness: 0.68, metalness: 0.12 });
      function buildRibbon(halfW, offX, hy, mat) {
        var verts = [], idx = [], segs = 84;
        for (var i = 0; i <= segs; i++) {
          var z = THREE.MathUtils.lerp(34, -64, i / segs), rx = roadX(z) + offX;
          verts.push(rx - halfW, hy, z, rx + halfW, hy, z);
          if (i < segs) { var a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
        }
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
        g.setIndex(idx); g.computeVertexNormals();
        return new THREE.Mesh(g, mat);
      }
      scene.add(buildRibbon(2.3, 0, 0.02, roadMat));
      scene.add(buildRibbon(0.14, -2.44, 0.08, curbMat));
      scene.add(buildRibbon(0.14, 2.44, 0.08, curbMat));

      var dummy = new THREE.Object3D();
      var dashCount = 38;
      var dashes = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.11, 0.025, 0.9),
        new THREE.MeshStandardMaterial({ color: 0xFFC20E, emissive: 0xF59E0B, emissiveIntensity: 1.4, roughness: 0.25 }),
        dashCount
      );
      for (var dIdx = 0; dIdx < dashCount; dIdx++) {
        var dz = THREE.MathUtils.lerp(28, -60, dIdx / (dashCount - 1)), dx = roadX(dz);
        dummy.position.set(dx, 0.035, dz);
        dummy.rotation.set(0, Math.atan2(roadX(dz - 0.5) - dx, -0.5), 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        dashes.setMatrixAt(dIdx, dummy.matrix);
      }
      dashes.instanceMatrix.needsUpdate = true;
      dashes.computeBoundingSphere();
      scene.add(dashes);

      /* Lampu Bollard Pinggir Jalan */
      var bolCount = 18;
      var bolPosts = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.65, 10),
        new THREE.MeshStandardMaterial({ color: 0x2a3648, roughness: 0.45, metalness: 0.55 }),
        bolCount
      );
      var bolCaps = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.12, 10),
        new THREE.MeshStandardMaterial({ color: 0xfff0c2, emissive: 0xffbe2e, emissiveIntensity: 2.0 }),
        bolCount
      );
      for (var bIdx = 0; bIdx < bolCount; bIdx++) {
        var side = bIdx % 2 === 0 ? -1 : 1;
        var bz = THREE.MathUtils.lerp(16, -42, Math.floor(bIdx / 2) / (bolCount / 2 - 1));
        var bx = roadX(bz) + side * 2.85;
        dummy.position.set(bx, 0.32, bz); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
        bolPosts.setMatrixAt(bIdx, dummy.matrix);
        dummy.position.set(bx, 0.68, bz); dummy.updateMatrix();
        bolCaps.setMatrixAt(bIdx, dummy.matrix);
      }
      bolPosts.instanceMatrix.needsUpdate = true; bolCaps.instanceMatrix.needsUpdate = true;
      scene.add(bolPosts, bolCaps);

      /* Gerbang Plaza YASSA + Monumen Hati Emas */
      var monZ = -3.8, monX = roadX(monZ);
      var monument = new THREE.Group();
      monument.position.set(monX, 0, monZ);
      scene.add(monument);

      var stoneMat = new THREE.MeshStandardMaterial({ color: 0x2b384b, roughness: 0.68, metalness: 0.12 });
      var brassMat = new THREE.MeshStandardMaterial({ color: 0xF6C232, roughness: 0.24, metalness: 0.84, emissive: 0x573700, emissiveIntensity: 0.38 });
      var archMat = new THREE.MeshPhysicalMaterial({ color: 0x10945C, emissive: 0x052e1c, emissiveIntensity: 0.45, roughness: 0.24, metalness: 0.32, clearcoat: 0.85 });
      var ribGlowMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x10b981, emissiveIntensity: 1.4, roughness: 0.22 });

      var p1 = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 0.2, 40), stoneMat); p1.position.y = 0.1; monument.add(p1);
      var p2 = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.8, 0.16, 40), stoneMat); p2.position.y = 0.26; monument.add(p2);
      var brassInlay = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.055, 12, 64), brassMat);
      brassInlay.rotation.x = Math.PI / 2; brassInlay.position.y = 0.34; monument.add(brassInlay);

      var archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.0, 0.2, 0), new THREE.Vector3(-3.5, 3.6, 0),
        new THREE.Vector3(0, 6.25, 0), new THREE.Vector3(3.5, 3.6, 0), new THREE.Vector3(4.0, 0.2, 0)
      ]);
      var mainArch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 48, 0.23, 14, false), archMat);
      monument.add(mainArch);
      var innerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.7, 0.2, 0), new THREE.Vector3(-3.2, 3.45, 0),
        new THREE.Vector3(0, 5.9, 0), new THREE.Vector3(3.2, 3.45, 0), new THREE.Vector3(3.7, 0.2, 0)
      ]);
      monument.add(new THREE.Mesh(new THREE.TubeGeometry(innerCurve, 44, 0.055, 10, false), ribGlowMat));
      var crossArch = mainArch.clone(); crossArch.rotation.y = Math.PI * 0.28; crossArch.scale.set(0.95, 0.94, 0.95);
      monument.add(crossArch);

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
      var heart = new THREE.Mesh(hGeo, new THREE.MeshPhysicalMaterial({ color: 0xFFC20E, emissive: 0xD97706, emissiveIntensity: 0.9, roughness: 0.18, metalness: 0.78, clearcoat: 1.0 }));
      heart.position.y = 4.1; heart.scale.setScalar(0.84); monument.add(heart);

      var outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.045, 12, 56), brassMat);
      outerRing.position.y = 4.1; outerRing.rotation.x = Math.PI * 0.16; monument.add(outerRing);
      var innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.035, 12, 48), ribGlowMat);
      innerRing.position.y = 4.1; innerRing.rotation.y = Math.PI * 0.35; monument.add(innerRing);

      var beacon = new THREE.PointLight(0xffbe3b, 15, 24, 1.5);
      beacon.position.set(monX, 4.1, monZ + 0.6);
      scene.add(beacon);

      /* Motor Kurir Kemanusiaan YASSA */
      var moto = new THREE.Group();
      var tireMat = new THREE.MeshStandardMaterial({ color: 0x171c24, roughness: 0.85 });
      var alloyMat = new THREE.MeshStandardMaterial({ color: 0xa6b2c4, roughness: 0.28, metalness: 0.86 });
      var greenBody = new THREE.MeshPhysicalMaterial({ color: 0x10945C, roughness: 0.22, metalness: 0.32, clearcoat: 1.0 });
      var boxAmber = new THREE.MeshPhysicalMaterial({ color: 0xF59E0B, roughness: 0.28, metalness: 0.18, clearcoat: 0.65 });
      [0.75, -0.75].forEach(function (wz) {
        var wh = new THREE.Group(); wh.position.set(0, 0.34, wz);
        var tr = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.085, 12, 28), tireMat); tr.rotation.y = Math.PI / 2;
        var rm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.11, 18), alloyMat); rm.rotation.z = Math.PI / 2;
        wh.add(tr, rm); moto.add(wh);
      });
      var eng = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.56), alloyMat); eng.position.set(0, 0.42, 0.02); moto.add(eng);
      var tnk = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.66), greenBody); tnk.position.set(0, 0.72, 0.22); tnk.rotation.x = 0.08; moto.add(tnk);
      var seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.54), tireMat); seat.position.set(0, 0.69, -0.22); moto.add(seat);
      var cowl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.32), greenBody); cowl.position.set(0, 0.88, 0.58); cowl.rotation.x = 0.28; moto.add(cowl);
      var hl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd166, emissiveIntensity: 2.4 }));
      hl.rotation.x = Math.PI / 2; hl.position.set(0, 0.85, 0.74); moto.add(hl);
      var cBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.44), boxAmber); cBox.position.set(0, 0.94, -0.72); moto.add(cBox);
      var cLid = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.47), greenBody); cLid.position.set(0, 1.14, -0.72); moto.add(cLid);
      moto.position.set(monX - 2.35, 0.03, 2.35);
      moto.rotation.y = Math.PI * 0.76;
      scene.add(moto);

      /* Lentera Bola Halus Instanced */
      var lCount = 46;
      var lanterns = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.075, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.86 }),
        lCount
      );
      var lData = [];
      for (var k = 0; k < lCount; k++) {
        var ang = (k / lCount) * Math.PI * 6, rad = 2.6 + (k % 6) * 1.6;
        lData.push({ x: monX + Math.cos(ang) * rad, z: monZ - 2.0 + Math.sin(ang) * rad * 0.65, p: (k * 0.37) % 1, s: 0.035 + (k % 4) * 0.009 });
        lanterns.setColorAt(k, new THREE.Color(k % 4 === 0 ? 0x34d399 : 0xffc20e));
      }
      if (lanterns.instanceColor) lanterns.instanceColor.needsUpdate = true;
      scene.add(lanterns);

      var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
      function onMove(e) {
        ptr.tx = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
        ptr.ty = THREE.MathUtils.clamp(-(e.clientY / window.innerHeight) * 2 + 1, -1, 1);
      }
      function onResize() {
        var nw = host.clientWidth || window.innerWidth, nh = host.clientHeight || window.innerHeight;
        var na = nw / Math.max(nh, 1);
        camera.aspect = na;
        camera.fov = THREE.MathUtils.clamp(46 + (1 - Math.min(na, 1)) * 22, 46, 58);
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("resize", onResize);

      var camPos = camera.position.clone(), camLook = new THREE.Vector3(monX, 1.8, monZ);
      var desPos = new THREE.Vector3(), desLook = new THREE.Vector3(), last = performance.now(), animT = 0, rafId = 0, tLerp = activeTheme === "light" ? 1 : 0;

      function tick() {
        if (!alive) return;
        var now = performance.now(), dt = Math.min((now - last) / 1000, 0.08); last = now;
        var mRate = activeLite ? 0.15 : 1;
        animT += dt * mRate;
        donateBoost = Math.max(0, donateBoost - dt * 0.7);

        tLerp = THREE.MathUtils.damp(tLerp, activeTheme === "light" ? 1 : 0, 4.5, dt);
        bgCol.copy(nightBg).lerp(dayBg, tLerp);
        fog.color.copy(bgCol);
        fog.density = THREE.MathUtils.lerp(0.0165, 0.0135, tLerp);
        groundMat.color.setHex(0x132032).lerp(new THREE.Color(0xcfd6c4), tLerp);
        hemi.intensity = THREE.MathUtils.lerp(0.92, 1.05, tLerp);
        key.intensity = THREE.MathUtils.lerp(1.4, 2.15, tLerp);
        horizonMat.opacity = THREE.MathUtils.lerp(0.36, 0.55, tLerp);
        beacon.intensity = THREE.MathUtils.lerp(15, 7.5, tLerp) + donateBoost * 16;

        /* Hati emas selalu menghadap kamera dan berayun lembut */
        heart.rotation.y = Math.sin(animT * 0.85) * 0.36;
        heart.position.y = 4.1 + Math.sin(animT * 1.4) * 0.14;
        outerRing.rotation.y = animT * 0.35;
        innerRing.rotation.x = -animT * 0.48;

        for (var j = 0; j < lCount; j++) {
          var d = lData[j];
          d.p = (d.p + d.s * (1 + donateBoost * 2.5) * dt * mRate) % 1;
          dummy.position.set(d.x + Math.sin(animT * 0.8 + j) * 0.35, 0.6 + d.p * 9.2, d.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(0.7 * Math.max(0.18, Math.sin(d.p * Math.PI)));
          dummy.updateMatrix();
          lanterns.setMatrixAt(j, dummy.matrix);
        }
        lanterns.instanceMatrix.needsUpdate = true;

        ptr.x = THREE.MathUtils.damp(ptr.x, ptr.tx, 4.5, dt);
        ptr.y = THREE.MathUtils.damp(ptr.y, ptr.ty, 4.5, dt);
        var vw = host.clientWidth || window.innerWidth, vh = host.clientHeight || window.innerHeight;
        var curAsp = vw / Math.max(vh, 1);
        var wide = vw >= 860 && curAsp >= 1.05;
        var portZ = curAsp < 0.95 ? THREE.MathUtils.clamp((0.95 - curAsp) * 14.5, 0, 7.6) : 0;

        if (activeMode === "donasi") {
          desPos.set(monX + 0.4 + ptr.x * 0.65, 3.25 + ptr.y * 0.3, 3.2 + portZ * 0.45);
          desLook.set(monX, 3.8, monZ);
        } else if (activeMode === "open") {
          desPos.set(monX, 2.25, -14.5);
          desLook.set(roadX(-26), 2.1, -26);
        } else if (wide) {
          desPos.set(monX + 1.15 + ptr.x, 2.65 + ptr.y * 0.4, 8.7);
          desLook.set(monX + 1.45, 2.35, monZ + 0.6);
        } else {
          desPos.set(monX - 0.15 + ptr.x * 0.65, 3.45 + portZ * 0.12 + ptr.y * 0.3, 10.2 + portZ);
          desLook.set(monX - 0.35, 1.35, monZ + 1.2);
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
        envRT.dispose(); sparkTex.dispose(); renderer.dispose();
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
