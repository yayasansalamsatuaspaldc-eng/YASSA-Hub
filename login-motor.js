/* YASSA – Intro login 3D WebGL "Gerbang Harapan Ibu Kota" (Three.js ESM 1:1 Full Scene + Fallback Otomatis).
   Menampilkan diorama 3D penuh di HP & laptop: gedung pencakar langit ibu kota bercahaya, lampu jalan PJU,
   jalan aspal bulevar + jalan silang dengan lalu lintas mobil/bus/motor yang ramai, gerbang lengkung kembar,
   logo YASSA 3D di bawah hati emas, motor kurir, anak-anak berkumpul melingkar di bawah logo, dan donatur ojol
   yang bergantian datang (berulang): turun dari motor, memberi bingkisan/amplop ke anak, lalu duduk.
   - Ketuk "Donasi" -> kamera mendekat ke hati emas + sheet 2 pilihan Kitabisa (Anak Yatim / Rumah Kebaikan)
   - Klik "Masuk Pengurus" -> kamera meluncur menembus gerbang 3D ke form #loginScreen
   - Saat tombol Masuk ditekan -> layar fokus cincin orbit presisi ("Sedang masuk...")
   Matikan: tambahkan ?intro=0 di URL. Tidak mengubah isi atau cara kerja login.
   (Nama file tetap login-motor.js supaya index.html tidak perlu diubah.) */
(function () {
  try { if (new URLSearchParams(location.search).get("intro") === "0") return; } catch (e) {}

  var KITABISA_URL = window.YASSA_KITABISA_URL || "https://kitabisa.com/campaign/gojekbantuyatim?utm_source=socialsharing_donor_web_undefined&utm_medium=share_campaign_whatsapp&utm_campaign=share_detail_campaign";
  if (!/^https?:\/\//i.test(KITABISA_URL)) KITABISA_URL = "https://kitabisa.com/";
  KITABISA_URL = KITABISA_URL.replace(/["'<>\s]/g, "");

  /* Pilihan ke-2: Rumah Kebaikan (bisa diganti lewat window.YASSA_RUMAHKEBAIKAN_URL) */
  var RUMAHKEBAIKAN_URL = window.YASSA_RUMAHKEBAIKAN_URL || "https://kitabisa.com/campaign/patunganrumahkebaikan?utm_source=socialsharing_campaigner_web_4432d30ff19c6330ba0e218241d16965&utm_medium=share_campaign_whatsapp&utm_campaign=share_detail_campaign";
  if (!/^https?:\/\//i.test(RUMAHKEBAIKAN_URL)) RUMAHKEBAIKAN_URL = "https://kitabisa.com/";
  RUMAHKEBAIKAN_URL = RUMAHKEBAIKAN_URL.replace(/["'<>\s]/g, "");

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var shown = false, overlay = null, mode = "intro", timers = [], themeObs = null;
  var cleanupScene = null;

  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
  function isLight() { return false; } /* halaman depan selalu gelap */
  function isLite() { return document.documentElement.classList.contains("lite-mode"); }

  function syncThemeClass() {
    if (!overlay) return;
    if (isLight()) overlay.classList.add("light");
    else overlay.classList.remove("light");
    if (overlay.__syncTheme) overlay.__syncTheme(isLight() ? "light" : "dark", isLite());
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
  --ys-panel-bd:rgba(255,255,255,.15);
  --ys-row-bg:rgba(255,255,255,.06);
  --ys-row-hover:rgba(255,255,255,.11);
  --ys-skip-bg:rgba(13,21,36,.92);
  --ys-skip-bd:rgba(255,255,255,.2);
  position:fixed;inset:0;z-index:9000;overflow:hidden;touch-action:none;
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
  --ys-panel-bg:rgba(252,251,247,.94);
  --ys-panel-bd:rgba(17,25,34,.12);
  --ys-row-bg:rgba(17,25,34,.04);
  --ys-row-hover:rgba(255,255,255,.98);
  --ys-skip-bg:rgba(246,242,233,.94);
  --ys-skip-bd:rgba(17,25,34,.16);
}
#ysOverlay.out{opacity:0;pointer-events:none}
#ys3dHost{position:fixed;inset:0;width:100%;height:100%;overflow:hidden;touch-action:none;cursor:grab}
#ys3dHost:active{cursor:grabbing}
#ys3dHost canvas{display:block;width:100%;height:100%;touch-action:none}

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
  pointer-events:none;
  display:flex;flex-direction:column;justify-content:space-between;gap:14px;
  padding:calc(38px + env(safe-area-inset-top,0px)) 16px calc(20px + env(safe-area-inset-bottom,0px));
  transition:opacity .45s ease,transform .75s cubic-bezier(.16,1,.3,1);
}
#ysOverlay.open .ys-shell,#ysOverlay.donasi .ys-shell{opacity:0;transform:scale(1.02);pointer-events:none}

.ys-hero{width:100%;max-width:380px;pointer-events:auto}
.ys-wordmark{display:flex;align-items:baseline;gap:10px;opacity:0;transform:translateY(10px);transition:opacity .55s ease,transform .55s ease}
.ys-wordmark b{font-size:20px;font-weight:800;letter-spacing:-.02em}
.ys-wordmark b i{font-style:normal;color:var(--ys-accent)}
.ys-wordmark span{font-size:12.5px;font-weight:600;color:var(--ys-muted)}
.ys-headline{
  margin:4px 0 0;font-family:'Fraunces',Georgia,serif;
  font-size:clamp(22px,3.8vw,36px);font-weight:600;line-height:1.14;letter-spacing:-.025em;
  opacity:0;transform:translateY(14px);transition:opacity .7s .1s ease,transform .7s .1s ease;
}
.ys-headline em{font-style:italic;color:var(--ys-amber);font-weight:600}
.ys-progs-wrap{
  margin-top:8px;opacity:0;transform:translateY(12px);transition:opacity .7s .2s ease,transform .7s .2s ease;
}
.ys-progs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
.ys-prog{
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
  padding:6px 3px;border-radius:12px;font:inherit;cursor:pointer;text-align:center;min-width:0;
  background:rgba(11,18,32,.86);border:1px solid rgba(255,255,255,.12);
  color:var(--ys-ink);transition:border-color .18s ease,background .18s ease;
}
.ys-prog.on{border-color:rgba(255,194,14,.65);background:rgba(17,27,46,.96);box-shadow:0 2px 8px rgba(0,0,0,.22)}
#ysOverlay.light .ys-prog{background:rgba(252,251,247,.88);border-color:rgba(17,25,34,.1)}
#ysOverlay.light .ys-prog.on{border-color:rgba(180,83,9,.65);background:#FFFFFF;box-shadow:0 2px 8px rgba(15,23,42,.08)}
.ys-prog-ico{
  flex-shrink:0;width:24px;height:24px;border-radius:7px;display:flex;align-items:center;justify-content:center;
}
.ys-prog-ico.gopay{border-radius:999px;padding:0;overflow:hidden;border:1px solid rgba(255,194,14,.6)}
.ys-prog-ico.sapa{background:rgba(16,185,129,.15);color:#34D399}
.ys-prog-ico.baso{background:rgba(245,158,11,.16);color:#FBBF24}
.ys-prog-ico.badik{background:rgba(56,189,248,.16);color:#7DD3FC}
.ys-prog-ico.batan{background:rgba(244,63,94,.16);color:#FDA4AF}
.ys-prog-ico.pedas{background:rgba(20,184,166,.16);color:#5EEAD4}
#ysOverlay.light .ys-prog-ico.sapa{color:#0B7A4B}
#ysOverlay.light .ys-prog-ico.baso{color:#B45309}
#ysOverlay.light .ys-prog-ico.badik{color:#0369A1}
#ysOverlay.light .ys-prog-ico.batan{color:#BE123C}
#ysOverlay.light .ys-prog-ico.pedas{color:#0F766E}
.ys-prog-ico svg{width:14px;height:14px;display:block}
.ys-prog-ico.gopay svg{width:100%;height:100%}
.ys-prog-code{display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:800;line-height:1;letter-spacing:-.01em}
.ys-prog-cap{
  display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:4px 10px;border-radius:8px;
  background:rgba(11,18,32,.86);border:1px solid rgba(255,255,255,.1);font-size:11px;font-weight:500;color:var(--ys-sub);
}
#ysOverlay.light .ys-prog-cap{background:rgba(252,251,247,.88);border-color:rgba(17,25,34,.08)}
.ys-prog-cap b{font-weight:800;color:var(--ys-amber)}
#ysOverlay.brand .ys-wordmark,#ysOverlay.brand .ys-headline,#ysOverlay.brand .ys-progs-wrap{opacity:1;transform:none}

.ys-gateway{
  width:100%;max-width:440px;align-self:center;box-sizing:border-box;pointer-events:auto;
  border-radius:18px;padding:8px;background:var(--ys-panel-bg);border:1px solid var(--ys-panel-bd);
  box-shadow:0 24px 60px -15px rgba(0,0,0,.65);
  opacity:0;transform:translateY(22px);
  transition:opacity .55s .2s cubic-bezier(.16,1,.3,1),transform .55s .2s cubic-bezier(.16,1,.3,1);
}
#ysOverlay.light .ys-gateway{box-shadow:0 24px 60px -15px rgba(15,23,42,.22)}
#ysOverlay.choose .ys-gateway{opacity:1;transform:none}

.ys-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}

.ys-act{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  width:100%;min-height:54px;padding:10px;border-radius:12px;font:inherit;text-align:left;cursor:pointer;
  transition:transform .18s ease,border-color .18s ease,background .18s ease;
}
.ys-act:active{transform:scale(.985)}
.ys-act.donasi{background:linear-gradient(135deg,#FFC20E 0%,#F59E0B 100%);color:#111820;border:1px solid rgba(255,255,255,.35);box-shadow:0 12px 28px -10px rgba(245,158,11,.55)}
.ys-act.login{background:var(--ys-row-bg);color:var(--ys-ink);border:1px solid var(--ys-panel-bd)}
.ys-act.login:hover{background:var(--ys-row-hover);border-color:rgba(52,211,153,.45)}
.ys-act-left{display:flex;align-items:center;gap:8px;min-width:0}
.ys-act-ico{flex-shrink:0;width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center}
.ys-act.donasi .ys-act-ico{background:rgba(17,24,32,.1)}
.ys-act.login .ys-act-ico{background:rgba(11,122,75,.16);color:var(--ys-accent)}
.ys-act-ico svg{width:16px;height:16px;display:block}
.ys-act-label{display:block;font-size:12.5px;font-weight:800;line-height:1.18}
.ys-act.login .ys-act-label{font-weight:700}
.ys-act-arrow{display:none;flex-shrink:0;width:16px;height:16px;opacity:.75}
@media (min-width:640px){
  .ys-gateway{border-radius:24px;padding:10px;max-width:460px}
  .ys-actions{gap:10px}
  .ys-act{padding:10px 14px;border-radius:16px}
  .ys-act-left{gap:10px}
  .ys-act-ico{width:36px;height:36px;border-radius:12px}
  .ys-act-ico svg{width:18px;height:18px}
  .ys-act-label{font-size:13.5px}
  .ys-act-arrow{display:block}
}

.ys-bloom{
  position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;
  background:radial-gradient(circle at 50% 50%,rgba(255,226,148,.85) 0%,rgba(245,158,11,.4) 42%,transparent 78%);
  transition:opacity .4s .78s ease;
}
#ysOverlay.light .ys-bloom{background:radial-gradient(circle at 50% 50%,rgba(255,244,214,.88) 0%,rgba(255,212,110,.45) 40%,transparent 76%)}
#ysOverlay.open .ys-bloom{opacity:.85}

.ys-backdrop{position:fixed;inset:0;z-index:4;background:rgba(5,8,17,.58);opacity:0;pointer-events:none;transition:opacity .32s ease}
#ysOverlay.donasi .ys-backdrop{opacity:1;pointer-events:auto}
.ys-sheet{
  position:fixed;left:0;right:0;bottom:0;max-width:480px;max-height:88vh;overflow-y:auto;touch-action:pan-y;margin:0 auto;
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
.ys-opt{padding:12px 12px 12px 14px;border-radius:16px;border:1px solid rgba(255,194,14,.38);background:rgba(255,194,14,.07);margin-bottom:12px}
.ys-opt-title{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:800;margin-bottom:2px}
.ys-opt-title svg{width:18px;height:18px;color:#FFC20E;flex-shrink:0}
#ysOverlay.light .ys-opt-title svg{color:#B45309}
.ys-opt-desc{margin:0 0 2px!important;font-size:12.5px!important;line-height:1.5!important}
.ys-opt .ys-link{margin-bottom:0}
.ys-opt .ys-btn{margin-top:10px}
.ys-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:48px;padding:12px 16px;border-radius:14px;border:none;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;text-decoration:none;margin-top:10px}
.ys-btn.p{background:#FFC20E;color:#111820;font-weight:800}.ys-btn.g{background:#0B7A4B;color:#FFFFFF}.ys-btn.o{background:transparent;color:inherit;border:1px solid rgba(148,163,184,.36)}

#ysTruck{position:fixed;inset:0;z-index:9100;display:none;align-items:center;justify-content:center;flex-direction:column;gap:16px;background:rgba(6,11,20,.92);color:#F8FAFC;font-family:'Plus Jakarta Sans',system-ui,sans-serif;opacity:0;transition:opacity .28s ease}
#ysTruck.on{display:flex}#ysTruck.vis{opacity:1}
.yt-orbit{position:relative;width:76px;height:76px}.yt-orbit svg{display:block;width:100%;height:100%}
.yt-ring-a{transform-origin:center;animation:ytSpin 2.2s linear infinite}.yt-ring-b{transform-origin:center;animation:ytSpinRev 3.2s linear infinite}
@keyframes ytSpin{to{transform:rotate(360deg)}}@keyframes ytSpinRev{to{transform:rotate(-360deg)}}
#ysTruckText{font-size:14.5px;font-weight:600;text-align:center;padding:0 24px}

@media (min-width:768px){
  .ys-scrim{background:linear-gradient(90deg,rgba(6,11,20,.65) 0%,rgba(6,11,20,.08) 44%,rgba(6,11,20,.26) 100%)}
  #ysOverlay.light .ys-scrim{background:linear-gradient(90deg,rgba(240,234,222,.65) 0%,rgba(240,234,222,.08) 42%,rgba(240,234,222,.22) 100%)}
  .ys-shell{flex-direction:row;align-items:flex-end;justify-content:space-between;padding:40px 36px}
  .ys-hero{align-self:flex-start;padding-top:16px;max-width:440px}
  .ys-progs{gap:6px}
  .ys-prog{padding:7px 4px}
  .ys-prog-ico{width:28px;height:28px}
  .ys-prog-code{font-size:10px}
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
  var GOPAY_BADGE = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#0B0E14" stroke="#EAB308" stroke-width="3.5" stroke-dasharray="4 2"/><path d="M18 20c5-5 14-6 21-2l7 4-4 4-8-3c-5-2-10-1-13 2z" fill="#E2E8F0"/><path d="M46 44c-5 5-14 6-21 2l-7-4 4-4 8 3c5 2 10 1 13-2z" fill="#E2E8F0"/><rect x="25" y="25" width="14" height="11" rx="2.5" fill="#0EA5E9"/><rect x="33" y="29" width="6.5" height="3.5" rx="1.2" fill="#0284C7" stroke="#0B0E14" stroke-width=".9"/><circle cx="36.2" cy="30.8" r=".9" fill="#E2E8F0"/><text x="16" y="34" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="11" fill="#FACC15">GO</text><text x="48" y="34" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="10.5" fill="#FACC15">PAY</text></svg>';
  var PROGS_HTML =
    '<div class="ys-progs-wrap" aria-label="6 Program Yayasan YASSA">' +
      '<div class="ys-progs">' +
        '<button type="button" class="ys-prog on" data-prog="GOPAY|Gojek Peduli Anak Yatim"><span class="ys-prog-ico gopay">' + GOPAY_BADGE + '</span><span class="ys-prog-code">GOPAY</span></button>' +
        '<button type="button" class="ys-prog" data-prog="SAPA|Sahabat Peduli Anak"><span class="ys-prog-ico sapa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></span><span class="ys-prog-code">SAPA</span></button>' +
        '<button type="button" class="ys-prog" data-prog="BASO|Bantuan Sembako"><span class="ys-prog-ico baso"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/></svg></span><span class="ys-prog-code">BASO</span></button>' +
        '<button type="button" class="ys-prog" data-prog="BADIK|Bantuan Pendidikan"><span class="ys-prog-ico badik"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg></span><span class="ys-prog-code">BADIK</span></button>' +
        '<button type="button" class="ys-prog" data-prog="BATAN|Bantuan Kesehatan"><span class="ys-prog-ico batan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/></svg></span><span class="ys-prog-code">BATAN</span></button>' +
        '<button type="button" class="ys-prog" data-prog="PEDAS|Peduli Disabilitas"><span class="ys-prog-ico pedas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/></svg></span><span class="ys-prog-code">PEDAS</span></button>' +
      '</div>' +
      '<div class="ys-prog-cap" id="ysProgCap"><b>GOPAY</b> &middot; <span>Gojek Peduli Anak Yatim</span></div>' +
    '</div>';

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
      if (!reduce) raf = requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);
    return function () { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); if (canvas.parentNode) canvas.parentNode.removeChild(canvas); };
  }

  /* ---------- Adegan 3D WebGL 1:1 Penuh (Three.js ESM) ---------- */
  function init3DScene(host) {
    var alive = true, cleanup = null;
    var activeMode = "intro", activeTheme = isLight() ? "light" : "dark", activeLite = isLite();
    var donateBoost = 0, applyDpr = null;

    overlay.__syncTheme = function (th, lt) { activeTheme = th; activeLite = !!lt; if (applyDpr) applyDpr(); };
    overlay.__setSceneMode = function (m) {
      activeMode = m;
      if (m === "donasi") donateBoost = 1.25;
    };

    Promise.all([
      import("https://cdn.jsdelivr.net/npm/three@0.174.0/+esm"),
      import("https://cdn.jsdelivr.net/npm/three@0.174.0/examples/jsm/environments/RoomEnvironment.js/+esm").catch(function () { return null; })
    ]).then(function (mods) {
      if (!alive || !host.isConnected) return;
      var THREE = mods[0], RoomMod = mods[1];
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      } catch (e) {
        cleanup = mount2DFallback(host);
        return;
      }

      var w = host.clientWidth || window.innerWidth, h = host.clientHeight || window.innerHeight;
      var asp = w / Math.max(h, 1);
      applyDpr = function () { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, activeLite ? 1.25 : 2)); };
      renderer.setSize(w, h);
      applyDpr();
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = activeTheme === "light" ? 1.18 : 1.14;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.touchAction = "none";
      host.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      var nightBg = new THREE.Color(0x091221), dayBg = new THREE.Color(0xECE6D8);
      var bgCol = (activeTheme === "light" ? dayBg : nightBg).clone();
      scene.background = bgCol;
      var fog = new THREE.FogExp2(bgCol.getHex(), activeTheme === "light" ? 0.0135 : 0.0165);
      scene.fog = fog;

      /* Studio PBR IBL: RoomEnvironment jika tersedia, atau lightbox studio prosedural */
      var pmrem = new THREE.PMREMGenerator(renderer);
      var envRT;
      if (RoomMod && RoomMod.RoomEnvironment) {
        var re = new RoomMod.RoomEnvironment();
        envRT = pmrem.fromScene(re, 0.04);
        re.dispose();
      } else {
        var es = new THREE.Scene();
        es.background = new THREE.Color(0x4b648a);
        var eWarm = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), new THREE.MeshBasicMaterial({ color: 0xffe6b3, side: THREE.DoubleSide }));
        eWarm.position.set(8, 10, 8); eWarm.lookAt(0, 0, 0);
        var eCool = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), new THREE.MeshBasicMaterial({ color: 0x6ee7b7, side: THREE.DoubleSide }));
        eCool.position.set(-10, 7, -8); eCool.lookAt(0, 0, 0);
        es.add(eWarm, eCool);
        envRT = pmrem.fromScene(es, 0.04);
        eWarm.geometry.dispose(); eWarm.material.dispose(); eCool.geometry.dispose(); eCool.material.dispose();
      }
      scene.environment = envRT.texture;
      scene.environmentIntensity = activeTheme === "light" ? 0.78 : 0.68;
      pmrem.dispose();

      var initFov = THREE.MathUtils.clamp(46 + (1 - Math.min(asp, 1)) * 22, 46, 58);
      var camera = new THREE.PerspectiveCamera(initFov, asp, 0.1, 180);
      camera.position.set(1.5, 2.2, 17);

      var hemi = new THREE.HemisphereLight(0x6b93d6, 0x162234, activeTheme === "light" ? 1.05 : 0.92);
      var key = new THREE.DirectionalLight(0xffe4ad, activeTheme === "light" ? 2.1 : 1.4);
      key.position.set(14, 18, 12);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 2; key.shadow.camera.far = 52;
      key.shadow.camera.left = -16; key.shadow.camera.right = 16;
      key.shadow.camera.top = 16; key.shadow.camera.bottom = -16;
      key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
      var rim = new THREE.DirectionalLight(0x34d399, 0.95);
      rim.position.set(-12, 7, -14);
      scene.add(hemi, key, rim);

      function roadX(z) { return Math.sin(z * 0.065) * 1.8; }

      /* Tekstur Aspal & Sprite Cahaya Prosedural */
      var ac = document.createElement("canvas"); ac.width = ac.height = 256;
      var actx = ac.getContext("2d"); actx.fillStyle = "#252c38"; actx.fillRect(0, 0, 256, 256);
      var rc = document.createElement("canvas"); rc.width = rc.height = 256;
      var rctx = rc.getContext("2d"); rctx.fillStyle = "#909090"; rctx.fillRect(0, 0, 256, 256);
      var seed = 4219;
      function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
      for (var p = 0; p < 3600; p++) {
        var px = Math.floor(rand() * 256), py = Math.floor(rand() * 256), pv = 28 + Math.floor(rand() * 34), rv = 70 + Math.floor(rand() * 110);
        actx.fillStyle = "rgb(" + pv + "," + (pv + 4) + "," + (pv + 12) + ")"; actx.fillRect(px, py, 2, 2);
        rctx.fillStyle = "rgb(" + rv + "," + rv + "," + rv + ")"; rctx.fillRect(px, py, 2, 2);
      }
      var aspMap = new THREE.CanvasTexture(ac); aspMap.wrapS = aspMap.wrapT = THREE.RepeatWrapping; aspMap.repeat.set(3, 18); aspMap.colorSpace = THREE.SRGBColorSpace;
      var aspRough = new THREE.CanvasTexture(rc); aspRough.wrapS = aspRough.wrapT = THREE.RepeatWrapping; aspRough.repeat.set(3, 18);

      var sc = document.createElement("canvas"); sc.width = sc.height = 64;
      var sctx = sc.getContext("2d");
      var sg = sctx.createRadialGradient(32, 32, 1, 32, 32, 30);
      sg.addColorStop(0, "rgba(255,255,255,1)"); sg.addColorStop(0.35, "rgba(255,232,168,0.68)"); sg.addColorStop(1, "rgba(255,255,255,0)");
      sctx.fillStyle = sg; sctx.fillRect(0, 0, 64, 64);
      var sparkTex = new THREE.CanvasTexture(sc); sparkTex.colorSpace = THREE.SRGBColorSpace;

      var wc = document.createElement("canvas"); wc.width = 256; wc.height = 512;
      var wctx = wc.getContext("2d"); wctx.fillStyle = "#1d283a"; wctx.fillRect(0, 0, 256, 512);
      var ec = document.createElement("canvas"); ec.width = 256; ec.height = 512;
      var ectx = ec.getContext("2d"); ectx.fillStyle = "#000000"; ectx.fillRect(0, 0, 256, 512);
      for (var wr = 0; wr < 24; wr++) {
        var fBias = 0.25 + rand() * 0.45;
        for (var wcIdx = 0; wcIdx < 8; wcIdx++) {
          var wx = wcIdx * 32 + 3, wy = wr * (512 / 24) + 2.5, ww = 26, wh = 512 / 24 - 5;
          wctx.fillStyle = "#2d3f59"; wctx.fillRect(wx, wy, ww, wh);
          if (rand() < fBias) {
            var tr = rand(), lc2 = tr < 0.62 ? "#ffd98a" : (tr < 0.85 ? "#dbeafe" : "#6ee7b7");
            wctx.fillStyle = lc2; wctx.fillRect(wx, wy, ww, wh);
            ectx.fillStyle = lc2; ectx.fillRect(wx, wy, ww, wh);
          }
        }
      }
      var winMap = new THREE.CanvasTexture(wc); winMap.wrapS = winMap.wrapT = THREE.RepeatWrapping; winMap.colorSpace = THREE.SRGBColorSpace;
      var winEmMap = new THREE.CanvasTexture(ec); winEmMap.wrapS = winEmMap.wrapT = THREE.RepeatWrapping; winEmMap.colorSpace = THREE.SRGBColorSpace;

      var horizonMat = new THREE.SpriteMaterial({ map: sparkTex, color: 0xffb347, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending });
      var horizonSprite = new THREE.Sprite(horizonMat);
      horizonSprite.position.set(roadX(-34), 4.5, -34); horizonSprite.scale.set(42, 22, 1);
      scene.add(horizonSprite);

      /* Lantai Perkotaan Ibu Kota & Jalan Bulevar + Jalan Silang */
      var tGeo = new THREE.PlaneGeometry(190, 190); tGeo.rotateX(-Math.PI / 2);
      var terrainMat = new THREE.MeshStandardMaterial({ color: 0x141d2b, roughness: 0.88, metalness: 0.08 });
      var terrain = new THREE.Mesh(tGeo, terrainMat); terrain.position.y = -0.05; terrain.receiveShadow = true;
      scene.add(terrain);

      var roadMat = new THREE.MeshStandardMaterial({ color: 0x263142, map: aspMap, roughnessMap: aspRough, roughness: 0.32, metalness: 0.2 });
      var curbMat = new THREE.MeshStandardMaterial({ color: 0x4c5a6e, roughness: 0.65, metalness: 0.14 });
      function buildRibbon(halfW, offX, hy, mat) {
        var verts = [], uvs = [], idx = [], segs = 90;
        for (var i = 0; i <= segs; i++) {
          var t = i / segs, z = THREE.MathUtils.lerp(36, -68, t), cx = roadX(z) + offX;
          verts.push(cx - halfW, hy, z, cx + halfW, hy, z);
          uvs.push(0, t * 14, 1, t * 14);
          if (i < segs) { var a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
        }
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        g.setIndex(idx); g.computeVertexNormals();
        var m = new THREE.Mesh(g, mat); m.receiveShadow = true;
        return m;
      }
      scene.add(buildRibbon(2.3, 0, 0.02, roadMat));
      scene.add(buildRibbon(0.14, -2.44, 0.08, curbMat));
      scene.add(buildRibbon(0.14, 2.44, 0.08, curbMat));
      scene.add(buildRibbon(1.35, -7.4, 0.015, roadMat));
      scene.add(buildRibbon(1.35, 7.4, 0.015, roadMat));

      var crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(170, 5.6), roadMat);
      crossRoad.rotation.x = -Math.PI / 2; crossRoad.position.set(0, 0.018, -22.5); crossRoad.receiveShadow = true;
      scene.add(crossRoad);

      var dummy = new THREE.Object3D();
      var dashCount = 42;
      var dashMat = new THREE.MeshStandardMaterial({ color: 0xFFC20E, emissive: 0xF59E0B, emissiveIntensity: 1.35, roughness: 0.25 });
      var dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.025, 0.92), dashMat, dashCount);
      for (var dIdx = 0; dIdx < dashCount; dIdx++) {
        var dz = THREE.MathUtils.lerp(30, -64, dIdx / (dashCount - 1)), dx = roadX(dz);
        dummy.position.set(dx, 0.035, dz);
        dummy.rotation.set(0, Math.atan2(roadX(dz - 0.5) - dx, -0.5), 0);
        dummy.scale.setScalar(1); dummy.updateMatrix();
        dashes.setMatrixAt(dIdx, dummy.matrix);
      }
      dashes.instanceMatrix.needsUpdate = true; dashes.computeBoundingSphere();
      scene.add(dashes);

      var cDashCount = 26, cDashes = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.025, 0.12), dashMat, cDashCount);
      for (var cdi = 0; cdi < cDashCount; cdi++) {
        dummy.position.set(THREE.MathUtils.lerp(-50, 50, cdi / (cDashCount - 1)), 0.03, -22.5);
        dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
        cDashes.setMatrixAt(cdi, dummy.matrix);
      }
      cDashes.instanceMatrix.needsUpdate = true; cDashes.computeBoundingSphere();
      scene.add(cDashes);

      var lampCount = 20;
      var poleMat = new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.42, metalness: 0.68 });
      var bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc845, emissiveIntensity: 2.4, roughness: 0.15 });
      var poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.08, 4.1, 10), poleMat, lampCount);
      var arms = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 0.06, 0.07), poleMat, lampCount);
      var bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.06, 0.16), bulbMat, lampCount);
      for (var bIdx = 0; bIdx < lampCount; bIdx++) {
        var side = bIdx % 2 === 0 ? -1 : 1, bz = THREE.MathUtils.lerp(18, -48, Math.floor(bIdx / 2) / (lampCount / 2 - 1)), bx = roadX(bz) + side * 2.88;
        dummy.position.set(bx, 2.05, bz); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); poles.setMatrixAt(bIdx, dummy.matrix);
        dummy.position.set(bx - side * 0.36, 4.06, bz); dummy.updateMatrix(); arms.setMatrixAt(bIdx, dummy.matrix);
        dummy.position.set(bx - side * 0.62, 4.01, bz); dummy.updateMatrix(); bulbs.setMatrixAt(bIdx, dummy.matrix);
      }
      poles.instanceMatrix.needsUpdate = arms.instanceMatrix.needsUpdate = bulbs.instanceMatrix.needsUpdate = true;
      poles.computeBoundingSphere(); arms.computeBoundingSphere(); bulbs.computeBoundingSphere();
      scene.add(poles, arms, bulbs);

      /* Gerbang Plaza Kembar + Sorot Cahaya + Monumen Hati Emas */
      var monZ = -3.8, monX = roadX(monZ);
      var monument = new THREE.Group(); monument.position.set(monX, 0, monZ); scene.add(monument);

      var stoneMat = new THREE.MeshStandardMaterial({ color: 0x2b384b, roughness: 0.68, metalness: 0.12 });
      var brassMat = new THREE.MeshStandardMaterial({ color: 0xF6C232, roughness: 0.24, metalness: 0.84, emissive: 0x573700, emissiveIntensity: 0.38 });
      var archMat = new THREE.MeshPhysicalMaterial({ color: 0x10945C, emissive: 0x052e1c, emissiveIntensity: 0.45, roughness: 0.24, metalness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.14 });
      var ribGlowMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x10b981, emissiveIntensity: 1.4, roughness: 0.22 });

      var p1 = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.2, 0.22, 48), stoneMat); p1.position.y = 0.11; p1.receiveShadow = true; monument.add(p1);
      var p2 = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, 0.18, 48), stoneMat); p2.position.y = 0.29; p2.receiveShadow = true; monument.add(p2);
      var brassInlay = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.055, 14, 72), brassMat);
      brassInlay.rotation.x = Math.PI / 2; brassInlay.position.y = 0.38; monument.add(brassInlay);

      var archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.1, 0.25, 0), new THREE.Vector3(-3.6, 3.6, 0), new THREE.Vector3(-1.8, 5.7, 0),
        new THREE.Vector3(0, 6.35, 0), new THREE.Vector3(1.8, 5.7, 0), new THREE.Vector3(3.6, 3.6, 0), new THREE.Vector3(4.1, 0.25, 0)
      ]);
      var mainArch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 56, 0.24, 16, false), archMat); mainArch.castShadow = true; monument.add(mainArch);
      var innerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.75, 0.25, 0), new THREE.Vector3(-3.28, 3.45, 0), new THREE.Vector3(-1.62, 5.36, 0),
        new THREE.Vector3(0, 5.98, 0), new THREE.Vector3(1.62, 5.36, 0), new THREE.Vector3(3.28, 3.45, 0), new THREE.Vector3(3.75, 0.25, 0)
      ]);
      monument.add(new THREE.Mesh(new THREE.TubeGeometry(innerCurve, 52, 0.055, 10, false), ribGlowMat));
      var crossArch = mainArch.clone(); crossArch.rotation.y = Math.PI * 0.28; crossArch.scale.set(0.95, 0.94, 0.95); monument.add(crossArch);

      var collars = [[-4.1, 0], [4.1, 0], [-4.1 * Math.cos(Math.PI * 0.28) * 0.95, 4.1 * Math.sin(Math.PI * 0.28) * 0.95], [4.1 * Math.cos(Math.PI * 0.28) * 0.95, -4.1 * Math.sin(Math.PI * 0.28) * 0.95]];
      for (var ci = 0; ci < collars.length; ci++) {
        var colMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.45, 16), brassMat);
        colMesh.position.set(collars[ci][0], 0.42, collars[ci][1]); colMesh.castShadow = true; monument.add(colMesh);
      }

      var hs = new THREE.Shape();
      hs.moveTo(0, -0.68);
      hs.bezierCurveTo(0.18, -0.52, 0.88, -0.08, 0.88, 0.42);
      hs.bezierCurveTo(0.88, 0.82, 0.46, 0.98, 0.16, 0.72);
      hs.bezierCurveTo(0.06, 0.63, 0.02, 0.56, 0, 0.5);
      hs.bezierCurveTo(-0.02, 0.56, -0.06, 0.63, -0.16, 0.72);
      hs.bezierCurveTo(-0.46, 0.98, -0.88, 0.82, -0.88, 0.42);
      hs.bezierCurveTo(-0.88, -0.08, -0.18, -0.52, 0, -0.68);
      var hGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.26, bevelEnabled: true, bevelSegments: 5, steps: 1, bevelSize: 0.1, bevelThickness: 0.1 });
      hGeo.center();
      var heart = new THREE.Mesh(hGeo, new THREE.MeshPhysicalMaterial({ color: 0xFFC20E, emissive: 0xD97706, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.78, clearcoat: 1.0, clearcoatRoughness: 0.08 }));
      heart.position.set(0, 4.45, 0); heart.scale.setScalar(0.8); heart.castShadow = true; monument.add(heart);

      var outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.045, 12, 64), brassMat);
      outerRing.position.set(0, 4.45, 0); outerRing.rotation.x = Math.PI * 0.18; monument.add(outerRing);
      var innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.035, 12, 56), ribGlowMat);
      innerRing.position.set(0, 4.45, 0); innerRing.rotation.y = Math.PI * 0.35; monument.add(innerRing);

      /* Medali Logo YASSA 3D tepat di bawah Hati Emas */
      var lc = document.createElement("canvas"); lc.width = lc.height = 512;
      var lctx = lc.getContext("2d");
      lctx.fillStyle = "#050505";
      lctx.beginPath(); lctx.arc(256, 256, 252, 0, Math.PI * 2); lctx.fill();
      lctx.save();
      lctx.beginPath(); lctx.arc(256, 256, 246, 0, Math.PI * 2); lctx.clip();
      var gGreen = "#38A143";
      lctx.strokeStyle = gGreen; lctx.lineCap = "round"; lctx.fillStyle = gGreen;
      // Tiga lengkung figur manusia saling merangkul
      lctx.lineWidth = 22;
      lctx.beginPath(); lctx.arc(256, 272, 82, Math.PI * 1.06, Math.PI * 1.94); lctx.stroke();
      lctx.beginPath(); lctx.arc(256, 146, 22, 0, Math.PI * 2); lctx.fill();
      lctx.lineWidth = 18;
      lctx.beginPath(); lctx.arc(160, 290, 62, Math.PI * 1.08, Math.PI * 1.92); lctx.stroke();
      lctx.beginPath(); lctx.arc(160, 192, 18, 0, Math.PI * 2); lctx.fill();
      lctx.beginPath(); lctx.arc(352, 290, 62, Math.PI * 1.08, Math.PI * 1.92); lctx.stroke();
      lctx.beginPath(); lctx.arc(352, 192, 18, 0, Math.PI * 2); lctx.fill();
      // Tulisan YASSA (kiri putih, kanan hijau) dengan latar tipis di tengah agar tajam
      lctx.font = "900 104px system-ui,-apple-system,sans-serif";
      lctx.textAlign = "center"; lctx.textBaseline = "middle";
      lctx.lineWidth = 10; lctx.strokeStyle = "#050505"; lctx.strokeText("YASSA", 256, 292);
      lctx.save(); lctx.beginPath(); lctx.rect(0, 0, 260, 512); lctx.clip();
      lctx.fillStyle = "#FFFFFF"; lctx.fillText("YASSA", 256, 292); lctx.restore();
      lctx.save(); lctx.beginPath(); lctx.rect(260, 0, 252, 512); lctx.clip();
      lctx.fillStyle = gGreen; lctx.fillText("YASSA", 256, 292); lctx.restore();
      // Subjudul YAYASAN SALAM SATU ASPAL
      lctx.font = "600 22px system-ui,-apple-system,sans-serif";
      lctx.fillStyle = "#F8FAFC";
      lctx.fillText("YAYASAN SALAM SATU ASPAL", 256, 366);
      lctx.restore();
      var logoTex = new THREE.CanvasTexture(lc);
      logoTex.colorSpace = THREE.SRGBColorSpace;
      logoTex.anisotropy = 4;

      var logoMedallion = new THREE.Group();
      logoMedallion.position.set(0, 2.02, 0);
      var coinBody = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.45, metalness: 0.4 }));
      coinBody.rotation.x = Math.PI / 2; coinBody.castShadow = true; logoMedallion.add(coinBody);
      logoMedallion.add(new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 14, 56), brassMat));
      var logoFaceMat = new THREE.MeshStandardMaterial({ map: logoTex, emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.35, roughness: 0.32, metalness: 0.1 });
      var frontFace = new THREE.Mesh(new THREE.CircleGeometry(0.73, 48), logoFaceMat); frontFace.position.z = 0.043; logoMedallion.add(frontFace);
      var backFace = new THREE.Mesh(new THREE.CircleGeometry(0.73, 48), logoFaceMat); backFace.rotation.y = Math.PI; backFace.position.z = -0.043; logoMedallion.add(backFace);
      monument.add(logoMedallion);

      var beamMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      var beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 2.6, 5.4, 32, 1, true), beamMat);
      beamMesh.position.set(0, 2.85, 0); monument.add(beamMesh);

      var beacon = new THREE.PointLight(0xffbe3b, 15, 24, 1.6);
      beacon.position.set(monX, 4.35, monZ + 0.4); scene.add(beacon);

      /* Motor Kurir Kemanusiaan YASSA */
      var moto = new THREE.Group();
      var tireMat = new THREE.MeshStandardMaterial({ color: 0x171c24, roughness: 0.85, metalness: 0.06 });
      var alloyMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.3, metalness: 0.88 });
      var greenBody = new THREE.MeshPhysicalMaterial({ color: 0x0b7a4b, roughness: 0.22, metalness: 0.35, clearcoat: 1.0, clearcoatRoughness: 0.1 });
      var darkFrame = new THREE.MeshStandardMaterial({ color: 0x1f2733, roughness: 0.52, metalness: 0.45 });
      var boxAmber = new THREE.MeshPhysicalMaterial({ color: 0xF59E0B, roughness: 0.28, metalness: 0.18, clearcoat: 0.65 });
      [0.76, -0.76].forEach(function (wz) {
        var wh = new THREE.Group(); wh.position.set(0, 0.34, wz);
        var tr = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.085, 16, 36), tireMat); tr.rotation.y = Math.PI / 2; tr.castShadow = true;
        var rm = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.11, 24), alloyMat); rm.rotation.z = Math.PI / 2;
        wh.add(tr, rm); moto.add(wh);
      });
      var eng = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.58), alloyMat); eng.position.set(0, 0.42, 0.02); eng.castShadow = true; moto.add(eng);
      var exh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.82, 16), alloyMat); exh.rotation.x = Math.PI / 2 - 0.12; exh.position.set(0.21, 0.34, -0.42); moto.add(exh);
      var tnk = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.68), greenBody); tnk.position.set(0, 0.74, 0.22); tnk.rotation.x = 0.08; tnk.castShadow = true; moto.add(tnk);
      var seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.56), tireMat); seat.position.set(0, 0.69, -0.22); moto.add(seat);
      var cowl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.34), greenBody); cowl.position.set(0, 0.88, 0.58); cowl.rotation.x = 0.28; moto.add(cowl);
      var visor = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.32, 20, 1, true, -Math.PI * 0.38, Math.PI * 0.76), new THREE.MeshPhysicalMaterial({ color: 0xb7f4df, roughness: 0.1, transparent: true, opacity: 0.55 }));
      visor.position.set(0, 1.07, 0.54); visor.rotation.x = -0.38; moto.add(visor);
      var hl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 20), new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd166, emissiveIntensity: 2.4 }));
      hl.rotation.x = Math.PI / 2; hl.position.set(0, 0.85, 0.74); moto.add(hl);
      var cBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.44), boxAmber); cBox.position.set(0, 0.94, -0.72); cBox.castShadow = true; moto.add(cBox);
      var cLid = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.47), greenBody); cLid.position.set(0, 1.14, -0.72); moto.add(cLid);
      moto.position.set(monX - 3.35, 0.03, 2.25); moto.rotation.y = Math.PI * 0.72;
      scene.add(moto);

      /* 4 Bangku Plaza: Kanan, Kiri, Atas Lingkaran & Pasangan Duduk di Samping Kanan Motor */
      var bIronMat = new THREE.MeshStandardMaterial({ color: 0x1e2633, roughness: 0.45, metalness: 0.72 });
      var bWoodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.66, metalness: 0.06 });
      var bColMat = new THREE.MeshStandardMaterial({ color: 0xffc20e, roughness: 0.42 });
      var bShoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 });
      function addBenchAdult(dx, y, dz, opts) {
        var isCouple = !!opts.partner;
        var legSpan = isCouple ? 0.74 : 0.62, slatW = isCouple ? 1.66 : 1.42;
        var bG = new THREE.Group();
        [-legSpan, legSpan].forEach(function (sx) {
          var fl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), bIronMat); fl.position.set(sx, 0.21, 0.2); fl.castShadow = true; bG.add(fl);
          var bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.06), bIronMat); bl.position.set(sx, 0.44, -0.22); bl.rotation.x = -0.1; bl.castShadow = true; bG.add(bl);
          var sr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.48), bIronMat); sr.position.set(sx, 0.39, 0); bG.add(sr);
          var ar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 0.44), bWoodMat); ar.position.set(sx, 0.62, 0); ar.castShadow = true; bG.add(ar);
          var as = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.045), bIronMat); as.position.set(sx, 0.5, 0.16); bG.add(as);
        });
        [-0.13, 0.01, 0.15].forEach(function (sz) {
          var sl = new THREE.Mesh(new THREE.BoxGeometry(slatW, 0.045, 0.11), bWoodMat); sl.position.set(0, 0.425, sz); sl.castShadow = true; sl.receiveShadow = true; bG.add(sl);
        });
        [[0.64, -0.23], [0.82, -0.25]].forEach(function (bs) {
          var bsl = new THREE.Mesh(new THREE.BoxGeometry(slatW, 0.12, 0.045), bWoodMat); bsl.position.set(0, bs[0], bs[1]); bsl.rotation.x = -0.1; bsl.castShadow = true; bG.add(bsl);
        });
        function buildPerson(pCfg) {
          var adG = new THREE.Group(); adG.position.set(pCfg.sx || -0.12, 0, 0); bG.add(adG);
          var adPant = new THREE.MeshStandardMaterial({ color: pCfg.pants, roughness: 0.78, metalness: 0.04 });
          var adSkin = new THREE.MeshStandardMaterial({ color: pCfg.skin, roughness: 0.6, metalness: 0.02 });
          var adJacket = new THREE.MeshPhysicalMaterial({ color: pCfg.jacket, roughness: 0.48, metalness: 0.12, clearcoat: 0.25 });
          var adHips = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.12, 6, 12), adPant); adHips.rotation.z = Math.PI / 2; adHips.position.set(0, 0.49, -0.02); adHips.castShadow = true; adG.add(adHips);
          [-0.1, 0.1].forEach(function (ls) {
            var th = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.26, 6, 10), adPant); th.rotation.x = Math.PI / 2; th.position.set(ls, 0.49, 0.16); th.castShadow = true; adG.add(th);
            var sh = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.28, 6, 10), adPant); sh.position.set(ls, 0.24, 0.34); sh.castShadow = true; adG.add(sh);
            var so = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 0.18), bShoeMat); so.position.set(ls, 0.033, 0.38); so.castShadow = true; adG.add(so);
          });
          var adTorso = new THREE.Group(); adTorso.position.set(0, 0.52, -0.02); adTorso.rotation.x = 0.08; adG.add(adTorso);
          var adChest = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.27, 6, 14), adJacket); adChest.position.set(0, 0.22, 0); adChest.castShadow = true; adTorso.add(adChest);
          var adCol = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.026, 8, 20), bColMat); adCol.rotation.x = Math.PI / 2; adCol.position.set(0, 0.41, 0.01); adTorso.add(adCol);
          [-1, 1].forEach(function (sd) {
            var ua = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.2, 4, 8), adJacket); ua.position.set(sd * 0.2, 0.24, 0.06); ua.rotation.x = 0.48; ua.rotation.z = sd * 0.1; ua.castShadow = true; adTorso.add(ua);
            var fa = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.19, 4, 8), adJacket); fa.position.set(sd * 0.16, 0.07, 0.21); fa.rotation.x = 1.05; fa.rotation.z = -sd * 0.12; fa.castShadow = true; adTorso.add(fa);
            var hn = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), adSkin); hn.position.set(sd * 0.12, 0, 0.32); adTorso.add(hn);
          });
          var adHeadG = new THREE.Group(); adHeadG.position.set(0, 0.54, 0.02); adHeadG.rotation.x = -0.22; adTorso.add(adHeadG);
          var adHd = new THREE.Mesh(new THREE.SphereGeometry(0.138, 16, 14), adSkin); adHd.castShadow = true; adHeadG.add(adHd);
          var adHrMat = new THREE.MeshStandardMaterial({ color: pCfg.hair, roughness: pCfg.hijab ? 0.56 : 0.78 });
          if (pCfg.hijab) {
            var hj = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.78), adHrMat); hj.rotation.x = -0.35; hj.position.set(0, 0.005, -0.012); hj.castShadow = true; adHeadG.add(hj);
            var dr = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.175, 0.19, 14), adHrMat); dr.position.set(0, -0.11, -0.015); adHeadG.add(dr);
          } else {
            var adHr = new THREE.Mesh(new THREE.SphereGeometry(0.144, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), adHrMat); adHr.rotation.x = -0.25; adHr.position.y = 0.01; adHeadG.add(adHr);
          }
          return { torso: adTorso, head: adHeadG };
        }
        var adults = [buildPerson(opts)];
        if (opts.partner) adults.push(buildPerson(opts.partner));
        bG.position.set(monX + dx, y, monZ + dz);
        bG.rotation.y = Math.atan2(-dx, -dz);
        scene.add(bG);
        return { adults: adults, phase: opts.phase };
      }
      var benches = [
        addBenchAdult(4.85, 0.22, 2.1, { jacket: 0x0b7a4b, pants: 0x1e293b, skin: 0xd99b72, hair: 0x18181b, sx: -0.14, phase: 0 }),
        addBenchAdult(-4.95, 0.22, -1.65, { jacket: 0x1e3a5f, pants: 0x334155, skin: 0xe2ad84, hair: 0x27201c, sx: 0.14, phase: 1.4 }),
        addBenchAdult(-1.25, 0.22, -5.06, { jacket: 0xb45309, pants: 0x1f2937, skin: 0xc98a63, hair: 0x171717, sx: -0.1, phase: 2.7 }),
        addBenchAdult(-2.05, 0.02, 6.2, {
          jacket: 0x0f766e, pants: 0x1e293b, skin: 0xd99b72, hair: 0x1f1916, sx: -0.32, phase: 4.1,
          partner: { jacket: 0x9f1239, pants: 0x1f2937, skin: 0xe2ad84, hair: 0xf59e0b, sx: 0.32, hijab: true }
        })
      ];

      /* ===== Anak-anak berkumpul di lingkaran + donatur ojol bergantian datang (berulang) ===== */
      function plazaGroundY(x, z) {
        var d = Math.hypot(x - monX, z - monZ);
        return 0.02 + (1 - THREE.MathUtils.smoothstep(d, 5.55, 6.05)) * 0.2 + (1 - THREE.MathUtils.smoothstep(d, 4.35, 4.85)) * 0.16;
      }
      function shortestAng(a, b) {
        var d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
        return d < -Math.PI ? d + Math.PI * 2 : d;
      }
      function pol(r, deg) { var a = deg * Math.PI / 180; return new THREE.Vector3(monX + Math.cos(a) * r, 0, monZ + Math.sin(a) * r); }
      function sstep(u) { u = u < 0 ? 0 : (u > 1 ? 1 : u); return u * u * (3 - 2 * u); }
      function lerpN(a, b, t) { return a + (b - a) * t; }

      /* Bingkisan (kotak + pita) & amplop */
      var GIFT_COLS = [0xef4444, 0x3b82f6, 0xf59e0b, 0xec4899, 0x8b5cf6];
      function giftMesh(type, col) {
        var g = new THREE.Group();
        if (type === 1) {
          var bodyM = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, metalness: 0.08 });
          var b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.2), bodyM); b.castShadow = true; g.add(b);
          var rm = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4, metalness: 0.3 });
          g.add(new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.17, 0.035), rm));
          g.add(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.17, 0.215), rm));
          var bow = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), rm); bow.position.y = 0.09; g.add(bow);
          g.userData.body = bodyM;
        } else {
          var eM = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
          g.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.17), eM));
          var st = new THREE.Mesh(new THREE.BoxGeometry(0.262, 0.024, 0.03), new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 })); st.position.z = 0.05; g.add(st);
          var seal = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.026, 12), new THREE.MeshStandardMaterial({ color: 0xf6c232, roughness: 0.3, metalness: 0.6 })); seal.position.set(0, 0, -0.005); g.add(seal);
          g.rotation.x = -1.2;
          g.userData.body = eM;
        }
        g.visible = false;
        return g;
      }

      function buildOjolMoto(bikeCol, jktCol) {
        var g = new THREE.Group();
        var bm = new THREE.MeshPhysicalMaterial({ color: bikeCol, roughness: 0.25, metalness: 0.45, clearcoat: 0.85 });
        var fm = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.48, metalness: 0.72 });
        var tm = new THREE.MeshStandardMaterial({ color: 0x11141a, roughness: 0.88, metalness: 0.05 });
        var am = new THREE.MeshStandardMaterial({ color: 0xc8d2de, roughness: 0.28, metalness: 0.88 });
        var sm = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.72, metalness: 0.06 });
        function mkW(zp) {
          var w = new THREE.Group(); w.position.set(0, 0.32, zp);
          var tr = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 14, 28), tm); tr.rotation.y = Math.PI / 2; tr.castShadow = true; w.add(tr);
          var rm = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 18), am); rm.rotation.z = Math.PI / 2; w.add(rm);
          return w;
        }
        var fw = mkW(0.68), rw = mkW(-0.68); g.add(fw, rw);
        var eng = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.78), fm); eng.position.set(0, 0.36, -0.02); eng.castShadow = true; g.add(eng);
        var cw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.34), bm); cw.position.set(0, 0.74, 0.52); cw.rotation.x = 0.22; cw.castShadow = true; g.add(cw);
        var fr = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.96), bm); fr.position.set(0, 0.58, -0.18); fr.castShadow = true; g.add(fr);
        var st = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.86), sm); st.position.set(0, 0.71, -0.1); st.castShadow = true; g.add(st);
        var hb = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 10), fm); hb.rotation.z = Math.PI / 2; hb.position.set(0, 0.98, 0.44); g.add(hb);
        var hl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 16), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })); hl.rotation.x = Math.PI / 2; hl.position.set(0, 0.78, 0.69); g.add(hl);
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.05), new THREE.MeshBasicMaterial({ color: 0xff3b3b })); tl.position.set(0, 0.65, -0.68); g.add(tl);
        var mShw = new THREE.Mesh(new THREE.CircleGeometry(0.88, 24), new THREE.MeshBasicMaterial({ color: 0x03050a, transparent: true, opacity: 0.4, depthWrite: false }));
        mShw.rotation.x = -Math.PI / 2; mShw.scale.set(0.55, 1.32, 1); mShw.position.set(0, 0.015, 0); g.add(mShw);
        var jkMat = new THREE.MeshPhysicalMaterial({ color: jktCol, roughness: 0.46, metalness: 0.1, clearcoat: 0.25 });
        var dpMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.04 });
        var dsMat = new THREE.MeshStandardMaterial({ color: 0xd99b72, roughness: 0.6, metalness: 0.02 });
        var hlmMat = new THREE.MeshPhysicalMaterial({ color: 0x0b7a4b, roughness: 0.22, metalness: 0.25, clearcoat: 0.9 });
        var drv = new THREE.Group(); drv.position.set(0, 0, 0.16); g.add(drv);
        [-0.14, 0.14].forEach(function (ls) {
          var th = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.22, 4, 8), dpMat); th.position.set(ls, 0.66, 0.11); th.rotation.x = 0.85; th.castShadow = true; drv.add(th);
          var sh = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.24, 4, 8), dpMat); sh.position.set(ls, 0.42, 0.16); sh.rotation.x = -0.18; drv.add(sh);
          var so = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.17), fm); so.position.set(ls, 0.24, 0.16); drv.add(so);
        });
        var dTorso = new THREE.Group(); dTorso.position.set(0, 0.76, 0); dTorso.rotation.x = 0.18; drv.add(dTorso);
        var dChest = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.25, 6, 12), jkMat); dChest.position.set(0, 0.21, 0); dChest.castShadow = true; dTorso.add(dChest);
        var dStr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.24), new THREE.MeshStandardMaterial({ color: 0xffc20e, roughness: 0.35 })); dStr.position.set(0, 0.25, 0); dTorso.add(dStr);
        var dLA = new THREE.Group(); dLA.position.set(-0.18, 0.32, 0.02); dLA.rotation.x = -1.05; dLA.rotation.z = -0.08;
        var dLAm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.26, 4, 8), jkMat); dLAm.position.y = -0.14; dLAm.castShadow = true; dLA.add(dLAm); dTorso.add(dLA);
        var dRA = new THREE.Group(); dRA.position.set(0.18, 0.32, 0.02); dRA.rotation.x = -1.05; dRA.rotation.z = 0.08;
        var dRAm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.26, 4, 8), jkMat); dRAm.position.y = -0.14; dRAm.castShadow = true; dRA.add(dRAm); dTorso.add(dRA);
        var dHead = new THREE.Group(); dHead.position.set(0, 0.49, 0.03); dTorso.add(dHead);
        dHead.add(new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), dsMat));
        var hlm = new THREE.Mesh(new THREE.SphereGeometry(0.158, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.68), hlmMat); hlm.rotation.x = -0.2; hlm.position.y = 0.015; hlm.castShadow = true; dHead.add(hlm);
        var vis = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.075, 0.09), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18, metalness: 0.75 })); vis.position.set(0, 0.01, 0.12); dHead.add(vis);
        g.visible = false; scene.add(g);
        return { g: g, fw: fw, rw: rw, torso: dTorso, head: dHead, rArm: dRA, drv: drv, jk: jkMat, hlm: hlmMat, bike: bm };
      }
      function buildKid(cfg) {
        var g = new THREE.Group();
        var sMat = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.58, metalness: 0.06 });
        var pMat = new THREE.MeshStandardMaterial({ color: cfg.pants, roughness: 0.72, metalness: 0.04 });
        var skMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.62, metalness: 0.02 });
        var hrMat = new THREE.MeshStandardMaterial({ color: cfg.hair, roughness: 0.78, metalness: 0.05 });
        var pkMat = new THREE.MeshStandardMaterial({ color: cfg.pack, roughness: 0.52, metalness: 0.12 });
        var shMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5, metalness: 0.08 });
        var shw = new THREE.Mesh(new THREE.CircleGeometry(0.24, 18), new THREE.MeshBasicMaterial({ color: 0x03050a, transparent: true, opacity: 0.36, depthWrite: false }));
        shw.rotation.x = -Math.PI / 2; shw.position.y = 0.015; g.add(shw);
        var pelvis = new THREE.Group(); pelvis.position.set(0, 0.44, 0); g.add(pelvis);
        var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.18, 6, 12), sMat); torso.position.set(0, 0.18, 0); torso.castShadow = true; pelvis.add(torso);
        var pack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.21, 0.1), pkMat); pack.position.set(0, 0.19, -0.13); pack.castShadow = true; pelvis.add(pack);
        var headG = new THREE.Group(); headG.position.set(0, 0.41, 0.01); pelvis.add(headG);
        var hd = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 14), skMat); hd.castShadow = true; headG.add(hd);
        var hr = new THREE.Mesh(new THREE.SphereGeometry(0.134, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), cfg.cap ? pkMat : hrMat);
        hr.rotation.x = -0.22; hr.position.y = 0.01; headG.add(hr);
        if (cfg.cap) { var bm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.1), pkMat); bm.position.set(0, 0.045, 0.11); bm.rotation.x = 0.12; headG.add(bm); }
        function mkArm(side) {
          var pv = new THREE.Group(); pv.position.set(side * 0.155, 0.28, 0);
          var am = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.19, 4, 8), sMat); am.position.y = -0.1; am.castShadow = true; pv.add(am);
          var hn = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), skMat); hn.position.y = -0.22; pv.add(hn);
          pelvis.add(pv); return pv;
        }
        function mkLeg(side) {
          var hp = new THREE.Group(); hp.position.set(side * 0.072, 0.01, 0);
          var th = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.14, 4, 8), pMat); th.position.y = -0.1; th.castShadow = true; hp.add(th);
          var kn = new THREE.Group(); kn.position.set(0, -0.21, 0); hp.add(kn);
          var sn = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.14, 4, 8), skMat); sn.position.y = -0.1; sn.castShadow = true; kn.add(sn);
          var so = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.052, 0.135), shMat); so.position.set(0, -0.2, 0.025); so.castShadow = true; kn.add(so);
          pelvis.add(hp); return { hip: hp, knee: kn };
        }
        var lArm = mkArm(-1), rArm = mkArm(1), lLeg = mkLeg(-1), rLeg = mkLeg(1);
        var holdG = new THREE.Group(); holdG.position.set(0, 0.17, 0.2); pelvis.add(holdG);
        var hBox = giftMesh(1, 0xef4444), hEnv = giftMesh(2, 0xffffff); holdG.add(hBox, hEnv); holdG.visible = false;
        g.scale.setScalar(cfg.scale); g.visible = true; scene.add(g);
        return { holdG: holdG, hBox: hBox, hEnv: hEnv, g: g, shw: shw, pelvis: pelvis, headG: headG, lArm: lArm, rArm: rArm, lLeg: lLeg, rLeg: rLeg, sc: cfg.scale };
      }

      /* Donatur (orang dewasa berdiri/jalan/duduk) */
      function buildDonor(skinCol) {
        var g = new THREE.Group();
        var jk = new THREE.MeshPhysicalMaterial({ color: 0x10b981, roughness: 0.46, metalness: 0.1, clearcoat: 0.25 });
        var pn = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.04 });
        var sk = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.6, metalness: 0.02 });
        var hm = new THREE.MeshPhysicalMaterial({ color: 0x0b7a4b, roughness: 0.22, metalness: 0.25, clearcoat: 0.9 });
        var shM = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 });
        var yl = new THREE.MeshStandardMaterial({ color: 0xffc20e, roughness: 0.35 });
        var shw = new THREE.Mesh(new THREE.CircleGeometry(0.36, 18), new THREE.MeshBasicMaterial({ color: 0x03050a, transparent: true, opacity: 0.38, depthWrite: false }));
        shw.rotation.x = -Math.PI / 2; shw.position.y = 0.015; g.add(shw);
        var pelvis = new THREE.Group(); pelvis.position.y = 0.9; g.add(pelvis);
        var hips = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.1, 6, 12), pn); hips.rotation.z = Math.PI / 2; hips.castShadow = true; pelvis.add(hips);
        function mkLeg(side) {
          var hp = new THREE.Group(); hp.position.set(side * 0.1, 0, 0);
          var th = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.3, 4, 8), pn); th.position.y = -0.21; th.castShadow = true; hp.add(th);
          var kn = new THREE.Group(); kn.position.y = -0.42; hp.add(kn);
          var sn = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 4, 8), pn); sn.position.y = -0.2; sn.castShadow = true; kn.add(sn);
          var so = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.06, 0.2), shM); so.position.set(0, -0.43, 0.04); so.castShadow = true; kn.add(so);
          pelvis.add(hp); return { hip: hp, knee: kn };
        }
        var lLeg = mkLeg(-1), rLeg = mkLeg(1);
        var torso = new THREE.Group(); pelvis.add(torso);
        var chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.28, 6, 12), jk); chest.position.y = 0.3; chest.castShadow = true; torso.add(chest);
        var band = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.07, 0.27), yl); band.position.y = 0.38; torso.add(band);
        var headG = new THREE.Group(); headG.position.y = 0.76; torso.add(headG);
        var hd = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), sk); hd.castShadow = true; headG.add(hd);
        var hl = new THREE.Mesh(new THREE.SphereGeometry(0.158, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.68), hm); hl.rotation.x = -0.2; hl.position.y = 0.015; hl.castShadow = true; headG.add(hl);
        var vs = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.075, 0.09), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18, metalness: 0.75 })); vs.position.set(0, 0.01, 0.12); headG.add(vs);
        function mkArm(side) {
          var sh = new THREE.Group(); sh.position.set(side * 0.21, 0.52, 0); torso.add(sh);
          var ua = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), jk); ua.position.y = -0.14; ua.castShadow = true; sh.add(ua);
          var el = new THREE.Group(); el.position.y = -0.28; sh.add(el);
          var fa = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.18, 4, 8), jk); fa.position.y = -0.13; el.add(fa);
          var hn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), sk); hn.position.y = -0.27; el.add(hn);
          return { sh: sh, el: el };
        }
        var lArm = mkArm(-1), rArm = mkArm(1);
        var anchor = new THREE.Group(); anchor.position.set(0, 0.4, 0.4); torso.add(anchor);
        g.scale.setScalar(0.95); g.visible = false; scene.add(g);
        return { g: g, pelvis: pelvis, torso: torso, headG: headG, lArm: lArm, rArm: rArm, lLeg: lLeg, rLeg: rLeg, anchor: anchor, jk: jk, hm: hm };
      }
      function poseDonor(dn, sit, ga, gp, carry, give, wave, lookY, t) {
        var s1 = Math.sin(gp), s2 = Math.sin(gp + Math.PI);
        var ns = 1 - sit;
        dn.lLeg.hip.rotation.x = -s1 * 0.55 * ga * ns - 1.5 * sit;
        dn.rLeg.hip.rotation.x = -s2 * 0.55 * ga * ns - 1.5 * sit;
        dn.lLeg.knee.rotation.x = Math.max(0, Math.cos(gp)) * 0.7 * ga * ns + 1.5 * sit;
        dn.rLeg.knee.rotation.x = Math.max(0, Math.cos(gp + Math.PI)) * 0.7 * ga * ns + 1.5 * sit;
        dn.lLeg.hip.rotation.z = -0.05 * sit; dn.rLeg.hip.rotation.z = 0.05 * sit;
        dn.pelvis.position.y = 0.9 - 0.4 * sit + Math.abs(s1) * 0.025 * ga;
        dn.torso.rotation.x = 0.04 * ga + 0.05 * sit;
        var lsh = s1 * 0.5 * ga, rsh = s2 * 0.5 * ga, lel = 0, rel = 0;
        lsh = lerpN(lsh, -0.5, sit); rsh = lerpN(rsh, -0.5, sit); lel = lerpN(lel, -0.9, sit); rel = lerpN(rel, -0.9, sit);
        lsh = lerpN(lsh, -0.9, carry); rsh = lerpN(rsh, -0.9, carry); lel = lerpN(lel, -0.9, carry); rel = lerpN(rel, -0.9, carry);
        lsh = lerpN(lsh, -1.4, give); rsh = lerpN(rsh, -1.4, give); lel = lerpN(lel, -0.1, give); rel = lerpN(rel, -0.1, give);
        rsh = lerpN(rsh, -2.7, wave); rel = lerpN(rel, -0.35 + Math.sin(t * 9) * 0.45, wave);
        dn.lArm.sh.rotation.x = lsh; dn.rArm.sh.rotation.x = rsh; dn.lArm.el.rotation.x = lel; dn.rArm.el.rotation.x = rel;
        dn.headG.rotation.y = lookY; dn.headG.rotation.x = -0.05 - 0.06 * sit;
      }
      function buildDonorSeat(deg) {
        var c = pol(3.3, deg), grp = new THREE.Group();
        [-0.12, 0, 0.12].forEach(function (z) { var sl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.045, 0.12), bWoodMat); sl.position.set(0, 0.42, z); sl.castShadow = true; sl.receiveShadow = true; grp.add(sl); });
        [-0.4, 0.4].forEach(function (x) { var lg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.4), bIronMat); lg.position.set(x, 0.21, 0); lg.castShadow = true; grp.add(lg); });
        [0.62, 0.76].forEach(function (y) { var bk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.04), bWoodMat); bk.position.set(0, y, -0.22); bk.rotation.x = -0.1; bk.castShadow = true; grp.add(bk); });
        grp.position.set(c.x, plazaGroundY(c.x, c.z), c.z);
        grp.rotation.y = Math.atan2(monX - c.x, monZ - c.z);
        scene.add(grp);
        var f = new THREE.Vector3(monX - c.x, 0, monZ - c.z).normalize();
        return { c: c, f: f, sit: new THREE.Vector3(c.x - f.x * 0.05, 0, c.z - f.z * 0.05), stand: new THREE.Vector3(c.x + f.x * 0.55, 0, c.z + f.z * 0.55) };
      }

      /* 6 anak berkumpul melingkar di bawah logo (tidak berlari) */
      var KID_CFG = [
        { a: 12,  r: 1.75, shirt: 0xf59e0b, pants: 0x1e293b, pack: 0x0b7a4b, skin: 0xd99b72, hair: 0x18181b, cap: true,  scale: 1.06 },
        { a: 72,  r: 1.85, shirt: 0x10b981, pants: 0x1e3a5f, pack: 0xffc20e, skin: 0xe2ad84, hair: 0x1f1916, cap: false, scale: 0.96 },
        { a: 132, r: 1.7,  shirt: 0x38bdf8, pants: 0x1f2937, pack: 0xf97316, skin: 0xc98a63, hair: 0x171717, cap: false, scale: 0.9 },
        { a: 192, r: 1.8,  shirt: 0xf472b6, pants: 0x1e293b, pack: 0x0b7a4b, skin: 0xd99b72, hair: 0x27201c, cap: false, scale: 1.0 },
        { a: 252, r: 1.9,  shirt: 0xa78bfa, pants: 0x1f2937, pack: 0xffc20e, skin: 0xe2ad84, hair: 0x18181b, cap: true,  scale: 0.93 },
        { a: 312, r: 1.7,  shirt: 0xfb7185, pants: 0x334155, pack: 0x38bdf8, skin: 0xc98a63, hair: 0x1f1916, cap: false, scale: 0.88 }
      ];
      var KIDS = KID_CFG.map(function (c, i) {
        var k = buildKid(c), p = pol(c.r, c.a);
        k.bx = p.x; k.bz = p.z; k.px = p.x; k.pz = p.z; k.s = 0; k.sT = 0; k.reach = 0; k.dx = p.x; k.dz = p.z; k.fx = monX; k.fz = monZ;
        k.hd = Math.atan2(monX - p.x, monZ - p.z); k.gp = 0; k.held = 0; k.joy = 0; k.cheer = 0; k.cheerWait = 0; k.ph = i * 1.7 + 0.4; k.ready = false;
        k.g.position.set(p.x, plazaGroundY(p.x, p.z), p.z); k.g.rotation.y = k.hd;
        return k;
      });

      /* Donatur ojol: 2 jalur (kanan & kiri), datang bergantian terus-menerus */
      var DON_CFG = [
        { lane: 42,  cw: true,  seatA: 30,  kids: [0, 1], skin: 0xd99b72 },
        { lane: 150, cw: false, seatA: 162, kids: [2, 3], skin: 0xc98a63 }
      ];
      var JK_COLS = [0x10b981, 0xf59e0b, 0x38bdf8, 0xf43f5e, 0x8b5cf6, 0xf97316, 0x14b8a6];
      var HM_COLS = [0x0b7a4b, 0x14532d, 0x0f766e, 0x1e3a8a];
      var BIKE_COLS = [0x0b7a4b, 0x14532d, 0x0f766e, 0x1d4ed8, 0xb91c1c];
      var V_WALK = 1.5;
      var DONORS = DON_CFG.map(function (cfg, idx) {
        var d = { cfg: cfg, idx: idx, n: -1, spin: 0, gp: 0, hdW: 0, ready: false, gave: false, kid: null, gType: 1 };
        var th = cfg.lane * Math.PI / 180;
        var P = pol(6.7, cfg.lane);
        var hx = cfg.cw ? Math.sin(th) : -Math.sin(th), hz = cfg.cw ? -Math.cos(th) : Math.cos(th);
        d.P = P; d.hx = hx; d.hz = hz; d.hd = Math.atan2(hx, hz);
        d.moto = buildOjolMoto(BIKE_COLS[idx], JK_COLS[idx]);
        d.donor = buildDonor(cfg.skin);
        var Q = new THREE.Vector3(P.x - 2 * hx, 0, P.z - 2 * hz), P2 = new THREE.Vector3(P.x + 1.9 * hx, 0, P.z + 1.9 * hz);
        if (cfg.cw) {
          d.arr = new THREE.CatmullRomCurve3([new THREE.Vector3(roadX(10) + 1.6, 0, 10), new THREE.Vector3(monX + 3.8, 0, 6.0), Q, P.clone()]);
          d.dep = new THREE.CatmullRomCurve3([P.clone(), P2, new THREE.Vector3(roadX(-2.5) + 7.4, 0, -2.5), new THREE.Vector3(roadX(-16) + 7.4, 0, -16), new THREE.Vector3(roadX(-52) + 7.4, 0, -52)]);
        } else {
          d.arr = new THREE.CatmullRomCurve3([new THREE.Vector3(roadX(10) - 1.4, 0, 10), new THREE.Vector3(monX - 3.0, 0, 7.4), new THREE.Vector3(monX - 4.6, 0, 4.6), Q, P.clone()]);
          d.dep = new THREE.CatmullRomCurve3([P.clone(), P2, new THREE.Vector3(roadX(-8) - 7.4, 0, -8), new THREE.Vector3(roadX(-18) - 7.4, 0, -18), new THREE.Vector3(roadX(-52) - 7.4, 0, -52)]);
        }
        d.arrLen = d.arr.getLength(); d.depLen = d.dep.getLength();
        /* titik turun dari motor (sisi yang menghadap plaza), titik serah-terima, kursi */
        var cx = Math.cos(d.hd), cz = -Math.sin(d.hd), sg = 1;
        var dA = Math.hypot(P.x + cx * 0.62 - monX, P.z + cz * 0.62 - monZ), dB = Math.hypot(P.x - cx * 0.62 - monX, P.z - cz * 0.62 - monZ);
        if (dB < dA) sg = -1;
        d.dm = new THREE.Vector3(P.x + sg * cx * 0.62, 0, P.z + sg * cz * 0.62);
        d.ho = pol(2.95, cfg.lane);
        d.seat = buildDonorSeat(cfg.seatA);
        d.kidDest = cfg.kids.map(function (ki, j) { return pol(2.3, cfg.lane + (j === 0 ? -9 : 9)); });
        d.gW = new THREE.Group(); d.gBox = giftMesh(1, 0xef4444); d.gEnv = giftMesh(2, 0xffffff); d.gW.add(d.gBox, d.gEnv); d.gW.visible = false; scene.add(d.gW);
        var L1 = Math.hypot(d.ho.x - d.dm.x, d.ho.z - d.dm.z), L2 = Math.hypot(d.seat.stand.x - d.ho.x, d.seat.stand.z - d.ho.z), L3 = Math.hypot(d.seat.stand.x - d.dm.x, d.seat.stand.z - d.dm.z);
        var T = {}; T.arr = 3.4; T.dm0 = T.arr + 0.4; T.dm1 = T.dm0 + 0.6; T.w1 = T.dm1 + L1 / V_WALK; T.g1 = T.w1 + 2.3;
        T.s1 = T.g1 + L2 / V_WALK + 0.2; T.sit1 = T.s1 + 0.8; T.st0 = T.sit1 + 7.0; T.st1 = T.st0 + 0.7;
        T.wb1 = T.st1 + L3 / V_WALK; T.rm1 = T.wb1 + 0.55; T.dp0 = T.rm1 + 0.3; T.dp1 = T.dp0 + 5.6;
        d.T = T;
        d.msPos = new THREE.Vector3(P.x + hx * 0.16, 0.28, P.z + hz * 0.16);
        return d;
      });
      var CYC = Math.max(30, DONORS[0].T.dp1 + 1.5, DONORS[1].T.dp1 + 1.5);
      DONORS[0].delay = 0; DONORS[1].delay = CYC / 2;
      var tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3(), mP = new THREE.Vector3(), mT = new THREE.Vector3();

      function startCycle(d, n) {
        d.n = n; d.gave = false; d.spin = 0;
        var jc = JK_COLS[(n * 2 + d.idx * 3) % JK_COLS.length], hc = HM_COLS[(n + d.idx) % HM_COLS.length], bc = BIKE_COLS[(n * 3 + d.idx) % BIKE_COLS.length];
        d.moto.jk.color.setHex(jc); d.donor.jk.color.setHex(jc); d.moto.hlm.color.setHex(hc); d.donor.hm.color.setHex(hc); d.moto.bike.color.setHex(bc);
        d.gType = ((n + d.idx) % 2) + 1; d.gCol = GIFT_COLS[(n + d.idx * 2) % GIFT_COLS.length];
        d.gBox.userData.body.color.setHex(d.gCol);
        d.kidSlot = n % 2; d.kid = KIDS[d.cfg.kids[d.kidSlot]];
        d.ready = false;
      }

      function updateDonor(d, dt, mRate) {
        var x = animT - d.delay, T = d.T, m = d.moto, dn = d.donor, gW = d.gW;
        if (x < 0) { m.g.visible = false; dn.g.visible = false; gW.visible = false; return; }
        var n = Math.floor(x / CYC), lt = x - n * CYC;
        if (n !== d.n) startCycle(d, n);
        var mRot = d.hd;
        /* ---- motor ---- */
        if (lt < T.dp1) {
          m.g.visible = true;
          if (lt < T.arr) {
            var u = lt / T.arr, e = 1 - (1 - u) * (1 - u);
            d.arr.getPointAt(e, mP); d.arr.getTangentAt(e, mT); mRot = Math.atan2(mT.x, mT.z);
            d.spin += (d.arrLen / T.arr) * ((1 - u) * 2) * dt * mRate * 3.1;
          } else if (lt < T.dp0) {
            mP.copy(d.P);
          } else {
            var du = (lt - T.dp0) / (T.dp1 - T.dp0), de = du * du;
            d.dep.getPointAt(de, mP); d.dep.getTangentAt(de, mT); mRot = Math.atan2(mT.x, mT.z);
            d.spin += (d.depLen / (T.dp1 - T.dp0)) * (du * 2) * dt * mRate * 3.1;
          }
          m.g.position.set(mP.x, 0.02, mP.z); m.g.rotation.y = mRot;
          m.fw.rotation.x = d.spin; m.rw.rotation.x = d.spin;
          m.drv.visible = (lt < T.dm0 || lt >= T.rm1);
          m.torso.rotation.x = 0.22; m.head.rotation.y = 0; m.rArm.rotation.x = -1.05; m.rArm.rotation.z = 0.08;
        } else { m.g.visible = false; m.drv.visible = true; }

        /* ---- donatur turun / jalan / memberi / duduk ---- */
        var onFoot = lt >= T.dm0 && lt < T.rm1;
        dn.g.visible = onFoot;
        var kd = d.kid, giftMode = 0;
        if (onFoot) {
          var px, pz, py, wantHd = d.hd, sit = 0, carry = 0, give = 0, wave = 0, look = 0, moving = true;
          if (lt < T.dm1) {
            var u1 = (lt - T.dm0) / (T.dm1 - T.dm0), s1 = sstep(u1);
            px = lerpN(d.msPos.x, d.dm.x, s1); pz = lerpN(d.msPos.z, d.dm.z, s1);
            py = lerpN(0.28, plazaGroundY(d.dm.x, d.dm.z), s1) + Math.sin(u1 * Math.PI) * 0.2;
            sit = 1 - s1; wantHd = d.hd; moving = false;
            giftMode = 1;
          } else if (lt < T.w1) {
            var u2 = (lt - T.dm1) / (T.w1 - T.dm1), s2 = u2;
            px = lerpN(d.dm.x, d.ho.x, s2); pz = lerpN(d.dm.z, d.ho.z, s2); py = plazaGroundY(px, pz);
            wantHd = Math.atan2(d.ho.x - d.dm.x, d.ho.z - d.dm.z); carry = 1; giftMode = 2;
          } else if (lt < T.g1) {
            var u3 = (lt - T.w1) / (T.g1 - T.w1);
            px = d.ho.x; pz = d.ho.z; py = plazaGroundY(px, pz); moving = false;
            var tk = d.kidDest[d.kidSlot];
            wantHd = Math.atan2(tk.x - px, tk.z - pz);
            carry = 1 - sstep((u3 - 0.1) / 0.15); give = sstep((u3 - 0.1) / 0.2) * (1 - sstep((u3 - 0.65) / 0.25));
            if (u3 < 0.3) giftMode = 2;
            else if (u3 < 0.58) giftMode = 3;
            else giftMode = 0;
            if (u3 >= 0.58 && !d.gave) {
              d.gave = true; kd.held = d.gType; kd.joy = 1.6; kd.reach = 0;
              kd.hBox.userData.body.color.setHex(d.gCol);
              for (var ci = 0; ci < KIDS.length; ci++) if (KIDS[ci] !== kd) { KIDS[ci].cheer = 1.1; KIDS[ci].cheerWait = 0.15 + ((ci * 0.37) % 0.5); }
            }
            d.u3 = u3;
            look = 0;
          } else if (lt < T.s1) {
            var u4 = (lt - T.g1) / (T.s1 - T.g1);
            px = lerpN(d.ho.x, d.seat.stand.x, sstep(u4)); pz = lerpN(d.ho.z, d.seat.stand.z, sstep(u4)); py = plazaGroundY(px, pz);
            wantHd = (u4 > 0.75) ? Math.atan2(d.seat.f.x, d.seat.f.z) : Math.atan2(d.seat.stand.x - d.ho.x, d.seat.stand.z - d.ho.z);
          } else if (lt < T.sit1) {
            var u5 = sstep((lt - T.s1) / (T.sit1 - T.s1));
            px = lerpN(d.seat.stand.x, d.seat.sit.x, u5); pz = lerpN(d.seat.stand.z, d.seat.sit.z, u5); py = plazaGroundY(px, pz);
            sit = u5; wantHd = Math.atan2(d.seat.f.x, d.seat.f.z); moving = false;
          } else if (lt < T.st0) {
            var ts = lt - T.sit1;
            px = d.seat.sit.x; pz = d.seat.sit.z; py = plazaGroundY(px, pz); sit = 1; moving = false;
            wantHd = Math.atan2(d.seat.f.x, d.seat.f.z);
            wave = sstep((ts - 2.6) / 0.4) * (1 - sstep((ts - 4.2) / 0.4));
            look = Math.sin(ts * 0.9) * 0.4;
          } else if (lt < T.st1) {
            var u6 = sstep((lt - T.st0) / (T.st1 - T.st0));
            px = lerpN(d.seat.sit.x, d.seat.stand.x, u6); pz = lerpN(d.seat.sit.z, d.seat.stand.z, u6); py = plazaGroundY(px, pz);
            sit = 1 - u6; wantHd = Math.atan2(d.dm.x - d.seat.stand.x, d.dm.z - d.seat.stand.z); moving = false;
          } else if (lt < T.wb1) {
            var u7 = (lt - T.st1) / (T.wb1 - T.st1);
            px = lerpN(d.seat.stand.x, d.dm.x, u7); pz = lerpN(d.seat.stand.z, d.dm.z, u7); py = plazaGroundY(px, pz);
            wantHd = Math.atan2(d.dm.x - d.seat.stand.x, d.dm.z - d.seat.stand.z);
          } else {
            var u8 = (lt - T.wb1) / (T.rm1 - T.wb1), s8 = sstep(u8);
            px = lerpN(d.dm.x, d.msPos.x, s8); pz = lerpN(d.dm.z, d.msPos.z, s8);
            py = lerpN(plazaGroundY(d.dm.x, d.dm.z), 0.28, s8) + Math.sin(u8 * Math.PI) * 0.2;
            sit = s8; wantHd = d.hd; moving = false;
          }
          if (!d.ready) { d.hdW = wantHd; d.pxP = px; d.pzP = pz; d.ready = true; }
          var spd = moving ? Math.hypot(px - d.pxP, pz - d.pzP) / Math.max(dt, 1e-3) : 0;
          if (spd > 4) spd = 0;
          d.pxP = px; d.pzP = pz;
          d.hdW += shortestAng(d.hdW, wantHd) * (1 - Math.exp(-9 * dt));
          d.gp += spd * dt * 4.6;
          var ga = Math.min(1, spd / 1.2);
          dn.g.position.set(px, py, pz); dn.g.rotation.y = d.hdW;
          poseDonor(dn, sit, ga, d.gp, carry, give, wave, look, animT);
          /* kid yang menerima melangkah maju menyambut */
          if (lt >= T.w1 - 1.6 && lt < T.g1 + 0.4) {
            var kdst = d.kidDest[d.kidSlot];
            kd.sT = 1; kd.dx = kdst.x; kd.dz = kdst.z; kd.fx = d.ho.x; kd.fz = d.ho.z;
            if (lt >= T.w1 && !d.gave) kd.reach = Math.min(1, kd.reach + dt * 3); else if (d.gave) kd.reach = 0;
          }
        } else if (lt >= T.rm1) { d.ready = false; }

        /* ---- bingkisan / amplop ---- */
        if (giftMode === 0) { gW.visible = false; }
        else {
          gW.visible = true; d.gBox.visible = d.gType === 1; d.gEnv.visible = d.gType === 2;
          dn.g.updateMatrixWorld(true);
          if (giftMode === 1) {
            var gu = (lt - T.dm0) / (T.dm1 - T.dm0);
            tmpA.set(mP.x - Math.sin(mRot) * 0.4, 0.88, mP.z - Math.cos(mRot) * 0.4);
            dn.anchor.getWorldPosition(tmpB);
            gW.position.lerpVectors(tmpA, tmpB, sstep(gu));
            gW.rotation.y = d.hdW;
          } else if (giftMode === 2) {
            dn.anchor.getWorldPosition(gW.position); gW.rotation.y = d.hdW;
          } else {
            var gk = (d.u3 - 0.3) / 0.28, gs = sstep(gk);
            dn.anchor.getWorldPosition(tmpA); kd.holdG.getWorldPosition(tmpB);
            gW.position.lerpVectors(tmpA, tmpB, gs); gW.position.y += Math.sin(gs * Math.PI) * 0.08;
            gW.rotation.y = d.hdW;
          }
        }
      }

      function updateKids(dt, mRate) {
        var boost = Math.min(1, donateBoost);
        for (var i = 0; i < KIDS.length; i++) {
          var k = KIDS[i];
          k.s += (k.sT - k.s) * (1 - Math.exp(-4.5 * dt));
          var tx = lerpN(k.bx, k.dx, k.s), tz = lerpN(k.bz, k.dz, k.s);
          var spd = k.ready ? Math.hypot(tx - k.px, tz - k.pz) / Math.max(dt, 1e-3) : 0; if (spd > 4) spd = 0;
          k.ready = true; k.px = tx; k.pz = tz;
          var want = k.s > 0.12 ? Math.atan2(k.fx - tx, k.fz - tz) : Math.atan2(monX - tx, monZ - tz);
          k.hd += shortestAng(k.hd, want) * (1 - Math.exp(-6 * dt));
          k.gp += spd * dt * 7.5;
          var ga = Math.min(1, spd / 0.9), ss = Math.sin(k.gp), t = animT, ph = k.ph, hop = 0;
          if (k.joy > 0) { k.joy -= dt * mRate; hop += Math.abs(Math.sin((1.6 - k.joy) * Math.PI * 2.4)) * 0.14; }
          var cheering = false;
          if (k.cheerWait > 0) k.cheerWait -= dt * mRate;
          else if (k.cheer > 0) { k.cheer -= dt * mRate; hop += Math.abs(Math.sin((1.1 - k.cheer) * Math.PI * 2)) * 0.06; cheering = true; }
          if (boost > 0) hop += Math.abs(Math.sin(t * 6 + ph)) * 0.05 * boost;
          k.g.position.set(tx, plazaGroundY(tx, tz) + hop, tz); k.g.rotation.y = k.hd;
          k.shw.visible = true;
          k.pelvis.position.y = 0.44 + Math.sin(t * 1.8 + ph) * 0.006 + Math.abs(ss) * 0.03 * ga; k.pelvis.rotation.x = 0.06 + 0.08 * ga;
          k.headG.rotation.x = -0.28 * (1 - ga) - 0.08 * ga; k.headG.rotation.y = Math.sin(t * 0.6 + ph) * 0.35 * (1 - ga);
          k.lLeg.hip.rotation.x = -ss * 0.7 * ga; k.rLeg.hip.rotation.x = ss * 0.7 * ga;
          k.lLeg.knee.rotation.x = Math.max(0, ss) * 0.9 * ga; k.rLeg.knee.rotation.x = Math.max(0, -ss) * 0.9 * ga;
          k.lLeg.hip.rotation.z = 0; k.rLeg.hip.rotation.z = 0;
          var la = Math.sin(t * 1.3 + ph) * 0.06 + ss * 0.8 * ga, ra = Math.sin(t * 1.3 + ph + 1.2) * 0.06 - ss * 0.8 * ga;
          if (k.held > 0) { la = -1.0; ra = -1.0; }
          if (k.reach > 0.01) { la = lerpN(la, -1.5, k.reach); ra = lerpN(ra, -1.5, k.reach); }
          if (k.joy > 0.25) { la = -2.5 + Math.sin(t * 14) * 0.3; ra = -2.5 - Math.sin(t * 14) * 0.3; }
          else if (cheering || boost > 0.3) { la = -2.2 + Math.sin(t * 10 + ph) * 0.25; ra = -2.2 - Math.sin(t * 10 + ph) * 0.25; }
          k.lArm.rotation.x = la; k.rArm.rotation.x = ra;
          k.holdG.visible = k.held > 0; k.hBox.visible = k.held === 1; k.hEnv.visible = k.held === 2;
        }
      }
      function updateDonation(dt, mRate) {
        for (var ki = 0; ki < KIDS.length; ki++) { KIDS[ki].sT = 0; }
        for (var di = 0; di < DONORS.length; di++) updateDonor(DONORS[di], dt, mRate);
        updateKids(dt, mRate);
      }


      /* Gedung Pencakar Langit Ibu Kota + Lalu Lintas Kendaraan Ramai */
      var bldgCount = 52;
      var bldgMat = new THREE.MeshStandardMaterial({ color: 0x4b5c78, map: winMap, emissive: 0xffffff, emissiveMap: winEmMap, emissiveIntensity: 1.15, roughness: 0.38, metalness: 0.45 });
      var bldgs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bldgMat, bldgCount);
      var spires = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.08, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.3 }), bldgCount);
      var rBeacons = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30 }), bldgCount);
      var tSeed = 9183; function tRand() { tSeed = (tSeed * 16807) % 2147483647; return (tSeed - 1) / 2147483646; }
      var placed = 0, spCnt = 0, attempts = 0, bPal = [0x64748b, 0x475569, 0x52657d, 0x3b4d66];
      while (placed < bldgCount && attempts < 600) {
        attempts++;
        var far = placed >= 34, tz2 = far ? THREE.MathUtils.lerp(-30, -68, tRand()) : THREE.MathUtils.lerp(16, -54, tRand());
        var tx2 = far ? THREE.MathUtils.lerp(-38, 38, tRand()) : roadX(tz2) + (placed % 2 === 0 ? -1 : 1) * (10.2 + tRand() * 20);
        if (Math.abs(tx2 - roadX(tz2)) < 9.8 && !far) continue;
        if (Math.abs(tz2 + 22.5) < 5.2) continue;
        if (Math.hypot(tx2 - monX, tz2 - monZ) < 10.6) continue;
        var bw = 3.0 + tRand() * 3.8, bd = 3.0 + tRand() * 3.8, bh = (far ? 13 : 8) + tRand() * (far ? 17 : 15);
        dummy.position.set(tx2, bh * 0.5 - 0.05, tz2); dummy.rotation.set(0, Math.floor(tRand() * 2) * Math.PI * 0.5, 0); dummy.scale.set(bw, bh, bd); dummy.updateMatrix();
        bldgs.setMatrixAt(placed, dummy.matrix); bldgs.setColorAt(placed, new THREE.Color(bPal[placed % bPal.length]));
        if (bh > 16) {
          dummy.position.set(tx2, bh + 0.65, tz2); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); spires.setMatrixAt(spCnt, dummy.matrix);
          dummy.position.set(tx2, bh + 1.4, tz2); dummy.updateMatrix(); rBeacons.setMatrixAt(spCnt, dummy.matrix); spCnt++;
        }
        placed++;
      }
      bldgs.count = placed; bldgs.castShadow = true; bldgs.receiveShadow = true;
      bldgs.instanceMatrix.needsUpdate = true; if (bldgs.instanceColor) bldgs.instanceColor.needsUpdate = true; bldgs.computeBoundingSphere();
      spires.count = rBeacons.count = spCnt; spires.instanceMatrix.needsUpdate = rBeacons.instanceMatrix.needsUpdate = true;
      spires.computeBoundingSphere(); rBeacons.computeBoundingSphere();
      scene.add(bldgs, spires, rBeacons);

      function buildCityVeh(kind, col) {
        var g = new THREE.Group();
        var bm = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.28, metalness: 0.42, clearcoat: 0.75 });
        var gm = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18, metalness: 0.75 });
        var hm = new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), tm = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
        if (kind === "bus") {
          var bdy = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 3.3), bm); bdy.position.y = 0.78;
          var str = new THREE.Mesh(new THREE.BoxGeometry(1.17, 0.2, 3.32), new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 })); str.position.y = 0.56;
          var win = new THREE.Mesh(new THREE.BoxGeometry(1.17, 0.45, 2.95), gm); win.position.y = 1.02;
          var h1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.06), hm); h1.position.set(0, 0.46, 1.66);
          var t1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.06), tm); t1.position.set(0, 0.48, -1.66);
          g.add(bdy, str, win, h1, t1);
        } else if (kind === "scooter") {
          var ch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 1.05), bm); ch.position.y = 0.42;
          var rd = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.34, 4, 8), new THREE.MeshStandardMaterial({ color: 0x0b7a4b, roughness: 0.5 })); rd.position.set(0, 0.82, -0.05);
          var hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.25 })); hl2.position.set(0, 1.12, -0.02);
          var h2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.06), hm); h2.position.set(0, 0.56, 0.54);
          var t2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.06), tm); t2.position.set(0, 0.52, -0.54);
          g.add(ch, rd, hl2, h2, t2);
        } else {
          var lw = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.4, 2.05), bm); lw.position.y = 0.36;
          var cb = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.34, 1.1), gm); cb.position.set(0, 0.71, -0.08);
          var h3 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.09, 0.05), hm); h3.position.set(0, 0.38, 1.03);
          var t3 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.09, 0.05), tm); t3.position.set(0, 0.4, -1.03);
          g.add(lw, cb, h3, t3);
        }
        scene.add(g);
        return g;
      }
      var crossTraffic = [
        { m: buildCityVeh("bus", 0xe2e8f0), z: -21.2, dir: 1, x: -26, spd: 6.2 },
        { m: buildCityVeh("car", 0xf59e0b), z: -21.2, dir: 1, x: -8, spd: 7.4 },
        { m: buildCityVeh("scooter", 0x10b981), z: -21.2, dir: 1, x: 14, spd: 8.6 },
        { m: buildCityVeh("car", 0x38bdf8), z: -21.2, dir: 1, x: 30, spd: 6.8 },
        { m: buildCityVeh("bus", 0x0b7a4b), z: -23.8, dir: -1, x: 24, spd: 5.9 },
        { m: buildCityVeh("car", 0xef4444), z: -23.8, dir: -1, x: 6, spd: 7.8 },
        { m: buildCityVeh("scooter", 0xfbbf24), z: -23.8, dir: -1, x: -12, spd: 8.9 },
        { m: buildCityVeh("car", 0xf8fafc), z: -23.8, dir: -1, x: -32, spd: 7.1 }
      ];
      crossTraffic.forEach(function (v) { v.m.rotation.y = v.dir > 0 ? Math.PI / 2 : -Math.PI / 2; v.m.position.set(v.x, 0.02, v.z); });
      var sideTraffic = [
        { m: buildCityVeh("car", 0xe2e8f0), off: -7.4, dir: -1, z: 10, spd: 8.4 },
        { m: buildCityVeh("scooter", 0x10b981), off: -7.4, dir: -1, z: -28, spd: 9.6 },
        { m: buildCityVeh("car", 0xfbbf24), off: 7.4, dir: 1, z: -18, spd: 8.2 },
        { m: buildCityVeh("bus", 0x0b7a4b), off: 7.4, dir: 1, z: -48, spd: 6.4 }
      ];

      /* Lentera Bola Halus & Bintang Langit */
      var lCount = 52;
      var lanterns = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.85 }), lCount);
      var lData = [];
      for (var k = 0; k < lCount; k++) {
        var ang = (k / lCount) * Math.PI * 6, rad = 2.6 + (k % 7) * 1.65;
        lData.push({ x: monX + Math.cos(ang) * rad, z: monZ - 2.0 + Math.sin(ang) * rad * 0.65 - (k % 5) * 1.4, p: (k * 0.37) % 1, s: 0.035 + (k % 5) * 0.008, h: 9.2 + (k % 4) * 2.0, w: 0.65 + (k % 3) * 0.3, sc: 0.55 + (k % 4) * 0.2 });
        lanterns.setColorAt(k, new THREE.Color(k % 4 === 0 ? 0x34d399 : 0xffc20e));
      }
      if (lanterns.instanceColor) lanterns.instanceColor.needsUpdate = true;
      scene.add(lanterns);

      var sCount = 240, sPos = new Float32Array(sCount * 3);
      for (var si = 0; si < sCount; si++) {
        var st = tRand() * Math.PI * 2, sp = tRand() * Math.PI * 0.42, sr = 68 + tRand() * 34;
        sPos[si * 3] = Math.sin(sp) * Math.cos(st) * sr; sPos[si * 3 + 1] = Math.cos(sp) * sr * 0.65 + 6; sPos[si * 3 + 2] = Math.sin(sp) * Math.sin(st) * sr - 18;
      }
      var sGeo = new THREE.BufferGeometry(); sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
      var starMat = new THREE.PointsMaterial({ size: 0.75, map: sparkTex, transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffeec2 });
      scene.add(new THREE.Points(sGeo, starMat));

      var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
      var ptrMap = {}, ptrCount = 0, isDrag = false, prevPinch = 0;
      var tYaw = 0, tPitch = 0, tZoom = 1, oYaw = 0, oPitch = 0, oZoom = 1, vYaw = 0, vPitch = 0;
      function pinchDist() {
        var ks = Object.keys(ptrMap);
        if (ks.length < 2) return 0;
        var a = ptrMap[ks[0]], b = ptrMap[ks[1]];
        return Math.hypot(a.x - b.x, a.y - b.y);
      }
      function onDown(e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (!ptrMap[e.pointerId]) ptrCount++;
        ptrMap[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (ptrCount === 1) { isDrag = true; vYaw = 0; vPitch = 0; }
        else if (ptrCount >= 2) { prevPinch = pinchDist(); }
        try { renderer.domElement.setPointerCapture(e.pointerId); } catch (err) {}
      }
      function onMove(e) {
        ptr.tx = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
        ptr.ty = THREE.MathUtils.clamp(-(e.clientY / window.innerHeight) * 2 + 1, -1, 1);
        var trk = ptrMap[e.pointerId];
        if (trk && activeMode === "choose") {
          if (ptrCount === 1 && isDrag) {
            var dx = e.clientX - trk.x, dy = e.clientY - trk.y;
            trk.x = e.clientX; trk.y = e.clientY;
            var dY = -dx * 0.0085, dP = dy * 0.0065;
            tYaw += dY;
            tPitch = THREE.MathUtils.clamp(tPitch + dP, -0.14, 1.05);
            vYaw = dY; vPitch = dP;
            return;
          }
          trk.x = e.clientX; trk.y = e.clientY;
          if (ptrCount >= 2) {
            var cd = pinchDist();
            if (prevPinch > 4 && cd > 4) tZoom = THREE.MathUtils.clamp(tZoom * (prevPinch / cd), 0.48, 1.85);
            prevPinch = cd;
          }
        }
      }
      function onUp(e) {
        if (ptrMap[e.pointerId]) { delete ptrMap[e.pointerId]; ptrCount = Math.max(0, ptrCount - 1); }
        if (ptrCount === 0) isDrag = false;
        else if (ptrCount === 1) prevPinch = 0;
      }
      function onWheel(e) {
        if (activeMode !== "choose") return;
        e.preventDefault();
        tZoom = THREE.MathUtils.clamp(tZoom + e.deltaY * 0.001, 0.48, 1.85);
      }
      function onDbl() {
        if (activeMode !== "choose") return;
        tYaw = 0; tPitch = 0; tZoom = 1; vYaw = 0; vPitch = 0;
      }
      function onResize() {
        var nw = host.clientWidth || window.innerWidth, nh = host.clientHeight || window.innerHeight, na = nw / Math.max(nh, 1);
        camera.aspect = na; camera.fov = THREE.MathUtils.clamp(46 + (1 - Math.min(na, 1)) * 22, 46, 58);
        camera.updateProjectionMatrix(); renderer.setSize(nw, nh); applyDpr();
      }
      renderer.domElement.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
      renderer.domElement.addEventListener("dblclick", onDbl);
      window.addEventListener("resize", onResize);

      var camPos = camera.position.clone(), camLook = new THREE.Vector3(monX, 2.0, monZ);
      var desPos = new THREE.Vector3(), desLook = new THREE.Vector3(), last = performance.now(), animT = 0, rafId = 0, tLerp = activeTheme === "light" ? 1 : 0;

      function tick() {
        if (!alive) return;
        var now = performance.now(), dt = Math.min((now - last) / 1000, 0.08); last = now;
        var mRate = reduce ? 0.35 : 1;
        animT += dt * mRate;
        donateBoost = Math.max(0, donateBoost - dt * 0.7);

        tLerp = THREE.MathUtils.damp(tLerp, activeTheme === "light" ? 1 : 0, 4.5, dt);
        bgCol.copy(nightBg).lerp(dayBg, tLerp);
        fog.color.copy(bgCol); fog.density = THREE.MathUtils.lerp(0.0165, 0.0135, tLerp);
        hemi.color.setHex(0x6b93d6).lerp(new THREE.Color(0xfff5de), tLerp);
        hemi.groundColor.setHex(0x162234).lerp(new THREE.Color(0xcabaa0), tLerp);
        hemi.intensity = THREE.MathUtils.lerp(0.92, 1.05, tLerp);
        key.intensity = THREE.MathUtils.lerp(1.4, 2.15, tLerp);
        terrainMat.color.setHex(0x141d2b).lerp(new THREE.Color(0xc8d2de), tLerp);
        bldgMat.color.setHex(0x4b5c78).lerp(new THREE.Color(0xd5dfec), tLerp);
        bldgMat.emissiveIntensity = THREE.MathUtils.lerp(1.15, 0.15, tLerp);
        bulbMat.emissiveIntensity = THREE.MathUtils.lerp(2.4, 0.35, tLerp);
        starMat.opacity = THREE.MathUtils.lerp(0.62, 0.0, tLerp);
        horizonMat.opacity = THREE.MathUtils.lerp(0.36, 0.55, tLerp);
        beamMat.opacity = THREE.MathUtils.lerp(0.11, 0.045, tLerp) + donateBoost * 0.12;
        beacon.intensity = THREE.MathUtils.lerp(15, 7.5, tLerp) + donateBoost * 16;

        heart.rotation.y = Math.sin(animT * 0.85) * 0.36;
        heart.position.y = 4.45 + Math.sin(animT * 1.4) * 0.12;
        outerRing.rotation.y = animT * 0.35;
        outerRing.rotation.z = Math.sin(animT * 0.5) * 0.15;
        innerRing.rotation.x = -animT * 0.48;
        if (activeMode === "open") {
          logoMedallion.rotation.y = THREE.MathUtils.damp(logoMedallion.rotation.y, 0, 8, dt);
          logoMedallion.position.y = THREE.MathUtils.damp(logoMedallion.position.y, 2.02, 8, dt);
        } else {
          logoMedallion.rotation.y = Math.sin(animT * 0.85) * 0.22;
          logoMedallion.position.y = 2.02 + Math.sin(animT * 1.4 - 0.6) * 0.08;
        }
        for (var bi = 0; bi < benches.length; bi++) {
          var bn = benches[bi];
          for (var ai = 0; ai < bn.adults.length; ai++) {
            var ap = bn.adults[ai], ph = bn.phase + ai * 0.85;
            ap.torso.rotation.x = 0.08 + Math.sin(animT * 1.45 + ph) * 0.015;
            ap.head.rotation.y = Math.sin(animT * 0.8 + ph) * 0.045;
            ap.head.rotation.x = -0.22 + Math.sin(animT * 1.35 + ph - 0.5) * 0.02;
          }
        }

        updateDonation(dt, mRate);

        for (var cvi = 0; cvi < crossTraffic.length; cvi++) {
          var cv = crossTraffic[cvi]; cv.x += cv.dir * cv.spd * dt * mRate;
          if (cv.x > 48) cv.x = -48; if (cv.x < -48) cv.x = 48;
          cv.m.position.x = cv.x;
        }
        for (var svi = 0; svi < sideTraffic.length; svi++) {
          var sv = sideTraffic[svi]; sv.z += sv.dir * sv.spd * dt * mRate;
          if (sv.z > 32) sv.z = -62; if (sv.z < -62) sv.z = 32;
          var sx = roadX(sv.z) + sv.off, nx = roadX(sv.z + sv.dir * 0.6) + sv.off;
          sv.m.position.set(sx, 0.015, sv.z);
          sv.m.rotation.y = Math.atan2(nx - sx, sv.dir * 0.6);
        }

        var activeL = activeLite ? 20 : lCount;
        lanterns.count = activeL;
        for (var j = 0; j < activeL; j++) {
          var d = lData[j];
          d.p = (d.p + d.s * (1 + donateBoost * 2.8) * dt * mRate) % 1;
          dummy.position.set(d.x + Math.sin(animT * d.w + j) * 0.38, 0.6 + d.p * d.h, d.z + Math.cos(animT * 0.5 + j) * 0.28);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(d.sc * Math.max(0.18, Math.sin(d.p * Math.PI)));
          dummy.updateMatrix();
          lanterns.setMatrixAt(j, dummy.matrix);
        }
        lanterns.instanceMatrix.needsUpdate = true;

        ptr.x = THREE.MathUtils.damp(ptr.x, ptr.tx, 4.5, dt);
        ptr.y = THREE.MathUtils.damp(ptr.y, ptr.ty, 4.5, dt);
        if (activeMode === "choose") {
          if (!isDrag) {
            tYaw += vYaw * 0.85;
            tPitch = THREE.MathUtils.clamp(tPitch + vPitch * 0.85, -0.14, 1.05);
            var dec = Math.exp(-8 * dt);
            vYaw *= dec; vPitch *= dec;
          }
        } else {
          tYaw = 0; tPitch = 0; tZoom = 1; vYaw = 0; vPitch = 0;
        }
        var oLam = isDrag ? 18 : 7.5;
        oYaw = THREE.MathUtils.damp(oYaw, tYaw, oLam, dt);
        oPitch = THREE.MathUtils.damp(oPitch, tPitch, oLam, dt);
        oZoom = THREE.MathUtils.damp(oZoom, tZoom, oLam, dt);

        var vw = host.clientWidth || window.innerWidth, vh = host.clientHeight || window.innerHeight, curAsp = vw / Math.max(vh, 1);
        var wide = vw >= 768 && curAsp >= 0.95;
        var portZ = curAsp < 0.95 ? THREE.MathUtils.clamp((0.95 - curAsp) * 14.5, 0, 7.6) : 0;

        if (activeMode === "intro") {
          desPos.set(monX + 1.2, 2.3, 14.2 + portZ); desLook.set(monX, 2.0, monZ);
        } else if (activeMode === "donasi") {
          desPos.set(monX + 0.4 + ptr.x * 0.65, 3.25 + ptr.y * 0.3, 3.2 + portZ * 0.45); desLook.set(monX, 3.8, monZ);
        } else if (activeMode === "open") {
          desPos.set(monX, 2.06, monZ + 2.35 + portZ * 0.14); desLook.set(monX, 2.02, monZ);
        } else {
          var bX = monX + (wide ? 2.35 : -0.15), bY = wide ? 3.15 : 3.55 + portZ * 0.12, bZ = 10.8 + (wide ? 0 : portZ);
          if (wide) desLook.set(monX + 0.15, 2.05, monZ + 0.5);
          else desLook.set(monX - 0.35, 1.28, monZ + 1.2);
          var rX = bX - desLook.x, rY = bY - desLook.y, rZ = bZ - desLook.z;
          var bDist = Math.hypot(rX, rY, rZ), bYaw = Math.atan2(rX, rZ), bPitch = Math.asin(THREE.MathUtils.clamp(rY / bDist, -0.95, 0.95));
          var totY = bYaw + oYaw + ptr.x * 0.05 + Math.sin(animT * 0.35) * 0.012;
          var totP = THREE.MathUtils.clamp(bPitch + oPitch + ptr.y * 0.02 + Math.cos(animT * 0.45) * 0.006, 0.04, 1.22);
          var oDist = bDist * oZoom, hDist = oDist * Math.cos(totP);
          desPos.set(desLook.x + Math.sin(totY) * hDist, desLook.y + Math.sin(totP) * oDist, desLook.z + Math.cos(totY) * hDist);
        }

        var lam = activeMode === "open" ? 4.4 : (activeMode === "donasi" ? 3.2 : (isDrag ? 14 : 5.5));
        camPos.lerp(desPos, 1 - Math.exp(-lam * dt));
        camLook.lerp(desLook, 1 - Math.exp(-lam * dt));
        camera.position.copy(camPos); camera.lookAt(camLook);
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      }
      rafId = requestAnimationFrame(tick);

      cleanup = function () {
        cancelAnimationFrame(rafId);
        renderer.domElement.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        renderer.domElement.removeEventListener("wheel", onWheel);
        renderer.domElement.removeEventListener("dblclick", onDbl);
        window.removeEventListener("resize", onResize);
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) { if (Array.isArray(o.material)) o.material.forEach(function (m) { m.dispose(); }); else o.material.dispose(); }
        });
        envRT.dispose(); aspMap.dispose(); aspRough.dispose(); sparkTex.dispose(); logoTex.dispose(); winMap.dispose(); winEmMap.dispose(); renderer.dispose();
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
    later(keLogin, reduce ? 120 : 1120);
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
    var url = btn.getAttribute("data-url") || KITABISA_URL;
    var done = function () { btn.textContent = "Tersalin"; setTimeout(function () { btn.textContent = "Salin"; }, 1800); };
    function fallbackCopy() {
      try {
        var ta = document.createElement("textarea"); ta.value = url; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta);
        ta.select(); document.execCommand("copy"); document.body.removeChild(ta); done();
      } catch (e) {}
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(done, fallbackCopy); return; } } catch (e) {}
    fallbackCopy();
  }

  /* ---------- Tahun Baru: tampil 27 Des - 7 Jan. Pratinjau: tambahkan ?tahunbaru=1 ---------- */
  function rayakan(root) {
    var d = new Date(), m = d.getMonth(), t = d.getDate(), coba = /[?&]tahunbaru=1/.test(location.search);
    if (!coba && !((m === 11 && t >= 27) || (m === 0 && t <= 7))) return;
    var tahun = d.getFullYear() + (m === 0 ? 0 : 1), hemat = isLite();
    var h1 = root.querySelector(".ys-headline");
    if (h1) h1.insertAdjacentHTML("afterend", '<div style="display:inline-block;margin:2px 0 10px;padding:6px 14px;border-radius:99px;background:linear-gradient(135deg,#FFD45C,#F59E0B);color:#2A1A00;font-weight:800;font-size:14px">' + (m === 11 ? 'Selamat Menyambut' : 'Selamat') + ' Tahun Baru ' + tahun + '</div>');
    if (reduce) return;
    var c = document.createElement("canvas"), x = c.getContext("2d");
    if (!x) return;
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    root.insertBefore(c, root.querySelector(".ys-skip"));
    var W = 0, H = 0, api = [], lampion = [], warna = ["#4ADE80", "#FFD45C", "#FF5FA2", "#4FC3FF", "#B388FF", "#FF8A3D"], roket = [], kilat = [], lalu = 0, jeda = 0;
    function acak(a, b) { return a + Math.random() * (b - a); }
    function ukur() { W = c.width = c.clientWidth; H = c.height = c.clientHeight; }
    ukur();
    for (var i = 0; i < (hemat ? 3 : 9); i++) lampion.push({ x: Math.random(), y: Math.random(), v: acak(.012, .028), s: acak(7, 12), f: acak(0, 6) });
    function gambar(now) {
      if (!c.isConnected) return;
      requestAnimationFrame(gambar);
      var dt = (now - lalu) / 1000;
      if (hemat && dt < 1 / 30) return;
      lalu = now; dt = Math.min(dt, .05);
      if (W !== c.clientWidth || H !== c.clientHeight) ukur();
      /* jejak memudar tanpa menutupi adegan di belakang */
      x.globalCompositeOperation = "destination-out"; x.globalAlpha = 1;
      x.fillStyle = "rgba(0,0,0," + Math.min(1, dt * 9) + ")"; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "lighter"; x.lineCap = "round";
      jeda -= dt;
      if (jeda <= 0) {
        jeda = hemat ? 1.6 : acak(.35, .75);
        var tinggi = acak(.18, .42) * H, lama = acak(.6, .9);
        roket.push({ x: acak(.12, .88) * W, y: H * .8, vy: (tinggi - H * .8) / lama, t: lama, w: warna[Math.random() * warna.length | 0] });
      }
      roket = roket.filter(function (q) {
        q.t -= dt; q.y += q.vy * dt;
        x.strokeStyle = "#FFF1B8"; x.lineWidth = 3; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x, q.y + 16); x.stroke();
        if (q.t > 0) return true;
        var n = hemat ? 40 : 140, besar = Math.min(520, Math.max(290, W * .34));
        for (var k = 0; k < n; k++) { var a = Math.random() * 6.283, r = besar * (k % 3 ? acak(.85, 1) : acak(.3, .6)); api.push({ x: q.x, y: q.y, vx: Math.cos(a) * r, vy: Math.sin(a) * r, h: acak(.9, 1.25), w: k % 7 ? q.w : "#FFFFFF" }); }
        kilat.push({ x: q.x, y: q.y, h: 1, w: q.w, r: besar * .7 });
        return false;
      });
      kilat = kilat.filter(function (g) {
        g.h -= dt * 3; if (g.h <= 0) return false;
        var gr = x.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r); gr.addColorStop(0, g.w); gr.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = g.h * .12; x.fillStyle = gr; x.beginPath(); x.arc(g.x, g.y, g.r, 0, 6.283); x.fill(); x.globalAlpha = 1;
        return true;
      });
      api = api.filter(function (p) {
        var lx = p.x, ly = p.y;
        p.h -= dt * .65; p.vx *= 1 - dt * .9; p.vy = p.vy * (1 - dt * .9) + 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.h <= 0) return false;
        x.globalAlpha = Math.min(1, p.h); x.strokeStyle = p.w; x.lineWidth = W > 700 ? 6 : 4.5; x.beginPath(); x.moveTo(lx, ly); x.lineTo(p.x, p.y); x.stroke();
        x.globalAlpha = 1;
        return true;
      });
      x.globalCompositeOperation = "source-over";
      lampion.forEach(function (l) {
        l.y -= l.v * dt * 2; if (l.y < -.05) { l.y = .85; l.x = Math.random(); }
        var lx = l.x * W + Math.sin(now / 1400 + l.f) * 10, ly = l.y * H, s = l.s;
        x.globalAlpha = .22; x.fillStyle = "#FFB53A"; x.beginPath(); x.arc(lx, ly, s * 2, 0, 6.283); x.fill();
        x.globalAlpha = .95; x.beginPath(); x.moveTo(lx - s * .7, ly - s); x.lineTo(lx + s * .7, ly - s); x.lineTo(lx + s, ly + s * .6); x.lineTo(lx - s, ly + s * .6); x.closePath(); x.fill();
        x.fillStyle = "#FFF1B8"; x.fillRect(lx - s * .4, ly + s * .6, s * .8, s * .3);
      });
      x.globalAlpha = 1;
    }
    requestAnimationFrame(gambar);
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
      var teksRK = RUMAHKEBAIKAN_URL.replace(/^https?:\/\//i, "").replace(/\/$/, "");
      var HREF_RK = RUMAHKEBAIKAN_URL.replace(/&/g, "&amp;");
      overlay.innerHTML =
        '<div id="ys3dHost" aria-hidden="true"></div>' +
        '<div class="ys-scrim" aria-hidden="true"></div>' +
        '<button type="button" class="ys-skip">Lewati &rsaquo;</button>' +
        '<div class="ys-shell">' +
          '<header class="ys-hero">' +
            '<div class="ys-wordmark"><b>YAS<i>SA</i></b><span>Yayasan Salam Satu Aspal</span></div>' +
            '<h1 class="ys-headline">Satu aspal, <em>satu harapan.</em></h1>' +
            PROGS_HTML +
          '</header>' +
          '<section class="ys-gateway" aria-label="Pilihan Masuk YASSA">' +
            '<div class="ys-actions">' +
              '<button type="button" class="ys-act donasi" data-ys="donasi"><span class="ys-act-left"><span class="ys-act-ico">' + HEART_ICO + '</span><span class="ys-act-label">Donasi</span></span>' + CHEVRON_ICO + '</button>' +
              '<button type="button" class="ys-act login" data-ys="login"><span class="ys-act-left"><span class="ys-act-ico">' + SHIELD_ICO + '</span><span class="ys-act-label">Masuk Pengurus</span></span>' + CHEVRON_ICO + '</button>' +
            '</div>' +
          '</section>' +
        '</div>' +
        '<div class="ys-bloom"></div>' +
        '<div class="ys-backdrop" data-ys="kembali" aria-hidden="true"></div>' +
        '<div class="ys-sheet" role="dialog" aria-label="Pilihan donasi lewat Kitabisa">' +
          '<div class="ys-sheet-kicker">Yayasan Salam Satu Aspal · Kitabisa</div>' +
          '<h2>Pilih tujuan donasi</h2>' +
          '<p>Donasimu disalurkan resmi lewat Kitabisa. Pilih salah satu program di bawah.</p>' +
          '<div class="ys-opt">' +
            '<div class="ys-opt-title">' + HEART_ICO + 'Anak Yatim</div>' +
            '<p class="ys-opt-desc">Untuk anak yatim, yatim piatu, dan saudara disabilitas.</p>' +
            '<a class="ys-btn p" href="' + HREF + '" target="_blank" rel="noopener noreferrer">Donasi Anak Yatim</a>' +
          '</div>' +
          '<div class="ys-opt">' +
            '<div class="ys-opt-title">' + HEART_ICO + 'Rumah Kebaikan</div>' +
            '<p class="ys-opt-desc">Patungan untuk Rumah Kebaikan.</p>' +
            '<a class="ys-btn p" href="' + HREF_RK + '" target="_blank" rel="noopener noreferrer">Donasi Rumah Kebaikan</a>' +
          '</div>' +
          '<button type="button" class="ys-btn o" data-ys="kembali">Kembali</button>' +
        '</div>';
      document.body.appendChild(overlay);
      try { rayakan(overlay); } catch (e) {}
      var hostEl = overlay.querySelector("#ys3dHost");
      if (hostEl) cleanupScene = init3DScene(hostEl);

      overlay.addEventListener("click", function (e) {
        var pg = e.target.closest ? e.target.closest("[data-prog]") : null;
        if (pg) {
          var parts = pg.getAttribute("data-prog").split("|");
          var cap = overlay.querySelector("#ysProgCap");
          if (cap && parts.length === 2) {
            cap.innerHTML = "<b>" + parts[0] + "</b> &middot; <span>" + parts[1] + "</span>";
            overlay.querySelectorAll("[data-prog]").forEach(function (el) { el.classList.remove("on"); });
            pg.classList.add("on");
          }
          return;
        }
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
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
      navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); });
    }
  } catch (e) {}

  try {
    var tok = localStorage.getItem("yassa_token"), usr = localStorage.getItem("yassa_user");
    if (!tok || !usr) startSplash();
  } catch (e) {}
})();
