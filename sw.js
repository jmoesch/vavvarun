const prefix = 'chihuahua-run:' + self.registration.scope + ':';
const current = prefix + '3.5.2';
const files = ['./','index.html','game.js','style.css','city.js','dog.js','effects.js','race.js','profile.js','three.js','fasader.png','fjard.png','sommar.png','cobblestone_floor_05.jpg','plastered_wall_02.jpg'];
const urls = new Set(files.map(path => new URL(path,self.registration.scope).href));
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(current);
  await cache.addAll([...urls].map(url => new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const id of await caches.keys()) {
    if (id.startsWith(prefix) && id !== current) await caches.delete(id);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !urls.has(request.url)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request,{cache:'no-cache'});
      if (response.ok) return response;
      return (await (await caches.open(current)).match(request)) || response;
    } catch (error) {
      const saved = await (await caches.open(current)).match(request);
      if (saved) return saved;
      throw error;
    }
  })());
});
