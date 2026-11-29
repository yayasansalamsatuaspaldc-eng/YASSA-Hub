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
  var css = document.createElement("style");
  css.textContent = ".material-symbols-outlined.rambu{display:inline-flex!important;align-items:center;justify-content:center;width:1em;height:1em;overflow:visible;font-variation-settings:normal}.material-symbols-outlined.rambu svg{width:1em;height:1em;display:block;overflow:visible;pointer-events:none}";
  document.head.appendChild(css);
  function fix(el) {
    var t = el.textContent;
    if (el.getAttribute("data-rambu") === t) return;
    var g = M[t.trim()];
    if (!g) return;
    el.setAttribute("data-rambu", t);
    el.classList.add("rambu");
    el.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><desc>' + t + '</desc>' + g + '</svg>';
  }
  function scan(root) {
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
