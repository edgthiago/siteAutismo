/* Modo offline: guarda os arquivos do jogo no aparelho.
   Troque o número da VERSAO (aqui e em atualizar.js) sempre que mudar algum arquivo. */
var VERSAO = 'labirinto-v47';
var ARQUIVOS = [
    './', './index.html', './style.css', './app.js', './nucleo.js', './atualizar.js', './barra.js', './tempo.js', './copia.js',
    './imprimir.html', './imprimir.js', './imprimir.css',
    './historias.html', './historias.js', './historias.css',
    './aventura.html', './aventura.js', './aventura.css',
    './espera.html', './espera.js', './espera.css', './memoria.html', './memoria.js', './memoria.css', './trilhos.html', './trilhos.js', './trilhos.css', './manifest.webmanifest',
    './falar.html', './falar.js', './dia.html', './dia.js', './resumo.html', './resumo.js', './extras.css',
    './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
    // cache: 'reload' busca direto no servidor, sem pegar cópias antigas do cache do navegador.
    e.waitUntil(caches.open(VERSAO).then(function (c) {
        return Promise.all(ARQUIVOS.map(function (u) {
            return fetch(new Request(u, { cache: 'reload' })).then(function (r) { if (r.ok) return c.put(u, r); });
        }));
    }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k.indexOf('labirinto-') === 0 && k !== VERSAO; })   /* só as do jogo: o portal tem as suas */.map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

// Com internet: sempre a versão mais nova (e guarda uma cópia).
// Sem internet, ou se a rede demorar: usa a cópia guardada.
self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
    e.respondWith(new Promise(function (resolve) {
        var feito = false;
        function responder(r) { if (!feito && r) { feito = true; resolve(r); } }
        function guardado() {
            return caches.match(req, { ignoreSearch: true }).then(function (g) {
                return g || (req.mode === 'navigate' ? caches.match('./index.html') : null);
            });
        }
        var espera = setTimeout(function () { guardado().then(responder); }, 4000);
        fetch(req, { cache: 'no-cache' }).then(function (resp) {
            clearTimeout(espera);
            if (resp && resp.ok) { var copia = resp.clone(); caches.open(VERSAO).then(function (c) { c.put(req, copia); }); }
            responder(resp);
        }).catch(function () {
            clearTimeout(espera);
            guardado().then(function (g) { responder(g || Response.error()); });
        });
    }));
});
