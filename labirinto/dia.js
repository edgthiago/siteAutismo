/* Meu dia: quadro de rotina visual. A criança toca no passo quando termina; as marcas valem só para o dia. */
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

    var PERIODOS = [['manha', '🌅 Manhã'], ['tarde', '☀️ Tarde'], ['noite', '🌙 Noite']];
    var MODELO = {
        manha: [['☀️', 'Acordar'], ['🚽', 'Banheiro'], ['🦷', 'Escovar os dentes'], ['👕', 'Vestir a roupa'], ['🥣', 'Café da manhã']],
        tarde: [['🍽️', 'Almoço'], ['🏫', 'Escola'], ['🧸', 'Brincar'], ['🍎', 'Lanche']],
        noite: [['🛁', 'Banho'], ['🍲', 'Jantar'], ['📖', 'História'], ['🦷', 'Escovar os dentes'], ['😴', 'Dormir']]
    };
    var CHAVE = 'dia-v1', MAX_PASSOS = 10, dados = lerChave(CHAVE);
    function modelo() { var p = {}; PERIODOS.forEach(function (x) { p[x[0]] = MODELO[x[0]].map(function (s) { return { e: s[0], t: s[1] }; }); }); return p; }
    if (!dados.passos || typeof dados.passos !== 'object') dados.passos = modelo();
    PERIODOS.forEach(function (x) {
        var l = dados.passos[x[0]];
        dados.passos[x[0]] = (Array.isArray(l) ? l : []).filter(function (s) { return s && typeof s.t === 'string' && s.t; }).slice(0, MAX_PASSOS);
    });
    function salvar() { gravarChave(CHAVE, dados); }
    function feito(s) { return s.f === hoje(); }
    function todos() { var l = []; PERIODOS.forEach(function (x) { l = l.concat(dados.passos[x[0]]); }); return l; }
    function aviso(txt, falar) { $('mensagem').textContent = txt; if (falar) N.dizer(falar === true ? txt : falar); }

    function desenhar() {
        var q = $('quadro'), lista = todos(), agora = lista.filter(function (s) { return !feito(s); })[0] || null; q.innerHTML = '';
        PERIODOS.forEach(function (x) {
            var passos = dados.passos[x[0]]; if (!passos.length) return;
            var caixa = criar('section', 'x-periodo'), g = criar('div', 'x-passos');
            caixa.appendChild(criar('h2', '', x[1]));
            passos.forEach(function (s) {
                var b = criar('button', 'x-passo' + (feito(s) ? ' feito' : s === agora ? ' agora' : '')); b.type = 'button';
                b.setAttribute('aria-pressed', feito(s) ? 'true' : 'false');
                b.setAttribute('aria-label', s.t + (feito(s) ? ', feito' : s === agora ? ', é agora' : ''));
                var e = criar('span', '', s.e || '⭐'); e.setAttribute('aria-hidden', 'true');
                if (s === agora) b.appendChild(criar('em', 'x-agora', 'Agora'));
                b.appendChild(e); b.appendChild(criar('small', '', s.t));
                b.addEventListener('click', function () { marcar(s); });
                g.appendChild(b);
            });
            caixa.appendChild(g); q.appendChild(caixa);
        });
        if (!lista.length) q.appendChild(criar('p', 'dica', 'O quadro está vazio. Abra “Para os pais” e adicione os passos do dia.'));
    }
    function marcar(s) {
        if (feito(s)) { delete s.f; salvar(); desenhar(); aviso(''); return; }
        s.f = hoje(); salvar(); desenhar();
        var lista = todos(), resta = lista.filter(function (x) { return !feito(x); });
        if (resta.length) { aviso('✅ ' + s.t + ': feito! Agora: ' + (resta[0].e || '') + ' ' + resta[0].t + '.', s.t + ': feito! Agora: ' + resta[0].t + '.'); return; }
        var premio = '';
        if (dados.premio !== hoje()) { dados.premio = hoje(); salvar(); premio = N.textoPremio(N.ganharPremio()); }   // uma figurinha por dia completo
        aviso('🎉 Você fez tudo hoje!' + premio, true);
    }

    /* ---------- Para os pais ---------- */
    function listaPais() {
        var raiz = $('listaPassos'); raiz.innerHTML = '';
        PERIODOS.forEach(function (x) {
            var passos = dados.passos[x[0]], ul = criar('ul', 'x-lista');
            raiz.appendChild(criar('h3', '', x[1]));
            if (!passos.length) ul.appendChild(criar('li', '', 'Nenhum passo.'));
            passos.forEach(function (s, i) {
                var li = criar('li'), sobe = criar('button', 'btn pequeno', '▲'), tira = criar('button', 'btn pequeno', '🗑️');
                li.appendChild(criar('span', '', (s.e || '⭐') + ' ' + s.t));
                sobe.type = tira.type = 'button'; sobe.disabled = i === 0;
                sobe.setAttribute('aria-label', 'Subir ' + s.t); tira.setAttribute('aria-label', 'Apagar ' + s.t);
                sobe.addEventListener('click', function () { passos.splice(i - 1, 0, passos.splice(i, 1)[0]); salvar(); tudo(); });
                tira.addEventListener('click', function () { passos.splice(i, 1); salvar(); tudo(); });
                li.appendChild(sobe); li.appendChild(tira); ul.appendChild(li);
            });
            raiz.appendChild(ul);
        });
    }
    function tudo() { desenhar(); listaPais(); }
    PERIODOS.forEach(function (x) { var o = criar('option', '', x[1]); o.value = x[0]; $('pPeriodo').appendChild(o); });
    $('formPasso').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var txt = $('pTexto').value.trim(), l = dados.passos[$('pPeriodo').value]; if (!txt || !l) return;
        if (l.length >= MAX_PASSOS) { alert('Este período já tem ' + MAX_PASSOS + ' passos. Poucos passos funcionam melhor: apague um para pôr outro.'); return; }
        l.push({ e: $('pEmoji').value.trim(), t: txt }); salvar();
        $('pEmoji').value = ''; $('pTexto').value = ''; tudo();
    });
    $('btnModelo').addEventListener('click', function () {
        if (!confirm('Trocar o quadro pelo modelo inicial? Os passos que você criou serão apagados.')) return;
        dados.passos = modelo(); salvar(); tudo();
    });
    $('btnLimpar').addEventListener('click', function () { todos().forEach(function (s) { delete s.f; }); salvar(); desenhar(); aviso(''); });
    $('btnImprimir').addEventListener('click', function () { window.print(); });
    // Se a tela ficar aberta de um dia para o outro, as marcas de ontem somem ao voltar.
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') desenhar(); });
    tudo();
    var falta = todos().filter(function (s) { return !feito(s); })[0];
    if (falta) aviso('Agora: ' + (falta.e || '') + ' ' + falta.t + '.');
})();
