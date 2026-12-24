/* Modo offline do portal: guarda as páginas e imagens no aparelho.
   Com internet, sempre busca a versão mais nova (e atualiza a cópia); sem internet, usa a cópia guardada.
   Só troque o número da VERSAO se a lista de ARQUIVOS mudar. O jogo tem o seu próprio (labirinto/sw.js). */
var VERSAO = 'portal-v1';
var ARQUIVOS = [
    './', './index.html', './primeiros-passos.html', './cartao.html', './referencias.html',
    './css/portal.css', './css/ferramentas.css', './js/portal.js', './js/primeiros-passos.js', './js/cartao.js',
    './images/infinito.svg', './images/infinito-contorno.svg', './images/icone.svg', './images/icone-32.png', './images/icone-180.png',
    './images/familia.webp', './images/espectro.webp', './images/diagnostico.webp', './images/comunidade.webp'
];

self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(VERSAO).then(function (c) {
        return Promise.all(ARQUIVOS.map(function (u) {
            return fetch(new Request(u, { cache: 'reload' })).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
        }));
    }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
    // Apaga só as cópias antigas do portal: as do jogo (labirinto-…) são cuidadas por labirinto/sw.js.
    e.waitUntil(caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k.indexOf('portal-') === 0 && k !== VERSAO; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
    var req = e.request, url = new URL(req.url);
    if (req.method !== 'GET' || url.origin !== location.origin) return;
    if (url.pathname.indexOf('/labirinto/') >= 0) return;   // o jogo tem o seu próprio modo offline
    e.respondWith(fetch(req).then(function (resp) {
        if (resp && resp.ok) { var copia = resp.clone(); caches.open(VERSAO).then(function (c) { c.put(req, copia); }); }
        return resp;
    }).catch(function () {
        return caches.open(VERSAO).then(function (c) { return c.match(req, { ignoreSearch: true }); }).then(function (g) { return g || Response.error(); });
    }));
});
