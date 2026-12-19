const C = 'aule-v8';
const A = 'aule-audio';   // Natasha 录音单独缓存：改内容时不用重新下载全部录音
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './audio/list.json', './img/credits.js',
  './img/w/c01.jpg', './img/w/c02.jpg', './img/w/c03.jpg', './img/w/c04.jpg', './img/w/c05.jpg', './img/w/c06.jpg', './img/w/c07.jpg', './img/w/c08.jpg', './img/w/c09.jpg', './img/w/c10.jpg', './img/w/c11.jpg', './img/w/c13.jpg', './img/w/c14.jpg', './img/w/c15.jpg', './img/w/c16.jpg', './img/w/c17.jpg', './img/w/c18.jpg', './img/w/c19.jpg', './img/w/d03.jpg', './img/w/d05.jpg', './img/w/d07.jpg', './img/w/d08.jpg', './img/w/d10.jpg', './img/w/d12.jpg', './img/w/f01.jpg', './img/w/f02.jpg', './img/w/f03.jpg', './img/w/f04.jpg', './img/w/f05.jpg', './img/w/f06.jpg', './img/w/f08.jpg', './img/w/f09.jpg', './img/w/f10.jpg', './img/w/f11.jpg', './img/w/f12.jpg', './img/w/f13.jpg', './img/w/f14.jpg', './img/w/f15.jpg', './img/w/f16.jpg', './img/w/f17.jpg', './img/w/f18.jpg', './img/w/f19.jpg', './img/w/f20.jpg', './img/w/f21.jpg', './img/w/f22.jpg', './img/w/f23.jpg', './img/w/f24.jpg', './img/w/f25.jpg', './img/w/h01.jpg', './img/w/h02.jpg', './img/w/h03.jpg', './img/w/h04.jpg', './img/w/h05.jpg', './img/w/h06.jpg', './img/w/h07.jpg', './img/w/h08.jpg', './img/w/h09.jpg', './img/w/h10.jpg', './img/w/h11.jpg', './img/w/h12.jpg', './img/w/h13.jpg', './img/w/h14.jpg', './img/w/h15.jpg', './img/w/m01.jpg', './img/w/m02.jpg', './img/w/m03.jpg', './img/w/m04.jpg', './img/w/m05.jpg', './img/w/m06.jpg', './img/w/m07.jpg', './img/w/m08.jpg', './img/w/m09.jpg', './img/w/m10.jpg', './img/w/m11.jpg', './img/w/m12.jpg', './img/w/m13.jpg', './img/w/m14.jpg', './img/w/p01.jpg', './img/w/p02.jpg', './img/w/p03.jpg', './img/w/p04.jpg', './img/w/p05.jpg', './img/w/p06.jpg', './img/w/p07.jpg', './img/w/p08.jpg', './img/w/p09.jpg', './img/w/p11.jpg', './img/w/p12.jpg', './img/w/p13.jpg', './img/w/p14.jpg', './img/w/p15.jpg', './img/w/p16.jpg', './img/w/p17.jpg', './img/w/p18.jpg', './img/w/p19.jpg', './img/w/r01.jpg', './img/w/r02.jpg', './img/w/r03.jpg', './img/w/r04.jpg', './img/w/r05.jpg', './img/w/r06.jpg', './img/w/r07.jpg', './img/w/r08.jpg', './img/w/r09.jpg', './img/w/r10.jpg', './img/w/r11.jpg', './img/w/r12.jpg', './img/w/r13.jpg', './img/w/r14.jpg', './img/w/r15.jpg', './img/w/r16.jpg', './img/w/r17.jpg', './img/w/r18.jpg', './img/w/r19.jpg', './img/w/r20.jpg', './img/w/r21.jpg', './img/w/s01.jpg', './img/w/s02.jpg', './img/w/s07.jpg', './img/w/v01.jpg', './img/w/v02.jpg', './img/w/v03.jpg', './img/w/v04.jpg', './img/w/v05.jpg', './img/w/v06.jpg', './img/w/v08.jpg', './img/w/v09.jpg', './img/w/v10.jpg', './img/w/v11.jpg', './img/w/v12.jpg', './img/w/v13.jpg', './img/w/v14.jpg', './img/w/v15.jpg', './img/w/v16.jpg', './img/w/v17.jpg', './img/w/v18.jpg', './img/w/v19.jpg', './img/w/v20.jpg', './img/w/v21.jpg', './img/w/v22.jpg', './img/w/v23.jpg', './img/w/v24.jpg', './img/w/v25.jpg', './img/w/v26.jpg', './img/w/v27.jpg', './img/w/v28.jpg', './img/w/v29.jpg', './img/w/v30.jpg'];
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
