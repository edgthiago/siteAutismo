/* Modo offline: guarda os arquivos do jogo no aparelho.
   Troque o número da VERSAO sempre que mudar algum arquivo, para atualizar. */
var VERSAO = 'labirinto-v11';
var ARQUIVOS = [
    './', './index.html', './style.css', './app.js', './nucleo.js', './imprimir.html', './imprimir.js', './imprimir.css', './historias.html', './historias.js', './historias.css', './rotina.html', './rotina.js', './rotina.css', './manifest.webmanifest',
    './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});
// Abre do cache na hora; se houver internet, atualiza o cache para a próxima vez.
self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (guardado) {
        var rede = fetch(req).then(function (resp) {
            if (resp && resp.ok) { var copia = resp.clone(); caches.open(VERSAO).then(function (c) { c.put(req, copia); }); }
            return resp;
        }).catch(function () { return guardado || caches.match('./index.html'); });
        return guardado || rede;
    }));
});
