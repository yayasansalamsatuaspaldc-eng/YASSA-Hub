/* YASSA GOPAY – ikon rambu lalu lintas. Mengganti ikon Material (hanya yang terdaftar) dengan SVG rambu.
   Ikon fungsional (panah, tutup, dll) tetap bawaan. Matikan: tambahkan ?rambu=0 di URL. */
(function () {
  try { if (new URLSearchParams(location.search).get("rambu") === "0") return; } catch (e) {}
  var K = "#1F2328", Y = "#FFC20E", G = "#0B7A4B", B = "#0B5CAD", R = "#D32F2F", W = "#fff";
  var ring = 'stroke="#fff" stroke-width="3"';
  function dia(g) { return '<path d="M32 3 61 32 32 61 3 32Z" fill="' + Y + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' + g; }
  function cir(c, g) { return '<circle cx="32" cy="32" r="29" fill="' + c + '" ' + ring + '/>' + g; }
  function sq(c, g) { return '<rect x="4" y="4" width="56" height="56" rx="9" fill="' + c + '" ' + ring + '/>' + g; }
  function dir(g) { return '<rect x="3" y="12" width="58" height="40" rx="7" fill="' + G + '" ' + ring + '/>' + g; }
  function tri(g) { return '<path d="M32 5 60 56H4Z" fill="' + Y + '" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>' + g; }
  var kid = function (x, y, s, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + 4 * s + '" fill="' + c + '"/><path d="M' + (x - 7 * s) + ' ' + (y + 20 * s) + 'a' + 7 * s + ' ' + 9 * s + ' 0 0 1 ' + 14 * s + ' 0Z" fill="' + c + '"/>'; };
  var heart = '<path d="M32 47 17 32a8.5 8.5 0 0 1 15-9 8.5 8.5 0 0 1 15 9Z" fill="#fff"/>';
  var ex = '<path d="M32 24v13" stroke="' + K + '" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="46" r="3" fill="' + K + '"/>';
  var chair = '<circle cx="27" cy="17" r="4" fill="#fff"/><path d="M27 24v13h12l5 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29" cy="42" r="9" fill="none" stroke="#fff" stroke-width="4"/>';
  var plus = '<path d="M28 17h8v11h11v8H36v11h-8V36H17v-8h11Z" fill="#fff"/>';
  var lines = '<path d="M20 20h24M20 32h24M20 44h16" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
  var M = {
    home: dir('<path d="M32 19 45 32H37v14H27V32H19Z" fill="#fff"/>'),
    grid_view: sq(B, '<path d="M17 17h13v13H17ZM34 17h13v13H34ZM17 34h13v13H17ZM34 34h13v13H34Z" fill="#fff"/>'),
    account_balance_wallet: cir(B, '<text x="32" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Barlow Condensed,Arial,sans-serif">Rp</text>'),
    payments: dia('<text x="32" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="' + K + '" font-family="Barlow Condensed,Arial,sans-serif">Rp</text>'),
    person: '<circle cx="32" cy="32" r="29" fill="#F2F0EA" stroke="' + R + '" stroke-width="5"/><circle cx="32" cy="24" r="7" fill="' + K + '"/><path d="M19 46a13 13 0 0 1 26 0Z" fill="' + K + '"/>',
    favorite: cir(B, heart),
    volunteer_activism: cir(B, heart),
    /* ANAK YATIM (kehilangan ayah): anak digandeng satu orang tua */
    diversity_1: dia(kid(24, 24, 0.8, K) + kid(40, 28, 1.05, K)),
    /* YATIM PIATU: anak sendirian */
    diversity_3: dia(kid(32, 22, 1.25, K)),
    child_care: dia(kid(32, 22, 1.25, K)),
    /* DISABILITAS */
    accessible: sq(B, chair),
    accessible_forward: sq(B, chair),
    group: dia(kid(22, 26, .75, K) + kid(32, 22, .85, K) + kid(42, 26, .75, K)),
    groups: dia(kid(22, 26, .75, K) + kid(32, 22, .85, K) + kid(42, 26, .75, K)),
    shopping_bag: sq(B, '<path d="M19 26h26l-2 20H21Z" fill="#fff"/><path d="M26 26v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#fff" stroke-width="3"/>'),
    school: dia('<path d="M19 24h12v18H19ZM33 24h12v18H33Z" fill="' + K + '"/>'),
    menu_book: dia('<path d="M19 24h12v18H19ZM33 24h12v18H33Z" fill="' + K + '"/>'),
    add: dia('<path d="M29 18h6v11h11v6H35v11h-6V35H18v-6h11Z" fill="' + K + '"/>'),
    warning: tri(ex), gpp_maybe: tri(ex),
    notifications_active: tri(ex), notifications: tri(ex),
    construction: tri('<path d="M18 46h28M24 46l8-18 8 18" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'),
    info: cir(B, '<circle cx="32" cy="19" r="4" fill="#fff"/><path d="M32 28v18" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'),
    help: cir(B, '<text x="32" y="43" text-anchor="middle" font-size="32" font-weight="800" fill="#fff" font-family="Barlow Condensed,Arial,sans-serif">?</text>'),
    check_circle: cir(G, '<path d="M19 33l9 9 17-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'),
    delete: '<circle cx="32" cy="32" r="29" fill="' + R + '" ' + ring + '/><path d="M20 24h24M26 24v-4h12v4M23 24l2 22h14l2-22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    location_on: dir('<path d="M32 20a8 8 0 0 0-8 8c0 6 8 16 8 16s8-10 8-16a8 8 0 0 0-8-8Z" fill="#fff"/><circle cx="32" cy="28" r="3" fill="' + G + '"/>'),
    receipt_long: sq(B, lines), how_to_reg: sq(B, lines), edit_note: sq(B, lines), assignment: sq(B, lines), event_note: sq(B, lines),
    schedule: cir(B, '<path d="M32 18v15l9 6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),
    search: cir(B, '<circle cx="29" cy="29" r="9" fill="none" stroke="#fff" stroke-width="5"/><path d="M36 36l10 10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'),
    qr_code_scanner: sq(B, '<path d="M17 25v-8h8M39 17h8v8M47 39v8h-8M25 47h-8v-8M17 32h30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
    logout: cir(R, '<path d="M18 32h22M33 24l8 8-8 8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),
    lock: '<circle cx="32" cy="32" r="29" fill="#fff" stroke="' + R + '" stroke-width="6"/><rect x="21" y="29" width="22" height="16" rx="3" fill="' + K + '"/><path d="M25 29v-5a7 7 0 0 1 14 0v5" fill="none" stroke="' + K + '" stroke-width="4"/>'
  };

  /* ===== Menu aplikasi di tab App (memakai iconSvg() bawaan app) ===== */
  var N = {
    home: M.home, users: M.group, heart: M.favorite, user: M.person, check: M.check_circle,
    wallet: M.account_balance_wallet, piggy: M.account_balance_wallet,
    clipboard: M.receipt_long, receipt: M.receipt_long, list: M.receipt_long, edit: M.edit_note,
    history: M.schedule, bookopen: M.school, logout: M.logout, lock: M.lock, mapPin: M.location_on,
    shield: '<circle cx="32" cy="32" r="29" fill="#fff" stroke="' + R + '" stroke-width="6"/><path d="M32 15 19 20v11c0 9 6 14 13 17 7-3 13-8 13-17V20Z" fill="' + K + '"/>',
    chart: sq(B, '<path d="M18 46V30M30 46V18M42 46V34" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'),
    calendar: sq(B, '<rect x="16" y="20" width="32" height="28" rx="3" fill="none" stroke="#fff" stroke-width="4"/><path d="M16 29h32M24 14v8M40 14v8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
    userplus: dia('<circle cx="26" cy="25" r="5" fill="' + K + '"/><path d="M17 43a9 9 0 0 1 18 0Z" fill="' + K + '"/><path d="M43 24v12M37 30h12" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/>'),
    printer: sq(B, '<path d="M23 25v-9h18v9M23 44h-7V27h32v17h-7M23 38h18v12H23Z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>'),
    gift: dia('<path d="M20 28h24v6H20ZM22 34h20v11H22ZM32 28v17" fill="' + K + '" stroke="' + Y + '" stroke-width="2"/>'),
    package: sq(B, '<path d="M32 14 48 22v20L32 50 16 42V22ZM16 22l16 8 16-8M32 30v20" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>'),
    more: '<circle cx="32" cy="32" r="29" fill="#64748B" ' + ring + '/><circle cx="20" cy="32" r="3.5" fill="#fff"/><circle cx="32" cy="32" r="3.5" fill="#fff"/><circle cx="44" cy="32" r="3.5" fill="#fff"/>',
    cloud: sq(B, '<path d="M22 44a9 9 0 1 1 3-17 11 11 0 0 1 21 4 7 7 0 0 1-2 13Z" fill="#fff"/>'),
    settings: cir(B, '<circle cx="32" cy="32" r="8" fill="none" stroke="#fff" stroke-width="5"/><path d="M32 14v6M32 44v6M14 32h6M44 32h6M19 19l4 4M41 41l4 4M45 19l-4 4M23 41l-4 4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
    mail: sq(B, '<rect x="14" y="20" width="36" height="24" rx="3" fill="none" stroke="#fff" stroke-width="4"/><path d="m16 24 16 12 16-12" fill="none" stroke="#fff" stroke-width="4"/>'),
    phone: sq(B, '<path d="M22 16h8l3 9-5 3a20 20 0 0 0 8 8l3-5 9 3v8a4 4 0 0 1-4 4A28 28 0 0 1 18 20a4 4 0 0 1 4-4Z" fill="#fff"/>'),
    smartphone: sq(B, '<rect x="20" y="12" width="24" height="40" rx="4" fill="none" stroke="#fff" stroke-width="4"/><circle cx="32" cy="45" r="2" fill="#fff"/>'),
    award: dia('<path d="M32 19l4 9 10 1-7.5 6.5 2.5 10L32 40l-9 5.5 2.5-10L18 29l10-1Z" fill="' + K + '"/>')
  };
  /* ===== Ikon khusus kartu "Pilih Program YASSA" (per program) ===== */
  var P = {
    gopay: ['40 30 84 84', '<path d="M82 76L68 62C61 53 73 42 82 52C91 42 103 53 96 62Z" fill="#E53950"/><path d="M57 80q10-6 20 3h12q6 6-2 8H76l14 2 16-11q7 0 3 7L93 101H73L57 96Z" fill="#16A34A"/>'],
    sapa: ['148 30 84 84', '<g fill="#DB2777"><circle cx="178" cy="55" r="10"/><path d="M164 100V84q0-16 14-16t14 16v16Z"/></g><g fill="#F59E0B"><circle cx="208" cy="68" r="8"/><path d="M197 100V90q0-12 11-12t11 12v10Z"/></g><path d="M189 84L201 90" stroke="#DB2777" stroke-width="5" stroke-linecap="round"/>'],
    pedas: ['256 30 84 84', '<g fill="none" stroke="#7C3AED" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M292 57V75H309L318 93"/><path d="M292 64H305"/><path d="M283 72A17 17 0 1 0 307 92"/></g><circle cx="292" cy="46" r="8" fill="#7C3AED"/>'],
    baso: ['40 160 84 84', '<path d="M63 190H101L106 231H58Z" fill="#F59E0B"/><path d="M71 193v-8q11-14 22 0v8" fill="none" stroke="#92400E" stroke-width="4"/><rect x="68" y="201" width="17" height="20" rx="5" fill="#fff"/><path d="M91 199h5v5l3 4v15h-11v-15l3-4Z" fill="#DC2626"/>'],
    badik: ['148 160 84 84', '<path d="M164 208q13-7 26 2q13-9 26-2v24q-13-6-26 2q-13-8-26-2Z" fill="#2563EB"/><path d="M190 210v24" stroke="#fff" stroke-width="2"/><path d="M190 174l28 12-28 12-28-12Z" fill="#1E3A8A"/><path d="M175 192v9q15 9 30 0v-9l-15 6Z" fill="#1E3A8A"/><path d="M214 188v14" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>'],
    batan: ['256 160 84 84', '<path d="M286 191v-8h24v8" fill="none" stroke="#0F766E" stroke-width="5"/><rect x="270" y="190" width="56" height="39" rx="8" fill="#0D9488"/><path d="M294 197h8v9h9v8h-9v9h-8v-9h-9v-8h9Z" fill="#fff"/>']
  };
  /* ===== Ikon tab bawah (dipilih berdasarkan data-tab) ===== */
  var T = {
    home: '<path d="M10 30 32 11l22 19v23H39V39H25v14H10Z" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
    beranda: '<path d="M10 30 32 11l22 19v23H39V39H25v14H10Z" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
    app: '<path d="M10 10h18v18H10ZM36 10h18v18H36ZM10 36h18v18H10ZM36 36h18v18H36Z" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
    input: '<path d="M32 12v40M12 32h40" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>',
    keuangan: '<path d="M10 18h38v10M10 18v34h44V28H16a6 6 0 0 1-6-6" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="43" cy="40" r="4" fill="currentColor"/>',
    profil: '<circle cx="32" cy="21" r="11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 54c2-25 40-25 42 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
    profile: '<circle cx="32" cy="21" r="11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 54c2-25 40-25 42 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function wrapIconSvg() {
    var orig = window.iconSvg;
    if (typeof orig !== "function" || orig.__rambu) return;
    var f = function (name, color, size) {
      var g = N[name];
      if (!g) return orig.apply(this, arguments);
      size = size || 22;
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 64 64" aria-hidden="true">' + g + '</svg>';
    };
    f.__rambu = true;
    window.iconSvg = f;
  }
  wrapIconSvg();
  /* Menu tertentu diberi rambu khusus berdasarkan namanya */
  var BY_LABEL = { "Data Anak": M.diversity_1, "Data KK": M.group, "Anak Yatim": M.diversity_1, "Yatim Piatu": M.diversity_3, "Disabilitas": M.accessible };
  function fixLabels(root) {
    var ls = (root.querySelectorAll ? root.querySelectorAll(".menu-item .menu-label") : []);
    for (var i = 0; i < ls.length; i++) {
      var g = BY_LABEL[ls[i].textContent.trim()];
      var ic = ls[i].parentNode.querySelector(".menu-icon");
      if (g && ic && ic.getAttribute("data-rambu-label") !== "1") {
        ic.setAttribute("data-rambu-label", "1");
        ic.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true">' + g + '</svg>';
      }
    }
  }
  var css = document.createElement("style");
  css.textContent = ".material-symbols-outlined.rambu{display:inline-flex!important;align-items:center;justify-content:center;width:1em;height:1em;overflow:visible;font-variation-settings:normal}.material-symbols-outlined.rambu svg{width:1em;height:1em;display:block;overflow:visible;pointer-events:none}"
    + ".menu-grid .menu-item{position:relative;overflow:hidden;border-radius:14px!important;padding:16px 10px 20px!important;"
    + "background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.13) 50%,transparent 58%),linear-gradient(160deg,#1c2433,#10151f)!important;"
    + "background-size:260% 100%,100% 100%!important;background-position:160% 0,0 0!important;background-repeat:no-repeat!important;"
    + "border:1px solid rgba(255,255,255,.10)!important;"
    + "box-shadow:inset 0 0 0 3px rgba(255,255,255,.05),inset 0 1px 0 rgba(255,255,255,.14),0 10px 22px -12px rgba(0,0,0,.7)!important;"
    + "animation:rambuSheen 8s ease-in-out infinite}"
    + ".menu-grid .menu-item:nth-child(2){animation-delay:1.2s}.menu-grid .menu-item:nth-child(3){animation-delay:2.4s}.menu-grid .menu-item:nth-child(4){animation-delay:3.6s}.menu-grid .menu-item:nth-child(5){animation-delay:4.8s}.menu-grid .menu-item:nth-child(6){animation-delay:6s}"
    + "@keyframes rambuSheen{0%,55%{background-position:160% 0,0 0}85%,100%{background-position:-60% 0,0 0}}"
    + "html[data-theme=light] .menu-grid .menu-item{background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.9) 50%,transparent 58%),linear-gradient(160deg,#ffffff,#e9eef5)!important;border-color:rgba(15,23,42,.14)!important;box-shadow:inset 0 0 0 3px rgba(15,23,42,.04),0 8px 18px -12px rgba(15,23,42,.35)!important;background-size:260% 100%,100% 100%!important;background-repeat:no-repeat!important}"
    + ".menu-grid .menu-item::before{content:'';position:absolute;top:7px;left:7px;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#8892a2);box-shadow:calc(100% + 0px) 0 0 transparent;opacity:.7}"
    + ".menu-grid .menu-item::after{content:'';position:absolute;left:14%;right:14%;bottom:8px;height:3px;border-radius:2px;background:repeating-linear-gradient(90deg,#FFC20E 0 12px,transparent 12px 20px);opacity:.85}"
    + ".menu-grid .menu-item:last-child{opacity:.8}.menu-grid .menu-item:last-child::after{background:repeating-linear-gradient(90deg,#64748B 0 12px,transparent 12px 20px)}"
    + ".menu-grid .menu-item:hover{border-color:rgba(255,194,14,.55)!important}"
    + ".menu-grid .menu-item .menu-icon{background:transparent!important;width:60px!important;height:60px!important;border-radius:0!important}"
    + ".menu-grid .menu-item .menu-icon svg{width:100%!important;height:100%!important;overflow:visible;filter:drop-shadow(0 4px 8px rgba(0,0,0,.55)) drop-shadow(0 0 7px rgba(255,255,255,.16));transition:transform .25s cubic-bezier(.34,1.56,.64,1)}"
    + ".menu-grid .menu-item:hover .menu-icon svg,.menu-grid .menu-item:active .menu-icon svg{transform:scale(1.1) rotate(-3deg)}"
    + ".menu-grid .menu-item .menu-label{font-size:15px!important;letter-spacing:.02em}"
    + ".app-sub-head{padding-bottom:12px;border-bottom:4px dashed #FFC20E;margin-bottom:14px}"
    + "@media (prefers-reduced-motion:reduce){.menu-grid .menu-item{animation:none!important}}";
  css.textContent += ".program-select-card[data-program] .program-select-icon.program-select-icon{background:#fff!important}"
    + ".program-select-card[data-program] .program-select-icon .material-symbols-outlined.rambu,.program-select-card[data-program] .program-select-icon .material-symbols-outlined.rambu svg{width:44px!important;height:44px!important}";
  css.textContent += "#bottomNav .nav-btn .material-symbols-outlined.rambu{color:#8A87A3!important}"
    + "#bottomNav .nav-btn.active .material-symbols-outlined.rambu,#bottomNav .nav-btn.active .nav-label{color:#7C3AED!important}"
    + "html[data-theme=light] #bottomNav .nav-btn.active .nav-icon-wrap{background:#EDE4FF!important}";
  /* Penanda tab aktif: pil ungu penuh, ikon putih, label tebal */
  css.textContent += "#bottomNav .nav-btn .nav-icon-wrap{width:52px!important;height:34px!important;display:flex;align-items:center;justify-content:center;border-radius:99px!important}"
    + "#bottomNav .nav-btn.active .nav-icon-wrap{background:#7C3AED!important;box-shadow:0 6px 14px rgba(124,58,237,.45)!important;transform:translateY(-3px)}"
    + "#bottomNav .nav-btn.active .material-symbols-outlined.rambu{color:#fff!important}"
    + "#bottomNav .nav-btn.active .nav-label{font-weight:800!important;font-size:11.5px!important}"
    + "#bottomNav button[data-tab=input][style*=outline]{outline:4px solid #C4B5FD!important;transform:scale(1.1)}";
  document.head.appendChild(css);
  function fix(el) {
    var t = el.textContent;
    if (el.getAttribute("data-rambu") === t) return;
    var card = el.closest(".program-select-card");
    var prog = card && P[card.getAttribute("data-program")];
    var tab = el.closest("#bottomNav [data-tab]");
    var g = prog ? prog[1] : ((tab && T[tab.getAttribute("data-tab")]) || M[t.trim()]);
    if (!g) return;
    el.setAttribute("data-rambu", t);
    el.classList.add("rambu");
    el.innerHTML = '<svg viewBox="' + (prog ? prog[0] : "0 0 64 64") + '" aria-hidden="true"><desc>' + t + '</desc>' + g + '</svg>';
  }
  function scan(root) {
    wrapIconSvg(); if (root.nodeType === 1) fixLabels(root);
    if (root.nodeType !== 1) { if (root.parentElement && root.parentElement.classList.contains("material-symbols-outlined")) fix(root.parentElement); return; }
    if (root.classList.contains("material-symbols-outlined")) fix(root);
    var l = root.querySelectorAll ? root.querySelectorAll(".material-symbols-outlined") : [];
    for (var i = 0; i < l.length; i++) fix(l[i]);
  }
  var q = false, pend = [];
  var mo = new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      if (m.type === "characterData") pend.push(m.target);
      else { for (var j = 0; j < m.addedNodes.length; j++) pend.push(m.addedNodes[j]); if (m.target.classList && m.target.classList.contains("material-symbols-outlined")) pend.push(m.target); }
    }
    if (q) return; q = true;
    requestAnimationFrame(function () { q = false; var p = pend; pend = []; for (var k = 0; k < p.length; k++) scan(p[k]); });
  });
  function start() { scan(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
