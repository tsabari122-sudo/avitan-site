/* Service Worker של המספרה: רק התראות פוש. אין כאן שמירת קבצים (cache), כדי שעדכוני האפליקציה ימשיכו להגיע מיד. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'המספרה של אביטן';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '', icon: 'icon-192.png', badge: 'badge-96.png', dir: 'rtl', lang: 'he',
    tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || self.registration.scope }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) if (c.url.startsWith(self.registration.scope)) { try { await c.focus(); if (url !== self.registration.scope) c.navigate(url).catch(() => {}); } catch (_) {} return; }
    await self.clients.openWindow(url);
  })());
});
