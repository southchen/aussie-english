const C = 'aule-v3';
const A = 'aule-audio';   // Natasha 录音单独缓存：改内容时不用重新下载全部录音
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './audio/list.json'];
// 后台把全部录音存到手机里（离线也能听），并删掉不再用到的旧录音
async function syncAudio() {
  const list = await (await fetch('./audio/list.json', { cache: 'no-cache' })).json();
  const want = new Set(list.map(h => new URL('./audio/' + h + '.mp3', location).href));
  const c = await caches.open(A);
  for (const r of await c.keys()) if (!want.has(r.url)) await c.delete(r);
  for (const u of want) if (!(await c.match(u))) { try { const res = await fetch(u); if (res.ok) await c.put(u, res); } catch (e) {} }
}
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== A).map(k => caches.delete(k)))).then(() => self.clients.claim()));
  syncAudio().catch(() => {});
});
self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // 录音文件名按内容生成，不会变，有缓存就直接用
  if (u.pathname.endsWith('.mp3')) {
    e.respondWith(caches.open(A).then(async c => {
      const hit = await c.match(r, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok && res.status === 200) c.put(r, res.clone());
      return res;
    }));
    return;
  }
  // 其他文件：先用缓存（离线可用），同时在后台更新缓存，下次打开就是新版本
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
