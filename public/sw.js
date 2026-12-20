/* Service worker du P'tit Coin : notifications (avec son et bandeau du téléphone) et ouverture de la bonne page. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data && event.data.text() }; }
  const title = d.title || "Le P’tit Coin";
  // Message reçu sur cet appareil : prévient le site (✓✓ gris chez l'expéditeur)
  const ack = d.tag === "msg" ? fetch("/api/messages/delivered", { method: "POST", credentials: "same-origin" }).catch(() => {}) : Promise.resolve();
  const tell = self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => cs.forEach((c) => c.postMessage({ type: "ptc-push", tag: d.tag })));
  const badge = typeof d.count === "number" && self.navigator.setAppBadge ? (d.count ? self.navigator.setAppBadge(d.count) : self.navigator.clearAppBadge()).catch(() => {}) : Promise.resolve();
  event.waitUntil(Promise.all([ack, tell, badge, self.registration.showNotification(title, {
    body: d.body || "",
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-96.png",
    tag: d.tag || "ptc",
    renotify: true,          // sonne même si une notification du même type est déjà affichée
    silent: false,
    vibrate: [300, 120, 300, 120, 300],
    requireInteraction: d.tag === "msg",
    data: { url: d.url || "/" },
  })]));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (new URL(c.url).origin === self.location.origin) { await c.focus(); return c.navigate(url).catch(() => self.clients.openWindow(url)); }
    }
    return self.clients.openWindow(url);
  })());
});
