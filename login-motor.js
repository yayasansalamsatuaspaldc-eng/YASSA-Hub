/* YASSA – Intro login "Rumah Hangat & Lentera Harapan" (Redesigned UI).
   Malam yang tenang dengan bulan sabit, bintang berkelip, dan rumah hangat dengan jendela
   yang menyala bertahap, sementara lentera harapan (berhias hati) melayang ke langit.
   Di halaman rumah, anak-anak bergandengan tangan sambil menatap lentera.
   - Pilihan Donasi & Login tampil sebagai dua kartu lentera yang jelas, kontras, dan mudah disentuh
   - Lentera "Donasi" -> sekawanan lentera melambung dari atap + bottom sheet Kitabisa
   - Lentera "Login" -> pintu rumah terbuka, cahaya hangat memenuhi layar, lalu kartu login muncul
   - Saat tombol Masuk ditekan -> layar mengabur + rumah mungil dengan jendela menyala & lentera ("Sedang masuk...")
   Matikan: tambahkan ?intro=0 di URL. Tidak mengubah isi atau cara kerja login.
   (Nama file sengaja tetap login-motor.js supaya index.html tidak perlu diubah.) */
(function () {
  try { if (new URLSearchParams(location.search).get("intro") === "0") return; } catch (e) {}

  /* Link kampanye Kitabisa (bisa diganti lewat window.YASSA_KITABISA_URL) */
  var KITABISA_URL = window.YASSA_KITABISA_URL || "https://kitabisa.com/campaign/gojekbantuyatim?utm_source=socialsharing_donor_web_undefined&utm_medium=share_campaign_whatsapp&utm_campaign=share_detail_campaign";
  if (!/^https?:\/\//i.test(KITABISA_URL)) KITABISA_URL = "https://kitabisa.com/";
  KITABISA_URL = KITABISA_URL.replace(/["'<>\s]/g, "");

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var shown = false, overlay = null, mode = "intro", timers = [], themeObs = null;

  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
  function isLight() { return document.documentElement.getAttribute("data-theme") === "light"; }
  function isLite() { return document.documentElement.classList.contains("lite-mode"); }

  function syncThemeClass() {
    if (!overlay) return;
    if (isLight()) overlay.classList.add("light");
    else overlay.classList.remove("light");
  }

  /* ---------- CSS ---------- */
  var css = document.getElementById("ysIntroStyles");
  if (!css) {
    css = document.createElement("style");
    css.id = "ysIntroStyles";
    css.textContent = `
#ysOverlay{
  --ys-ink:#F8FAFC;
  --ys-sub:rgba(226,232,240,.78);
  --ys-brand-accent:#34D399;
  --ys-wall:#24344D;
  --ys-wallln:#475D82;
  --ys-trim:#334766;
  --ys-hill:#122D27;
  --ys-hill-front:#183C33;
  --ys-leaf:#1E6F4B;
  --ys-leaf-hi:#26895D;
  --ys-chim:#1D2A40;
  --ys-pane:#142034;
  --ys-path:rgba(255,222,130,.18);
  --ys-prompt:#FBBF24;
  --ys-card-bg:rgba(15,23,42,.58);
  --ys-card-bd:rgba(255,255,255,.16);
  --ys-card-hover:rgba(30,41,59,.78);
  --ys-skip-bg:rgba(255,255,255,.08);
  --ys-skip-bd:rgba(255,255,255,.22);
  --w:min(88vw,380px,46vh);
  position:fixed;inset:0;z-index:9000;overflow:hidden;
  color:var(--ys-ink);
  font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;
  background:linear-gradient(180deg,#060913 0%,#0E192E 52%,#162742 84%,#102521 100%);
  transition:opacity .45s cubic-bezier(.16,1,.3,1);
}
#ysOverlay.light{
  --ys-ink:#14202B;
  --ys-sub:rgba(20,32,43,.74);
  --ys-brand-accent:#0B7A4B;
  --ys-wall:#FFFDF7;
  --ys-wallln:#D6C5A1;
  --ys-trim:#E8DBC0;
  --ys-hill:#9FD4B0;
  --ys-hill-front:#88C69C;
  --ys-leaf:#2E9B63;
  --ys-leaf-hi:#3DB476;
  --ys-chim:#CFA878;
  --ys-pane:#5E718F;
  --ys-path:rgba(217,168,78,.28);
  --ys-prompt:#9A5B00;
  --ys-card-bg:rgba(255,255,255,.88);
  --ys-card-bd:rgba(20,32,43,.12);
  --ys-card-hover:rgba(255,255,255,.98);
  --ys-skip-bg:rgba(255,255,255,.65);
  --ys-skip-bd:rgba(20,32,43,.18);
  background:linear-gradient(180deg,#CBE4FF 0%,#E8F3FF 44%,#FEF0D4 78%,#FBE4B4 100%);
}
#ysOverlay::before{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(ellipse 75% 42% at 50% 62%,rgba(255,194,14,.11),transparent 72%);
  opacity:0;transition:opacity 1.2s ease;
}
#ysOverlay.lit::before{opacity:1}
#ysOverlay.light::before{
  background:radial-gradient(ellipse 75% 42% at 50% 60%,rgba(255,214,102,.32),transparent 72%);
}
#ysOverlay.out{opacity:0;pointer-events:none}

/* Langit, bintang & awan */
.ys-stars{position:absolute;inset:0 0 38% 0;opacity:0;transition:opacity 1.2s ease;pointer-events:none}
#ysOverlay.lit .ys-stars{opacity:1}
#ysOverlay.light .ys-stars{display:none}
.ys-stars i{
  position:absolute;border-radius:50%;background:#FFFDF5;opacity:.88;
  box-shadow:0 0 4px 1px rgba(255,244,200,.85),0 0 10px 2px rgba(255,214,110,.4);
  animation:ysStar var(--d,3s) ease-in-out infinite;will-change:opacity,transform;
}
.ys-stars i.w{background:#CFE3FF;box-shadow:0 0 4px 1px rgba(190,220,255,.85),0 0 10px 2px rgba(130,180,255,.4)}
.ys-stars i.k::before,.ys-stars i.k::after{
  content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
  border-radius:2px;background:linear-gradient(90deg,transparent,#fff,transparent);width:400%;height:1.5px;
}
.ys-stars i.k::after{width:1.5px;height:400%;background:linear-gradient(transparent,#fff,transparent)}
@keyframes ysStar{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1.3)}}

.ys-clouds{position:absolute;inset:0 0 45% 0;pointer-events:none;opacity:0;transition:opacity 1s ease;display:none}
#ysOverlay.light .ys-clouds{display:block}
#ysOverlay.light.lit .ys-clouds{opacity:.65}
.ys-cloud{
  position:absolute;border-radius:999px;background:rgba(255,255,255,.72);
  filter:blur(1px);animation:ysDrift var(--cd,28s) linear infinite;
}
.ys-cloud::before,.ys-cloud::after{content:"";position:absolute;background:inherit;border-radius:50%}
.ys-cloud::before{width:54%;height:155%;left:16%;top:-55%}
.ys-cloud::after{width:38%;height:125%;right:18%;top:-36%}
@keyframes ysDrift{0%{transform:translateX(-12vw)}50%{transform:translateX(10vw)}100%{transform:translateX(-12vw)}}

/* Tombol Lewati */
.ys-skip{
  position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:16px;z-index:6;
  min-height:40px;padding:0 16px;border-radius:999px;
  border:1px solid var(--ys-skip-bd);background:var(--ys-skip-bg);
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
  color:inherit;font:inherit;font-size:12.5px;font-weight:700;letter-spacing:.01em;
  cursor:pointer;display:inline-flex;align-items:center;gap:4px;
  transition:opacity .25s ease,transform .18s ease,background .18s ease;
}
.ys-skip:hover{background:rgba(255,255,255,.16)}
.ys-skip:active{transform:scale(.96)}

/* Kontainer Utama */
.ys-wrap{
  position:absolute;inset:0;max-width:600px;margin:0 auto;
  display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  padding:calc(30px + env(safe-area-inset-top,0px)) 20px calc(22px + env(safe-area-inset-bottom,0px));
}

/* Header Brand */
.ys-brand{text-align:center;max-width:420px;z-index:2;transition:opacity .45s ease,transform .7s cubic-bezier(.16,1,.3,1)}
.ys-brand b{
  display:block;font-size:clamp(30px,7.5vw,38px);font-weight:800;letter-spacing:-.03em;line-height:1.05;
  opacity:0;transform:translateY(10px);transition:opacity .65s ease,transform .65s cubic-bezier(.16,1,.3,1);
}
.ys-brand b i{font-style:normal;color:var(--ys-brand-accent)}
.ys-brand span{
  display:block;margin-top:6px;font-size:13.5px;font-weight:600;color:var(--ys-sub);
  opacity:0;transform:translateY(6px);transition:opacity .65s .15s ease,transform .65s .15s ease;
}
.ys-brand em{
  display:block;margin-top:6px;font-family:'Fraunces',Georgia,serif;
  font-size:13.5px;font-style:italic;font-weight:400;color:var(--ys-sub);
  text-wrap:balance;line-height:1.45;
  opacity:0;transition:opacity .7s .3s ease;
}
#ysOverlay.brand .ys-brand b,#ysOverlay.brand .ys-brand span{opacity:1;transform:none}
#ysOverlay.brand .ys-brand em{opacity:.92}

/* Adegan Rumah */
.ys-scene{
  position:relative;flex:none;width:var(--w);height:calc(var(--w)*.78);
  transition:transform 1.15s cubic-bezier(.45,0,.15,1);transform-origin:50% 76%;
}
.ys-scene svg{display:block;width:100%;height:100%;overflow:visible}
.ys-sun,.ys-moon{opacity:0;transition:opacity .9s ease}
#ysOverlay.lit .ys-moon{opacity:1}
#ysOverlay.light .ys-moon{display:none}
.ys-sun{display:none}
#ysOverlay.light .ys-sun{display:block}
#ysOverlay.light.lit .ys-sun{opacity:1}

.ys-hill{fill:var(--ys-hill)}
.ys-hill-front{fill:var(--ys-hill-front)}
.ys-leaf{fill:var(--ys-leaf)}
.ys-leaf-hi{fill:var(--ys-leaf-hi)}
.ys-trunk{fill:#6B4A2B}
.ys-wall{fill:var(--ys-wall);stroke:var(--ys-wallln);stroke-width:2}
.ys-trim{fill:var(--ys-trim)}
.ys-roof{fill:#0B7A4B;stroke:#085E39;stroke-width:3;stroke-linejoin:round}
.ys-roof-hi{fill:#10925B}
.ys-chim{fill:var(--ys-chim)}
.ys-pane{fill:var(--ys-pane)}
.ys-pathway{fill:var(--ys-path)}
.ys-step{fill:var(--ys-wallln)}

.ys-win{opacity:0;transition:opacity .75s ease}
.ys-glow{opacity:0;transition:opacity .9s ease}
#ysOverlay.lit .ys-win.w1{opacity:1;transition-delay:.2s}#ysOverlay.lit .ys-glow.g1{opacity:.65;transition-delay:.2s}
#ysOverlay.lit .ys-win.w2{opacity:1;transition-delay:.5s}#ysOverlay.lit .ys-glow.g2{opacity:.65;transition-delay:.5s}
.ys-doorlight{opacity:0;transition:opacity .65s ease}
#ysOverlay.lit .ys-doorlight{opacity:.55;transition-delay:.75s}
#ysOverlay.open .ys-doorlight{opacity:1;transition-delay:0s}
.ys-doorpanel{transform-box:fill-box;transform-origin:left center;transition:transform .85s cubic-bezier(.4,0,.2,1)}
#ysOverlay.open .ys-doorpanel{transform:scaleX(.12)}
.ys-spill{opacity:0;transition:opacity .75s .15s ease}
#ysOverlay.open .ys-spill{opacity:.75}
#ysOverlay.open .ys-scene{transform:scale(2.65)}
.ys-kids{opacity:0;transition:opacity .9s .65s ease}
#ysOverlay.lit .ys-kids{opacity:1}
.ys-kid{animation:ysHop 2.4s ease-in-out infinite}
@keyframes ysHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.2px)}}
.ys-heartroof{opacity:0;transition:opacity .8s .6s ease}
#ysOverlay.lit .ys-heartroof{opacity:1}

/* Partikel Hati & Lentera Latar */
.ys-up{position:absolute;left:62%;top:26%;width:14px;height:14px;opacity:0;pointer-events:none}
.ys-up svg{width:100%;height:100%;display:block}
#ysOverlay.lit .ys-up{animation:ysUp 4.2s ease-in infinite}
@keyframes ysUp{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:.95}100%{opacity:0;transform:translate(var(--dx,10px),-88px) scale(1.1)}}

.ys-fx{position:absolute;left:50%;top:38%;width:26px;height:34px;margin:-17px 0 0 -13px;opacity:0;pointer-events:none}
.ys-fx svg{width:100%;height:100%;display:block;overflow:visible}
#ysOverlay.give .ys-fx{animation:ysBurst 2.4s ease-out forwards}
@keyframes ysBurst{0%{opacity:0;transform:translate(0,0) scale(.3)}18%{opacity:1}100%{opacity:0;transform:translate(var(--bx),var(--by)) scale(1.3)}}

.ys-lan{
  position:absolute;left:var(--x);bottom:var(--y,30%);
  width:var(--s,26px);height:calc(var(--s,26px)*1.3);margin-left:calc(var(--s,26px)*-.5);
  opacity:0;pointer-events:none;
}
.ys-lan svg{display:block;width:100%;height:100%;overflow:visible}
.ys-lan::before{
  content:'';position:absolute;left:-55%;top:-25%;width:210%;height:170%;border-radius:50%;
  background:radial-gradient(circle,rgba(255,190,70,.32),rgba(255,190,70,0) 66%);
}
#ysOverlay.light .ys-lan::before{background:radial-gradient(circle,rgba(255,170,40,.22),rgba(255,170,40,0) 66%)}
#ysOverlay.lit .ys-lan{animation:ysFloat var(--t,15s) linear infinite;animation-delay:var(--d,0s)}
@keyframes ysFloat{0%{opacity:0;transform:translate(0,0)}12%{opacity:.92}80%{opacity:.85}100%{opacity:0;transform:translate(var(--sx,16px),-72vh)}}
.ys-flame{animation:ysFlame 1.15s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
@keyframes ysFlame{0%,100%{transform:scale(1,1);opacity:.95}50%{transform:scale(.86,1.18);opacity:1}}

#ysOverlay.donasi .ys-scene{transform:translateY(-13vh) scale(.86)}
#ysOverlay.donasi .ys-brand{opacity:0;transform:translateY(-8px)}

.ys-bloom{
  position:absolute;inset:0;pointer-events:none;opacity:0;
  background:radial-gradient(circle at 50% 56%,rgba(255,235,160,.98) 0%,rgba(255,212,96,.8) 38%,rgba(255,194,14,0) 78%);
  transition:opacity .8s .32s ease;
}
#ysOverlay.open .ys-bloom{opacity:1}

/* Area Pilihan Bawah (Thumb-Zone Ergonomic) */
.ys-bottom{width:100%;max-width:420px;z-index:3;transition:opacity .35s ease,transform .4s ease}
.ys-prompt{
  margin:0 0 12px;text-align:center;font-size:13px;font-weight:600;
  color:var(--ys-prompt);opacity:0;transition:opacity .35s ease;
}
.ys-choices{
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;
  visibility:hidden;opacity:0;transform:translateY(14px);
  transition:opacity .45s cubic-bezier(.16,1,.3,1),transform .45s cubic-bezier(.16,1,.3,1);
}
#ysOverlay.choose .ys-choices{visibility:visible;opacity:1;transform:none}
#ysOverlay.choose .ys-prompt{opacity:1}
#ysOverlay.open .ys-brand,#ysOverlay.open .ys-skip{opacity:0;pointer-events:none}
#ysOverlay.donasi .ys-bottom{opacity:0;visibility:hidden;pointer-events:none}

/* Kartu Lentera Interaktif */
.ys-lb{
  position:relative;display:flex;flex-direction:column;align-items:center;
  padding:14px 12px 14px;border-radius:20px;
  background:var(--ys-card-bg);
  border:1px solid var(--ys-card-bd);
  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
  box-shadow:0 12px 28px -8px rgba(0,0,0,.28);
  font:inherit;color:inherit;cursor:pointer;text-align:center;
  min-height:48px;
  transition:transform .2s cubic-bezier(.16,1,.3,1),background .2s ease,border-color .2s ease,opacity .45s ease;
  -webkit-tap-highlight-color:transparent;
}
.ys-lb:hover{background:var(--ys-card-hover);transform:translateY(-3px)}
.ys-lb:active{transform:scale(.97)}
.ys-lb:focus-visible{outline:2px solid #FFC20E;outline-offset:3px}
.ys-lb.donasi:hover{border-color:rgba(255,194,14,.55)}
.ys-lb.login:hover{border-color:rgba(52,211,153,.55)}

.ys-lb-lan{
  position:relative;width:62px;height:78px;margin-bottom:8px;
  animation:ysBob 3.6s ease-in-out infinite;
}
.ys-lb.login .ys-lb-lan{animation-delay:-1.8s}
@keyframes ysBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.ys-lb-lan::before{
  content:'';position:absolute;left:-35%;top:-18%;width:170%;height:140%;border-radius:50%;
  background:radial-gradient(circle,rgba(255,190,70,.38),rgba(255,190,70,0) 68%);pointer-events:none;
}
.ys-lb.login .ys-lb-lan::before{
  background:radial-gradient(circle,rgba(52,211,153,.32),rgba(52,211,153,0) 68%);
}
.ys-lb-lan>svg{position:relative;display:block;width:100%;height:100%;overflow:visible}
.ys-lb-icon{
  position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);
  width:22px;height:22px;display:flex;align-items:center;justify-content:center;
}
.ys-lb-icon svg{width:100%;height:100%;display:block}
.ys-lb-title{display:block;font-size:15.5px;font-weight:800;line-height:1.2;letter-spacing:-.01em}
.ys-lb-sub{display:block;margin-top:3px;font-size:12px;font-weight:500;color:var(--ys-sub);line-height:1.25}

#ysOverlay.pick .ys-prompt{opacity:0}
#ysOverlay.pick .ys-choices{visibility:visible;opacity:1;transform:none}
#ysOverlay.pick .ys-lb:not(.sel){opacity:0;transform:scale(.9);pointer-events:none}
#ysOverlay.pick .ys-lb.sel{
  transform:translateY(-54vh) scale(.55);opacity:0;
  transition:transform 1.25s cubic-bezier(.4,0,.6,1),opacity .95s .3s ease;
}

/* Backdrop & Bottom Sheet Donasi */
.ys-backdrop{
  position:absolute;inset:0;z-index:4;background:rgba(4,8,16,.48);
  opacity:0;pointer-events:none;transition:opacity .4s ease;
}
#ysOverlay.donasi .ys-backdrop{opacity:1;pointer-events:auto}

.ys-sheet{
  position:absolute;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;
  padding:12px 20px calc(24px + env(safe-area-inset-bottom,0px));
  border-radius:24px 24px 0 0;
  background:#111927;color:#F8FAFC;
  border-top:1px solid rgba(255,255,255,.14);
  box-shadow:0 -18px 48px rgba(0,0,0,.55);
  transform:translateY(105%);transition:transform .5s cubic-bezier(.16,1,.3,1);z-index:5;
}
#ysOverlay.light .ys-sheet{background:#FFFFFF;color:#14202B;border-top-color:rgba(20,32,43,.08);box-shadow:0 -16px 40px rgba(15,23,42,.16)}
#ysOverlay.donasi .ys-sheet{transform:none}
.ys-sheet-handle{width:40px;height:4px;border-radius:99px;background:rgba(148,163,184,.4);margin:0 auto 14px}
.ys-sheet-kicker{font-size:12px;font-weight:600;color:#FBBF24;margin-bottom:4px}
#ysOverlay.light .ys-sheet-kicker{color:#B45309}
.ys-sheet h2{margin:0 0 6px;font-size:20px;font-weight:800;letter-spacing:-.02em}
.ys-sheet p{margin:0 0 16px;font-size:13.5px;line-height:1.55;opacity:.82}

.ys-link{
  display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;
  border-radius:14px;border:1px solid rgba(255,194,14,.42);
  background:rgba(255,194,14,.08);margin-bottom:14px;
}
#ysOverlay.light .ys-link{background:rgba(255,194,14,.12);border-color:rgba(180,83,9,.28)}
.ys-link a{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:inherit;font-size:13px;font-weight:600;text-decoration:none}
.ys-link button{
  flex-shrink:0;min-height:36px;padding:0 14px;border-radius:10px;
  border:1px solid rgba(148,163,184,.35);background:rgba(255,255,255,.08);
  color:inherit;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;
  transition:background .15s ease,transform .15s ease;
}
#ysOverlay.light .ys-link button{background:#fff}
.ys-link button:active{transform:scale(.96)}

.ys-btn{
  display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;
  min-height:48px;padding:12px 16px;border-radius:14px;border:none;
  font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;text-align:center;text-decoration:none;
  margin-top:10px;transition:transform .16s ease,filter .16s ease,background .16s ease;
}
.ys-btn:active{transform:scale(.98)}
.ys-btn.p{background:#FFC20E;color:#14191F;font-weight:800}.ys-btn.p:hover{filter:brightness(1.04)}
.ys-btn.g{background:#0B7A4B;color:#FFFFFF}.ys-btn.g:hover{filter:brightness(1.06)}
.ys-btn.o{background:transparent;color:inherit;border:1px solid rgba(148,163,184,.38);font-weight:600}

/* Rumah mungil ("Sedang masuk...") */
#ysTruck{
  position:fixed;inset:0;z-index:9100;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;
  background:rgba(8,12,20,.62);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
  color:#F8FAFC;font-family:'Plus Jakarta Sans',system-ui,sans-serif;opacity:0;transition:opacity .28s ease;
}
html[data-theme=light] #ysTruck{background:rgba(248,250,252,.72);color:#14202B}
#ysTruck.on{display:flex}#ysTruck.vis{opacity:1}
.yt-scene{position:relative;width:154px;height:124px}
.yt-scene svg{display:block;width:100%;height:100%;overflow:visible}
.yt-win{opacity:.16;animation:ytWin 2.4s ease-in-out infinite}
.yt-win.b{animation-delay:.45s}.yt-win.c{animation-delay:.9s}
@keyframes ytWin{0%,8%{opacity:.16}28%,86%{opacity:1}100%{opacity:.16}}
.yt-lan{animation:ytLan 3s ease-in-out infinite}
@keyframes ytLan{0%{transform:translateY(14px);opacity:0}20%{opacity:1}78%{opacity:1}100%{transform:translateY(-34px);opacity:0}}
.yt-star{transform-box:fill-box;transform-origin:center;filter:drop-shadow(0 0 3px #FFE9A8);animation:ysStar 2.4s ease-in-out infinite}.yt-star.b{animation-delay:.8s}
#ysTruckText{font-size:14.5px;font-weight:700;letter-spacing:.01em;text-align:center;padding:0 24px}

/* Lite & Reduced Motion */
.lite-mode .ys-stars i{box-shadow:0 0 4px 1px rgba(255,236,170,.75)}.lite-mode .ys-stars i.k::before,.lite-mode .ys-stars i.k::after{display:none}
.lite-mode .ys-stars i,.lite-mode .ys-up,.lite-mode .ys-flame,.lite-mode .ys-lb-lan,.lite-mode .ys-kid,.lite-mode .ys-cloud{animation:none}
.lite-mode .ys-up,.lite-mode .ys-lan.x{display:none}
.lite-mode .ys-lan::before,.lite-mode .ys-lb-lan::before{display:none}
@media (prefers-reduced-motion:reduce){
  .ys-stars i,.ys-up,.ys-flame,.ys-lb-lan,.ys-kid,.ys-cloud,.yt-win,.yt-lan,.yt-star{animation:none!important}
  .ys-lan{opacity:.85}.yt-win{opacity:1}#ysOverlay *{transition-duration:.01s!important;transition-delay:0s!important}
}
@media (min-width:640px){
  #ysOverlay{--w:min(420px,46vh)}
  .ys-choices{gap:18px}
  .ys-lb{padding:18px 16px}
}
`;
    document.head.appendChild(css);
  }

  /* ---------- SVG ---------- */
  var HEART_SM = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 56 9 33a13 13 0 0 1 23-15 13 13 0 0 1 23 15Z" fill="#EF4444"/></svg>';
  var HEART_BTN = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 54 12 34a11 11 0 0 1 20-12 11 11 0 0 1 20 12Z" fill="#EF4444" stroke="#7C2D12" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  var DOOR_BTN = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 56V28a16 16 0 0 1 32 0v28Z" fill="#FFE08A" stroke="#064E3B" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="40" r="2.8" fill="#0B7A4B"/></svg>';

  var LANTERN_SVG = '<svg viewBox="0 0 40 52" aria-hidden="true">' +
    '<path d="M8 10Q20-3 32 10L28 37H12Z" fill="#FF9F1C" stroke="#C2570C" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M14 12Q20 5 26 12L24 35H16Z" fill="#FFD35A" opacity=".58"/>' +
    '<path d="M20 31 13 23a4.2 4.2 0 0 1 7-4.6 4.2 4.2 0 0 1 7 4.6Z" fill="#fff" opacity=".92"/>' +
    '<rect x="11" y="37" width="18" height="3.5" rx="1.5" fill="#8a4b0f"/>' +
    '<ellipse class="ys-flame" cx="20" cy="45" rx="3.6" ry="5.5" fill="#FFE08A"/></svg>';

  function lbSvg(id, c1, c2, rim) {
    return '<svg viewBox="0 0 100 124" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<path d="M44 8h12" stroke="' + rim + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M18 30Q50-4 82 30L72 90H28Z" fill="url(#' + id + ')" stroke="rgba(0,0,0,.22)" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M37 16 40 90M63 16 60 90" stroke="rgba(40,20,0,.18)" stroke-width="1.5" fill="none"/>' +
      '<path d="M31 32Q50 14 69 32L63 86H37Z" fill="#FFF4CC" opacity=".24"/>' +
      '<rect x="26" y="90" width="48" height="7.5" rx="3.5" fill="' + rim + '"/>' +
      '<ellipse class="ys-flame" cx="50" cy="107" rx="8.5" ry="12" fill="#FFE08A"/><ellipse class="ys-flame" cx="50" cy="109" rx="4" ry="6.5" fill="#fff" opacity=".88"/></svg>';
  }

  function kid(x, y, sc, o) {
    function arm(side, pose) {
      var e = pose === "u" ? [side * 8, -23] : (pose === "h" ? [side * 5.75, -10.5] : [side * 6, -8]);
      return '<path d="M' + (side * 4) + ' -14.5L' + e[0] + ' ' + e[1] + '" stroke="' + o.skin + '" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="' + e[0] + '" cy="' + e[1] + '" r="1.6" fill="' + o.skin + '"/>';
    }
    var t = '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><g class="ys-kid" style="animation-delay:' + o.d + 's">';
    t += '<rect x="-3.6" y="-6" width="2.7" height="6" rx="1" fill="#334155"/><rect x="0.9" y="-6" width="2.7" height="6" rx="1" fill="#334155"/>';
    t += arm(-1, o.l) + arm(1, o.r);
    t += o.dress ? '<path d="M-6.5 -3L-4 -16.5Q0 -18.5 4 -16.5L6.5 -3Z" fill="' + o.shirt + '"/>' : '<path d="M-5 -6L-4.2 -16.5Q0 -18.5 4.2 -16.5L5 -6Z" fill="' + o.shirt + '"/>';
    if (o.hijab) {
      t += '<path d="M-7 -14Q-8.4 -28.6 0 -28.8Q8.4 -28.6 7 -14Q0 -12 -7 -14Z" fill="' + o.hijab + '"/><circle cx="0" cy="-21" r="4.4" fill="' + o.skin + '"/>';
    } else {
      t += '<circle cx="0" cy="-21" r="5.2" fill="' + o.skin + '"/>';
      t += o.peci ? '<path d="M-5.4 -23.2L-5 -25.8Q0 -32 5 -25.8L5.4 -23.2Z" fill="#1c1c24"/>'
                  : '<path d="M-5.3 -22.2Q-5.6 -28.6 0 -28.2Q5.6 -28.6 5.3 -22.2Q0 -25 -5.3 -22.2Z" fill="' + o.hair + '"/>';
    }
    t += '<circle cx="-1.8" cy="-21.3" r=".65" fill="#1E293B"/><circle cx="1.8" cy="-21.3" r=".65" fill="#1E293B"/><path d="M-1.7 -19.3Q0 -17.8 1.7 -19.3" stroke="#1E293B" stroke-width=".65" fill="none" stroke-linecap="round"/>';
    return t + '</g></g>';
  }

  function kidsSVG() {
    var Y = 252, S = 2.95;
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
    '<defs><radialGradient id="ysGlowG"><stop offset="0" stop-color="#FFD35A" stop-opacity=".9"/><stop offset="1" stop-color="#FFD35A" stop-opacity="0"/></radialGradient></defs>' +
    '<g class="ys-sun"><circle cx="264" cy="40" r="34" fill="#FFC20E" opacity=".2"/><circle cx="264" cy="40" r="23" fill="#FFC20E" opacity=".32"/><circle cx="264" cy="40" r="15" fill="#FBBF24"/></g>' +
    '<g class="ys-moon"><circle cx="266" cy="36" r="28" fill="#FFE9A8" opacity=".12"/><path d="M270 18a19 19 0 1 0 13 33 15 15 0 0 1-13-33z" fill="#FFE9A8"/>' +
    '<polygon points="242,24 244,29.5 249.8,29.8 245.2,33.3 246.8,38.8 242,35.6 237.2,38.8 238.8,33.3 234.2,29.8 240,29.5" fill="#FFE9A8"/></g>' +
    '<ellipse class="ys-hill" cx="160" cy="264" rx="920" ry="70"/>' +
    '<ellipse class="ys-hill-front" cx="160" cy="276" rx="920" ry="52"/>' +
    '<path class="ys-pathway" d="M145 224H175L218 262H102Z"/>' +
    '<rect class="ys-trunk" x="35" y="196" width="6.5" height="32" rx="2"/><circle class="ys-leaf" cx="38" cy="186" r="22"/><circle class="ys-leaf-hi" cx="33" cy="181" r="13"/>' +
    '<rect class="ys-trunk" x="281" y="202" width="5.5" height="28" rx="2"/><circle class="ys-leaf" cx="284" cy="193" r="18"/><circle class="ys-leaf-hi" cx="280" cy="188" r="10"/>' +
    '<rect class="ys-chim" x="196" y="82" width="17" height="38" rx="2"/><rect class="ys-trim" x="193" y="80" width="23" height="5" rx="2"/>' +
    '<rect class="ys-wall" x="94" y="126" width="132" height="98" rx="5"/>' +
    '<rect class="ys-trim" x="94" y="218" width="132" height="6" rx="1"/>' +
    '<polygon class="ys-roof" points="78,133 160,72 242,133"/>' +
    '<polygon class="ys-roof-hi" points="86,130 160,76 160,84 95,130" opacity=".45"/>' +
    '<g class="ys-heartroof" transform="translate(144 95) scale(.5)"><path d="M32 56 9 33a13 13 0 0 1 23-15 13 13 0 0 1 23 15Z" fill="#EF4444" stroke="#fff" stroke-width="2.5"/></g>' +
    '<circle class="ys-glow g1" cx="125" cy="162" r="48" fill="url(#ysGlowG)"/><circle class="ys-glow g2" cx="195" cy="162" r="48" fill="url(#ysGlowG)"/>' +
    '<rect class="ys-pane" x="107" y="145" width="36" height="34" rx="4"/>' +
    '<g class="ys-win w1"><rect x="107" y="145" width="36" height="34" rx="4" fill="#FFC20E"/><path d="M125 145v34M107 162h36" stroke="rgba(31,35,40,.45)" stroke-width="2.5"/></g>' +
    '<rect class="ys-trim" x="104" y="179" width="42" height="4" rx="1.5"/>' +
    '<rect class="ys-pane" x="177" y="145" width="36" height="34" rx="4"/>' +
    '<g class="ys-win w2"><rect x="177" y="145" width="36" height="34" rx="4" fill="#FFC20E"/><path d="M195 145v34M177 162h36" stroke="rgba(31,35,40,.45)" stroke-width="2.5"/></g>' +
    '<rect class="ys-trim" x="174" y="179" width="42" height="4" rx="1.5"/>' +
    '<path class="ys-spill" d="M145 224H175L218 262H102Z" fill="#FFD35A"/>' +
    '<path class="ys-doorlight" d="M145 224V191a15 15 0 0 1 30 0V224Z" fill="#FFD35A"/>' +
    '<g class="ys-doorpanel"><path d="M145 224V191a15 15 0 0 1 30 0V224Z" fill="#9A6A38" stroke="#7A5024" stroke-width="1.5"/><circle cx="169" cy="208" r="2.3" fill="#FFE9A8"/></g>' +
    '<rect class="ys-step" x="139" y="224" width="42" height="5.5" rx="2.5"/>' +
    '<ellipse cx="90" cy="226" rx="17" ry="11" class="ys-leaf"/><ellipse cx="232" cy="226" rx="19" ry="12" class="ys-leaf"/>' +
    '<circle cx="72" cy="238" r="3" fill="#FFC20E"/><circle cx="81" cy="242" r="2.5" fill="#F472B6"/><circle cx="250" cy="240" r="3" fill="#FFC20E"/><circle cx="259" cy="236" r="2.5" fill="#F472B6"/><circle cx="60" cy="230" r="2.5" fill="#F472B6"/>' +
    kidsSVG() +
    '</svg>';

  var MINI_SVG = '<svg viewBox="0 0 150 120" aria-hidden="true">' +
    '<circle class="yt-star" cx="18" cy="26" r="2" fill="#FFE9A8"/><circle class="yt-star b" cx="132" cy="18" r="2.4" fill="#FFE9A8"/><circle class="yt-star" cx="120" cy="52" r="1.6" fill="#FFE9A8"/>' +
    '<rect x="10" y="106" width="130" height="4" rx="2" fill="#0B7A4B"/>' +
    '<rect x="35" y="58" width="80" height="48" rx="4" fill="#24344D" stroke="#8AA0C4" stroke-width="2"/>' +
    '<polygon points="26,62 75,24 124,62" fill="#0B7A4B" stroke="#085E39" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect class="yt-win a" x="44" y="70" width="20" height="18" rx="3" fill="#FFC20E"/>' +
    '<rect class="yt-win c" x="86" y="70" width="20" height="18" rx="3" fill="#FFC20E"/>' +
    '<path class="yt-win b" d="M68 106V92a7 7 0 0 1 14 0V106Z" fill="#FFD35A"/>' +
    '<g transform="translate(62 -16) scale(.62)"><g class="yt-lan">' + LANTERN_SVG.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + '</g></g>' +
    '</svg>';

  /* ---------- Bintang, awan & lentera ---------- */
  function starsHTML() {
    var n = (reduce || isLite()) ? 16 : 36, seed = 11, out = "", i;
    function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (i = 0; i < n; i++) {
      var k = (i % 6 === 0), sz = k ? (2.6 + r() * 1.4) : (1.5 + r() * 1.8);
      var cls = (k ? "k" : "") + (i % 4 === 1 ? " w" : "");
      out += '<i class="' + cls.trim() + '" style="left:' + (r() * 100).toFixed(1) + '%;top:' + (r() * 100).toFixed(1) + '%;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;--d:' + (2 + r() * 2.8).toFixed(2) + 's;animation-delay:-' + (r() * 4).toFixed(2) + 's"></i>';
    }
    return out;
  }
  function cloudsHTML() {
    return '<div class="ys-clouds">' +
      '<div class="ys-cloud" style="left:10%;top:18%;width:84px;height:26px;--cd:30s"></div>' +
      '<div class="ys-cloud" style="left:66%;top:28%;width:68px;height:22px;--cd:24s;animation-delay:-9s"></div>' +
    '</div>';
  }
  function upHeartsHTML() {
    return '<span class="ys-up" style="--dx:8px">' + HEART_SM + '</span>' +
      '<span class="ys-up" style="--dx:-6px;animation-delay:1.4s">' + HEART_SM + '</span>' +
      '<span class="ys-up" style="--dx:14px;animation-delay:2.8s">' + HEART_SM + '</span>';
  }
  function burstHTML() {
    var d = [[-125, -190], [-70, -250], [-20, -215], [35, -270], [85, -225], [130, -185]], out = "", i;
    for (i = 0; i < d.length; i++) out += '<span class="ys-fx" style="--bx:' + d[i][0] + 'px;--by:' + d[i][1] + 'px;animation-delay:' + (i * 0.08).toFixed(2) + 's">' + LANTERN_SVG + '</span>';
    return out;
  }
  function lanternsHTML() {
    var L = [[12, 22, 16, 0.2, 14, 34], [28, 28, 13, 2.2, -16, 30], [46, 20, 17, 4.4, 10, 38], [64, 26, 15, 1.2, -12, 28],
             [82, 30, 12, 3.2, 18, 32], [90, 20, 17, 6.2, -14, 36], [6, 24, 14, 8.0, 16, 30]], n = (reduce || isLite()) ? 4 : L.length, out = "", i;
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
    later(keLogin, reduce ? 50 : 1280);
  }

  function pilihDonasi(btn) {
    if (!overlay || mode !== "choose") return;
    mode = "busy";
    if (btn && btn.classList) btn.classList.add("sel");
    overlay.classList.remove("choose");
    overlay.classList.add("pick", "give");
    later(function () { if (overlay) { overlay.classList.add("donasi"); mode = "donasi"; } }, reduce ? 50 : 580);
  }

  function keLogin() {
    if (!overlay) return;
    overlay.classList.add("out");
    later(function () {
      clearTimers();
      if (themeObs) { try { themeObs.disconnect(); } catch (e) {} themeObs = null; }
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      overlay = null;
      mode = "intro";
      try {
        var card = document.querySelector("#loginScreen .login-card");
        if (card) { card.classList.remove("is-entering"); void card.offsetWidth; card.classList.add("is-entering"); }
      } catch (e) {}
    }, 440);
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
    function fallbackCopy() {
      try {
        var ta = document.createElement("textarea");
        ta.value = KITABISA_URL;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      } catch (e) {}
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(KITABISA_URL).then(done, fallbackCopy); return; }
    } catch (e) {}
    fallbackCopy();
  }

  function startSplash(force) {
    if (shown && !force) return;
    if (overlay) {
      clearTimers();
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      overlay = null;
    }
    shown = true;
    mode = "intro";
    try {
      overlay = document.createElement("div");
      overlay.id = "ysOverlay";
      syncThemeClass();
      if (window.MutationObserver) {
        if (themeObs) themeObs.disconnect();
        themeObs = new MutationObserver(syncThemeClass);
        themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      }
      var teks = KITABISA_URL.replace(/^https?:\/\//i, "").replace(/\/$/, "");
      var HREF = KITABISA_URL.replace(/&/g, "&amp;");
      overlay.innerHTML =
        '<div class="ys-stars">' + starsHTML() + '</div>' + cloudsHTML() + lanternsHTML() +
        '<button type="button" class="ys-skip">Lewati &rsaquo;</button>' +
        '<div class="ys-wrap">' +
          '<div class="ys-brand"><b>YAS<i>SA</i></b><span>Yayasan Salam Satu Aspal</span><em>Setiap anak berhak punya rumah yang hangat</em></div>' +
          '<div class="ys-scene">' + HOUSE_SVG + upHeartsHTML() + burstHTML() + '</div>' +
          '<div class="ys-bottom"><p class="ys-prompt">Ketuk lentera untuk melanjutkan</p>' +
            '<div class="ys-choices">' +
              '<button type="button" class="ys-lb donasi" data-ys="donasi" aria-label="Mulai Donasi (Kitabisa)">' +
                '<span class="ys-lb-lan">' + lbSvg("ysLbD", "#FF8A1F", "#FFD35A", "#8a4b0f") + '<span class="ys-lb-icon">' + HEART_BTN + '</span></span>' +
                '<span class="ys-lb-title">Donasi</span><span class="ys-lb-sub">Untuk anak yatim</span>' +
              '</button>' +
              '<button type="button" class="ys-lb login" data-ys="login" aria-label="Langsung Login">' +
                '<span class="ys-lb-lan">' + lbSvg("ysLbL", "#0B7A4B", "#34D399", "#064E3B") + '<span class="ys-lb-icon">' + DOOR_BTN + '</span></span>' +
                '<span class="ys-lb-title">Login</span><span class="ys-lb-sub">Pengurus YASSA</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ys-bloom"></div>' +
        '<div class="ys-backdrop" data-ys="kembali" aria-hidden="true"></div>' +
        '<div class="ys-sheet" role="dialog" aria-label="Donasi lewat Kitabisa">' +
          '<div class="ys-sheet-handle" aria-hidden="true"></div>' +
          '<div class="ys-sheet-kicker">Yayasan Salam Satu Aspal · Kitabisa</div>' +
          '<h2>Salurkan kebaikanmu</h2>' +
          '<p>Donasimu untuk anak yatim, yatim piatu, dan saudara disabilitas disalurkan resmi lewat Kitabisa.</p>' +
          '<div class="ys-link"><a href="' + HREF + '" target="_blank" rel="noopener noreferrer">' + teks + '</a><button type="button" data-ys="salin">Salin</button></div>' +
          '<a class="ys-btn p" href="' + HREF + '" target="_blank" rel="noopener noreferrer">Buka Halaman Kitabisa</a>' +
          '<button type="button" class="ys-btn g" data-ys="keLogin">Lanjut ke Login</button>' +
          '<button type="button" class="ys-btn o" data-ys="kembali">Kembali</button>' +
        '</div>';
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
      later(function () { if (overlay) overlay.classList.add("lit"); }, 140);
      later(function () { if (overlay && mode === "intro") overlay.classList.add("brand"); }, 420);
      later(enterChoose, 1050);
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
        setTimeout(function () { truck.classList.remove("on"); }, 300);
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

  /* API opsional untuk memutar ulang intro bila dibutuhkan */
  window.YASSA_REPLAY_INTRO = function () { startSplash(true); };

  /* Kalau layar login sudah tampil sebelum file ini dimuat (belum pernah login), mulai intro sekarang */
  try {
    var tok = localStorage.getItem("yassa_token"), usr = localStorage.getItem("yassa_user");
    if (!tok || !usr) startSplash();
  } catch (e) {}
})();
