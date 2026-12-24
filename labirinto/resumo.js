/* Resumo para pais e terapeutas: mostra o que o jogo guardou neste aparelho, pronto para imprimir. */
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

    var nome = String(jogo.nome || '').trim().split(' ')[0];
    function dm(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
    function total(ul, numero, rotulo) { var li = criar('li'); li.appendChild(criar('strong', '', String(numero))); li.appendChild(document.createTextNode(rotulo)); ul.appendChild(li); }

    $('intro').textContent = 'Resumo ' + (nome ? 'de ' + nome + ' ' : '') + 'em ' + new Date().toLocaleDateString('pt-BR') + '.';

    total($('totais'), +jogo.estrelas || 0, (+jogo.estrelas === 1 ? ' estrela ⭐' : ' estrelas ⭐'));
    total($('totais'), +jogo.concluidos || 0, (+jogo.concluidos === 1 ? ' atividade concluída' : ' atividades concluídas') + ' (labirintos, trilhos, memória e outras)');

    // Últimos 14 dias do calendário (dias sem jogo aparecem com zero)
    var dias = jogo.dias && typeof jogo.dias === 'object' ? jogo.dias : {}, serie = [], i, d, k, maior = 1, soma = 0, comJogo = 0;
    for (i = 13; i >= 0; i--) {
        d = new Date(); d.setDate(d.getDate() - i);
        k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
        serie.push([d, +dias[k] || 0]); maior = Math.max(maior, +dias[k] || 0); soma += +dias[k] || 0; if (+dias[k]) comJogo++;
    }
    serie.forEach(function (p) {
        var li = criar('li'), barra = criar('i', p[1] ? '' : 'zero'), dt = criar('time', '', ('0' + p[0].getDate()).slice(-2));   // só o dia: 14 datas inteiras não cabem no celular
        barra.style.height = Math.round(p[1] / maior * 100) + 'px';
        li.setAttribute('aria-label', dm(p[0]) + ': ' + p[1] + (p[1] === 1 ? ' labirinto' : ' labirintos'));
        if (p[1]) li.appendChild(criar('b', '', String(p[1])));
        li.appendChild(barra); li.appendChild(dt); $('barras').appendChild(li);
    });
    $('diasNota').textContent = 'De ' + dm(serie[0][0]) + ' a ' + dm(serie[13][0]) + ': ' + (soma ? soma + (soma === 1 ? ' labirinto em ' : ' labirintos em ') + comJogo + (comJogo === 1 ? ' dia com jogo.' : ' dias com jogo.') : 'nenhum labirinto completado.');

    var porNivel = jogo.porNivel && typeof jogo.porNivel === 'object' ? jogo.porNivel : {}, algum = false;
    N.NIVEIS.forEach(function (nv) {
        var n = +porNivel[nv.id] || 0; if (!n) return; algum = true;
        $('niveis').appendChild(criar('li', '', nv.nome + ' (' + nv.n + ' por ' + nv.n + '): ' + n));
    });
    if (!algum) $('niveis').appendChild(criar('li', '', 'Ainda não há labirintos completados.'));

    var emo = (Array.isArray(jogo.emocoes) ? jogo.emocoes : []).filter(function (x) { return x && x.t && x.txt; }), conta = {}, ordem = [];
    emo.forEach(function (x) { var c = (x.e || '') + ' ' + x.txt; if (!conta[c]) { conta[c] = 0; ordem.push(c); } conta[c]++; });
    ordem.sort(function (a, b) { return conta[b] - conta[a]; }).forEach(function (c) { total($('emoConta'), conta[c], '× ' + c); });
    if (!emo.length) $('emoLista').appendChild(criar('li', '', 'Nenhum registro ainda.'));
    emo.slice().reverse().forEach(function (x) {
        var dt = new Date(x.t);
        $('emoLista').appendChild(criar('li', '', dm(dt) + ' ' + ('0' + dt.getHours()).slice(-2) + ':' + ('0' + dt.getMinutes()).slice(-2) + ' — ' + (x.e || '') + ' ' + x.txt));
    });

    var CHAVE = 'resumo-v1', guardado = lerChave(CHAVE);
    $('notas').value = typeof guardado.notas === 'string' ? guardado.notas : '';
    $('notas').addEventListener('input', function () { gravarChave(CHAVE, { notas: $('notas').value }); });
    $('btnImprimir').addEventListener('click', function () { window.print(); });
})();
