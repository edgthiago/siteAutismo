/* Tempo de jogar compartilhado entre os jogos (labirinto, trilhos e memória).
   O tempo usado fica guardado no aparelho: trocar de jogo não zera a contagem.
   Uma nova sessão começa sozinha depois de 30 minutos sem jogar. */
window.LabTempo = (function () {
    'use strict';
    var CH = 'tempo-jogo', PAUSA = 30 * 60000;
    var DEPOIS = [
        { id: 'lanche', e: '🍎', frase: 'do lanche' }, { id: 'desenho', e: '📺', frase: 'do desenho' },
        { id: 'parque', e: '🛝', frase: 'do parque' }, { id: 'banho', e: '🛁', frase: 'do banho' },
        { id: 'jantar', e: '🍽️', frase: 'do jantar' }, { id: 'soneca', e: '😴', frase: 'da soneca' },
        { id: 'descanso', e: '🛋️', frase: 'de descansar' }
    ];
    function cfg() { var c = null; try { c = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {} return (c && typeof c === 'object') ? c : {}; }
    function ler() {
        var s = null;
        try { s = JSON.parse(localStorage.getItem(CH) || 'null'); } catch (e) {}
        if (!s || typeof s.usado !== 'number' || !s.ultimo || Date.now() - s.ultimo > PAUSA) s = { usado: 0, ultimo: 0, avisou: false };
        return s;
    }
    function gravar(s) { try { localStorage.setItem(CH, JSON.stringify(s)); } catch (e) {} }
    function minutos() { return +cfg().tempo || 0; }
    function usado() { return ler().usado; }
    function acabou() { var m = minutos(); return !!m && usado() >= m * 60000; }
    function somar(ms) { var s = ler(); s.usado += ms; s.ultimo = Date.now(); gravar(s); return s; }
    function marcarAviso() { var s = ler(); s.avisou = true; gravar(s); }
    function zerar() { gravar({ usado: 0, ultimo: 0, avisou: false }); }
    function depois() {
        var r = cfg().rotina, id = r && r.depois;
        return DEPOIS.filter(function (d) { return d.id === id; })[0] || DEPOIS[0];
    }
    function nome() { return String(cfg().nome || '').trim().split(' ')[0]; }
    function comNome(t) { var n = nome(); return n ? t.replace(/[!.]+$/, '') + ', ' + n + '!' : t; }

    /* ---------- Barra com o trenzinho (trilhos e memória) ---------- */
    var box = null, cheio = null, trem = null;
    function criarBarra(antes) {
        box = document.createElement('div'); box.className = 'tempo'; box.setAttribute('role', 'img'); box.hidden = true;
        box.innerHTML = '<div class="tempo-trilho"><div class="tempo-cheio"></div><span class="tempo-trem" aria-hidden="true">🚂</span></div><span class="tempo-fim" aria-hidden="true">🏁</span>';
        cheio = box.querySelector('.tempo-cheio'); trem = box.querySelector('.tempo-trem');
        var N = window.LabNucleo, a = cfg().avatar || 'trem-azul', est = null;
        if (N && a.indexOf('trem:') === 0) { var x = N.TRENS.filter(function (k) { return k.id === a.slice(5); })[0]; est = x ? x.est : null; }
        if (N && (est || a === 'trem-azul')) {
            var cv = document.createElement('canvas'); cv.width = cv.height = 64; cv.style.width = cv.style.height = '32px'; cv.style.display = 'block';
            N.desenharTrem(cv.getContext('2d'), 32, 33.6, 55, 1, est); trem.textContent = ''; trem.appendChild(cv);
        }
        antes.parentNode.insertBefore(box, antes.nextSibling);
    }
    function render() {
        if (!box) return;
        var m = minutos(); box.hidden = !m; if (!m) return;
        var u = usado(), frac = Math.min(1, u / (m * 60000)), fim = u >= m * 60000;
        trem.style.left = (frac * 100) + '%'; cheio.style.width = (frac * 100) + '%';
        box.classList.toggle('acabou', fim);
        var falta = Math.max(0, Math.ceil((m * 60000 - u) / 60000));
        box.setAttribute('aria-label', fim ? 'O tempo de jogar acabou. Esta é a última vez.' : 'Tempo de jogar: falta' + (falta > 1 ? 'm ' : ' ') + falta + ' minuto' + (falta > 1 ? 's' : ''));
    }
    /* opts: antes (elemento depois do qual vai a barra), jogando() -> bool, aviso(texto) */
    var ultimoToque = 0;   // só conta enquanto ele está jogando (tocou há pouco)
    ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { ultimoToque = Date.now(); }, true); });
    function ligar(opts) {
        criarBarra(opts.antes); render();
        if (acabou()) opts.aviso('O tempo de jogar acabou. Esta é a última vez! Depois é hora ' + depois().frase + ' ' + depois().e);
        setInterval(function () {
            var m = minutos();
            if (!m || document.hidden || acabou() || Date.now() - ultimoToque > 90000 || !opts.jogando()) { render(); return; }
            var s = somar(1000);
            if (!s.avisou && m > 1 && m * 60000 - s.usado <= 60000) { marcarAviso(); opts.aviso('Falta pouquinho para acabar o tempo de jogar.'); }
            if (s.usado >= m * 60000) opts.aviso('Esta é a última vez! Termine e depois a gente para.');
            render();
        }, 1000);
        window.addEventListener('storage', function (e) { if (e.key === CH || e.key === 'labirinto-v1') render(); });
    }

    /* Tela "Terminou! Agora é hora de…" (trilhos e memória). falar(texto) é opcional. */
    function mostrarFim(falar) {
        var d = depois(), ov = document.getElementById('tempoFim');
        if (!ov) {
            ov = document.createElement('div'); ov.className = 'sobreposicao'; ov.id = 'tempoFim';
            ov.innerHTML = '<div class="cartao" role="dialog" aria-modal="true" aria-labelledby="tempoFimT"><div class="grande" aria-hidden="true"></div><h2 id="tempoFimT"></h2><p></p><div class="acoes"><button class="btn principal" type="button">✅ Terminei</button></div></div>';
            document.body.appendChild(ov);
            ov.querySelector('button').addEventListener('click', function () { zerar(); render(); ov.hidden = true; });
        }
        ov.querySelector('.grande').textContent = d.e;
        ov.querySelector('h2').textContent = comNome('Terminou!');
        ov.querySelector('p').textContent = 'Agora é hora ' + d.frase + '! ' + d.e;
        ov.hidden = false; ov.querySelector('button').focus();
        if (falar) falar(comNome('Terminou!') + ' Agora é hora ' + d.frase + '!');
    }

    return { DEPOIS: DEPOIS, minutos: minutos, usado: usado, acabou: acabou, somar: somar, zerar: zerar, marcarAviso: marcarAviso, depois: depois, ligar: ligar, mostrarFim: mostrarFim, render: render };
})();
