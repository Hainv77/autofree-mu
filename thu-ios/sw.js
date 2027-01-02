// Giu san giao dien tren may: mo la hien ngay, ca khi mang cham hay mat mang. Ban moi tai ngam, lan mo sau dung.
const KHO = "af-bieu-tuong-75808d9b6851", TEP = ["./", "icon-180.png"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(KHO).then((c) => Promise.all(TEP.map(async (t) => { const r = await fetch(t, { cache: "reload" }); if (!r.ok) throw new Error(t + " " + r.status); await c.put(new URL(t, registration.scope), r); })))); });
self.addEventListener("activate", (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("af-bieu-tuong-") && k !== KHO) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener("fetch", (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET" || !u.href.startsWith(registration.scope)) return;
  e.respondWith((async () => (await (await caches.open(KHO)).match(q.mode === "navigate" ? registration.scope : u.origin + u.pathname)) ?? fetch(q))());
});
