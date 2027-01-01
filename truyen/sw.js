// Canh Ba đã chuyển sang /canh-ba/. Bản này chỉ để gỡ bộ đệm cũ trên máy người đọc.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.delete('canhba-1').then(()=>self.registration.unregister())));
