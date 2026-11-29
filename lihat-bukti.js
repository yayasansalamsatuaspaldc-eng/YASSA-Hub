/* YASSA GOPAY – tombol "Lihat bukti" (khusus ADMIN / SUPERADMIN)
   Hanya untuk layar Program BASO, BADIK, BATAN (dibuka dari "PILIH PROGRAM YASSA" di Beranda).
   GO-PAY, SAPA, dan PEDAS TIDAK disentuh.
   Data diambil dari fungsi backend yang sama dengan halaman rekap: getRekapBaso / getRekapBadik / getRekapBatan.
   Matikan: tambahkan ?bukti=0 di URL. */
(function () {
  try { if (new URLSearchParams(location.search).get("bukti") === "0") return; } catch (e) {}

  var KEYS = { baso: "BASO", badik: "BADIK", batan: "BATAN" };
  var WARNA = { baso: "#F59E0B", badik: "#3B82F6", batan: "#14B8A6" };
  var BULAN = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var st = { key: null, bulan: 0, tahun: 0, token: 0 };

  function isAdmin() {
    try { return !!currentUser && ["SUPERADMIN", "ADMIN"].indexOf(currentUser.role) !== -1; } catch (e) { return false; }
  }
  function esc(s) {
    s = s == null ? "" : String(s);
    try { return escapeHtmlHub(s); } catch (e) {}
    return s.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function aman(u) {
    if (!u) return "";
    try { u = urlAmanHub_(u) || u; } catch (e) {}
    return /^https?:\/\//i.test(String(u)) ? String(u) : "";
  }
  function rp(n) {
    try { return formatRupiahHub(n); } catch (e) { return "Rp " + Number(n || 0).toLocaleString("id-ID"); }
  }

  var SIGN = '<svg width="22" height="22" viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="9" fill="#0B5CAD" stroke="#fff" stroke-width="3"/>' +
    '<path d="M16 24h8l3-5h10l3 5h8v22H16Z" fill="#fff"/><circle cx="32" cy="34" r="6" fill="#0B5CAD"/></svg>';

  var css = document.createElement("style");
  css.textContent =
    ".lb-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;margin-top:12px;padding:11px 14px;border-radius:12px;" +
    "background:linear-gradient(160deg,#1c2433,#10151f);color:#fff;border:1.5px solid #FFC20E;font:inherit;font-size:13px;font-weight:700;letter-spacing:.02em;cursor:pointer;" +
    "box-shadow:0 6px 16px -10px rgba(0,0,0,.7)}.lb-btn:active{transform:scale(.98)}" +
    "html[data-theme=light] .lb-btn{background:#fff;color:#1F2328}" +
    "#lbSheet{position:fixed;inset:0;z-index:100000;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.62)}" +
    "#lbSheet.open{display:flex}" +
    ".lb-panel{width:100%;max-width:560px;max-height:90vh;overflow:auto;background:#10151f;color:#E5E7EB;border-radius:18px 18px 0 0;border:1px solid rgba(255,255,255,.12);padding:16px 16px 28px;box-sizing:border-box}" +
    "html[data-theme=light] .lb-panel{background:#fff;color:#1F2328;border-color:rgba(15,23,42,.14)}" +
    ".lb-head{display:flex;align-items:center;gap:10px;padding-bottom:10px;border-bottom:3px dashed #FFC20E;margin-bottom:12px}" +
    ".lb-head h3{flex:1;margin:0;font-size:16px;font-weight:800}" +
    ".lb-x{width:34px;height:34px;border-radius:10px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;font-size:18px;cursor:pointer}" +
    ".lb-nav{display:flex;align-items:center;justify-content:space-between;margin:6px 0 12px}" +
    ".lb-nav b{font-size:14px}.lb-nav button{width:34px;height:34px;border-radius:10px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;font-size:18px;cursor:pointer}" +
    ".lb-info{font-size:11px;opacity:.7;margin-bottom:10px}" +
    ".lb-row{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;margin-bottom:8px;border-radius:12px;border:1px solid rgba(128,128,128,.25);background:rgba(128,128,128,.07)}" +
    ".lb-thumb{width:56px;height:56px;border-radius:10px;object-fit:cover;flex-shrink:0;background:rgba(128,128,128,.2)}" +
    ".lb-main{flex:1;min-width:0}.lb-t{font-size:12.5px;font-weight:700}.lb-s{font-size:11px;opacity:.75;margin-top:2px}" +
    ".lb-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}" +
    ".lb-link{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:99px;background:#0B5CAD;color:#fff!important;text-decoration:none;font-size:11px;font-weight:700}" +
    ".lb-none{font-size:10.5px;opacity:.6;margin-top:7px}" +
    ".lb-state{padding:34px 10px;text-align:center;font-size:12.5px;opacity:.8}" +
    ".lb-retry{margin-top:10px;padding:7px 14px;border-radius:99px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;font-size:11.5px;cursor:pointer}";
  document.head.appendChild(css);

  var sheet = null;
  function ensureSheet() {
    if (sheet) return sheet;
    sheet = document.createElement("div");
    sheet.id = "lbSheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.innerHTML = '<div class="lb-panel"><div class="lb-head">' + SIGN + '<h3 id="lbTitle">Bukti</h3>' +
      '<button type="button" class="lb-x" id="lbClose" aria-label="Tutup">&times;</button></div>' +
      '<div class="lb-nav"><button type="button" id="lbPrev" aria-label="Bulan sebelumnya">&lsaquo;</button><b id="lbBulan"></b>' +
      '<button type="button" id="lbNext" aria-label="Bulan berikutnya">&rsaquo;</button></div><div id="lbBody"></div></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) tutup(); });
    document.getElementById("lbClose").onclick = tutup;
    document.getElementById("lbPrev").onclick = function () { geser(-1); };
    document.getElementById("lbNext").onclick = function () { geser(1); };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") tutup(); });
    return sheet;
  }
  function tutup() { if (sheet) sheet.classList.remove("open"); }
  function geser(d) {
    var b = st.bulan + d, t = st.tahun;
    if (b < 1) { b = 12; t--; } else if (b > 12) { b = 1; t++; }
    st.bulan = b; st.tahun = t;
    muat();
  }

  function buka(key) {
    if (!isAdmin()) return;
    var now = new Date();
    st.key = key; st.bulan = now.getMonth() + 1; st.tahun = now.getFullYear();
    ensureSheet();
    document.getElementById("lbTitle").textContent = "Bukti Program " + KEYS[key];
    sheet.classList.add("open");
    muat();
  }

  function muat() {
    var body = document.getElementById("lbBody");
    document.getElementById("lbBulan").textContent = BULAN[st.bulan] + " " + st.tahun;
    body.innerHTML = '<div class="lb-state">Memuat bukti ' + KEYS[st.key] + '...</div>';
    var my = ++st.token, key = st.key;
    var fn = "getRekap" + key.charAt(0).toUpperCase() + key.slice(1);
    var call;
    try { call = callGASWithRetry_(fn, [authToken, st.bulan, st.tahun, "ALL"]); }
    catch (e) { call = Promise.reject(e); }
    call.then(function (data) { if (my === st.token) tampil(data, key); })
      .catch(function (err) {
        if (my !== st.token) return;
        body.innerHTML = '<div class="lb-state">Gagal memuat: ' + esc(err && err.message || err) +
          '<br><button type="button" class="lb-retry" id="lbRetry">Coba lagi</button></div>';
        var r = document.getElementById("lbRetry"); if (r) r.onclick = muat;
      });
  }

  function daftarBukti(key, b) {
    var out = [];
    var bukti = aman(key === "baso" ? (b.linkFotoBuktiPenyaluran || b.linkFoto) : b.linkFoto);
    if (bukti) out.push({ label: "Lihat bukti", url: bukti });
    if (key === "baso") { var nota = aman(b.linkFotoNota); if (nota) out.push({ label: "Lihat nota", url: nota }); }
    return out;
  }

  function tampil(data, key) {
    var body = document.getElementById("lbBody");
    var baris = (data && data.baris) || [];
    if (!baris.length) { body.innerHTML = '<div class="lb-state">Belum ada data bantuan ' + KEYS[key] + ' bulan ini.</div>'; return; }
    var adaBukti = 0, html = "";
    baris.forEach(function (b) {
      var list = daftarBukti(key, b);
      if (list.length) adaBukti++;
      var thumb = list.length ? '<img class="lb-thumb" loading="lazy" alt="" src="' + esc(list[0].url) + '" onerror="this.style.display=\'none\'">' : "";
      html += '<div class="lb-row">' + thumb + '<div class="lb-main">' +
        '<div class="lb-t">' + esc(b.jenisBantuan) + ' &middot; ' + rp(b.nilai) + '</div>' +
        '<div class="lb-s">' + esc(b.penerima) + (b.wilayah ? ' &middot; ' + esc(b.wilayah) : '') + '</div>' +
        (list.length
          ? '<div class="lb-links">' + list.map(function (x) {
              return '<a class="lb-link" href="' + esc(x.url) + '" target="_blank" rel="noopener">' + SIGN.replace(/width="22" height="22"/, 'width="14" height="14"') + esc(x.label) + '</a>';
            }).join("") + '</div>'
          : '<div class="lb-none">Belum ada bukti</div>') +
        '</div></div>';
    });
    body.innerHTML = '<div class="lb-info">' + adaBukti + ' dari ' + baris.length + ' bantuan sudah punya bukti</div>' + html;
  }

  function sisip(key) {
    if (!KEYS[key] || !isAdmin()) return;
    var host = document.querySelector("#programGopayContent .pg-summary-card");
    if (!host || host.querySelector(".lb-btn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lb-btn";
    btn.style.borderColor = "#FFC20E";
    btn.innerHTML = SIGN + "<span>Lihat bukti</span>";
    btn.onclick = function () { buka(key); };
    var note = host.querySelector(".pg-summary-note");
    if (note) host.insertBefore(btn, note); else host.appendChild(btn);
  }

  function bungkus() {
    var o = window.renderProgramTersalurPage_;
    if (typeof o !== "function" || o.__lb) return;
    var f = function (key) {
      var r = o.apply(this, arguments);
      try { sisip(key); } catch (e) {}
      return r;
    };
    f.__lb = true;
    window.renderProgramTersalurPage_ = f;
  }
  bungkus();
})();
