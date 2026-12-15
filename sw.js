// Material Pro Compra e Venda – funciona sem internet.
// Arquivos do app: rede primeiro (pega atualizações), cache se estiver offline.
// A planilha do Google nunca passa por aqui.
const V = 'mpcv-8';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const fonte = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !fonte) return;
  // Arquivos do app: sempre confere no servidor se mudou (sem esperar o cache de 10 min do GitHub).
  const rede = fonte ? fetch(req) : fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
  const guarda = fonte || !u.search;   // não guarda as checagens de versão (index.html?v=...)
  e.respondWith(rede.then(res => { if (guarda && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); } return res; })
    .catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined))));
});
