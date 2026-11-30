/* YASSA GOPAY – Intro login: motor melaju, persimpangan dua jalur (Donasi / Login), animasi motor kurir + hati saat masuk.
   - Jalur Donasi  -> menampilkan link Kitabisa
   - Jalur Login   -> membuka menu login yang sudah ada
   - Saat tombol Masuk ditekan -> layar mengabur + motor kurir melaju ("Sedang masuk...")
   Matikan: tambahkan ?intro=0 di URL.  Tidak mengubah isi atau cara kerja login. */
(function () {
  try { if (new URLSearchParams(location.search).get("intro") === "0") return; } catch (e) {}

  /* Link kampanye Kitabisa (bisa diganti lewat window.YASSA_KITABISA_URL) */
  var KITABISA_URL = window.YASSA_KITABISA_URL || "https://kitabisa.com/campaign/gojekbantuyatim?utm_source=socialsharing_donor_web_undefined&utm_medium=share_campaign_whatsapp&utm_campaign=share_detail_campaign";
  if (!/^https?:\/\//i.test(KITABISA_URL)) KITABISA_URL = "https://kitabisa.com/";
  KITABISA_URL = KITABISA_URL.replace(/["'<>\s]/g, "");

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var shown = false, overlay = null, raf = 0;

  /* ---------- CSS ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#ysOverlay{--ys-bg:#0e131c;--ys-ink:#fff;--ys-sub:rgba(255,255,255,.72);position:fixed;inset:0;z-index:9000;overflow:hidden;background:var(--ys-bg);color:var(--ys-ink);font-family:'Plus Jakarta Sans',system-ui,sans-serif;transition:opacity .45s ease}" +
    "#ysOverlay.light{--ys-bg:#eef1f5;--ys-ink:#1F2328;--ys-sub:rgba(31,35,40,.7)}" +
    "#ysOverlay.out{opacity:0;pointer-events:none}" +
    "#ysCanvas{position:absolute;inset:0;width:100%;height:100%;display:block;transition:opacity .35s}" +
    "#ysOverlay.flash #ysCanvas{opacity:0}" +
    ".ys-fade{position:absolute;left:0;right:0;pointer-events:none}" +
    ".ys-fade.t{top:0;height:22%;background:linear-gradient(var(--ys-bg),transparent)}" +
    ".ys-fade.b{bottom:0;height:46%;background:linear-gradient(transparent,var(--ys-bg) 62%)}" +
    ".ys-bike{position:absolute;left:50%;width:64px;height:112px;margin-left:-32px;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.35))}" +
    ".ys-bike svg{width:100%;height:100%;display:block;overflow:visible}" +
    ".ys-bike::before{content:'';position:absolute;left:50%;top:-86px;width:120px;height:110px;margin-left:-60px;background:radial-gradient(ellipse at 50% 100%,rgba(255,236,160,.38),transparent 70%);opacity:.9}" +
    "#ysOverlay.light .ys-bike::before{opacity:.25}" +
    ".ys-bike-in{width:100%;height:100%;animation:ysShake .22s linear infinite}" +
    "@keyframes ysShake{0%,100%{transform:translateX(-.7px)}50%{transform:translateX(.7px)}}" +
    ".ys-skip{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:14px;padding:7px 14px;border-radius:99px;border:1px solid rgba(128,128,128,.4);background:rgba(128,128,128,.14);color:inherit;font:inherit;font-size:12px;font-weight:700;cursor:pointer;transition:opacity .3s}" +
    ".ys-foot{position:absolute;left:16px;right:16px;bottom:calc(18px + env(safe-area-inset-bottom,0px));max-width:520px;margin:0 auto;text-align:center}" +
    ".ys-brand b{display:block;font-size:34px;font-weight:900;letter-spacing:-.5px;line-height:1.05;opacity:0;transform:translateY(8px);transition:opacity .8s,transform .8s}" +
    ".ys-brand b i{font-style:normal;color:#22C55E}" +
    ".ys-brand span{display:block;margin-top:6px;font-size:13px;color:var(--ys-sub);opacity:0;transition:opacity .8s .25s}" +
    "#ysOverlay.brand .ys-brand b{opacity:1;transform:none}#ysOverlay.brand .ys-brand span{opacity:1}" +
    ".ys-top{position:absolute;left:16px;right:16px;top:calc(16px + env(safe-area-inset-top,0px));max-width:520px;margin:0 auto;text-align:center;z-index:3}" +
    ".ys-prompt{margin:0 0 8px;text-shadow:0 1px 6px rgba(0,0,0,.55);font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#FFC20E;opacity:0;transition:opacity .4s}" +
    ".ys-choices{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;visibility:hidden;opacity:0;transform:translateY(-18px);transition:opacity .45s,transform .45s}" +
    "#ysOverlay.choose .ys-choices{visibility:visible;opacity:1;transform:none}#ysOverlay.choose .ys-prompt{opacity:1}" +
    "#ysOverlay.turn .ys-choices,#ysOverlay.turn .ys-prompt{opacity:0;transform:translateY(-10px)}" +
    ".ys-sign{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;--sz:min(96px,24vw);padding:0;width:var(--sz);height:var(--sz);border-radius:50%;border:3px solid #fff;outline:2px solid rgba(0,0,0,.25);font:inherit;cursor:pointer;text-align:center;box-shadow:0 10px 22px -10px rgba(0,0,0,.6)}" +
    ".ys-sign:active{transform:scale(.97)}" +
    /* tiang rambu: batang logam + dudukan di dasarnya */
    ".ys-sign{position:relative;overflow:visible}" +
    ".ys-sign::after{content:'';position:absolute;left:50%;top:calc(100% + 3px);width:calc(var(--sz)*.104);height:calc(var(--sz)*.46);margin-left:calc(var(--sz)*-.052);border-radius:0 0 3px 3px;background:linear-gradient(90deg,#6b7482,#e8ecf2 45%,#7b8493);box-shadow:0 0 0 1px rgba(0,0,0,.35),0 6px 10px -2px rgba(0,0,0,.5);pointer-events:none}" +
    ".ys-sign::before{content:'';position:absolute;left:50%;top:calc(100% + var(--sz)*.448);width:calc(var(--sz)*.31);height:calc(var(--sz)*.094);margin-left:calc(var(--sz)*-.155);border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#5b6472,#2b313c);box-shadow:0 3px 6px rgba(0,0,0,.55);pointer-events:none}" +
    ".ys-sign svg{width:calc(var(--sz)*.333);height:calc(var(--sz)*.333);flex-shrink:0}" +
    ".ys-sign b{font-size:calc(var(--sz)*.135);font-weight:800;line-height:1.1}" +
    ".ys-sign.donasi{background:#FFC20E;color:#1F2328}.ys-sign.login{background:#0B7A4B;color:#fff}" +
    /* lembar donasi */
    ".ys-sheet{position:absolute;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;padding:20px 18px calc(22px + env(safe-area-inset-bottom,0px));border-radius:22px 22px 0 0;background:#161d2b;color:#fff;border-top:1px solid rgba(255,255,255,.14);box-shadow:0 -14px 40px rgba(0,0,0,.5);transform:translateY(105%);transition:transform .55s cubic-bezier(.2,.9,.25,1)}" +
    "#ysOverlay.light .ys-sheet{background:#fff;color:#1F2328}" +
    "#ysOverlay.donasi .ys-sheet{transform:none}" +
    ".ys-sheet::before{content:'';display:block;height:4px;margin:-8px 0 14px;background:repeating-linear-gradient(90deg,#FFC20E 0 14px,transparent 14px 24px);opacity:.9}" +
    ".ys-sheet h2{margin:0 0 6px;font-size:19px;font-weight:800}" +
    ".ys-sheet p{margin:0 0 14px;font-size:13px;line-height:1.5;opacity:.82}" +
    ".ys-link{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;border:1px dashed rgba(255,194,14,.7);background:rgba(255,194,14,.08);margin-bottom:12px}" +
    ".ys-link a{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:inherit;font-size:13px;font-weight:700;text-decoration:underline}" +
    ".ys-link button{flex-shrink:0;padding:6px 12px;border-radius:99px;border:1px solid rgba(128,128,128,.5);background:transparent;color:inherit;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer}" +
    ".ys-btn{display:block;width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:none;font:inherit;font-size:14px;font-weight:800;cursor:pointer;text-align:center;text-decoration:none;margin-top:8px}" +
    ".ys-btn.p{background:#FFC20E;color:#1F2328}.ys-btn.g{background:#0B7A4B;color:#fff}.ys-btn.o{background:transparent;color:inherit;border:1px solid rgba(128,128,128,.45);font-weight:700}" +
    /* motor kurir + hati (layar "Sedang masuk...") */
    "#ysTruck{position:fixed;inset:0;z-index:9100;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:rgba(8,12,20,.55);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;font-family:'Plus Jakarta Sans',system-ui,sans-serif;opacity:0;transition:opacity .3s}" +
    "html[data-theme=light] #ysTruck{background:rgba(255,255,255,.62);color:#1F2328}" +
    "#ysTruck.on{display:flex}#ysTruck.vis{opacity:1}" +
    ".yt-scene{position:relative;width:240px;height:130px;overflow:hidden}" +
    ".yt-road{position:absolute;left:0;right:0;bottom:14px;height:4px;background:repeating-linear-gradient(90deg,#FFC20E 0 22px,transparent 22px 40px);background-size:40px 4px;animation:ytRoad .5s linear infinite}" +
    "@keyframes ytRoad{to{background-position:-40px 0}}" +
    ".yt-motor{position:absolute;left:34px;bottom:20px;width:170px;height:92px;animation:ytBounce .42s ease-in-out infinite}" +
    "@keyframes ytBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}" +
    ".yt-wheel{transform-box:fill-box;transform-origin:center;animation:ytSpin .45s linear infinite}" +
    "@keyframes ytSpin{to{transform:rotate(360deg)}}" +
    ".yt-line{position:absolute;height:3px;border-radius:2px;background:currentColor;opacity:.5;animation:ytSpeed .6s linear infinite}" +
    ".yt-line:nth-child(2){top:46px;left:6px;width:34px}.yt-line:nth-child(3){top:62px;left:0;width:48px;animation-delay:.2s}.yt-line:nth-child(4){top:78px;left:10px;width:28px;animation-delay:.4s}" +
    "@keyframes ytSpeed{0%{transform:translateX(24px);opacity:0}30%{opacity:.55}100%{transform:translateX(-26px);opacity:0}}" +
    ".yt-heart{position:absolute;left:44px;top:2px;width:30px;height:30px;animation:ytHeart 1.2s ease-in-out infinite}" +
    "@keyframes ytHeart{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-5px) scale(1.14)}}" +
    "#ysTruckText{font-size:14px;font-weight:700;letter-spacing:.02em;text-align:center;padding:0 24px}" +
    "@media (prefers-reduced-motion:reduce){.ys-bike-in,.yt-road,.yt-motor,.yt-wheel,.yt-line,.yt-heart{animation:none!important}}";
  document.head.appendChild(css);

  /* ---------- Jalur (data jalan) ---------- */
  var STEP = 4, PRE = 420, S_F = PRE + 2500, S_STOP = S_F - 120, RW = 78;
  function sm(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  var KEYS = [[0, 0], [PRE + 520, 0], [PRE + 840, 0.62], [PRE + 1180, 0.62], [PRE + 1540, -0.55], [PRE + 1880, -0.55], [PRE + 2200, 0], [S_F + 60, 0]];
  function hMain(s) {
    for (var i = 0; i < KEYS.length - 1; i++) {
      if (s <= KEYS[i + 1][0]) { var a = KEYS[i], b = KEYS[i + 1]; return a[1] + (b[1] - a[1]) * sm((s - a[0]) / (b[0] - a[0])); }
    }
    return 0;
  }
  function build(hf, len, x, y) {
    var n = Math.ceil(len / STEP), X = new Array(n + 1), Y = new Array(n + 1), H = new Array(n + 1);
    for (var i = 0; i <= n; i++) {
      var h = hf(i * STEP); X[i] = x; Y[i] = y; H[i] = h;
      x += Math.sin(h) * STEP; y -= Math.cos(h) * STEP;
    }
    return { x: X, y: Y, h: H, n: n };
  }
  var MAIN = build(hMain, S_F + 24, 0, 0);
  var FORK = { x: MAIN.x[Math.round(S_F / STEP)], y: MAIN.y[Math.round(S_F / STEP)] };
  var BR = {
    L: build(function (d) { return -0.74 * sm(d / 280); }, 1400, FORK.x, FORK.y),
    R: build(function (d) { return 0.74 * sm(d / 280); }, 1400, FORK.x, FORK.y)
  };
  function sample(P, d) {
    var f = Math.max(0, Math.min(P.n - 1, d / STEP)), i = Math.floor(f), t = f - i;
    return { x: P.x[i] + (P.x[i + 1] - P.x[i]) * t, y: P.y[i] + (P.y[i + 1] - P.y[i]) * t, h: P.h[i] + (P.h[i + 1] - P.h[i]) * t };
  }

  /* ---------- SVG ---------- */
  var BIKE_SVG = '<svg viewBox="0 0 80 140" aria-hidden="true">' +
    '<ellipse cx="42" cy="78" rx="24" ry="54" fill="rgba(0,0,0,.28)"/>' +
    '<rect x="36" y="6" width="8" height="30" rx="4" fill="#111"/>' +
    '<rect x="33" y="40" width="14" height="86" rx="7" fill="#1F2328"/>' +
    '<rect x="22" y="98" width="36" height="36" rx="7" fill="#FFC20E" stroke="#1F2328" stroke-width="2.5"/>' +
    '<rect x="22" y="110" width="36" height="7" fill="#0B7A4B"/>' +
    '<path d="M12 42 L68 42" stroke="#1F2328" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="12" cy="42" r="4" fill="#333"/><circle cx="68" cy="42" r="4" fill="#333"/>' +
    '<path d="M24 62 L14 44 M56 62 L66 44" stroke="#16A34A" stroke-width="10" stroke-linecap="round"/>' +
    '<ellipse cx="40" cy="64" rx="22" ry="14" fill="#16A34A" stroke="#0B7A4B" stroke-width="2"/>' +
    '<circle cx="40" cy="64" r="11.5" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>' +
    '<path d="M40 53.5v22" stroke="#FFC20E" stroke-width="3.5"/>' +
    '<circle cx="40" cy="9" r="3.2" fill="#FFE27A"/></svg>';
  var HEART = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#0B5CAD" stroke="#fff" stroke-width="3"/><path d="M32 47 17 32a8.5 8.5 0 0 1 15-9 8.5 8.5 0 0 1 15 9Z" fill="#fff"/></svg>';
  var ARROW = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 7 54 30H41v26H23V30H10Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>';
  var MOTOR_SVG = '<svg class="yt-motor" viewBox="0 0 170 92" aria-hidden="true">' +
    '<g class="yt-wheel"><circle cx="36" cy="72" r="14" fill="#1F2328"/><circle cx="36" cy="72" r="6" fill="#94A3B8"/><path d="M36 66v12M30 72h12" stroke="#1F2328" stroke-width="2"/></g>' +
    '<g class="yt-wheel"><circle cx="136" cy="72" r="14" fill="#1F2328"/><circle cx="136" cy="72" r="6" fill="#94A3B8"/><path d="M136 66v12M130 72h12" stroke="#1F2328" stroke-width="2"/></g>' +
    '<rect x="2" y="24" width="46" height="32" rx="5" fill="#FFC20E" stroke="#1F2328" stroke-width="3"/>' +
    '<rect x="2" y="36" width="46" height="7" fill="#0B7A4B"/>' +
    '<path d="M46 56H92Q100 56 104 64L106 68H46Z" fill="#0B7A4B" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<rect x="52" y="49" width="34" height="8" rx="4" fill="#1F2328"/>' +
    '<path d="M104 66 118 34" stroke="#0B7A4B" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M124 38 136 72" stroke="#1F2328" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M114 32H130" stroke="#1F2328" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="133" cy="36" r="3.5" fill="#FFE27A"/>' +
    '<path d="M68 50 90 52 96 64" fill="none" stroke="#1F2328" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M66 52 78 26" stroke="#16A34A" stroke-width="13" stroke-linecap="round"/>' +
    '<path d="M78 30 102 38 116 32" fill="none" stroke="#16A34A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="82" cy="14" r="10" fill="#0B7A4B" stroke="#fff" stroke-width="2.5"/>' +
    '<rect x="85" y="9.5" width="10" height="6.5" rx="3" fill="#BAE6FD"/></svg>';
  var LOVE_SVG = '<svg class="yt-heart" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 56 9 33a13 13 0 0 1 23-15 13 13 0 0 1 23 15Z" fill="#EF4444" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>';

  /* ---------- Splash ---------- */
  var cv, ctx, bikeEl, W = 0, H = 0, dpr = 1, light = false;
  var st = { mode: "ride", s: PRE, v: 0, br: null, camH: 0, tilt: 0, last: 0, t0: 0, zoom: 1, by: 0 };
  /* Kamera "mundur": saat motor berhenti di persimpangan, tampilan zoom-out & naik
     supaya percabangan kiri/kanan terlihat di atas dan area bawah bersih untuk teks + tombol. */
  var ZC = 0.66;
  function camTargets() {
    if (st.mode === "ride") return { z: 1, by: H * 0.34 + 56 };
    var foot = overlay && overlay.querySelector(".ys-foot");
    var top = foot ? foot.getBoundingClientRect().top : H * 0.6;
    return { z: ZC, by: Math.max(H * 0.34, top * 0.72) };
  }
  function snapCam() { var t = camTargets(); st.zoom = t.z; st.by = t.by; }

  function isLight() { return document.documentElement.getAttribute("data-theme") === "light"; }

  function posNow() {
    if (st.br && st.s > S_F) return sample(BR[st.br], st.s - S_F);
    return sample(MAIN, Math.min(st.s, S_F));
  }

  function resize() {
    if (!cv || !overlay) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = overlay.clientWidth; H = overlay.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    snapCam();
    draw();
  }

  function path(P, a, b) {
    ctx.beginPath();
    for (var i = a; i <= b; i++) { if (i === a) ctx.moveTo(P.x[i], P.y[i]); else ctx.lineTo(P.x[i], P.y[i]); }
  }
  function borderPass(P, a, b) {
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.setLineDash([]);
    path(P, a, b); ctx.lineWidth = RW + 8; ctx.strokeStyle = light ? "rgba(0,0,0,.12)" : "rgba(255,255,255,.12)"; ctx.stroke();
  }
  function asphaltPass(P, a, b) {
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.setLineDash([]);
    path(P, a, b); ctx.lineWidth = RW; ctx.strokeStyle = "#2a2f39"; ctx.stroke();
  }
  function dashPass(P, a, b) {
    path(P, a, b); ctx.lineCap = "butt"; ctx.lineWidth = 3.5; ctx.strokeStyle = "#FFC20E"; ctx.setLineDash([22, 20]); ctx.stroke(); ctx.setLineDash([]);
  }

  function draw() {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = light ? "#eef1f5" : "#0e131c";
    ctx.fillRect(0, 0, W, H);
    var p = posNow(), bx = W / 2, by = st.by, z = st.zoom;
    ctx.save();
    ctx.translate(bx, by); ctx.scale(z, z); ctx.rotate(-st.camH); ctx.translate(-p.x, -p.y);
    /* kisi jalan kota (tipis, seperti di video) */
    var R = Math.hypot(W, H) / z + 60, G = 170;
    ctx.strokeStyle = light ? "rgba(0,0,0,.075)" : "rgba(255,255,255,.055)";
    ctx.setLineDash([]);
    var k, x, y;
    for (k = Math.floor((p.x - R) / G); k <= Math.ceil((p.x + R) / G); k++) {
      x = k * G + ((Math.abs(k) * 7919) % 41) - 20; ctx.lineWidth = (k % 3 === 0) ? 3 : 1.4;
      ctx.beginPath(); ctx.moveTo(x, p.y - R); ctx.lineTo(x, p.y + R); ctx.stroke();
    }
    for (k = Math.floor((p.y - R) / G); k <= Math.ceil((p.y + R) / G); k++) {
      y = k * G + ((Math.abs(k) * 6151) % 37) - 18; ctx.lineWidth = (k % 3 === 0) ? 3 : 1.4;
      ctx.beginPath(); ctx.moveTo(p.x - R, y); ctx.lineTo(p.x + R, y); ctx.stroke();
    }
    /* jalan utama + dua cabang */
    var cur = Math.round(Math.min(st.s, S_F) / STEP);
    var a = Math.max(0, cur - 320), b = Math.min(MAIN.n, cur + 560);
    var nearFork = st.s > S_F - 1700;
    borderPass(MAIN, a, b);
    if (nearFork) { borderPass(BR.L, 0, BR.L.n); borderPass(BR.R, 0, BR.R.n); }
    asphaltPass(MAIN, a, b);
    if (nearFork) { asphaltPass(BR.L, 0, BR.L.n); asphaltPass(BR.R, 0, BR.R.n); }
    dashPass(MAIN, a, b);
    if (st.s > S_F - 1700) { dashPass(BR.L, 0, BR.L.n); dashPass(BR.R, 0, BR.R.n); }
    ctx.restore();
    bikeEl.style.top = Math.round(st.by - 56) + "px";
    bikeEl.style.transform = "rotate(" + Math.max(-38, Math.min(38, st.tilt * 57.3 * 1.15)).toFixed(2) + "deg) scale(" + (1 - (1 - z) * 0.6).toFixed(3) + ")";
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!st.last) st.last = ts;
    var dt = Math.min(0.05, (ts - st.last) / 1000); st.last = ts;
    var p;
    if (st.mode === "choose") {
      st.v = 0;
    } else if (st.mode === "ride") {
      var rem = S_STOP - st.s;
      var vt = Math.min(430, Math.max(16, Math.sqrt(Math.max(0, 2 * 330 * rem))));
      st.v = Math.min(st.v + 420 * dt, vt);
      st.s += st.v * dt;
      if (rem <= 2 && st.mode === "ride") { st.s = S_STOP; st.v = 0; enterChoose(); }
    } else if (st.mode === "turn") {
      st.v = Math.min(st.v + 520 * dt, 380); st.s += st.v * dt;
    } else if (st.mode === "park") {
      st.v = Math.max(0, st.v - 520 * dt); st.s += st.v * dt;
    }
    p = posNow();
    st.camH += (p.h - st.camH) * (1 - Math.exp(-dt * 4.2));
    st.tilt = p.h - st.camH;
    var ct = camTargets(), ck = 1 - Math.exp(-dt * 3.2);
    st.zoom += (ct.z - st.zoom) * ck; st.by += (ct.by - st.by) * ck;
    draw();
  }

  function enterChoose() {
    st.mode = "choose";
    overlay.classList.add("choose", "brand");
    try {
      var fb = overlay.querySelector(".ys-fade.b"), ft = overlay.querySelector(".ys-foot");
      var tp = overlay.querySelector(".ys-top"), fu = overlay.querySelector(".ys-fade.t");
      if (tp && fu) {
        fu.style.height = Math.round(tp.getBoundingClientRect().bottom + 36) + "px";
        fu.style.background = "linear-gradient(var(--ys-bg) 50%, transparent)";
      }
      if (fb && ft) {
        fb.style.height = Math.round(H - ft.getBoundingClientRect().top + 110) + "px";
        fb.style.background = "linear-gradient(transparent, var(--ys-bg) 40%)";
      }
    } catch (e) {}
    var sk = overlay.querySelector(".ys-skip"); if (sk) { sk.style.opacity = 0; sk.style.pointerEvents = "none"; }
  }

  function pilih(kind) {
    if (st.mode !== "choose") return;
    st.mode = "turn"; st.br = kind === "donasi" ? "L" : "R"; st.v = 40;
    overlay.classList.remove("choose"); overlay.classList.add("turn");
    if (kind === "login") { setTimeout(keLogin, reduce ? 50 : 1350); }
    else { setTimeout(function () { st.mode = "park"; overlay.classList.add("donasi"); }, reduce ? 50 : 1100); }
  }

  function keLogin() {
    overlay.classList.add("out");
    setTimeout(function () {
      cancelAnimationFrame(raf);
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      overlay = null;
      /* munculkan lembar login dengan animasi naik dari bawah (seperti di video) */
      try {
        var card = document.querySelector("#loginScreen .login-card");
        if (card) { card.classList.remove("is-entering"); void card.offsetWidth; card.classList.add("is-entering"); }
      } catch (e) {}
    }, 480);
  }

  function kembaliKePersimpangan() {
    overlay.classList.remove("donasi", "turn");
    overlay.classList.add("flash");
    setTimeout(function () {
      st.br = null; st.s = S_STOP; st.v = 0; st.camH = 0; st.tilt = 0; st.mode = "choose";
      overlay.classList.remove("flash"); overlay.classList.add("choose");
    }, 380);
  }

  function salin(btn) {
    var done = function () { btn.textContent = "Tersalin"; setTimeout(function () { btn.textContent = "Salin"; }, 1800); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(KITABISA_URL).then(done, function () { window.prompt("Salin link:", KITABISA_URL); }); return; }
    } catch (e) {}
    window.prompt("Salin link:", KITABISA_URL);
  }

  function startSplash() {
    if (shown) return;
    shown = true;
    try {
      light = isLight();
      overlay = document.createElement("div");
      overlay.id = "ysOverlay";
      if (light) overlay.classList.add("light");
      var teks = KITABISA_URL.replace(/^https?:\/\//i, "").replace(/\/$/, "");
      var HREF = KITABISA_URL.replace(/&/g, "&amp;");
      overlay.innerHTML =
        '<canvas id="ysCanvas"></canvas><div class="ys-fade t"></div><div class="ys-fade b"></div>' +
        '<div class="ys-bike"><div class="ys-bike-in">' + BIKE_SVG + '</div></div>' +
        '<button type="button" class="ys-skip">Lewati &rsaquo;</button>' +
        '<div class="ys-foot"><div class="ys-brand"><b>YAS<i>SA</i> GOPAY</b><span>Salam Satu Aspal &middot; Yayasan Salam Satu Aspal</span></div></div>' +
        '<div class="ys-top"><div class="ys-prompt">Pilih jalurmu</div>' +
        '<div class="ys-choices">' +
        '<button type="button" class="ys-sign donasi" data-ys="donasi" aria-label="Mulai Donasi (Kitabisa)">' + HEART + '<b>Donasi</b></button>' +
        '<button type="button" class="ys-sign login" data-ys="login" aria-label="Langsung Login">' + ARROW + '<b>Login</b></button>' +
        '</div></div>' +
        '<div class="ys-sheet" role="dialog" aria-label="Donasi lewat Kitabisa"><h2>Salurkan kebaikanmu</h2>' +
        '<p>Donasimu untuk anak yatim, yatim piatu, dan saudara disabilitas disalurkan lewat Kitabisa.</p>' +
        '<div class="ys-link"><a href="' + HREF + '" target="_blank" rel="noopener noreferrer">' + teks + '</a><button type="button" data-ys="salin">Salin</button></div>' +
        '<a class="ys-btn p" href="' + HREF + '" target="_blank" rel="noopener noreferrer">Buka halaman Kitabisa</a>' +
        '<button type="button" class="ys-btn g" data-ys="keLogin">Lanjut ke Login</button>' +
        '<button type="button" class="ys-btn o" data-ys="kembali">Kembali ke persimpangan</button></div>';
      document.body.appendChild(overlay);
      cv = overlay.querySelector("#ysCanvas"); ctx = cv.getContext && cv.getContext("2d");
      bikeEl = overlay.querySelector(".ys-bike");
      if (!ctx) { overlay.parentNode.removeChild(overlay); overlay = null; return; }
      overlay.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("[data-ys],.ys-skip") : null;
        if (!t) return;
        if (t.classList.contains("ys-skip")) { st.s = S_STOP; st.v = 0; st.camH = 0; enterChoose(); return; }
        var k = t.getAttribute("data-ys");
        if (k === "donasi" || k === "login") pilih(k);
        else if (k === "salin") salin(t);
        else if (k === "keLogin") keLogin();
        else if (k === "kembali") kembaliKePersimpangan();
      });
      window.addEventListener("resize", resize);
      resize();
      if (reduce) { st.s = S_STOP; st.camH = 0; enterChoose(); draw(); return; }
      setTimeout(function () { if (overlay && st.mode === "ride") overlay.classList.add("brand"); }, 1300);
      setTimeout(function () { if (overlay && st.mode === "ride") { st.s = S_STOP; st.v = 0; st.camH = 0; enterChoose(); } }, 14000);
      raf = requestAnimationFrame(frame);
    } catch (err) {
      try { if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); } catch (e2) {}
      overlay = null;
    }
  }

  /* ---------- Motor kurir + hati "Sedang masuk..." ---------- */
  var truck = null, hideT = 0;
  function ensureTruck() {
    if (truck) return truck;
    truck = document.createElement("div");
    truck.id = "ysTruck";
    truck.setAttribute("role", "status");
    truck.setAttribute("aria-live", "polite");
    truck.innerHTML = '<div class="yt-scene">' + LOVE_SVG + '<i class="yt-line"></i><i class="yt-line"></i><i class="yt-line"></i>' + MOTOR_SVG + '<div class="yt-road"></div></div><div id="ysTruckText">Sedang masuk...</div>';
    document.body.appendChild(truck);
    return truck;
  }
  function showTruck(text) {
    try {
      var t = ensureTruck(); clearTimeout(hideT);
      document.getElementById("ysTruckText").textContent = text || "Sedang masuk...";
      t.classList.add("on");
      void t.offsetWidth; t.classList.add("vis");
    } catch (e) {}
  }
  function hideTruck(berhasil) {
    try {
      if (!truck) return;
      clearTimeout(hideT);
      hideT = setTimeout(function () {
        truck.classList.remove("vis");
        setTimeout(function () { truck.classList.remove("on"); }, 320);
      }, berhasil ? 700 : 80);
    } catch (e) {}
  }
  function sudahMasuk() {
    var l = document.getElementById("loginScreen");
    return !!l && l.style.display === "none";
  }

  /* ---------- Sambungan ke fungsi login yang sudah ada ---------- */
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

  /* Kalau layar login sudah tampil sebelum file ini dimuat (belum pernah login), mulai intro sekarang */
  try {
    var tok = localStorage.getItem("yassa_token"), usr = localStorage.getItem("yassa_user");
    if (!tok || !usr) startSplash();
  } catch (e) {}
})();
