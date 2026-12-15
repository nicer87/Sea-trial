// ── 시운전 도구 서비스워커 ─────────────────────────────
// 업데이트할 때 바꿀 것은 build.py가 넣어 주는 VERSION 하나뿐입니다. (직접 고치지 마세요)
const VERSION = '1.4';
const CACHE = 'speedtrial-' + VERSION;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  // 새 버전은 설치만 해 두고, 사용자가 '업데이트'를 누르면 적용(시험 도중 갑자기 바뀌지 않도록)
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('speedtrial-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
  if (e.data === 'VERSION' && e.source) e.source.postMessage({ version: VERSION });
});
// 온라인이면 최신 파일, 오프라인이면 저장된 파일 (네트워크 우선 → 캐시)
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html')))
  );
});
