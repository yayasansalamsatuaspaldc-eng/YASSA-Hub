// Service worker sederhana untuk YASSA GOPAY.
// Hanya nge-cache "app shell" (index.html, manifest, ikon) supaya app tetap
// bisa kebuka meski koneksi lagi jelek. Konten di dalam iframe (Kotak & Donasi,
// Absensi, AWG, Penerima Manfaat) TETAP butuh internet karena itu app terpisah.

// ============================================================
// 🔔 FIREBASE CLOUD MESSAGING — Notifikasi push milik Hub sendiri.
// Blok ini yang bikin notifikasi tetap muncul walau app Hub lagi DITUTUP
// (bukan cuma pas tab-nya kebuka) -- handler onMessage biasa (di
// index.html) cuma nangkep notif kalau tab Hub lagi aktif di foreground.
// TIDAK bentrok/gak dobel-jalan sama fitur cache di bawah -- ini cuma
// nambah 1 event listener baru ("push" -- ditangani otomatis di dalam
// onBackgroundMessage), sama sekali gak nyentuh listener install/
// activate/fetch yang sudah ada.
// Firebase project SAMA dengan yang dipakai index.html (lihat
// HUB_FIREBASE_CONFIG di sana) -- kalau config itu diganti, config di
// sini WAJIB ikut diganti biar tetap sinkron.
// ============================================================
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAKMECZeKWpbYz5fB_1dWNAaa5uiqoUwIU",
  authDomain: "yassamobile-1e4d2998.firebaseapp.com",
  projectId: "yassamobile-1e4d2998",
  storageBucket: "yassamobile-1e4d2998.firebasestorage.app",
  messagingSenderId: "1071864272227",
  appId: "1:1071864272227:web:78b1354aa825b713d36f56",
});

const _hubMessaging = firebase.messaging();
_hubMessaging.onBackgroundMessage(function (payload) {
  const title = (payload.notification && payload.notification.title) || "YASSA Hub";
  const body = (payload.notification && payload.notification.body) || "";
  self.registration.showNotification(title, {
    body: body,
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    vibrate: [200, 100, 200],
  });
});

const CACHE_NAME = "yassa-GOPAY-shell-v15.8"; // v15.8 (intro login: anak berkumpul di lingkaran, donatur ojol bergantian memberi bingkisan/amplop lalu duduk) | sebelumnya v15.7 (donasi: 2 pilihan Anak Yatim + Rumah Kebaikan) | sebelumnya v15.6 (kecepatan penuh di mode lite HP + kontrol orbit sentuh 3D 360 derajat kiri-kanan-atas-bawah)
const SHELL_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./welcome-popup.js",
  "./login-motor.js",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(
        SHELL_FILES.map(function (url) {
          const original = new Request(url, { cache: "reload" });
          const busted = new URL(url, self.location.href);
          busted.searchParams.set("_swcb", Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
          const networkReq = new Request(busted.toString(), { cache: "no-store" });

          return fetch(networkReq)
            .then(function (res) {
              if (!res.ok) throw new Error("HTTP " + res.status + " utk " + url);
              return cache.put(original, res);
            })
            .catch(function (err) {
              console.error("[SW install] gagal cache shell file:", url, err);
              throw err;
            });
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) { return key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  const isHTMLRequest =
    event.request.mode === "navigate" ||
    (event.request.headers.get("accept") || "").includes("text/html");
  const isScriptOrManifest =
    reqUrl.pathname.endsWith(".js") || reqUrl.pathname.endsWith(".json");

  if (isHTMLRequest || isScriptOrManifest) {
    const bustedUrl = new URL(event.request.url);
    bustedUrl.searchParams.set("_swcb", Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
    const networkRequest = new Request(bustedUrl.toString(), {
      method: event.request.method,
      headers: event.request.headers,
      mode: event.request.mode === "navigate" ? "same-origin" : event.request.mode,
      credentials: event.request.credentials,
      redirect: "follow",
      cache: "no-store",
    });

    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
        const fetchPromise = fetch(networkRequest).then(function (response) {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(event.request, clone);
            });
          }
          return response;
        });

        if (!cached) {
          return fetchPromise.catch(function () {
            return isHTMLRequest ? caches.match("./index.html") : undefined;
          });
        }

        return new Promise(function (resolve) {
          let resolved = false;
          fetchPromise.then(function (netRes) {
            if (!resolved) { resolved = true; resolve(netRes); }
          }).catch(function () {
            if (!resolved) { resolved = true; resolve(cached); }
          });
          setTimeout(function () {
            if (!resolved) {
              resolved = true;
              console.log("[SW] Jaringan lambat, menyajikan aset langsung dari cache lokal");
              resolve(cached);
            }
          }, 2200);
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      return (
        cached ||
        fetch(event.request).then(function (response) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, clone);
          });
          return response;
        }).catch(function () {
          return cached;
        })
      );
    })
  );
});
