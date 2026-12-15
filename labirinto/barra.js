/* Barra fixa de atividades, igual em todas as telas da criança (mesma ordem, mesmo lugar). */
(function () {
    'use strict';
    var ITENS = [
        ['index.html', '🚂', 'Labirinto'], ['trilhos.html', '🛤️', 'Trilhos'], ['memoria.html', '🃏', 'Memória'],
        ['aventura.html', '🐻', 'Aventura'], ['historias.html', '📖', 'Histórias'], ['espera.html', '⏳', 'Relógio']
    ];
    var s = {};
    try { s = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {}
    if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
    // Cor da barra do celular acompanha o tema (escura à noite)
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc && document.body.getAttribute('data-theme') === 'noite') tc.setAttribute('content', '#1d2433');
    if (s.barra === false) return;   // os pais podem esconder a barra (modo foco)
    var aqui = location.pathname.split('/').pop() || 'index.html';
    var nav = document.createElement('nav'); nav.className = 'barra-jogos'; nav.setAttribute('aria-label', 'Atividades');
    ITENS.forEach(function (it) {
        var a = document.createElement('a'); a.href = it[0];
        a.innerHTML = '<span aria-hidden="true"></span><small></small>';
        a.firstChild.textContent = it[1]; a.lastChild.textContent = it[2];
        if (it[0] === aqui) a.setAttribute('aria-current', 'page');
        nav.appendChild(a);
    });
    document.body.appendChild(nav);
    document.body.classList.add('com-barra');
})();
