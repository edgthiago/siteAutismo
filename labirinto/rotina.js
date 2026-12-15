(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = window.LabNucleo;

    var jogo = {};
    try { jogo = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {}
    if (!jogo || typeof jogo !== 'object' || Array.isArray(jogo)) jogo = {};
    var hora = new Date().getHours();
    var t = jogo.tema || 'auto';
    if (t === 'auto') t = (hora >= 19 || hora < 6) ? 'noite' : 'mar';
    document.body.setAttribute('data-theme', t);
    if (jogo.menosMov) document.body.classList.add('menos-mov');
    var nome = String(jogo.nome || '').trim().split(' ')[0];
    function estTrem() {
        var a = jogo.avatar || 'trem-azul';
        if (a.indexOf('trem:') !== 0) return null;
        var id = a.slice(5), x = N.TRENS.filter(function (k) { return k.id === id; })[0];
        return x ? x.est : null;
    }

    var CATALOGO = [
        ['☀️', 'Acordar'], ['🚽', 'Banheiro'], ['🪥', 'Escovar os dentes'], ['👕', 'Trocar de roupa'], ['🥣', 'Café da manhã'],
        ['🎒', 'Escola'], ['🚗', 'Passear de carro'], ['🍽️', 'Almoço'], ['😴', 'Soneca'], ['🍎', 'Lanche'],
        ['🧩', 'Brincar'], ['🚂', 'Labirintos'], ['🌳', 'Parque'], ['📖', 'Ler história'], ['🎨', 'Desenhar'],
        ['🧸', 'Guardar brinquedos'], ['🛁', 'Banho'], ['🍲', 'Jantar'], ['💊', 'Remédio'], ['🩺', 'Terapia'],
        ['📺', 'Desenho na TV'], ['🎵', 'Música'], ['🛒', 'Mercado'], ['👵', 'Casa da vovó'], ['🌙', 'Dormir']
    ];
    var PERIODOS = [
        { id: 'manha', nome: '🌅 Manhã', padrao: ['Acordar', 'Banheiro', 'Café da manhã', 'Escovar os dentes', 'Trocar de roupa', 'Escola'] },
        { id: 'tarde', nome: '🌤️ Tarde', padrao: ['Almoço', 'Soneca', 'Lanche', 'Brincar', 'Parque'] },
        { id: 'noite', nome: '🌙 Noite', padrao: ['Banho', 'Jantar', 'Escovar os dentes', 'Ler história', 'Dormir'] }
    ];
    function doCatalogo(n) { var c = CATALOGO.filter(function (x) { return x[1] === n; })[0]; return { e: c[0], n: c[1] }; }

    var CHAVE = 'rotina-v1';
    var st = {};
    try { st = JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch (e) {}
    if (!st || typeof st !== 'object' || Array.isArray(st)) st = {};
    st.listas = (st.listas && typeof st.listas === 'object') ? st.listas : {};
    st.feitos = (st.feitos && typeof st.feitos === 'object') ? st.feitos : {};
    PERIODOS.forEach(function (p) { if (!Array.isArray(st.listas[p.id])) st.listas[p.id] = p.padrao.map(doCatalogo); });
    var hoje = (function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })();
    if (st.dia !== hoje) { st.dia = hoje; st.feitos = {}; }
    var per = hora < 12 ? 'manha' : hora < 18 ? 'tarde' : 'noite';
    function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(st)); } catch (e) {} }
    function lista() { return st.listas[per]; }
    function feitos() { return Math.min(st.feitos[per] || 0, lista().length); }

    /* ---------- Som e voz (respeitam as escolhas do jogo) ---------- */
    var ctx = null;
    function piui() {
        if (!jogo.som) return;
        try {
            ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
            [740, 880].forEach(function (f, i) {
                var o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + i * 0.22;
                o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.03); g.gain.linearRampToValueAtTime(0, t0 + 0.2);
                o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + 0.22);
            });
        } catch (e) {}
    }
    function falar(txt) {
        if (!jogo.voz || !window.speechSynthesis) return;
        window.LabNucleo.dizer(txt);
    }

    /* ---------- Trilho ---------- */
    var tremImg = (function () {
        var cv = document.createElement('canvas'); cv.width = cv.height = 144;
        N.desenharTrem(cv.getContext('2d'), 72, 76, 124, 1, estTrem());
        return cv.toDataURL();
    })();

    function abas() {
        var a = $('abas'); a.innerHTML = '';
        PERIODOS.forEach(function (p) {
            var b = document.createElement('button'); b.className = 'btn pequeno'; b.setAttribute('role', 'tab');
            b.setAttribute('aria-selected', p.id === per ? 'true' : 'false'); b.textContent = p.nome;
            b.addEventListener('click', function () { per = p.id; tudo(); });
            a.appendChild(b);
        });
    }
    function trilho(animar) {
        var l = lista(), f = feitos(), ol = $('trilho'); ol.innerHTML = '';
        l.forEach(function (it, i) {
            var li = document.createElement('li');
            li.className = 'r-est' + (i < f ? ' feita' : i === f ? ' agora' : i === f + 1 ? ' depois' : '');
            li.innerHTML = '<span class="r-pino" aria-hidden="true"></span><span class="r-nome"></span><span class="r-marca"></span>';
            li.querySelector('.r-pino').textContent = it.e || '⭐';
            li.querySelector('.r-nome').textContent = it.n;
            if (i < f) li.setAttribute('aria-label', it.n + ', feito');
            if (i === f) {
                li.setAttribute('aria-current', 'step');
                var img = document.createElement('img'); img.className = 'r-trem'; img.alt = ''; img.src = tremImg;
                if (!animar) img.style.animation = 'none';
                li.appendChild(img);
            }
            ol.appendChild(li);
        });
        var acabou = l.length && f >= l.length;
        $('btnFeito').disabled = !l.length || acabou;
        $('btnDesfazer').disabled = f === 0;
        $('msg').textContent = !l.length ? 'Peça para um adulto montar a rotina.' :
            acabou ? 'Todas as estações feitas! 🎉' :
            'Agora: ' + l[f].n + (l[f + 1] ? '. Depois: ' + l[f + 1].n + '.' : '. É a última estação!');
    }
    function tudo() { abas(); trilho(false); edicao(); }

    $('btnFeito').addEventListener('click', function () {
        var l = lista(), f = feitos(); if (f >= l.length) return;
        st.feitos[per] = f + 1; salvar(); piui(); trilho(true);
        var ag = $('trilho').querySelector('.agora');
        if (ag) { ag.scrollIntoView({ block: 'center', behavior: document.body.classList.contains('menos-mov') ? 'auto' : 'smooth' }); falar('Muito bem! Agora: ' + l[f + 1].n); }
        else {
            $('fimTexto').textContent = (nome ? 'Muito bem, ' + nome + '! ' : 'Muito bem! ') + 'O trenzinho passou por todas as estações.' + N.textoPremio(N.ganharPremio());
            $('fim').hidden = false; $('btnFimOk').focus(); falar($('fimTexto').textContent);
        }
    });
    $('btnFimOk').addEventListener('click', function () { $('fim').hidden = true; });
    $('btnDesfazer').addEventListener('click', function () { st.feitos[per] = Math.max(0, feitos() - 1); salvar(); trilho(false); });
    $('btnRecomecar').addEventListener('click', function () { st.feitos[per] = 0; salvar(); trilho(false); });

    /* ---------- Edição pelos pais ---------- */
    function edicao() {
        var ul = $('listaEdit'); ul.innerHTML = '';
        lista().forEach(function (it, i) {
            var li = document.createElement('li');
            li.innerHTML = '<span></span><button class="btn pequeno" aria-label="Subir">⬆️</button><button class="btn pequeno" aria-label="Descer">⬇️</button><button class="btn pequeno" aria-label="Remover">✕</button>';
            li.children[0].textContent = (it.e || '⭐') + ' ' + it.n;
            li.children[1].disabled = i === 0; li.children[2].disabled = i === lista().length - 1;
            li.children[1].addEventListener('click', function () { mover(i, -1); });
            li.children[2].addEventListener('click', function () { mover(i, 1); });
            li.children[3].addEventListener('click', function () { lista().splice(i, 1); mudou(); });
            ul.appendChild(li);
        });
        if (!lista().length) ul.innerHTML = '<li>Nenhuma estação ainda. Escolha abaixo.</li>';
    }
    function mover(i, d) { var l = lista(), x = l[i]; l[i] = l[i + d]; l[i + d] = x; mudou(); }
    function mudou() { st.feitos[per] = 0; salvar(); trilho(false); edicao(); }
    function adicionar(e, n) { if (lista().length >= 12) { alert('No máximo 12 estações.'); return; } lista().push({ e: e, n: n }); mudou(); }
    CATALOGO.forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
        b.innerHTML = '<span aria-hidden="true"></span>'; b.firstChild.textContent = c[0]; b.appendChild(document.createTextNode(c[1]));
        b.addEventListener('click', function () { adicionar(c[0], c[1]); });
        $('catalogo').appendChild(b);
    });
    $('formNovo').addEventListener('submit', function (ev) {
        ev.preventDefault(); adicionar($('novoEmoji').value.trim() || '⭐', $('novoNome').value.trim()); this.reset();
    });
    $('btnPadrao').addEventListener('click', function () {
        if (!confirm('Trocar as estações desta parte do dia pela rotina sugerida?')) return;
        st.listas[per] = PERIODOS.filter(function (p) { return p.id === per; })[0].padrao.map(doCatalogo); mudou();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('fim').hidden = true; });

    tudo();
})();
