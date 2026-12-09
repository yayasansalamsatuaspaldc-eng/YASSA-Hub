/* YASSA – Intro login "Rumah Hangat & Lentera Harapan".
   Malam yang tenang dengan bulan sabit dan bintang; sebuah rumah dengan jendela yang menyala satu per satu,
   sementara lentera-lentera harapan (berhias hati) terbang pelan ke langit.
   Di depan rumah, anak-anak (ilustrasi) berkumpul bergandengan tangan sambil memandang lentera.
   - Pilihan Donasi & Login berupa dua lentera besar yang melayang; lentera yang disentuh terbang ke langit
   - Lentera "Donasi" -> menampilkan link Kitabisa (sekawanan lentera melambung dari atap rumah)
   - Lentera "Login" -> pintu rumah terbuka, cahaya hangat memenuhi layar, lalu menu login yang sudah ada muncul
   - Saat tombol Masuk ditekan -> layar mengabur + rumah mungil dengan jendela menyala & satu lentera berhati yang melayang ("Sedang masuk...")
   Matikan: tambahkan ?intro=0 di URL.  Tidak mengubah isi atau cara kerja login.
   (Nama file sengaja tetap login-motor.js supaya index.html tidak perlu diubah.) */
(function () {
  try { if (new URLSearchParams(location.search).get("intro") === "0") return; } catch (e) {}

  /* Link kampanye Kitabisa (bisa diganti lewat window.YASSA_KITABISA_URL) */
  var KITABISA_URL = window.YASSA_KITABISA_URL || "https://kitabisa.com/campaign/gojekbantuyatim?utm_source=socialsharing_donor_web_undefined&utm_medium=share_campaign_whatsapp&utm_campaign=share_detail_campaign";
  if (!/^https?:\/\//i.test(KITABISA_URL)) KITABISA_URL = "https://kitabisa.com/";
  KITABISA_URL = KITABISA_URL.replace(/["'<>\s]/g, "");

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var shown = false, overlay = null, mode = "intro", timers = [];

  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
  function isLight() { return document.documentElement.getAttribute("data-theme") === "light"; }
  function isLite() { return document.documentElement.classList.contains("lite-mode"); }

  /* ---------- CSS ---------- */
  var css = document.createElement("style");
  css.textContent = `
#ysOverlay{--ys-ink:#fff;--ys-sub:rgba(255,255,255,.72);--ys-wall:#2a3a55;--ys-wallln:#44577a;--ys-hill:#16332c;--ys-leaf:#1f6f4a;--ys-chim:#1f2c44;--ys-pane:#18233a;--ys-path:rgba(255,226,140,.22);--ys-prompt:#FFC20E;--w:min(88vw,360px,54vh);position:fixed;top:0;left:0;right:0;bottom:0;z-index:9000;overflow:hidden;color:var(--ys-ink);font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:linear-gradient(#090d18 0%,#111c33 55%,#1b2c46 100%);transition:opacity .45s ease}
#ysOverlay.light{--ys-ink:#1F2328;--ys-sub:rgba(31,35,40,.7);--ys-wall:#fffaf0;--ys-wallln:#d9c9a6;--ys-hill:#b6e0bd;--ys-leaf:#3dae72;--ys-chim:#d9b88a;--ys-pane:#6b7a99;--ys-path:rgba(214,170,80,.38);--ys-prompt:#9a6200;background:linear-gradient(#bfe0ff 0%,#fdeccb 70%,#fff3da 100%)}
#ysOverlay.out{opacity:0;pointer-events:none}
.ys-stars{position:absolute;top:0;left:0;right:0;height:62%;opacity:0;transition:opacity 1.6s ease;pointer-events:none}
#ysOverlay.lit .ys-stars{opacity:1}
#ysOverlay.light .ys-stars{display:none}
.ys-stars i{position:absolute;border-radius:50%;background:#fff;opacity:.9;box-shadow:0 0 5px 1px rgba(255,244,200,.95),0 0 12px 3px rgba(255,214,110,.55);animation:ysStar var(--d,3s) ease-in-out infinite;will-change:opacity,transform}
.ys-stars i.w{background:#cfe3ff;box-shadow:0 0 5px 1px rgba(190,220,255,.95),0 0 12px 3px rgba(130,180,255,.5)}
.ys-stars i.k::before,.ys-stars i.k::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:2px;background:linear-gradient(90deg,transparent,#fff,transparent);width:420%;height:1.5px}
.ys-stars i.k::after{width:1.5px;height:420%;background:linear-gradient(transparent,#fff,transparent)}
@keyframes ysStar{0%,100%{opacity:.15;transform:scale(.55)}50%{opacity:1;transform:scale(1.4)}}
@keyframes ysTw{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}
.ys-skip{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:14px;z-index:4;padding:7px 14px;border-radius:99px;border:1px solid rgba(128,128,128,.4);background:rgba(128,128,128,.14);color:inherit;font:inherit;font-size:12px;font-weight:700;cursor:pointer;transition:opacity .3s}
.ys-wrap{position:absolute;top:0;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(34px + env(safe-area-inset-top,0px)) 18px calc(22px + env(safe-area-inset-bottom,0px))}
.ys-brand{text-align:center;transition:opacity .5s,transform 1s}
.ys-brand b{display:block;font-size:34px;font-weight:900;letter-spacing:-.5px;line-height:1.05;opacity:0;transform:translateY(8px);transition:opacity .8s,transform .8s}
.ys-brand b i{font-style:normal;color:#22C55E}
.ys-brand span,.ys-brand em{display:block;opacity:0;transition:opacity .8s .25s}
.ys-brand span{margin-top:6px;font-size:13px;font-weight:600;color:var(--ys-sub)}
.ys-brand em{margin-top:4px;font-size:12px;font-style:italic;color:var(--ys-sub);transition-delay:.6s}
#ysOverlay.brand .ys-brand b{opacity:1;transform:none}
#ysOverlay.brand .ys-brand span,#ysOverlay.brand .ys-brand em{opacity:1}
.ys-scene{position:relative;flex:none;width:var(--w);height:calc(var(--w)*.8125);transition:transform 1.25s cubic-bezier(.5,0,.2,1);transform-origin:50% 77%}
.ys-scene svg{display:block;width:100%;height:100%;overflow:visible}
.ys-sun,.ys-moon{opacity:0;transition:opacity 1.2s}
#ysOverlay.lit .ys-moon{opacity:1}
#ysOverlay.light .ys-moon{display:none}
.ys-sun{display:none}
#ysOverlay.light .ys-sun{display:block}
#ysOverlay.light.lit .ys-sun{opacity:1}
.ys-hill{fill:var(--ys-hill)}.ys-leaf{fill:var(--ys-leaf)}.ys-trunk{fill:#6b4a2b}
.ys-wall{fill:var(--ys-wall);stroke:var(--ys-wallln);stroke-width:2}
.ys-roof{fill:#0B7A4B;stroke:#0B7A4B;stroke-width:6;stroke-linejoin:round}
.ys-chim{fill:var(--ys-chim)}.ys-pane{fill:var(--ys-pane)}
.ys-pathway{fill:var(--ys-path)}.ys-step{fill:var(--ys-wallln)}
.ys-win{opacity:.0;transition:opacity 1s}
.ys-glow{opacity:0;transition:opacity 1.2s}
#ysOverlay.lit .ys-win.w1{opacity:1;transition-delay:.35s}#ysOverlay.lit .ys-glow.g1{opacity:.55;transition-delay:.35s}
#ysOverlay.lit .ys-win.w2{opacity:1;transition-delay:.85s}#ysOverlay.lit .ys-glow.g2{opacity:.55;transition-delay:.85s}
.ys-doorlight{opacity:0;transition:opacity .8s}
#ysOverlay.lit .ys-doorlight{opacity:.5;transition-delay:1.3s}
#ysOverlay.open .ys-doorlight{opacity:1;transition-delay:0s}
.ys-doorpanel{transform-box:fill-box;transform-origin:left center;transition:transform .9s cubic-bezier(.4,0,.2,1)}
#ysOverlay.open .ys-doorpanel{transform:scaleX(.14)}
.ys-spill{opacity:0;transition:opacity .9s .2s}
#ysOverlay.open .ys-spill{opacity:.65}
#ysOverlay.open .ys-scene{transform:scale(2.6)}
.ys-kids{opacity:0;transition:opacity 1.4s 1.7s}
#ysOverlay.lit .ys-kids{opacity:1}
.ys-kid{animation:ysHop 2.2s ease-in-out infinite}
@keyframes ysHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-0.8px)}}
.ys-heartroof{opacity:0;transition:opacity 1s 1.5s}
#ysOverlay.lit .ys-heartroof{opacity:1}
.ys-up{position:absolute;left:64%;top:30%;width:14px;height:14px;opacity:0;pointer-events:none}
.ys-up svg{width:100%;height:100%;display:block}
#ysOverlay.lit .ys-up{animation:ysUp 4.2s ease-in infinite}
@keyframes ysUp{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx,10px),-86px) scale(1.15)}}
.ys-fx{position:absolute;left:50%;top:40%;width:26px;height:34px;margin:-17px 0 0 -13px;opacity:0;pointer-events:none}
.ys-fx svg{width:100%;height:100%;display:block;overflow:visible}
#ysOverlay.give .ys-fx{animation:ysBurst 2.6s ease-out forwards}
@keyframes ysBurst{0%{opacity:0;transform:translate(0,0) scale(.3)}18%{opacity:1}100%{opacity:0;transform:translate(var(--bx),var(--by)) scale(1.35)}}
.ys-lan{position:absolute;left:var(--x);bottom:var(--y,30%);width:calc(var(--s,28px));height:calc(var(--s,28px)*1.3);margin-left:calc(var(--s,28px)*-.5);opacity:0;pointer-events:none}
.ys-lan svg{display:block;width:100%;height:100%;overflow:visible}
.ys-lan::before{content:'';position:absolute;left:-60%;top:-30%;width:220%;height:180%;border-radius:50%;background:radial-gradient(circle,rgba(255,190,70,.38),rgba(255,190,70,0) 65%)}
#ysOverlay.light .ys-lan::before{background:radial-gradient(circle,rgba(255,170,40,.28),rgba(255,170,40,0) 65%)}
#ysOverlay.lit .ys-lan{animation:ysFloat var(--t,15s) linear infinite;animation-delay:var(--d,0s)}
@keyframes ysFloat{0%{opacity:0;transform:translate(0,0)}12%{opacity:1}80%{opacity:.9}100%{opacity:0;transform:translate(var(--sx,16px),-72vh)}}
.ys-flame{animation:ysFlame 1.1s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
@keyframes ysFlame{0%,100%{transform:scale(1,1);opacity:.95}50%{transform:scale(.85,1.2);opacity:1}}
#ysOverlay.donasi .ys-scene{transform:translateY(-11vh) scale(.88)}
#ysOverlay.donasi .ys-brand{opacity:.0}
.ys-bloom{position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 58%,rgba(255,232,150,.98) 0%,rgba(255,210,90,.75) 38%,rgba(255,194,14,0) 78%);transition:opacity .9s .4s}
#ysOverlay.open .ys-bloom{opacity:1}
.ys-bottom{width:100%;transition:opacity .4s,transform .45s}
.ys-prompt{margin:0 0 10px;text-align:center;font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ys-prompt);opacity:0;transition:opacity .4s}
.ys-choices{display:flex;justify-content:center;align-items:flex-start;gap:24px;visibility:hidden;opacity:0;transform:translateY(14px);transition:opacity .45s,transform .45s}
#ysOverlay.choose .ys-choices{visibility:visible;opacity:1;transform:none}
#ysOverlay.choose .ys-prompt{opacity:1}
#ysOverlay.open .ys-brand,#ysOverlay.open .ys-skip{opacity:0;pointer-events:none}
#ysOverlay.donasi .ys-bottom{opacity:0;visibility:hidden}
.ys-lb{position:relative;flex:none;width:min(122px,31vw);padding:0;background:none;border:none;font:inherit;color:inherit;cursor:pointer;text-align:center;animation:ysBob 3.6s ease-in-out infinite;transition:transform .7s,opacity .6s;-webkit-tap-highlight-color:transparent}
.ys-lb.login{animation-delay:-1.8s}
@keyframes ysBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
.ys-lb:active{filter:brightness(1.12)}
.ys-lb-body{position:relative;display:block}
.ys-lb-body::before{content:'';position:absolute;left:-32%;top:-20%;width:164%;height:150%;border-radius:50%;background:radial-gradient(circle,rgba(255,190,70,.42),rgba(255,190,70,0) 65%);pointer-events:none}
#ysOverlay.light .ys-lb-body::before{background:radial-gradient(circle,rgba(255,170,40,.3),rgba(255,170,40,0) 65%)}
.ys-lb-body>svg{position:relative;display:block;width:100%;height:auto;overflow:visible}
.ys-lb-in{position:absolute;left:18%;right:18%;top:23%;display:flex;flex-direction:column;align-items:center;gap:3px}
.ys-lb-in svg{width:27px;height:27px;display:block}
.ys-lb-in b{font-size:15px;font-weight:800;line-height:1.1}
.ys-lb.donasi .ys-lb-in b{color:#4a2300}.ys-lb.login .ys-lb-in b{color:#fff}
.ys-lb small{display:block;margin-top:4px;font-size:11px;font-weight:700;color:var(--ys-sub);line-height:1.2}
#ysOverlay.pick .ys-prompt{opacity:0}
#ysOverlay.pick .ys-choices{visibility:visible;opacity:1;transform:none}
#ysOverlay.pick .ys-lb:not(.sel){opacity:0;transform:scale(.85);animation:none}
#ysOverlay.pick .ys-lb.sel{animation:none;transform:translateY(-60vh) scale(.5);opacity:0;transition:transform 1.5s cubic-bezier(.4,0,.6,1),opacity 1.1s .4s}
.ys-sheet{position:absolute;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;padding:20px 18px calc(22px + env(safe-area-inset-bottom,0px));border-radius:22px 22px 0 0;background:#161d2b;color:#fff;border-top:1px solid rgba(255,255,255,.14);box-shadow:0 -14px 40px rgba(0,0,0,.5);transform:translateY(105%);transition:transform .55s cubic-bezier(.2,.9,.25,1);z-index:5}
#ysOverlay.light .ys-sheet{background:#fff;color:#1F2328}
#ysOverlay.donasi .ys-sheet{transform:none}
.ys-sheet::before{content:'';display:block;height:4px;margin:-8px 0 14px;border-radius:4px;background:linear-gradient(90deg,#FFC20E,#22C55E);opacity:.9}
.ys-sheet h2{margin:0 0 6px;font-size:19px;font-weight:800}
.ys-sheet p{margin:0 0 14px;font-size:13px;line-height:1.5;opacity:.82}
.ys-link{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;border:1px dashed rgba(255,194,14,.7);background:rgba(255,194,14,.08);margin-bottom:12px}
.ys-link a{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:inherit;font-size:13px;font-weight:700;text-decoration:underline}
.ys-link button{flex-shrink:0;padding:6px 12px;border-radius:99px;border:1px solid rgba(128,128,128,.5);background:transparent;color:inherit;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer}
.ys-btn{display:block;width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:none;font:inherit;font-size:14px;font-weight:800;cursor:pointer;text-align:center;text-decoration:none;margin-top:8px}
.ys-btn.p{background:#FFC20E;color:#1F2328}.ys-btn.g{background:#0B7A4B;color:#fff}.ys-btn.o{background:transparent;color:inherit;border:1px solid rgba(128,128,128,.45);font-weight:700}
/* rumah mungil (layar "Sedang masuk...") */
#ysTruck{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9100;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:rgba(8,12,20,.55);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;font-family:'Plus Jakarta Sans',system-ui,sans-serif;opacity:0;transition:opacity .3s}
html[data-theme=light] #ysTruck{background:rgba(255,255,255,.62);color:#1F2328}
#ysTruck.on{display:flex}#ysTruck.vis{opacity:1}
.yt-scene{position:relative;width:150px;height:120px}
.yt-scene svg{display:block;width:100%;height:100%;overflow:visible}
.yt-win{opacity:.14;animation:ytWin 2.6s ease-in-out infinite}
.yt-win.b{animation-delay:.5s}.yt-win.c{animation-delay:1s}
@keyframes ytWin{0%,8%{opacity:.14}28%,86%{opacity:1}100%{opacity:.14}}
.yt-lan{animation:ytLan 3.2s ease-in-out infinite}
@keyframes ytLan{0%{transform:translateY(14px);opacity:0}20%{opacity:1}78%{opacity:1}100%{transform:translateY(-34px);opacity:0}}
.yt-star{transform-box:fill-box;transform-origin:center;filter:drop-shadow(0 0 3px #FFE9A8);animation:ysStar 2.4s ease-in-out infinite}.yt-star.b{animation-delay:.8s}
#ysTruckText{font-size:14px;font-weight:700;letter-spacing:.02em;text-align:center;padding:0 24px}
.lite-mode .ys-stars i{box-shadow:0 0 4px 1px rgba(255,236,170,.8)}.lite-mode .ys-stars i.k::before,.lite-mode .ys-stars i.k::after{display:none}
.lite-mode .ys-stars i,.lite-mode .ys-up,.lite-mode .ys-flame,.lite-mode .ys-lb,.lite-mode .ys-kid{animation:none}
.lite-mode .ys-up,.lite-mode .ys-lan.x{display:none}
.lite-mode .ys-lan::before{display:none}
@media (prefers-reduced-motion:reduce){.ys-stars i,.ys-up,.ys-flame,.ys-lb,.ys-kid,.yt-win,.yt-lan,.yt-star{animation:none!important}.ys-lan{opacity:.85}.yt-win{opacity:1}#ysOverlay *{transition-duration:.01s!important;transition-delay:0s!important}}
`;
  document.head.appendChild(css);

  /* ---------- SVG ---------- */
  var HEART_SM = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 56 9 33a13 13 0 0 1 23-15 13 13 0 0 1 23 15Z" fill="#EF4444"/></svg>';
  var HEART_BTN = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 54 12 34a11 11 0 0 1 20-12 11 11 0 0 1 20 12Z" fill="#EF4444" stroke="#1F2328" stroke-width="3" stroke-linejoin="round"/></svg>';
  var DOOR_BTN = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 56V28a16 16 0 0 1 32 0v28Z" fill="#FFC20E" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><circle cx="41" cy="40" r="2.8" fill="#0B7A4B"/></svg>';

var LANTERN_SVG = '<svg viewBox="0 0 40 52" aria-hidden="true">' +
    '<path d="M8 10Q20-3 32 10L28 37H12Z" fill="#FF9F1C" stroke="#C2570C" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M14 12Q20 5 26 12L24 35H16Z" fill="#FFD35A" opacity=".55"/>' +
    '<path d="M20 31 13 23a4.2 4.2 0 0 1 7-4.6 4.2 4.2 0 0 1 7 4.6Z" fill="#fff" opacity=".92"/>' +
    '<rect x="11" y="37" width="18" height="3.5" rx="1.5" fill="#8a4b0f"/>' +
    '<ellipse class="ys-flame" cx="20" cy="45" rx="3.6" ry="5.5" fill="#FFE08A"/></svg>';

  function lbSvg(id, c1, c2, rim) {
    return '<svg viewBox="0 0 100 128" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<path d="M18 28Q50-8 82 28L72 94H28Z" fill="url(#' + id + ')" stroke="rgba(0,0,0,.28)" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M38 14 40 94M62 14 60 94" stroke="rgba(60,25,0,.22)" stroke-width="1.6" fill="none"/>' +
      '<path d="M32 30Q50 12 68 30L62 90H38Z" fill="#FFE9A8" opacity=".22"/>' +
      '<rect x="26" y="94" width="48" height="8" rx="3" fill="' + rim + '"/>' +
      '<ellipse class="ys-flame" cx="50" cy="112" rx="9" ry="13" fill="#FFE08A"/><ellipse class="ys-flame" cx="50" cy="114" rx="4.5" ry="7" fill="#fff" opacity=".85"/></svg>';
  }
  /* Anak-anak (ilustrasi sederhana). o: shirt, skin, hair, hijab, peci, dress, l/r = 'u' (angkat tangan) | 'h' (bergandengan) | 'd', d = delay lompat */
  function kid(x, y, sc, o) {
    function arm(side, pose) {
      var e = pose === "u" ? [side * 8, -23] : (pose === "h" ? [side * 5.75, -10.5] : [side * 6, -8]);
      return '<path d="M' + (side * 4) + ' -14.5L' + e[0] + ' ' + e[1] + '" stroke="' + o.skin + '" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="' + e[0] + '" cy="' + e[1] + '" r="1.6" fill="' + o.skin + '"/>';
    }
    var t = '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><g class="ys-kid" style="animation-delay:' + o.d + 's">';
    t += '<rect x="-3.6" y="-6" width="2.7" height="6" rx="1" fill="#3a4560"/><rect x="0.9" y="-6" width="2.7" height="6" rx="1" fill="#3a4560"/>';
    t += arm(-1, o.l) + arm(1, o.r);
    t += o.dress ? '<path d="M-6.5 -3L-4 -16.5Q0 -18.5 4 -16.5L6.5 -3Z" fill="' + o.shirt + '"/>' : '<path d="M-5 -6L-4.2 -16.5Q0 -18.5 4.2 -16.5L5 -6Z" fill="' + o.shirt + '"/>';
    if (o.hijab) {
      t += '<path d="M-7 -14Q-8.4 -28.6 0 -28.8Q8.4 -28.6 7 -14Q0 -12 -7 -14Z" fill="' + o.hijab + '"/><circle cx="0" cy="-21" r="4.4" fill="' + o.skin + '"/>';
    } else {
      t += '<circle cx="0" cy="-21" r="5.2" fill="' + o.skin + '"/>';
      t += o.peci ? '<path d="M-5.4 -23.2L-5 -25.8Q0 -32 5 -25.8L5.4 -23.2Z" fill="#1c1c24"/>'
                  : '<path d="M-5.3 -22.2Q-5.6 -28.6 0 -28.2Q5.6 -28.6 5.3 -22.2Q0 -25 -5.3 -22.2Z" fill="' + o.hair + '"/>';
    }
    t += '<circle cx="-1.8" cy="-21.3" r=".65" fill="#222"/><circle cx="1.8" cy="-21.3" r=".65" fill="#222"/><path d="M-1.7 -19.3Q0 -17.8 1.7 -19.3" stroke="#222" stroke-width=".6" fill="none" stroke-linecap="round"/>';
    return t + '</g></g>';
  }
  function kidsSVG() {
    var Y = 251, S = 3.0;
    return '<g class="ys-kids">' +
      kid(24, Y, S, { shirt: "#FFC20E", skin: "#E0A27A", hair: "#1b1410", l: "u", r: "h", d: 0 }) +
      kid(58.5, Y, S, { shirt: "#22C55E", skin: "#F0BC95", hijab: "#F9A8D4", dress: 1, l: "h", r: "h", d: 0.5 }) +
      kid(93, Y, S, { shirt: "#60A5FA", skin: "#C98B5E", peci: 1, l: "h", r: "u", d: 1 }) +
      kid(227, Y, S, { shirt: "#A78BFA", skin: "#B8764A", hijab: "#C4B5FD", dress: 1, l: "u", r: "h", d: 0.3 }) +
      kid(261.5, Y, S, { shirt: "#FB923C", skin: "#E0A27A", hair: "#1b1410", l: "h", r: "h", d: 0.8 }) +
      kid(296, Y, S, { shirt: "#F472B6", skin: "#F0BC95", hijab: "#FCA5A5", dress: 1, l: "h", r: "u", d: 1.3 }) +
      '</g>';
  }
  var HOUSE_SVG = '<svg viewBox="0 0 320 260" style="overflow:visible" aria-hidden="true">' +
    '<defs><radialGradient id="ysGlowG"><stop offset="0" stop-color="#FFD35A" stop-opacity=".85"/><stop offset="1" stop-color="#FFD35A" stop-opacity="0"/></radialGradient></defs>' +
    '<g class="ys-sun"><circle cx="262" cy="44" r="30" fill="#FFC20E" opacity=".25"/><circle cx="262" cy="44" r="16" fill="#FFC20E"/></g>' +
    '<path class="ys-moon" d="M270 20a20 20 0 1 0 14 34 16 16 0 0 1-14-34z" fill="#FFE9A8"/>' +
    '<polygon class="ys-moon" points="243.0,25.5 245.0,31.2 251.1,31.4 246.2,35.1 248.0,40.9 243.0,37.4 238.0,40.9 239.8,35.1 234.9,31.4 241.0,31.2" fill="#FFE9A8"/>' +
    '<ellipse class="ys-hill" cx="160" cy="262" rx="640" ry="66"/>' +
    '<path class="ys-pathway" d="M146 224H174L214 260H106Z"/>' +
    '<rect class="ys-trunk" x="36" y="198" width="6" height="30"/><circle class="ys-leaf" cx="39" cy="190" r="21"/>' +
    '<rect class="ys-trunk" x="282" y="204" width="5" height="26"/><circle class="ys-leaf" cx="284.5" cy="196" r="17"/>' +
    '<rect class="ys-chim" x="196" y="84" width="16" height="36"/>' +
    '<rect class="ys-wall" x="96" y="128" width="128" height="96" rx="4"/>' +
    '<polygon class="ys-roof" points="82,134 160,76 238,134"/>' +
    '<g class="ys-heartroof" transform="translate(144 96) scale(.5)"><path d="M32 56 9 33a13 13 0 0 1 23-15 13 13 0 0 1 23 15Z" fill="#EF4444"/></g>' +
    '<circle class="ys-glow g1" cx="126" cy="162" r="46" fill="url(#ysGlowG)"/><circle class="ys-glow g2" cx="194" cy="162" r="46" fill="url(#ysGlowG)"/>' +
    '<rect class="ys-pane" x="108" y="146" width="36" height="32" rx="3"/>' +
    '<g class="ys-win w1"><rect x="108" y="146" width="36" height="32" rx="3" fill="#FFC20E"/><path d="M126 146v32M108 162h36" stroke="rgba(31,35,40,.5)" stroke-width="2.5"/></g>' +
    '<rect class="ys-pane" x="176" y="146" width="36" height="32" rx="3"/>' +
    '<g class="ys-win w2"><rect x="176" y="146" width="36" height="32" rx="3" fill="#FFC20E"/><path d="M194 146v32M176 162h36" stroke="rgba(31,35,40,.5)" stroke-width="2.5"/></g>' +
    '<path class="ys-spill" d="M146 224H174L214 260H106Z" fill="#FFD35A"/>' +
    '<path class="ys-doorlight" d="M146 224V192a14 14 0 0 1 28 0V224Z" fill="#FFD35A"/>' +
    '<g class="ys-doorpanel"><path d="M146 224V192a14 14 0 0 1 28 0V224Z" fill="#9a6a38"/><circle cx="168" cy="208" r="2.2" fill="#FFE9A8"/></g>' +
    '<rect class="ys-step" x="140" y="224" width="40" height="5" rx="2"/>' +
    '<ellipse cx="92" cy="226" rx="16" ry="11" class="ys-leaf"/><ellipse cx="230" cy="226" rx="18" ry="12" class="ys-leaf"/>' +
    '<circle cx="74" cy="238" r="3" fill="#FFC20E"/><circle cx="82" cy="242" r="2.5" fill="#F472B6"/><circle cx="250" cy="240" r="3" fill="#FFC20E"/><circle cx="259" cy="236" r="2.5" fill="#F472B6"/><circle cx="60" cy="230" r="2.5" fill="#F472B6"/>' +
    kidsSVG() +
    '</svg>';

  var MINI_SVG = '<svg viewBox="0 0 150 120" aria-hidden="true">' +
    '<circle class="yt-star" cx="18" cy="26" r="2" fill="#FFE9A8"/><circle class="yt-star b" cx="132" cy="18" r="2.4" fill="#FFE9A8"/><circle class="yt-star" cx="120" cy="52" r="1.6" fill="#FFE9A8"/>' +
    '<rect x="10" y="106" width="130" height="4" rx="2" fill="#0B7A4B"/>' +
    '<rect x="35" y="58" width="80" height="48" rx="3" fill="#2a3a55" stroke="#8aa0c4" stroke-width="2"/>' +
    '<polygon points="26,62 75,24 124,62" fill="#0B7A4B" stroke="#0B7A4B" stroke-width="5" stroke-linejoin="round"/>' +
    '<rect class="yt-win a" x="44" y="70" width="20" height="18" rx="2" fill="#FFC20E"/>' +
    '<rect class="yt-win c" x="86" y="70" width="20" height="18" rx="2" fill="#FFC20E"/>' +
    '<path class="yt-win b" d="M68 106V92a7 7 0 0 1 14 0V106Z" fill="#FFD35A"/>' +
    '<g transform="translate(62 -16) scale(.62)"><g class="yt-lan">' + LANTERN_SVG.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + '</g></g>' +
    '</svg>';

  /* ---------- Bintang & hati (dibuat sekali) ---------- */
  function starsHTML() {
    var n = (reduce || isLite()) ? 16 : 34, seed = 11, out = "", i;
    function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (i = 0; i < n; i++) {
      var k = (i % 6 === 0), sz = k ? (2.6 + r() * 1.4) : (1.6 + r() * 1.8);
      var cls = (k ? "k" : "") + (i % 4 === 1 ? " w" : "");
      out += '<i class="' + cls.trim() + '" style="left:' + (r() * 100).toFixed(1) + '%;top:' + (r() * 100).toFixed(1) + '%;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;--d:' + (2 + r() * 2.8).toFixed(2) + 's;animation-delay:-' + (r() * 4).toFixed(2) + 's"></i>';
    }
    return out;
  }
  function upHeartsHTML() {
    return '<span class="ys-up" style="--dx:8px">' + HEART_SM + '</span>' +
      '<span class="ys-up" style="--dx:-6px;animation-delay:1.4s">' + HEART_SM + '</span>' +
      '<span class="ys-up" style="--dx:14px;animation-delay:2.8s">' + HEART_SM + '</span>';
  }
  function burstHTML() {
    var d = [[-125, -190], [-70, -250], [-20, -215], [35, -270], [85, -225], [130, -185]], out = "", i;
    for (i = 0; i < d.length; i++) out += '<span class="ys-fx" style="--bx:' + d[i][0] + 'px;--by:' + d[i][1] + 'px;animation-delay:' + (i * 0.1).toFixed(2) + 's">' + LANTERN_SVG + '</span>';
    return out;
  }
  function lanternsHTML() {
    /* x(%), ukuran(px), durasi(s), delay(s), geser-x(px), tinggi-awal(%) */
    var L = [[14, 22, 16, 0.2, 14, 34], [30, 30, 13, 2.6, -18, 30], [47, 20, 18, 5.2, 10, 38], [63, 26, 15, 1.4, -12, 28],
             [80, 32, 12, 3.8, 20, 32], [90, 20, 17, 7.0, -14, 36], [6, 26, 14, 9.0, 16, 30]], n = (reduce || isLite()) ? 4 : L.length, out = "", i;
    for (i = 0; i < n; i++) {
      out += '<span class="ys-lan' + (i > 3 ? ' x' : '') + '" style="--x:' + L[i][0] + '%;--s:' + L[i][1] + 'px;--t:' + L[i][2] + 's;--d:' + L[i][3] + 's;--sx:' + L[i][4] + 'px;--y:' + L[i][5] + '%">' + LANTERN_SVG + '</span>';
    }
    return out;
  }

  /* ---------- Alur ---------- */
  function enterChoose() {
    if (!overlay || mode !== "intro") return;
    mode = "choose";
    overlay.classList.add("lit", "brand", "choose");
    var sk = overlay.querySelector(".ys-skip"); if (sk) { sk.style.opacity = 0; sk.style.pointerEvents = "none"; }
  }

  function masukLogin(btn) {
    if (!overlay || (mode !== "choose" && mode !== "donasi")) return;
    mode = "busy";
    if (btn && btn.classList && btn.classList.contains("ys-lb")) btn.classList.add("sel");
    overlay.classList.remove("choose", "donasi", "give");
    overlay.classList.add("pick", "open");
    later(keLogin, reduce ? 50 : 1500);
  }

  function pilihDonasi(btn) {
    if (!overlay || mode !== "choose") return;
    mode = "busy";
    if (btn && btn.classList) btn.classList.add("sel");
    overlay.classList.remove("choose");
    overlay.classList.add("pick", "give");
    later(function () { if (overlay) { overlay.classList.add("donasi"); mode = "donasi"; } }, reduce ? 50 : 700);
  }

  function keLogin() {
    if (!overlay) return;
    overlay.classList.add("out");
    later(function () {
      clearTimers();
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      overlay = null;
      /* munculkan lembar login dengan animasi naik dari bawah */
      try {
        var card = document.querySelector("#loginScreen .login-card");
        if (card) { card.classList.remove("is-entering"); void card.offsetWidth; card.classList.add("is-entering"); }
      } catch (e) {}
    }, 480);
  }

  function kembaliKePersimpangan() {
    if (!overlay || mode !== "donasi") return;
    overlay.classList.remove("donasi", "give", "pick");
    var sl = overlay.querySelectorAll(".ys-lb.sel");
    for (var i = 0; i < sl.length; i++) sl[i].classList.remove("sel");
    mode = "choose";
    overlay.classList.add("choose");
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
      overlay = document.createElement("div");
      overlay.id = "ysOverlay";
      if (isLight()) overlay.classList.add("light");
      var teks = KITABISA_URL.replace(/^https?:\/\//i, "").replace(/\/$/, "");
      var HREF = KITABISA_URL.replace(/&/g, "&amp;");
      overlay.innerHTML =
        '<div class="ys-stars">' + starsHTML() + '</div>' + lanternsHTML() +
        '<button type="button" class="ys-skip">Lewati &rsaquo;</button>' +
        '<div class="ys-wrap">' +
          '<div class="ys-brand"><b>YAS<i>SA</i></b><span>Yayasan Salam Satu Aspal</span><em>Setiap anak berhak punya rumah yang hangat</em></div>' +
          '<div class="ys-scene">' + HOUSE_SVG + upHeartsHTML() + burstHTML() + '</div>' +
          '<div class="ys-bottom"><div class="ys-prompt">Pilih lenteramu</div>' +
            '<div class="ys-choices">' +
              '<button type="button" class="ys-lb donasi" data-ys="donasi" aria-label="Mulai Donasi (Kitabisa)"><span class="ys-lb-body">' + lbSvg("ysLbD", "#FF8A1F", "#FFD35A", "#8a4b0f") + '<span class="ys-lb-in">' + HEART_BTN + '<b>Donasi</b></span></span><small>untuk anak yatim</small></button>' +
              '<button type="button" class="ys-lb login" data-ys="login" aria-label="Langsung Login"><span class="ys-lb-body">' + lbSvg("ysLbL", "#0B7A4B", "#4ADE80", "#064e3b") + '<span class="ys-lb-in">' + DOOR_BTN + '<b>Login</b></span></span><small>pengurus YASSA</small></button>' +
            '</div></div>' +
        '</div>' +
        '<div class="ys-bloom"></div>' +
        '<div class="ys-sheet" role="dialog" aria-label="Donasi lewat Kitabisa"><h2>Salurkan kebaikanmu</h2>' +
        '<p>Donasimu untuk anak yatim, yatim piatu, dan saudara disabilitas disalurkan lewat Kitabisa.</p>' +
        '<div class="ys-link"><a href="' + HREF + '" target="_blank" rel="noopener noreferrer">' + teks + '</a><button type="button" data-ys="salin">Salin</button></div>' +
        '<a class="ys-btn p" href="' + HREF + '" target="_blank" rel="noopener noreferrer">Buka halaman Kitabisa</a>' +
        '<button type="button" class="ys-btn g" data-ys="keLogin">Lanjut ke Login</button>' +
        '<button type="button" class="ys-btn o" data-ys="kembali">Kembali</button></div>';
      document.body.appendChild(overlay);
      overlay.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("[data-ys],.ys-skip") : null;
        if (!t) return;
        if (t.classList.contains("ys-skip")) { enterChoose(); return; }
        var k = t.getAttribute("data-ys");
        if (k === "donasi") pilihDonasi(t);
        else if (k === "login" || k === "keLogin") masukLogin(t);
        else if (k === "salin") salin(t);
        else if (k === "kembali") kembaliKePersimpangan();
      });
      if (reduce) { enterChoose(); return; }
      later(function () { if (overlay) overlay.classList.add("lit"); }, 250);
      later(function () { if (overlay && mode === "intro") overlay.classList.add("brand"); }, 1300);
      later(enterChoose, 2700);
    } catch (err) {
      try { if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); } catch (e2) {}
      overlay = null;
    }
  }

  /* ---------- Rumah mungil "Sedang masuk..." ---------- */
  var truck = null, hideT = 0;
  function ensureTruck() {
    if (truck) return truck;
    truck = document.createElement("div");
    truck.id = "ysTruck";
    truck.setAttribute("role", "status");
    truck.setAttribute("aria-live", "polite");
    truck.innerHTML = '<div class="yt-scene">' + MINI_SVG + '</div><div id="ysTruckText">Sedang masuk...</div>';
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
