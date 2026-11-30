// Service worker: il gioco funziona anche senza rete. A ogni pubblicazione aumentare VERSIONE.
const VERSIONE = 'ev-5';
const FILE = ['./', 'index.html', 'css/stile.css', 'manifest.webmanifest', 'icone/icona-192.png', 'icone/icona-512.png', 'icone/apple-touch-icon.png', 'js/base.js', 'js/dati.js', 'js/stato.js', 'js/fx.js', 'js/mondo.js', 'js/audio.js', 'js/sprite.js', 'js/voci.js', 'js/mente.js', 'js/bio.js', 'js/serra.js', 'js/negozio.js', 'js/chill.js', 'js/magazzino.js', 'js/storie.js', 'js/quartiere.js', 'js/eventi.js', 'js/dialoghi.js', 'js/staff.js', 'js/lab.js', 'js/ui.js', 'js/main.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSIONE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// prima la rete (così arrivano gli aggiornamenti), se non c'è la copia salvata
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && (e.request.url.startsWith(self.location.origin) || e.request.url.includes('fonts.g'))) { const c = r.clone(); caches.open(VERSIONE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./'))));
});
