/* Quero falar: prancha de comunicação simples. Cada figura mostra e fala uma frase curta. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = window.LabNucleo;

    var jogo = {};
    try { jogo = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {}
    if (!jogo || typeof jogo !== 'object' || Array.isArray(jogo)) jogo = {};
    var h = new Date().getHours(), t = jogo.tema || 'auto';
    if (['mar', 'floresta', 'por-do-sol', 'noite'].indexOf(t) < 0) t = (h >= 19 || h < 6) ? 'noite' : 'mar';
    document.body.setAttribute('data-theme', t);
    if (jogo.menosMov) document.body.classList.add('menos-mov');

    function lerChave(k) {
        var v = null; try { v = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {}
        return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    }
    function gravarChave(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function criar(tag, classe, texto) { var e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; }

    var GRUPOS = [
        { nome: 'Eu preciso', itens: [['💧', 'Água', 'Eu quero água'], ['🍽️', 'Comer', 'Eu quero comer'], ['🚽', 'Banheiro', 'Eu quero ir ao banheiro'], ['😴', 'Dormir', 'Eu quero dormir'],
            ['🙋', 'Ajuda', 'Eu preciso de ajuda'], ['🤗', 'Abraço', 'Eu quero um abraço'], ['🧸', 'Brincar', 'Eu quero brincar'], ['🏠', 'Casa', 'Eu quero ir para casa']] },
        { nome: 'Eu sinto', itens: [['🤕', 'Dói', 'Está doendo'], ['🔊', 'Barulho', 'Tem muito barulho'], ['😢', 'Triste', 'Eu estou triste'], ['😠', 'Bravo', 'Eu estou bravo'],
            ['😨', 'Medo', 'Eu estou com medo'], ['😫', 'Cansado', 'Eu estou cansado'], ['😀', 'Feliz', 'Eu estou feliz'], ['🥵', 'Calor', 'Estou com calor'], ['🥶', 'Frio', 'Estou com frio']] },
        { nome: 'Respostas', itens: [['👍', 'Sim', 'Sim'], ['👎', 'Não', 'Não'], ['✋', 'Parar', 'Eu quero parar'], ['➕', 'Mais', 'Eu quero mais'],
            ['✅', 'Acabou', 'Acabou'], ['⏳', 'Esperar', 'Espera um pouco'], ['🤷', 'Não sei', 'Eu não sei'], ['🙏', 'Obrigado', 'Obrigado']] }
    ];
    var CHAVE = 'falar-v1', MAX_MINHAS = 24, dados = lerChave(CHAVE), ativo = null, tAtivo = 0;
    function minhas() {
        return (Array.isArray(dados.minhas) ? dados.minhas : []).filter(function (m) { return m && typeof m.n === 'string' && m.n; }).slice(0, MAX_MINHAS);
    }

    function tocar(botao, item) {
        $('fraseEmoji').textContent = item[0]; $('fraseTexto').textContent = item[2];
        if (ativo) ativo.classList.remove('ativo');
        ativo = botao; botao.classList.add('ativo');
        clearTimeout(tAtivo); tAtivo = setTimeout(function () { botao.classList.remove('ativo'); }, 2500);
        N.dizer(item[2]);
    }
    function grade(titulo, itens) {
        var caixa = criar('section'), h = criar('h2', 'x-grupo-titulo', titulo), g = criar('div', 'x-grade');
        itens.forEach(function (it) {
            var b = criar('button', 'x-fig'); b.type = 'button'; b.setAttribute('aria-label', it[2]);
            var e = criar('span', '', it[0]); e.setAttribute('aria-hidden', 'true');
            b.appendChild(e); b.appendChild(criar('small', '', it[1]));
            b.addEventListener('click', function () { tocar(b, it); });
            g.appendChild(b);
        });
        caixa.appendChild(h); caixa.appendChild(g); return caixa;
    }
    function desenhar() {
        var raiz = $('grupos'), m = minhas(); raiz.innerHTML = '';
        if (m.length) raiz.appendChild(grade('Da nossa família', m.map(function (x) { return [x.e || '💬', x.n, x.f || x.n]; })));
        GRUPOS.forEach(function (g) { raiz.appendChild(grade(g.nome, g.itens)); });
        var ul = $('listaMinhas'); ul.innerHTML = '';
        m.forEach(function (x, i) {
            var li = criar('li'), b = criar('button', 'btn pequeno', '🗑️'); b.type = 'button'; b.setAttribute('aria-label', 'Apagar a figura ' + x.n);
            li.appendChild(criar('span', '', (x.e || '💬') + ' ' + x.n + ' — “' + (x.f || x.n) + '”'));
            b.addEventListener('click', function () { var l = minhas(); l.splice(i, 1); dados.minhas = l; gravarChave(CHAVE, dados); desenhar(); });
            li.appendChild(b); ul.appendChild(li);
        });
    }
    $('formFig').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var n = $('figNome').value.trim(); if (!n) return;
        var l = minhas(); if (l.length >= MAX_MINHAS) { alert('A prancha já tem ' + MAX_MINHAS + ' figuras da família. Apague uma para pôr outra.'); return; }
        l.push({ e: $('figEmoji').value.trim(), n: n, f: $('figFrase').value.trim() });
        dados.minhas = l; gravarChave(CHAVE, dados);
        $('figEmoji').value = ''; $('figNome').value = ''; $('figFrase').value = '';
        desenhar();
    });
    if (!window.speechSynthesis) $('semVoz').hidden = false;
    desenhar();
})();
