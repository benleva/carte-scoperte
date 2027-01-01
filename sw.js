// Solo notifiche: nessuna copia del sito viene salvata, quindi il gioco e' sempre aggiornato.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification('Carte scoperte', { body: d.body || 'Tocca a te.', icon: 'icona.png?v=3', badge: 'icona.png?v=3', tag: d.code || 'gioco', renotify: true, data: { code: d.code || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const code = /^[a-z0-9]{12}$/.test(e.notification.data?.code) ? e.notification.data.code : '';
  e.waitUntil((async () => {
    const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0];
    if (w) { w.postMessage({ code }); return w.focus(); }
    return self.clients.openWindow('./' + (code ? '#' + code : ''));
  })());
});
