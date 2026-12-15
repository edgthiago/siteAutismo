(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = window.LabNucleo;

    var jogo = {};
    try { jogo = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {}
    if (!jogo || typeof jogo !== 'object' || Array.isArray(jogo)) jogo = {};
    var h = new Date().getHours(), t = jogo.tema || 'auto';
    if (t === 'auto') t = (h >= 19 || h < 6) ? 'noite' : 'mar';
    document.body.setAttribute('data-theme', t);
    if (jogo.menosMov) document.body.classList.add('menos-mov');
    var nome = String(jogo.nome || '').trim().split(' ')[0];
    function estTrem() {
        var a = jogo.avatar || 'trem-azul';
        if (a.indexOf('trem:') !== 0) return null;
        var id = a.slice(5), x = N.TRENS.filter(function (k) { return k.id === id; })[0];
        return x ? x.est : null;
    }
    (function () {
        var cv = document.createElement('canvas'); cv.width = cv.height = 152;
        N.desenharTrem(cv.getContext('2d'), 76, 80, 130, 1, estTrem());
        $('trem').src = cv.toDataURL();
    })();

    var TEMPOS = [1, 2, 3, 5, 10, 15];
    var DEPOIS = [['', '⭐', 'Nada'], ['Lanche', '🍎'], ['Almoço', '🍽️'], ['Jantar', '🍲'], ['Banho', '🛁'], ['Dormir', '🌙'],
        ['Sair de casa', '🚪'], ['Escola', '🎒'], ['Guardar brinquedos', '🧸'], ['Escovar os dentes', '🪥'], ['Parque', '🌳'], ['Labirintos', '🚂']];

    var CH = 'espera-v1';
    var st = {};
    try { st = JSON.parse(localStorage.getItem(CH) || '{}'); } catch (e) {}
    if (!st || typeof st !== 'object' || Array.isArray(st)) st = {};
    st.min = TEMPOS.indexOf(+st.min) >= 0 ? +st.min : 5; if (st.depois == null) st.depois = '';
    function salvar() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }

    function grupo(el, itens, atual, cb) {
        el.innerHTML = '';
        itens.forEach(function (it) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
            b.setAttribute('aria-pressed', it.v === atual ? 'true' : 'false');
            b.innerHTML = it.html; b.setAttribute('aria-label', it.label);
            b.addEventListener('click', function () { cb(it.v); });
            el.appendChild(b);
        });
    }
    function telaEscolha() {
        grupo($('tempos'), TEMPOS.map(function (m) { return { v: m, html: m + ' min', label: m + (m === 1 ? ' minuto' : ' minutos') }; }), st.min,
            function (v) { st.min = v; salvar(); telaEscolha(); });
        grupo($('depois'), DEPOIS.map(function (d) { return { v: d[0], html: '<span aria-hidden="true">' + d[1] + '</span>' + (d[2] || d[0]), label: d[2] || d[0] }; }), st.depois,
            function (v) { st.depois = v; salvar(); telaEscolha(); });
    }
    var FRASE = { 'Lanche': 'do lanche', 'Almoço': 'do almoço', 'Jantar': 'do jantar', 'Banho': 'do banho', 'Dormir': 'de dormir', 'Sair de casa': 'de sair de casa',
        'Escola': 'da escola', 'Guardar brinquedos': 'de guardar os brinquedos', 'Escovar os dentes': 'de escovar os dentes', 'Parque': 'do parque', 'Labirintos': 'dos labirintos' };
    function horaDe() { return 'hora ' + (FRASE[st.depois] || 'de: ' + String(st.depois).toLowerCase()); }   // "hora do lanche"
    function emojiDepois() { var d = DEPOIS.filter(function (x) { return x[0] === st.depois; })[0]; return d && d[0] ? d[1] : '🚉'; }

    /* ---------- Contagem (baseada no relógio, segue certa com a tela apagada) ---------- */
    var total = 0, fim = 0, restanteAoPausar = 0, pausado = false, laco = null, trava = null;
    function falar(txt) {
        if (!jogo.voz || !window.speechSynthesis) return;
        window.LabNucleo.dizer(txt);
    }
    var ctx = null;
    function piui() {
        if (!jogo.som) return;
        try {
            ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
            [740, 880, 740, 880].forEach(function (f, i) {
                var o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + i * 0.25;
                o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.03); g.gain.linearRampToValueAtTime(0, t0 + 0.22);
                o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + 0.25);
            });
        } catch (e) {}
    }
    function manterTela(lig) {
        try {
            if (lig && navigator.wakeLock && !trava) navigator.wakeLock.request('screen').then(function (w) { trava = w; w.addEventListener('release', function () { trava = null; }); }).catch(function () {});
            if (!lig && trava) { trava.release(); trava = null; }
        } catch (e) {}
    }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && laco) { manterTela(true); tique(); } });

    function fatia(frac) {
        // Disco colorido que diminui (como um relógio de areia redondo)
        if (frac <= 0) return '';
        if (frac >= 0.9999) return 'M100 8 A92 92 0 1 1 99.99 8 Z';
        var a = frac * 2 * Math.PI, x = 100 + 92 * Math.sin(a), y = 100 - 92 * Math.cos(a);
        return 'M100 100 L100 8 A92 92 0 ' + (frac > 0.5 ? 1 : 0) + ' 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Z';
    }
    function textoFalta(ms) {
        var s = Math.ceil(ms / 1000);
        if (s <= 0) return '';
        if (s <= 60) return 'Falta pouquinho!';
        var m = Math.ceil(s / 60);
        return 'Faltam ' + m + ' minutos';
    }
    var ultimoTexto = '', meioAvisado = false;
    function tique() {
        var r = pausado ? restanteAoPausar : Math.max(0, fim - Date.now());
        var frac = total ? r / total : 0;
        $('fatia').setAttribute('d', fatia(frac));
        var pista = $('trem').parentNode.clientWidth - 76 - 44;
        $('trem').style.left = Math.max(0, pista * (1 - frac)) + 'px';
        var tx = pausado ? '⏸️ Pausado' : textoFalta(r);
        if (tx !== ultimoTexto) { $('falta').textContent = tx; ultimoTexto = tx; }
        if (!pausado && !meioAvisado && frac <= 0.5 && total >= 120000) { meioAvisado = true; falar('O trem está no meio do caminho.'); }
        if (!pausado && r <= 0) chegou();
    }
    function comecar(ms) {
        total = ms; fim = Date.now() + ms; pausado = false; meioAvisado = false; ultimoTexto = '';
        $('escolha').hidden = true; $('contando').hidden = false; $('btnPausar').textContent = '⏸️ Pausar';
        $('estacao').textContent = emojiDepois();
        $('tAgora').textContent = st.depois ? 'Quando o trem chegar: ' + st.depois.toLowerCase() + '.' : 'Esperando o trem chegar…';
        clearInterval(laco); laco = setInterval(tique, 1000); tique(); manterTela(true);
        falar(st.depois ? 'Quando o trem chegar, é ' + horaDe() + '.' : 'Vamos esperar o trem chegar.');
    }
    function parar() { clearInterval(laco); laco = null; manterTela(false); $('contando').hidden = true; $('escolha').hidden = false; telaEscolha(); }
    function chegou() {
        clearInterval(laco); laco = null; manterTela(false); piui();
        $('chegouEmoji').textContent = emojiDepois();
        var txt = (nome ? 'Muito bem, ' + nome + '! ' : 'Muito bem! ') + (st.depois ? 'Agora é ' + horaDe() + '!' : 'Você esperou até o fim.');
        txt += N.textoPremio(N.ganharPremio());
        $('chegouTexto').textContent = txt; $('chegou').hidden = false; $('btnOk').focus(); falar('O trem chegou! ' + txt);
    }

    $('btnComecar').addEventListener('click', function () { comecar(st.min * 60000); });
    $('btnParar').addEventListener('click', parar);
    $('btnMais').addEventListener('click', function () {
        if (pausado) restanteAoPausar += 60000; else fim += 60000;
        total += 60000; tique();
    });
    $('btnPausar').addEventListener('click', function () {
        if (!pausado) { restanteAoPausar = Math.max(0, fim - Date.now()); pausado = true; this.textContent = '▶️ Continuar'; }
        else { fim = Date.now() + restanteAoPausar; pausado = false; this.textContent = '⏸️ Pausar'; }
        ultimoTexto = ''; tique();
    });
    $('btnOk').addEventListener('click', function () { $('chegou').hidden = true; parar(); });
    window.addEventListener('resize', function () { if (laco) tique(); });

    telaEscolha();
})();
