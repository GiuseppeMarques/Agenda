// Guarda só a página da Agenda para abrir sem internet. Não toca em Drive, login nem nos outros apps.
const CACHE = 'agenda-v13', PAGINA = './agenda.html';
self.addEventListener('install', e => e.waitUntil(
  fetch(PAGINA, {cache:'no-cache'}).then(r => { if (!r.ok) throw new Error('não baixou'); return caches.open(CACHE).then(c => c.put(PAGINA, r)); })
    .then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('agenda-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// Busca a versão nova; sem internet, ou com sinal ruim (4 s), abre a cópia guardada.
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const rede = fetch(e.request.url, {cache:'no-cache'}).then(r => {
    if (!r.ok) return r;
    const copia = r.clone();
    return caches.open(CACHE).then(c => c.put(PAGINA, copia)).then(() => r, () => r);
  });
  e.waitUntil(rede.catch(() => {}));
  const guardada = () => caches.open(CACHE).then(c => c.match(PAGINA));
  e.respondWith(Promise.race([rede, new Promise((_, no) => setTimeout(() => no(new Error('lento')), 4000))])
    .catch(() => guardada().then(r => r || rede)));
});
