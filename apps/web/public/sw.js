// Only the attendance application owns this shell. CacheStorage is origin-wide.
const CACHE_NAME = 'kcs-sentinel-attendance-v18';
const scope = new URL(self.registration.scope);
const inside = url => url.origin === scope.origin && url.pathname.startsWith(scope.pathname);
const shell = scope.href;
const own = () => caches.open(CACHE_NAME);
const publicPath = path => /^(?:assets|images|icons)\/[^/]+\.(?:js|css|woff2?|png|svg|webp|jpg|jpeg)$/i.test(path);
const html = r => r.ok && !r.redirected && (r.headers.get('Content-Type') || '').includes('text/html');

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await own();
    const response = await fetch(shell, {cache:'reload', credentials:'omit'});
    if (!html(response)) throw Error('Sentinel shell unavailable');
    const markup = await response.clone().text();
    if (!markup.includes('/manifest.webmanifest') || !markup.includes('KCS Nexus Sentinel')) throw Error('Unexpected Sentinel shell');
    const paths = [...markup.matchAll(/(?:src|href)="([^"]+\.(?:css|js))"/g)]
      .map(m => new URL(m[1], shell)).filter(url => inside(url) && publicPath(url.pathname.slice(scope.pathname.length)));
    await cache.addAll(paths.map(url => url.href));
    await cache.put(shell,response);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const owned = (await caches.keys()).filter(key =>
      /^kcs-sentinel-(?:shell-|attendance-v)/.test(key) && key !== CACHE_NAME);
    await Promise.all(owned.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || !inside(url) || req.headers.has('authorization') || req.headers.has('range')) return;
  const path = url.pathname.slice(scope.pathname.length);
  const nav = req.mode === 'navigate' && /^(?:index\.html|gate\/?|dashboard\/?)?$/.test(path);
  if (!nav && (!publicPath(path) || url.search)) return;
  event.respondWith((async () => {
    const key = nav ? shell : req;
    try {
      const response = await fetch(req);
      const remember = async () => {
        const cache = await own();
        if (nav) {
          if (!path && !url.search && html(response) && (await response.clone().text()).includes('KCS Nexus Sentinel'))
            await cache.put(shell,response);
        } else if (response.ok && !response.redirected && !html(response)) await cache.put(req,response);
      };
      const copy=response.clone();
      event.waitUntil(remember().catch(()=>{}));
      return copy;
    } catch {
      return (await (await own()).match(key)) || Response.error();
    }
  })());
});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
