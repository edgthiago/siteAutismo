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

    // Modo offline: guarda as páginas do portal no aparelho (o cartão e as crises abrem sem sinal).
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
        window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    }

    // Ir até um trecho da página e destacá-lo por um instante (usado pela busca).
    var semMovimento = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function mostrarTrecho(el) {
        var det = el.closest('details'); if (det) det.open = true;
        el.scrollIntoView({ block: 'center', behavior: semMovimento ? 'auto' : 'smooth' });
        el.classList.add('achado');
        setTimeout(function () { el.classList.remove('achado'); }, 3000);
    }

    // Busca: procura as palavras em todas as seções, sem ligar para acentos ou maiúsculas.
    var busca = document.getElementById('busca'), conteudo = document.getElementById('conteudo');
    if (busca && conteudo) {
        var campo = document.getElementById('buscaCampo'), listaB = document.getElementById('buscaLista'), conta = document.getElementById('buscaConta');
        var MAX_RES = 8, indice = null;
        var simples = function (t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); };
        // Texto de um bloco com espaço entre título, parágrafo e links (textContent grudaria "carroA isenção").
        var BLOCO = /^(H[1-6]|P|LI|UL|OL|DIV|SUMMARY|DETAILS)$/;
        var textoDe = function (el) {
            var s = '';
            el.childNodes.forEach(function (n) {
                if (n.nodeType === 3) s += n.nodeValue;
                else if (n.nodeType === 1) { s += textoDe(n); if (BLOCO.test(n.tagName)) s += ' '; }
            });
            return s;
        };
        var montarIndice = function () {
            indice = [];
            conteudo.querySelectorAll('section[id]').forEach(function (sec) {
                var h2 = sec.querySelector('h2'); if (!h2) return;
                var nomeSec = h2.textContent.replace(/^[^\wÀ-ÿ]+/, '').trim(), TOPO = '.cartao, details, li, p, h3, h4';
                sec.querySelectorAll(TOPO).forEach(function (el) {
                    if (el.closest('.busca') || (el.parentElement && el.parentElement.closest(TOPO))) return;
                    var txt = textoDe(el).replace(/\s+/g, ' ').trim(); if (!txt) return;
                    var tit = el.querySelector('h3, h4, summary'), nomeTit = tit ? tit.textContent.trim() : '';
                    var corpo = nomeTit && txt.indexOf(nomeTit) === 0 ? txt.slice(nomeTit.length).trim() : txt;   // o título já aparece em negrito no resultado
                    indice.push({ el: el, secao: nomeSec, titulo: nomeTit, texto: corpo || txt, chave: simples(nomeSec + ' ' + nomeTit + ' ' + corpo) });
                });
            });
        };
        var trechoDe = function (item, termo) {
            var t = item.texto, pos = simples(t).indexOf(termo), ini = Math.max(0, pos - 40);
            if (pos < 0 || t.length <= 110) return t.slice(0, 110) + (t.length > 110 ? '…' : '');
            return (ini > 0 ? '…' : '') + t.slice(ini, ini + 110).trim() + (ini + 110 < t.length ? '…' : '');
        };
        var procurar = function () {
            var termos = simples(campo.value).split(' ').filter(function (t) { return t.length > 1; });
            listaB.innerHTML = '';
            if (!termos.length) { conta.textContent = ''; return; }
            if (!indice) montarIndice();
            var achados = indice.filter(function (it) { return termos.every(function (t) { return it.chave.indexOf(t) >= 0; }); });
            conta.textContent = !achados.length ? 'Nada encontrado. Tente outra palavra.' :
                achados.length === 1 ? '1 resultado' : achados.length + ' resultados' + (achados.length > MAX_RES ? ' (mostrando ' + MAX_RES + ')' : '');
            achados.slice(0, MAX_RES).forEach(function (it) {
                var li = document.createElement('li'), b = document.createElement('button'), forte = document.createElement('strong'), resto = document.createElement('span');
                b.type = 'button';
                forte.textContent = it.secao + (it.titulo ? ' › ' + it.titulo : '');
                resto.textContent = trechoDe(it, termos[0]);
                b.appendChild(forte); b.appendChild(resto);
                b.addEventListener('click', function () { mostrarTrecho(it.el); });
                li.appendChild(b); listaB.appendChild(li);
            });
        };
        campo.addEventListener('input', procurar);
        busca.addEventListener('submit', function (e) { e.preventDefault(); procurar(); var p = listaB.querySelector('button'); if (p) p.focus(); });
        busca.hidden = false;
    }

    // Compartilhar: envia o endereço direto da seção (pelo menu do celular ou, sem ele, pelo WhatsApp).
    if (conteudo && document.getElementById('inicio')) {
        conteudo.querySelectorAll('section[id]').forEach(function (sec) {
            var h2 = sec.querySelector('h2'); if (!h2 || h2.classList.contains('sr')) return;
            var nome = h2.textContent.replace(/^[^\wÀ-ÿ]+/, '').trim();
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'ouvir compartilhar'; b.textContent = '📤 Compartilhar';
            b.setAttribute('aria-label', 'Compartilhar a seção: ' + nome);
            b.addEventListener('click', function () {
                var url = location.origin + location.pathname + '#' + sec.id, titulo = nome + ' — Portal Autismo';
                var zap = function () { window.open('https://wa.me/?text=' + encodeURIComponent(titulo + '\n' + url), '_blank', 'noopener'); };
                if (navigator.share) navigator.share({ title: titulo, text: titulo, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') zap(); });
                else zap();
            });
            h2.parentNode.insertBefore(b, h2.nextSibling);
        });
    }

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
        var lerSecao = function (botao) {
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
                b.addEventListener('click', function () { lerSecao(b); });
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
