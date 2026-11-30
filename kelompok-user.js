/* YASSA GOPAY – Manajemen User dikelompokkan per peran:
   Admin (termasuk Super Admin), Pengurus, Korwil, Wakorwil, Tim Kerja, Relawan.
   Memakai data & form yang sama (getUserList, openUserForm), hanya tampilan daftarnya yang diganti.
   Matikan: tambahkan ?kelompok=0 di URL. */
(function () {
  try { if (new URLSearchParams(location.search).get("kelompok") === "0") return; } catch (e) {}

  var K = "#1F2328", Y = "#FFC20E", G = "#0B7A4B", B = "#0B5CAD", R = "#D32F2F";
  var ring = 'stroke="#fff" stroke-width="3"';
  function dia(g) { return '<path d="M32 3 61 32 32 61 3 32Z" fill="' + Y + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' + g; }
  function cir(c, g) { return '<circle cx="32" cy="32" r="29" fill="' + c + '" ' + ring + '/>' + g; }
  function sq(c, g) { return '<rect x="4" y="4" width="56" height="56" rx="9" fill="' + c + '" ' + ring + '/>' + g; }
  function dir(g) { return '<rect x="3" y="12" width="58" height="40" rx="7" fill="' + G + '" ' + ring + '/>' + g; }
  var pin = function (fill) { return '<path d="M32 18a8 8 0 0 0-8 8c0 6 8 16 8 16s8-10 8-16a8 8 0 0 0-8-8Z" fill="' + fill + '" stroke="#fff" stroke-width="3"/><circle cx="32" cy="26" r="3" fill="' + G + '"/>'; };
  var kid = function (x, y, s) { return '<circle cx="' + x + '" cy="' + y + '" r="' + 4 * s + '" fill="' + K + '"/><path d="M' + (x - 7 * s) + ' ' + (y + 20 * s) + 'a' + 7 * s + ' ' + 9 * s + ' 0 0 1 ' + 14 * s + ' 0Z" fill="' + K + '"/>'; };

  var GRUP = [
    { key: "ADMIN", label: "Admin", sub: "Super Admin & Admin", roles: ["SUPERADMIN", "ADMIN"],
      svg: '<circle cx="32" cy="32" r="29" fill="#fff" stroke="' + R + '" stroke-width="6"/><path d="M32 15 19 20v11c0 9 6 14 13 17 7-3 13-8 13-17V20Z" fill="' + K + '"/>' },
    { key: "PENGURUS", label: "Pengurus", sub: "Pengurus yayasan", roles: ["PENGURUS"],
      svg: sq(B, '<path d="M23 48V16M23 18h22l-6 8 6 8H23" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>') },
    { key: "KORWIL", label: "Korwil", sub: "Koordinator wilayah", roles: ["KORWIL"],
      svg: dir(pin("#fff")) },
    { key: "WAKORWIL", label: "Wakorwil", sub: "Wakil koordinator wilayah", roles: ["WAKORWIL"],
      svg: dir('<path d="M32 18a8 8 0 0 0-8 8c0 6 8 16 8 16s8-10 8-16a8 8 0 0 0-8-8Z" fill="none" stroke="#fff" stroke-width="4"/><circle cx="32" cy="26" r="3" fill="#fff"/>') },
    { key: "TIM_KERJA", label: "TIM KERJA", sub: "Tim kerja lapangan", roles: ["TIM_KERJA"],
      svg: dia(kid(22, 26, .75) + kid(32, 22, .85) + kid(42, 26, .75)) },
    { key: "RELAWAN", label: "Relawan", sub: "Relawan yayasan", roles: ["RELAWAN"],
      svg: cir(B, '<path d="M32 47 17 32a8.5 8.5 0 0 1 15-9 8.5 8.5 0 0 1 15 9Z" fill="#fff"/>') },
    { key: "LAIN", label: "Lainnya", sub: "Peran lain", roles: [],
      svg: cir("#64748B", '<circle cx="20" cy="32" r="3.5" fill="#fff"/><circle cx="32" cy="32" r="3.5" fill="#fff"/><circle cx="44" cy="32" r="3.5" fill="#fff"/>') }
  ];
  function sign(svg, size) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 64 64" aria-hidden="true">' + svg + '</svg>'; }
  function esc(s) {
    s = s == null ? "" : String(s);
    try { return escapeHtmlHub(s); } catch (e) {}
    return s.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function grupDari(role) {
    role = String(role || "").toUpperCase();
    for (var i = 0; i < GRUP.length; i++) if (GRUP[i].roles.indexOf(role) !== -1) return GRUP[i].key;
    return "LAIN";
  }

  var css = document.createElement("style");
  css.textContent =
    "#userTableWrap.kg{background:transparent!important;box-shadow:none!important;border:none!important;backdrop-filter:none!important;overflow:visible!important;border-radius:0!important}" +
    ".kg-chips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px}" +
    ".kg-chip{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;border:1px solid var(--glass-border);background:var(--glass-strong);color:var(--text-primary);font:inherit;cursor:pointer;text-align:left}" +
    ".kg-chip b{display:block;font-size:15px;line-height:1}.kg-chip span{display:block;font-size:10px;color:var(--text-secondary);margin-top:2px;line-height:1.1}" +
    ".kg-chip.kosong{opacity:.45}" +
    ".kg-search{width:100%;box-sizing:border-box;margin-bottom:14px;padding:10px 14px;border-radius:12px;border:1px solid var(--glass-border);background:var(--glass-strong);color:var(--text-primary);font:inherit;font-size:13px}" +
    ".kg-group{position:relative;margin-bottom:14px;border-radius:14px;overflow:hidden;border:1px solid var(--glass-border);background:var(--glass);box-shadow:inset 0 0 0 3px rgba(255,255,255,.04),0 6px 16px -10px rgba(0,0,0,.6)}" +
    ".kg-head{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:none;background:linear-gradient(160deg,#1c2433,#10151f);color:#fff;font:inherit;cursor:pointer;text-align:left;position:relative}" +
    "html[data-theme=light] .kg-head{background:linear-gradient(160deg,#ffffff,#e9eef5);color:#1F2328}" +
    ".kg-head::after{content:'';position:absolute;left:14px;right:14px;bottom:0;height:3px;background:repeating-linear-gradient(90deg,#FFC20E 0 12px,transparent 12px 20px);opacity:.85}" +
    ".kg-head svg{flex-shrink:0;filter:drop-shadow(0 3px 6px rgba(0,0,0,.5))}" +
    ".kg-title{flex:1;min-width:0}.kg-title b{display:block;font-size:15px;letter-spacing:.02em}.kg-title span{display:block;font-size:11px;opacity:.75;margin-top:1px}" +
    ".kg-count{font-size:12px;font-weight:800;padding:3px 10px;border-radius:99px;background:rgba(255,194,14,.18);color:#FFC20E;border:1px solid rgba(255,194,14,.4)}" +
    "html[data-theme=light] .kg-count{color:#8a6500}" +
    ".kg-arrow{transition:transform .2s;font-size:12px;opacity:.7}.kg-group.tutup .kg-arrow{transform:rotate(-90deg)}" +
    ".kg-body{padding:0}.kg-group.tutup .kg-body{display:none}" +
    ".kg-kosong{padding:14px;font-size:12px;color:var(--text-muted);text-align:center}" +
    ".kg-empty{padding:26px 10px;text-align:center;font-size:13px;color:#94A3B8}" +
    /* Form Tambah/Edit User dibuat tenang: tanpa animasi, tanpa cahaya, tinggi mengikuti ruang di atas keyboard */
    ".user-form-sheet{max-height:calc(var(--app-vh,1vh)*92)!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}" +
    ".user-form-sheet *,.user-form-overlay{transition:none!important;animation:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}" +
    ".user-form-input:focus,.user-form-select:focus{box-shadow:none!important;border-color:#FFC20E!important}" +
    ".user-form-input,.user-form-select{font-size:16px!important}";
  document.head.appendChild(css);

  var state = { q: "", tutup: {}, users: [] };

  function barisUser(u, i, tampilRole) {
    var initial = (u.nama || u.username || u.email || "?").charAt(0).toUpperCase();
    var wilayah = u.wilayahAkses === "ALL" ? "Semua wilayah" : (u.wilayahAkses || "-");
    var ident = [u.username, u.email].filter(Boolean).map(esc).join(" &middot; ");
    var jab = u.jabatan ? " &middot; " + esc(u.jabatan) : "";
    var roleBadge = tampilRole ? '<span class="role-badge role-' + esc(u.role) + '">' + esc(typeof roleLabel === "function" ? roleLabel(u.role) : u.role) + "</span>" : "";
    return '<div class="user-row" onclick="openUserForm(' + i + ')">' +
      '<div class="user-row-avatar">' + esc(initial) + "</div>" +
      '<div class="user-row-info"><div class="user-row-name">' + esc(u.nama || "-") + jab + "</div>" +
      '<div class="user-row-email">' + ident + " &middot; " + esc(wilayah) + "</div>" +
      '<div class="user-row-meta">' + roleBadge +
      '<span class="status-badge status-' + esc(String(u.status).toUpperCase()) + '">' + esc(u.status) + "</span>" +
      (String(u.bolehPrint).toUpperCase() === "TRUE" ? '<span class="status-badge status-AKTIF">Boleh Print</span>' : "") +
      "</div></div></div>";
  }

  function cocok(u, q) {
    if (!q) return true;
    var t = [u.nama, u.username, u.email, u.jabatan, u.wilayahAkses, u.role].join(" ").toLowerCase();
    return t.indexOf(q) !== -1;
  }

  function hitung() {
    var tmp = {};
    GRUP.forEach(function (g) { tmp[g.key] = []; });
    state.users.forEach(function (u, i) { tmp[grupDari(u.role)].push({ u: u, i: i }); });
    GRUP.forEach(function (g) { tmp[g.key].sort(function (a, b) { return String(a.u.nama || "").localeCompare(String(b.u.nama || ""), "id"); }); });
    return tmp;
  }

  function htmlChips(tmp) {
    return GRUP.filter(function (g) { return g.key !== "LAIN" || tmp.LAIN.length; }).map(function (g) {
      var n = tmp[g.key].length;
      return '<button type="button" class="kg-chip' + (n ? "" : " kosong") + '" data-kg-jump="' + g.key + '">' + sign(g.svg, 30) +
        "<div><b>" + n + "</b><span>" + esc(g.label) + "</span></div></button>";
    }).join("");
  }

  function htmlList(tmp) {
    var q = state.q.trim().toLowerCase();
    var grupHtml = "", adaHasil = false;
    GRUP.forEach(function (g) {
      var semua = tmp[g.key];
      if (g.key === "LAIN" && !semua.length) return;
      var hasil = semua.filter(function (x) { return cocok(x.u, q); });
      if (q && !hasil.length) return;
      adaHasil = true;
      var aktif = semua.filter(function (x) { return String(x.u.status).toUpperCase() === "AKTIF"; }).length;
      var tertutup = q ? false : (state.tutup[g.key] !== undefined ? state.tutup[g.key] : (semua.length > 10));
      grupHtml += '<div class="kg-group' + (tertutup ? " tutup" : "") + '" id="kg-' + g.key + '">' +
        '<button type="button" class="kg-head" data-kg-toggle="' + g.key + '" aria-expanded="' + (!tertutup) + '">' + sign(g.svg, 42) +
        '<div class="kg-title"><b>' + esc(g.label) + "</b><span>" + esc(g.sub) + " &middot; " + aktif + " aktif</span></div>" +
        '<span class="kg-count">' + (q ? hasil.length + "/" : "") + semua.length + '</span><span class="kg-arrow">&#9660;</span></button>' +
        '<div class="kg-body">' +
        (hasil.length ? hasil.map(function (x) { return barisUser(x.u, x.i, g.key === "ADMIN"); }).join("") : '<div class="kg-kosong">Belum ada user di kelompok ini.</div>') +
        "</div></div>";
    });
    return adaHasil ? grupHtml : '<div class="kg-empty">Tidak ada user yang cocok.</div>';
  }

  /* Rangka (ringkasan + kolom cari) dibuat SEKALI. Saat mengetik, hanya daftar di bawahnya yang diganti,
     kolom cari tidak dibuat ulang supaya keyboard tidak berkedip dan kursor tidak loncat. */
  function render() {
    var wrap = document.getElementById("userTableWrap");
    if (!wrap) return;
    wrap.classList.add("kg");
    var tmp = hitung();
    wrap.innerHTML = '<div class="kg-chips">' + htmlChips(tmp) + "</div>" +
      '<input type="search" id="kgSearch" class="kg-search" placeholder="Cari nama, username, email, atau wilayah..." value="' + esc(state.q) + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">' +
      '<div id="kgList">' + htmlList(tmp) + "</div>";
    pasang(wrap);
  }

  var tunda = null;
  function renderDaftar() {
    var list = document.getElementById("kgList");
    if (!list) return;
    list.innerHTML = htmlList(hitung());
  }

  function pasang(wrap) {
    var s = document.getElementById("kgSearch");
    s.addEventListener("input", function () {
      state.q = s.value;
      clearTimeout(tunda);
      tunda = setTimeout(renderDaftar, 150);
    });
    wrap.onclick = function (e) {
      var t = e.target.closest ? e.target.closest("[data-kg-toggle],[data-kg-jump]") : null;
      if (!t) return;
      var k = t.getAttribute("data-kg-toggle");
      if (k) { var g = document.getElementById("kg-" + k); var tutup = !g.classList.contains("tutup"); state.tutup[k] = tutup; g.classList.toggle("tutup", tutup); t.setAttribute("aria-expanded", String(!tutup)); return; }
      var j = t.getAttribute("data-kg-jump");
      var el = document.getElementById("kg-" + j);
      if (el) { el.classList.remove("tutup"); state.tutup[j] = false; el.scrollIntoView({ block: "start" }); }
    };
  }

  function muatDaftar() {
    var wrap = document.getElementById("userTableWrap");
    callGASWithRetry_("getUserList", [authToken])
      .then(function (users) {
        userListCache = users;
        state.users = users || [];
        var w = document.getElementById("userTableWrap");
        if (!w) return;
        if (!state.users.length) { w.innerHTML = '<div class="kg-empty">Belum ada user terdaftar.</div>'; return; }
        render();
      })
      .catch(function (err) {
        var w = document.getElementById("userTableWrap");
        if (w) w.innerHTML = '<div style="padding:20px;text-align:center;color:#F87171;font-size:13px;">' + esc(err && err.message || err) + "</div>";
      });
  }

  function pasangOverride() {
    if (typeof window.loadUserListIntoPanel !== "function" || window.loadUserListIntoPanel.__kg) return;
    muatDaftar.__kg = true;
    window.loadUserListIntoPanel = muatDaftar;
  }
  pasangOverride();

  /* Saat keyboard muncul, pastikan kolom yang sedang diisi terlihat (sekali, tanpa animasi) */
  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (!t || !t.closest || !t.closest(".user-form-sheet")) return;
    if (!/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    setTimeout(function () { try { t.scrollIntoView({ block: "center" }); } catch (err) {} }, 300);
  });
})();
