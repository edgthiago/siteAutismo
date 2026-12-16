(function () {
    'use strict';
    var raiz = document.documentElement;
    function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    // Menu no celular
    var botao = document.getElementById('menuBotao'), menu = document.getElementById('menu');
    if (botao && menu) {
        botao.addEventListener('click', function () {
            var aberto = menu.classList.toggle('aberto');
            botao.setAttribute('aria-expanded', aberto);
        });
        menu.addEventListener('click', function (e) {
            if (e.target.tagName === 'A') { menu.classList.remove('aberto'); botao.setAttribute('aria-expanded', 'false'); }
        });
    }

    // Modo escuro (segue o aparelho até a pessoa escolher)
    var btnTema = document.getElementById('btnTema');
    var pref = ler('portal-tema');
    var escuro = pref ? pref === 'escuro' : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    function aplicarTema() {
        raiz.classList.toggle('escuro', escuro);
        btnTema.setAttribute('aria-pressed', escuro); btnTema.textContent = escuro ? '☀️' : '🌙';
        btnTema.title = escuro ? 'Modo claro' : 'Modo escuro';
    }
    btnTema.addEventListener('click', function () { escuro = !escuro; gravar('portal-tema', escuro ? 'escuro' : 'claro'); aplicarTema(); });
    aplicarTema();

    // Texto maior
    var btnFonte = document.getElementById('btnFonte'), grande = ler('portal-fonte') === 'grande';
    function aplicarFonte() { raiz.classList.toggle('grande', grande); btnFonte.setAttribute('aria-pressed', grande); btnFonte.title = grande ? 'Texto normal' : 'Aumentar o texto'; }
    btnFonte.addEventListener('click', function () { grande = !grande; gravar('portal-fonte', grande ? 'grande' : 'normal'); aplicarFonte(); });
    aplicarFonte();

    // Ao imprimir, abre todas as dúvidas frequentes; depois fecha só as que estavam fechadas.
    var abertasAntes = [];
    window.addEventListener('beforeprint', function () {
        abertasAntes = [];
        document.querySelectorAll('details').forEach(function (d) { if (!d.open) { abertasAntes.push(d); d.open = true; } });
    });
    window.addEventListener('afterprint', function () { abertasAntes.forEach(function (d) { d.open = false; }); abertasAntes = []; });

    // Ouvir: lê cada seção em voz alta e destaca o trecho que está sendo lido.
    // Só aparece quando o aparelho tem uma voz em português.
    var principal = document.querySelector('main[data-ouvir]'), fala = window.speechSynthesis;
    if (principal && fala && window.SpeechSynthesisUtterance) {
        var BLOCOS = 'h2, h3, h4, .selo, p, li, summary', MAX = 160;
        var EMOJI = /[←-⇿⌀-⏿①-➿⬀-⯿]|[\uD83C-\uD83E][\uDC00-\uDFFF]|[︎️‍⃣]/g;
        var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        var botoes = [], vozPt = null, atual = null, destacado = null, guardadas = [], vez = 0, barra = null;

        var acharVoz = function () {
            var br = null, pt = null;
            (fala.getVoices() || []).forEach(function (v) {
                var l = String(v.lang || '').replace('_', '-').toLowerCase();
                if (!br && l === 'pt-br') br = v;
                if (!pt && l.indexOf('pt') === 0) pt = v;
            });
            return br || pt;
        };
        var limpar = function (t) { return t.replace(EMOJI, '').replace(/\s+/g, ' ').trim(); };

        // Divide em frases (sem quebrar números como 12.764) e junta em pedaços curtos:
        // alguns navegadores param no meio de falas muito longas.
        var partir = function (t) {
            var frases = [], ini = 0, i, pecas = [], saida = [], buf = '';
            for (i = 0; i < t.length; i++) {
                if ('.!?…;:'.indexOf(t.charAt(i)) >= 0 && (i + 1 === t.length || t.charAt(i + 1) === ' ')) { frases.push(t.slice(ini, i + 1).trim()); ini = i + 1; }
            }
            if (t.slice(ini).trim()) frases.push(t.slice(ini).trim());
            frases.forEach(function (f) {
                while (f.length > MAX) {
                    var corte = f.lastIndexOf(', ', MAX);
                    if (corte < 40) corte = f.lastIndexOf(' ', MAX);
                    if (corte < 40) corte = MAX;
                    pecas.push(f.slice(0, corte + 1).trim()); f = f.slice(corte + 1).trim();
                }
                if (f) pecas.push(f);
            });
            pecas.forEach(function (p) {
                if (buf && (buf + ' ' + p).length > MAX) { saida.push(buf); buf = p; } else { buf = buf ? buf + ' ' + p : p; }
            });
            if (buf) saida.push(buf);
            return saida;
        };

        // O que está visível na seção, na ordem da página (respostas fechadas ficam de fora).
        var trechos = function (secao) {
            var lista = [];
            secao.querySelectorAll(BLOCOS).forEach(function (el) {
                if (el.closest('[aria-hidden="true"], .sr')) return;
                var pai = el.parentElement && el.parentElement.closest(BLOCOS);
                if (pai && secao.contains(pai)) return;
                var det = el.closest('details');
                if (det && !det.open && el.tagName !== 'SUMMARY') return;
                var t = limpar(el.textContent);
                if (!t) return;
                if (!/[.!?:;…]$/.test(t)) t += '.';
                partir(t).forEach(function (f) { lista.push({ el: el, texto: f }); });
            });
            return lista;
        };

        var destacar = function (el) {
            if (destacado) destacado.classList.remove('lendo');
            destacado = el;
            if (el) {
                el.classList.add('lendo');
                if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
            }
        };
        // Enquanto lê, um botão fixo embaixo permite parar mesmo depois de rolar a página.
        var mostrarBarra = function (sim) {
            if (sim && !barra) {
                barra = document.createElement('button');
                barra.type = 'button'; barra.className = 'parar-leitura'; barra.textContent = '⏹️ Parar a leitura';
                barra.addEventListener('click', function () {
                    var b = atual;
                    parar();
                    if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
                });
                document.body.appendChild(barra);
            }
            if (barra) barra.hidden = !sim;
        };
        var parar = function () {
            vez++;
            fala.cancel();
            guardadas = [];
            if (atual) {
                atual.textContent = '🔊 Ouvir';
                atual.setAttribute('aria-label', atual.getAttribute('data-rotulo'));
                atual.classList.remove('falando');
                atual = null;
            }
            destacar(null);
            mostrarBarra(false);
        };
        var ler = function (botao) {
            var eraEste = atual === botao, minhaVez, lista;
            parar();
            if (eraEste) return;
            lista = trechos(botao.secao);
            if (!lista.length) return;
            vozPt = vozPt || acharVoz();
            minhaVez = vez;
            atual = botao;
            botao.textContent = '⏹️ Parar';
            botao.setAttribute('aria-label', 'Parar a leitura');
            botao.classList.add('falando');
            mostrarBarra(true);
            lista.forEach(function (item, i) {
                var u = new SpeechSynthesisUtterance(item.texto);
                u.lang = 'pt-BR'; u.rate = 0.95;
                if (vozPt) u.voice = vozPt;
                u.onstart = function () { if (minhaVez === vez) destacar(item.el); };
                u.onend = function () { if (minhaVez === vez && i === lista.length - 1) parar(); };
                u.onerror = function () { if (minhaVez === vez) parar(); };
                guardadas.push(u); // sem isso, o Chrome pode descartar a fala antes do fim
                fala.speak(u);
            });
        };

        var preparar = function () {
            if (botoes.length || !(vozPt = acharVoz())) return;
            principal.querySelectorAll('section').forEach(function (secao) {
                var h2 = secao.querySelector('h2');
                if (!h2 || h2.classList.contains('sr')) return;
                var b = document.createElement('button');
                b.type = 'button'; b.className = 'ouvir'; b.textContent = '🔊 Ouvir';
                b.setAttribute('data-rotulo', 'Ouvir a seção: ' + limpar(h2.textContent));
                b.setAttribute('aria-label', b.getAttribute('data-rotulo'));
                b.secao = secao;
                b.addEventListener('click', function () { ler(b); });
                h2.parentNode.insertBefore(b, h2.nextSibling);
                botoes.push(b);
            });
        };
        preparar();
        if (!botoes.length) {
            if (fala.addEventListener) fala.addEventListener('voiceschanged', preparar);
            else fala.onvoiceschanged = preparar;
        }
        window.addEventListener('pagehide', function () { if (atual) parar(); });
        document.addEventListener('keydown', function (e) { if (atual && (e.key === 'Escape' || e.key === 'Esc')) parar(); });
    }
})();
