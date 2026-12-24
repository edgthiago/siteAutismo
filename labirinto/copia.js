/* Cópia de segurança: guarda tudo o que fica no aparelho (álbum, estrelas, família, fotos,
   vozes gravadas, rotinas, histórias dos pais, prancha e quadro do dia) num arquivo, para trocar de celular sem perder nada. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var FORMATO = 'meus-labirintos-copia', NAO_COPIAR = { 'tempo-jogo': 1 };
    // Só as chaves deste site: no mesmo endereço (github.io) podem existir dados de outros projetos.
    var MINHAS = /^(labirinto-v1|aventura-v1|espera-v1|memoria-v1|trilhos-v1|historias-pais|falar-v1|dia-v1|resumo-v1|portal-passos|portal-cartao|portal-tema|portal-fonte)$/;
    function copiavel(k) { return MINHAS.test(k) && !NAO_COPIAR[k]; }
    function aviso(t) { var e = $('copiaMsg'); if (e) e.textContent = t; }

    function banco() {
        return new Promise(function (ok, erro) {
            if (!window.indexedDB) return erro(new Error('sem indexedDB'));
            var r = indexedDB.open('labirinto-voz', 1);
            r.onupgradeneeded = function () { r.result.createObjectStore('audios'); };
            r.onsuccess = function () { ok(r.result); }; r.onerror = function () { erro(r.error); };
        });
    }
    function lerVozes() {
        return banco().then(function (db) {
            return new Promise(function (ok) {
                var lista = [], cur = db.transaction('audios').objectStore('audios').openCursor();
                cur.onsuccess = function () { var c = cur.result; if (c) { lista.push([String(c.key), c.value]); c.continue(); } else ok(lista); };
                cur.onerror = function () { ok(lista); };
            });
        }).catch(function () { return []; });
    }
    function paraTexto(blob) {
        return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.onerror = function () { ok(null); }; fr.readAsDataURL(blob); });
    }
    function paraBlob(dataUrl) {
        var p = dataUrl.split(','), tipo = (p[0].match(/data:([^;]+)/) || [])[1] || 'audio/webm', bin = atob(p[1]), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        return new Blob([arr], { type: tipo });
    }

    function guardar() {
        aviso('Preparando a cópia…');
        var dados = {};
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (copiavel(k)) dados[k] = localStorage.getItem(k); }
        lerVozes().then(function (vs) {
            return Promise.all(vs.map(function (v) { return paraTexto(v[1]).then(function (t) { return [v[0], t]; }); }));
        }).then(function (vozes) {
            var copia = { formato: FORMATO, versao: 1, data: new Date().toISOString(), dados: dados, vozes: vozes.filter(function (v) { return v[1]; }) };
            var blob = new Blob([JSON.stringify(copia)], { type: 'application/json' });
            var nome = 'meus-labirintos-copia-' + new Date().toISOString().slice(0, 10) + '.json';
            var arq = null; try { arq = new File([blob], nome, { type: 'application/json' }); } catch (e) {}
            // No celular, oferece "Compartilhar" (WhatsApp, Drive, e-mail); se não der, baixa o arquivo.
            if (arq && navigator.canShare && navigator.canShare({ files: [arq] })) {
                return navigator.share({ files: [arq], title: 'Cópia dos Meus Labirintos' }).then(function () { aviso('✅ Cópia guardada.'); }, function (e) { if (e && e.name === 'AbortError') aviso(''); else baixar(blob, nome); });
            }
            baixar(blob, nome);
        }).catch(function () { aviso('Não deu para fazer a cópia agora. Tente de novo.'); });
    }
    function baixar(blob, nome) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
        aviso('✅ Cópia salva em Downloads: ' + nome);
    }

    function restaurar(arquivo) {
        var fr = new FileReader();
        fr.onload = function () {
            var c = null; try { c = JSON.parse(fr.result); } catch (e) {}
            var valido = !!c && c.formato === FORMATO && !!c.dados && typeof c.dados === 'object' && !Array.isArray(c.dados) &&
                Object.keys(c.dados).every(function (k) { return !copiavel(k) || typeof c.dados[k] === 'string'; });
            if (!valido) { aviso('Este arquivo não é uma cópia dos Meus Labirintos.'); return; }
            var quando = c.data ? new Date(c.data).toLocaleDateString('pt-BR') : '';
            if (!confirm('Trocar tudo o que está neste aparelho pela cópia' + (quando ? ' de ' + quando : '') + '?')) { aviso(''); return; }
            try {
                Object.keys(c.dados).forEach(function (k) { if (copiavel(k)) localStorage.setItem(k, c.dados[k]); });
            } catch (e) { aviso('Não coube no aparelho. Libere espaço e tente de novo.'); return; }
            banco().then(function (db) {
                return new Promise(function (ok) {
                    var tx = db.transaction('audios', 'readwrite'), st = tx.objectStore('audios');
                    (c.vozes || []).forEach(function (v) { try { st.put(paraBlob(v[1]), v[0]); } catch (e) {} });
                    tx.oncomplete = ok; tx.onerror = ok; tx.onabort = ok;
                });
            }).catch(function () {}).then(function () {
                aviso('✅ Cópia restaurada. Abrindo de novo…');
                setTimeout(function () { location.reload(); }, 600);
            });
        };
        fr.readAsText(arquivo);
    }

    window.addEventListener('DOMContentLoaded', function () {
        var g = $('btnCopia'), r = $('btnRestaurar'), f = $('arqCopia');
        if (g) g.addEventListener('click', guardar);
        if (r && f) {
            r.addEventListener('click', function () { f.value = ''; f.click(); });
            f.addEventListener('change', function () { if (f.files && f.files[0]) restaurar(f.files[0]); });
        }
    });
})();
