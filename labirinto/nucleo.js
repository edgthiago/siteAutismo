/* Núcleo compartilhado entre o jogo (app.js) e a página de impressão (imprimir.js).
   O mesmo número + tamanho + opção de voltas gera sempre o mesmo labirinto. */
(function () {
    'use strict';
    var DIR = {
        up:    { dx: 0,  dy: -1, bit: 1, opp: 4 },
        right: { dx: 1,  dy: 0,  bit: 2, opp: 8 },
        down:  { dx: 0,  dy: 1,  bit: 4, opp: 1 },
        left:  { dx: -1, dy: 0,  bit: 8, opp: 2 }
    };

    function mulberry32(a) {
        return function () {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            var t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    function gerar(n, seed, voltas) {
        var rnd = mulberry32(seed * 7919 + n + (voltas ? 104729 : 0));
        var g = new Array(n * n).fill(0), vis = new Array(n * n).fill(false);
        var pilha = [0]; vis[0] = true;
        var nomes = ['up', 'right', 'down', 'left'];
        while (pilha.length) {
            var c = pilha[pilha.length - 1], cx = c % n, cy = (c / n) | 0, op = [];
            nomes.forEach(function (nm) {
                var d = DIR[nm], nx = cx + d.dx, ny = cy + d.dy;
                if (nx >= 0 && ny >= 0 && nx < n && ny < n && !vis[ny * n + nx]) op.push(nm);
            });
            if (!op.length) { pilha.pop(); continue; }
            var d = DIR[op[(rnd() * op.length) | 0]], nc = (cy + d.dy) * n + cx + d.dx;
            g[c] |= d.bit; g[nc] |= d.opp; vis[nc] = true; pilha.push(nc);
        }
        if (voltas) {          // abre metade dos becos sem saída, criando voltas
            for (var i = 0; i < n * n; i++) {
                var ab = 0; for (var k in DIR) if (g[i] & DIR[k].bit) ab++;
                if (ab !== 1 || i === 0 || i === n * n - 1 || rnd() < 0.5) continue;
                var x = i % n, y = (i / n) | 0, fech = [];
                nomes.forEach(function (nm) {
                    var dd = DIR[nm], xx = x + dd.dx, yy = y + dd.dy;
                    if (xx >= 0 && yy >= 0 && xx < n && yy < n && !(g[i] & dd.bit)) fech.push(nm);
                });
                if (!fech.length) continue;
                var e = DIR[fech[(rnd() * fech.length) | 0]];
                g[i] |= e.bit; g[(y + e.dy) * n + x + e.dx] |= e.opp;
            }
        }
        return g;
    }
    function caminho(g, n, de, para) {     // BFS: lista de células de 'de' até 'para'
        var ant = new Array(n * n).fill(-1), fila = [de]; ant[de] = de;
        while (fila.length) {
            var c = fila.shift(); if (c === para) break;
            for (var nm in DIR) {
                var d = DIR[nm];
                if (!(g[c] & d.bit)) continue;
                var nc = ((c / n | 0) + d.dy) * n + (c % n) + d.dx;
                if (ant[nc] === -1) { ant[nc] = c; fila.push(nc); }
            }
        }
        if (ant[para] === -1) return [de];
        var r = [para]; while (r[0] !== de) r.unshift(ant[r[0]]);
        return r;
    }
    /* Trenzinho azul desenhado à mão (personagem original, sem marcas) */
    function desenharTrem(g, cx, cy, tam, lado) {
        g.save(); g.translate(cx, cy); g.scale(tam * lado, tam); g.lineJoin = 'round'; g.lineCap = 'round';
        function ret(x, y, w, h, r, cor) { g.fillStyle = cor; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); }
        function circ(x, y, r, cor) { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        circ(0.02, -0.46, 0.06, 'rgba(255,255,255,.95)'); circ(0.1, -0.52, 0.045, 'rgba(255,255,255,.85)');   // fumaça
        ret(0.04, -0.4, 0.14, 0.22, 0.03, '#34495e'); ret(0.01, -0.43, 0.2, 0.07, 0.03, '#2c3e50');            // chaminé
        ret(-0.46, -0.42, 0.32, 0.7, 0.05, '#2563b8');                                                         // cabine
        ret(-0.5, -0.46, 0.4, 0.08, 0.04, '#d62f2f');                                                          // teto
        ret(-0.4, -0.3, 0.2, 0.2, 0.04, '#e8f4ff');                                                            // janela
        ret(-0.2, -0.2, 0.62, 0.48, 0.12, '#3b8de0');                                                          // caldeira
        ret(-0.2, 0.18, 0.7, 0.1, 0.03, '#d62f2f');                                                            // faixa vermelha
        [-0.3, -0.05, 0.22].forEach(function (x, i) {                                                         // rodas
            circ(x, 0.32, i === 0 ? 0.14 : 0.115, '#2b3a4a'); circ(x, 0.32, 0.05, '#f1c40f');
        });
        circ(0.36, 0.0, 0.2, '#7fbcf2');                                                                       // rosto
        circ(0.3, -0.04, 0.045, '#fff'); circ(0.42, -0.04, 0.045, '#fff');
        circ(0.315, -0.04, 0.02, '#1b2733'); circ(0.435, -0.04, 0.02, '#1b2733');
        g.strokeStyle = '#1b2733'; g.lineWidth = 0.022; g.beginPath(); g.arc(0.36, 0.03, 0.08, 0.25, Math.PI - 0.25); g.stroke();
        g.restore();
    }

    var NIVEIS = [
        { id: 'mini', nome: 'Mini', n: 3 },
        { id: 'bem-facil', nome: 'Bem fácil', n: 4 },
        { id: 'facil', nome: 'Fácil', n: 5 },
        { id: 'medio', nome: 'Médio', n: 7 },
        { id: 'dificil', nome: 'Difícil', n: 10 },
        { id: 'muito-dificil', nome: 'Muito difícil', n: 14 }
    ];
    var raiz = typeof window !== 'undefined' ? window : globalThis;
    raiz.LabNucleo = { DIR: DIR, NIVEIS: NIVEIS, mulberry32: mulberry32, gerar: gerar, caminho: caminho, desenharTrem: desenharTrem };
})();
