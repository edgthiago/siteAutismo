(function () {
    'use strict';
    var N = window.LabNucleo, $ = function (id) { return document.getElementById(id); };
    var cfg = { nivel: 'facil', porFolha: 2, folhas: 1 };
    try {   // começa no mesmo tamanho escolhido no jogo
        var jogo = JSON.parse(localStorage.getItem('labirinto-v1') || '{}');
        if (jogo.nivel) cfg.nivel = jogo.nivel;
        if (jogo.voltas) $('optVoltas').checked = true;
        if (jogo.nome) $('campoNome').value = jogo.nome;
    } catch (e) {}
    var seeds = [];

    // trenzinho azul como imagem, para usar dentro dos SVGs
    var cv = document.createElement('canvas'); cv.width = cv.height = 160;
    N.desenharTrem(cv.getContext('2d'), 80, 86, 136, 1);
    var tremURL = cv.toDataURL('image/png');

    function novosSeeds() {
        seeds = [];
        var total = cfg.porFolha * cfg.folhas;
        while (seeds.length < total) {
            var s = 1 + Math.floor(Math.random() * 9999);
            if (seeds.indexOf(s) < 0) seeds.push(s);
        }
    }
    function svgLab(n, g, opt) {
        var t = 10, W = n * t, ns = 'http://www.w3.org/2000/svg';
        var parede = $('optCor').checked ? '#1f4e6b' : '#111';
        var esp = Math.max(0.7, Math.min(1.4, 5 / n + 0.35));
        var d = '';
        for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
            var c = g[y * n + x], x0 = x * t, y0 = y * t;
            if (!(c & 1)) d += 'M' + x0 + ' ' + y0 + 'h' + t;
            if (!(c & 8)) d += 'M' + x0 + ' ' + y0 + 'v' + t;
            if (y === n - 1 && !(c & 4)) d += 'M' + x0 + ' ' + (y0 + t) + 'h' + t;
            if (x === n - 1 && !(c & 2)) d += 'M' + (x0 + t) + ' ' + y0 + 'v' + t;
        }
        var p = esp, svg = '<svg xmlns="' + ns + '" viewBox="' + (-p) + ' ' + (-p) + ' ' + (W + 2 * p) + ' ' + (W + 2 * p) + '" role="img" aria-label="Labirinto ' + n + ' por ' + n + '">';
        svg += '<rect x="0" y="0" width="' + W + '" height="' + W + '" fill="#fff"/>';
        if (opt.resposta) {
            var cam = N.caminho(g, n, 0, n * n - 1), pts = cam.map(function (q) { return ((q % n) * t + t / 2) + ',' + ((q / n | 0) * t + t / 2); }).join(' ');
            svg += '<polyline points="' + pts + '" fill="none" stroke="#f5a623" stroke-width="' + (t * 0.28) + '" stroke-linecap="round" stroke-linejoin="round"/>';
        }
        svg += '<path d="' + d + '" stroke="' + parede + '" stroke-width="' + esp + '" stroke-linecap="round" fill="none"/>';
        svg += '<image href="' + tremURL + '" x="' + (t * 0.06) + '" y="' + (t * 0.04) + '" width="' + (t * 0.88) + '" height="' + (t * 0.88) + '"/>';
        svg += '<text x="' + ((n - 0.5) * t) + '" y="' + ((n - 0.5) * t) + '" font-size="' + (t * 0.7) + '" text-anchor="middle" dominant-baseline="central">🚉</text>';
        return svg + '</svg>';
    }
    function nivel() { return N.NIVEIS.filter(function (v) { return v.id === cfg.nivel; })[0] || N.NIVEIS[2]; }
    function montar() {
        var nv = nivel(), voltas = $('optVoltas').checked, nome = $('campoNome').value.trim();
        var box = $('folhas'), html = '';
        for (var f = 0; f < cfg.folhas; f++) {
            html += '<section class="folha por-' + cfg.porFolha + '"><div class="folha-cab"><span>Nome: <strong>' + (nome ? esc(nome) : '______________________') + '</strong></span><span>Leve o trenzinho até a estação 🚉</span></div><div class="folha-grade">';
            for (var i = 0; i < cfg.porFolha; i++) {
                var sd = seeds[f * cfg.porFolha + i], g = N.gerar(nv.n, sd, voltas);
                html += '<figure class="lab">' + svgLab(nv.n, g, {}) + '<figcaption>Labirinto nº ' + sd + ' · ' + nv.nome + '</figcaption></figure>';
            }
            html += '</div></section>';
        }
        if ($('optResp').checked) {
            html += '<section class="folha resp"><div class="folha-cab"><strong>Respostas</strong><span>' + nv.nome + '</span></div><div class="folha-grade">';
            seeds.forEach(function (sd) {
                html += '<figure class="lab">' + svgLab(nv.n, N.gerar(nv.n, sd, voltas), { resposta: true }) + '<figcaption>nº ' + sd + '</figcaption></figure>';
            });
            html += '</div></section>';
        }
        box.innerHTML = html;
    }
    function esc(t) { return t.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function chips(id, nome, itens, atual, aoMudar) {
        var g = $(id); g.innerHTML = '';
        itens.forEach(function (it) {
            var l = document.createElement('label'); l.className = 'chip';
            var i = document.createElement('input'); i.type = 'radio'; i.name = nome; i.value = it[0]; i.checked = String(it[0]) === String(atual);
            var s = document.createElement('span'); s.textContent = it[1];
            i.addEventListener('change', function () { aoMudar(it[0]); });
            l.appendChild(i); l.appendChild(s); g.appendChild(l);
        });
    }
    chips('grupoTam', 'tam', N.NIVEIS.map(function (v) { return [v.id, v.nome]; }), cfg.nivel, function (v) { cfg.nivel = v; montar(); });
    chips('grupoPorFolha', 'porFolha', [[1, '1'], [2, '2'], [4, '4']], cfg.porFolha, function (v) { cfg.porFolha = v; novosSeeds(); montar(); });
    chips('grupoFolhas', 'folhas', [[1, '1'], [2, '2'], [3, '3'], [5, '5']], cfg.folhas, function (v) { cfg.folhas = v; novosSeeds(); montar(); });
    ['optVoltas', 'optResp', 'optCor'].forEach(function (id) { $(id).addEventListener('change', montar); });
    $('campoNome').addEventListener('input', montar);
    $('btnOutros').addEventListener('click', function () { novosSeeds(); montar(); });
    $('btnImprimir').addEventListener('click', function () { window.print(); });
    novosSeeds(); montar();
})();
