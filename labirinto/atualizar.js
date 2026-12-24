/* Registra o modo offline e mantém o aplicativo atualizado. */
(function () {
    'use strict';
    var VERSAO_APP = 48;   // mesmo número de sw.js
    var abriu = Date.now();
    function el(id) { return document.getElementById(id); }

    window.addEventListener('DOMContentLoaded', function () {
        var v = el('versaoApp'); if (v) v.textContent = 'Versão ' + VERSAO_APP;
        var b = el('btnAtualizar');
        if (b) b.addEventListener('click', function () {
            b.disabled = true; b.textContent = 'Atualizando…';
            var tarefas = [];
            if (window.caches) tarefas.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('labirinto-') === 0; }).map(function (k) { return caches.delete(k); })); }));
            if (navigator.serviceWorker) tarefas.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.filter(function (r) { return r.scope.indexOf('/labirinto/') >= 0; }).map(function (r) { return r.unregister(); })); }));
            Promise.all(tarefas).catch(function () {}).then(function () { location.replace(location.pathname + '?v=' + Date.now()); });
        });
    });

    // Pede ao navegador para não apagar o álbum, as fotos e as vozes quando o celular ficar sem espaço.
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(function (j) { if (!j) navigator.storage.persist(); }).catch(function () {}); } catch (e) {}

    if (!('serviceWorker' in navigator)) return;
    var recarregou = false, tinha = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
        // Versão nova chegou: se o app acabou de abrir, recarrega na hora; senão, mostra um aviso discreto.
        if (recarregou || !tinha) return;
        if (Date.now() - abriu < 15000) { recarregou = true; location.reload(); return; }
        var a = el('avisoNovo'); if (a) a.hidden = false;
    });
    window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
            reg.update().catch(function () {});
            document.addEventListener('visibilitychange', function () {
                if (document.visibilityState === 'visible') reg.update().catch(function () {});
            });
            return navigator.serviceWorker.ready;
        }).then(function () { var e = el('statusOffline'); if (e) e.hidden = false; }).catch(function () {});
    });
})();
