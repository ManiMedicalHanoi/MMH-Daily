// MMH Daily — service worker: trang + dữ liệu lấy mạng trước (mất mạng ⇒ bản lưu); MP3 không lưu ở đây (trình duyệt tự đệm).
// Gỡ khẩn cấp: thay toàn bộ file bằng: self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));
const V = 'mmh-daily-v24';
// 03/12/2026 (người dùng: "vào là thấy luôn"): file có ?v= (đổi phiên bản ⇒ đổi ?v=) lấy BẢN ĐÃ LƯU ngay, không hỏi mạng;
// trang + dữ liệu .json: mạng trước, quá 3,5 giây hoặc mất mạng ⇒ bản đã lưu (app còn tự vẽ từ bản lưu trong localStorage).
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'coach/', 'coach/index.html', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const put = (req, r) => { if (r && r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); } return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\.(mp3|enc)$/.test(u.pathname)) return;
  if (u.searchParams.has('v') && /\.(js|css)$/.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => put(e.request, r))));
    return;
  }
  const net = fetch(e.request).then(r => put(e.request, r));
  const slow = new Promise(res => setTimeout(() => res(caches.match(e.request, { ignoreSearch: true })), 3500));
  e.respondWith(Promise.race([net, slow]).then(r => r || net).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});

// Thông báo "tinh tinh" khi có số podcast mới (Training Hub ▸ dypTick_ ⇒ mmh-backend daily-push.yml ⇒ Web Push)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'MMH Daily Podcast', { body: d.body || '', tag: d.tag || 'mmh-daily', renotify: true,
    icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: d.url || './#/listen' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './#/listen';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.includes('/MMH-Daily/') && 'focus' in w) { w.navigate(url).catch(() => {}); return w.focus(); }
    return clients.openWindow(url);
  }));
});
