// Giu san cac tep cua trang de mo duoc tu bieu tuong ca khi mang yeu. Co mang thi luon lay ban moi. Khong dung toi goi gui tram.
const KHO = "autofree-iphone-5", TEP = ["./", "app.css", "am.css", "xem.css", "app.js", "am.js", "xem.js", "hinh_song.js", "ban_phim.js", "room.js", "ban_do.js", "cai_dat.js", "cau_hinh.js", "keo.js", "kho.js", "lua_chon.js", "ma_hoa.js", "manual.js", "may_tinh.js", "ui.js", "manifest.webmanifest", "du_lieu/mau.json", "du_lieu/bo_cuc.json", "du_lieu/ban_do.json", "hinh/icon-180.png", "hinh/icon-192.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(KHO).then((c) => c.addAll(TEP)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("autofree-iphone-") && x !== KHO).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const san = () => caches.match(e.request, { ignoreSearch: true }), mang = fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok) { const b = r.clone(); e.waitUntil(caches.open(KHO).then((c) => c.put(e.request, b))); } return r; });
  mang.catch(() => {}); // loi mang duoc xu ly ben duoi
  e.respondWith(Promise.race([mang, new Promise((r) => setTimeout(r, 4000))]).catch(() => null).then(async (r) => r ?? (await san()) ?? mang));
});
