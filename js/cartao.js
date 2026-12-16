(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var OP = {
        opComunico: ['Falo pouco ou não falo', 'Posso repetir o que ouço', 'Entendo melhor frases curtas e diretas', 'Posso não responder quando me chamam', 'Uso gestos, figuras ou aparelho para me comunicar', 'Posso não olhar nos olhos, mas estou ouvindo'],
        opAjuda: ['Fale comigo com calma e devagar', 'Me dê tempo para responder', 'Me leve para um lugar mais calmo', 'Avise antes de me tocar', 'Mostre com gestos ou figuras'],
        opIncomoda: ['Barulho alto', 'Muita gente', 'Luzes fortes', 'Ser tocado sem aviso', 'Mudanças de surpresa']
    };
    var PADRAO = { opComunico: [2, 3], opAjuda: [0, 1, 2], opIncomoda: [0, 1] };
    var CH = 'portal-cartao', d = null;
    try { d = JSON.parse(localStorage.getItem(CH) || 'null'); } catch (e) {}
    var CAMPOS = ['nome', 'conforto', 'obs', 'c1nome', 'c1tel', 'c2'];

    Object.keys(OP).forEach(function (g) {
        OP[g].forEach(function (txt, i) {
            var l = document.createElement('label'), c = document.createElement('input');
            c.type = 'checkbox'; c.value = i;
            c.checked = d ? (d[g] || []).indexOf(i) >= 0 : PADRAO[g].indexOf(i) >= 0;
            l.appendChild(c); l.appendChild(document.createTextNode(' ' + txt)); $(g).appendChild(l);
        });
    });
    if (d) CAMPOS.forEach(function (k) { $(k).value = d[k] || ''; });
    else $('lembrar').checked = true;

    function marcados(g) { return Array.prototype.filter.call($(g).querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return +c.value; }); }
    function el(tag, txt, cls) { var e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; }
    function lista(g, extra) {
        var ul = el('ul'); marcados(g).forEach(function (i) { ul.appendChild(el('li', OP[g][i])); });
        if (extra) ul.appendChild(el('li', extra));
        return ul.children.length ? ul : null;
    }
    // Faixa da frente com o infinito colorido (símbolo do orgulho autista)
    var faixa = el('div', '', 'faixa'), logo = el('img', '', 'faixa-logo');
    logo.src = 'images/infinito-contorno.svg'; logo.alt = ''; logo.width = 30; logo.height = 15;
    faixa.appendChild(logo); faixa.appendChild(document.createTextNode('Eu sou autista'));
    function desenhar() {
        var f = $('frente'), v = $('verso'); f.innerHTML = ''; v.innerHTML = '';
        f.appendChild(faixa);
        f.appendChild(el('div', $('nome').value.trim() || 'Nome', 'grande-nome'));
        var lc = lista('opComunico');
        if (lc) { f.appendChild(el('h3', 'Como me comunico')); f.appendChild(lc); }
        v.appendChild(el('div', 'Como me ajudar', 'faixa'));
        var la = lista('opAjuda', $('conforto').value.trim() ? 'Me ofereça: ' + $('conforto').value.trim() : '');
        if (la) v.appendChild(la);
        var li = marcados('opIncomoda').map(function (i) { return OP.opIncomoda[i].toLowerCase(); });
        if (li.length) v.appendChild(el('p', 'Me incomoda: ' + li.join(', ') + '.'));
        if ($('obs').value.trim()) v.appendChild(el('p', $('obs').value.trim()));
        var c1 = [$('c1nome').value.trim(), $('c1tel').value.trim()].filter(Boolean).join(' · ');
        if (c1 || $('c2').value.trim()) {
            var e = el('div', '', 'emerg'); e.appendChild(document.createTextNode('📞 ' + (c1 || $('c2').value.trim())));
            if (c1 && $('c2').value.trim()) { e.appendChild(el('br')); e.appendChild(document.createTextNode('📞 ' + $('c2').value.trim())); }
            v.appendChild(e);
        }
        salvar();
    }
    function salvar() {
        try {
            if (!$('lembrar').checked) { localStorage.removeItem(CH); return; }
            var o = {}; CAMPOS.forEach(function (k) { o[k] = $(k).value; });
            Object.keys(OP).forEach(function (g) { o[g] = marcados(g); });
            localStorage.setItem(CH, JSON.stringify(o));
        } catch (e) {}
    }
    $('form').addEventListener('input', desenhar);
    $('form').addEventListener('change', desenhar);
    desenhar();
})();
