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
    function desenharTrem(g, cx, cy, tam, lado, est) {
        est = est || {};
        var C = { cab: est.cab || '#2563b8', teto: est.teto || '#d62f2f', cald: est.cald || '#3b8de0', faixa: est.faixa || '#d62f2f', rosto: est.rosto || '#7fbcf2' };
        g.save(); g.translate(cx, cy); g.scale(tam * lado, tam); g.lineJoin = 'round'; g.lineCap = 'round';
        function forma(x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
        function ret(x, y, w, h, r, cor) { g.fillStyle = cor; forma(x, y, w, h, r); g.fill(); }
        function circ(x, y, r, cor) { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        function estrela(x, y, r, cor) {
            g.fillStyle = cor; g.beginPath();
            for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
            g.closePath(); g.fill();
        }
        function coracao(x, y, r, cor) {
            g.fillStyle = cor; g.beginPath();
            g.arc(x - r * 0.5, y - r * 0.2, r * 0.55, Math.PI, 0); g.arc(x + r * 0.5, y - r * 0.2, r * 0.55, Math.PI, 0);
            g.lineTo(x, y + r); g.closePath(); g.fill();
        }
        function padrao(x, y, w, h, r) {          // desenho especial por cima da cor do corpo
            if (!est.padrao) return;
            g.save(); forma(x, y, w, h, r); g.clip();
            var pc = est.pc || '#ffffff', i, j;
            if (est.padrao === 'arcoiris') {
                var cores = est.cores || ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];
                cores.forEach(function (cor, k) { g.fillStyle = cor; g.fillRect(x, y + k * h / cores.length, w, h / cores.length + 0.002); });
            } else if (est.padrao === 'coracoes') {
                for (i = 0; i < 6; i++) for (j = 0; j < 7; j++) coracao(x + 0.07 + i * 0.13 + (j % 2) * 0.065, y + 0.07 + j * 0.12, 0.03, pc);
            } else if (est.padrao === 'xadrez') {
                g.fillStyle = pc; for (i = 0; i < 12; i++) for (j = 0; j < 12; j++) if ((i + j) % 2) g.fillRect(x + i * 0.08, y + j * 0.08, 0.08, 0.08);
            } else if (est.padrao === 'pintas') {
                [[0.15, 0.2, 0.06], [0.5, 0.12, 0.045], [0.8, 0.3, 0.07], [0.3, 0.55, 0.05], [0.65, 0.65, 0.06], [0.1, 0.85, 0.05], [0.9, 0.85, 0.04], [0.45, 0.9, 0.035]]
                    .forEach(function (p) { circ(x + p[0] * w, y + p[1] * h, p[2], pc); });
            } else if (est.padrao === 'ondas' || est.padrao === 'zigue') {
                g.strokeStyle = pc; g.lineWidth = 0.035;
                for (j = 0; j < 6; j++) {
                    g.beginPath();
                    for (i = 0; i <= 24; i++) {
                        var xx = x + i * 0.05, yy = y + 0.08 + j * 0.13 + (est.padrao === 'ondas' ? Math.sin(i * 1.2) * 0.025 : (i % 2 ? 0.03 : -0.03));
                        if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy);
                    }
                    g.stroke();
                }
            } else if (est.padrao === 'bolinhas') {
                for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) circ(x + 0.06 + i * 0.12 + (j % 2) * 0.06, y + 0.06 + j * 0.11, 0.028, pc);
            } else if (est.padrao === 'listras') {
                g.fillStyle = pc; for (i = 0; i < 10; i++) g.fillRect(x + 0.04 + i * 0.12, y, 0.05, h);
            } else if (est.padrao === 'estrelas') {
                [[0.18, 0.2], [0.55, 0.15], [0.35, 0.5], [0.75, 0.45], [0.1, 0.75], [0.6, 0.8]].forEach(function (p) { estrela(x + p[0] * w, y + p[1] * h, 0.045, pc); });
            }
            g.restore();
        }
        circ(0.02, -0.46, 0.06, 'rgba(255,255,255,.95)'); circ(0.1, -0.52, 0.045, 'rgba(255,255,255,.85)');   // fumaça
        ret(0.04, -0.4, 0.14, 0.22, 0.03, '#34495e'); ret(0.01, -0.43, 0.2, 0.07, 0.03, '#2c3e50');            // chaminé
        ret(-0.46, -0.42, 0.32, 0.7, 0.05, C.cab); padrao(-0.46, -0.42, 0.32, 0.7, 0.05);                      // cabine
        ret(-0.5, -0.46, 0.4, 0.08, 0.04, C.teto);                                                             // teto
        ret(-0.4, -0.3, 0.2, 0.2, 0.04, '#e8f4ff');                                                            // janela
        ret(-0.2, -0.2, 0.62, 0.48, 0.12, C.cald); padrao(-0.2, -0.2, 0.62, 0.48, 0.12);                       // caldeira
        ret(-0.2, 0.18, 0.7, 0.1, 0.03, C.faixa);                                                              // faixa
        [-0.3, -0.05, 0.22].forEach(function (x, i) {                                                         // rodas
            circ(x, 0.32, i === 0 ? 0.14 : 0.115, '#2b3a4a'); circ(x, 0.32, 0.05, '#f1c40f');
        });
        circ(0.36, 0.0, 0.2, C.rosto);                                                                         // rosto
        circ(0.3, -0.04, 0.045, '#fff'); circ(0.42, -0.04, 0.045, '#fff');
        circ(0.315, -0.04, 0.02, '#1b2733'); circ(0.435, -0.04, 0.02, '#1b2733');
        g.strokeStyle = '#1b2733'; g.lineWidth = 0.022; g.beginPath(); g.arc(0.36, 0.03, 0.08, 0.25, Math.PI - 0.25); g.stroke();
        g.restore();
    }

    /* Coleção de trenzinhos originais (prêmios do álbum). */
    var TRENS = [
        { id: 'arcoiris', nome: 'Trenzinho arco-íris', est: { padrao: 'arcoiris', teto: '#8e24aa', faixa: '#ffffff', rosto: '#d7f0ff' } },
        { id: 'vermelho', nome: 'Trenzinho vermelho', est: { cab: '#b71c1c', cald: '#e53935', teto: '#37474f', faixa: '#ffca28', rosto: '#ffcdd2' } },
        { id: 'bolinhas', nome: 'Trenzinho de bolinhas', est: { cab: '#1565c0', cald: '#42a5f5', padrao: 'bolinhas', pc: '#ffffff' } },
        { id: 'verde', nome: 'Trenzinho verde', est: { cab: '#1b5e20', cald: '#43a047', teto: '#f9a825', faixa: '#e53935', rosto: '#c8e6c9' } },
        { id: 'noite', nome: 'Trenzinho da noite', est: { cab: '#1a237e', cald: '#283593', teto: '#ffd54f', faixa: '#ffd54f', rosto: '#c5cae9', padrao: 'estrelas', pc: '#ffd54f' } },
        { id: 'amarelo', nome: 'Trenzinho amarelo', est: { cab: '#f9a825', cald: '#fdd835', teto: '#1565c0', faixa: '#1565c0', rosto: '#fff9c4' } },
        { id: 'listrado', nome: 'Trenzinho listrado', est: { cab: '#00695c', cald: '#26a69a', padrao: 'listras', pc: '#b2dfdb', teto: '#ff7043', faixa: '#ff7043', rosto: '#e0f2f1' } },
        { id: 'roxo', nome: 'Trenzinho roxo', est: { cab: '#4a148c', cald: '#8e24aa', teto: '#f06292', faixa: '#f06292', rosto: '#e1bee7' } },
        { id: 'melancia', nome: 'Trenzinho melancia', est: { cab: '#2e7d32', cald: '#f48fb1', teto: '#1b5e20', faixa: '#2e7d32', rosto: '#fce4ec', padrao: 'bolinhas', pc: '#212121' } },
        { id: 'laranja', nome: 'Trenzinho laranja', est: { cab: '#e65100', cald: '#fb8c00', teto: '#3949ab', faixa: '#3949ab', rosto: '#ffe0b2' } },
        { id: 'dourado', nome: 'Trenzinho dourado', est: { cab: '#b8860b', cald: '#fbc02d', teto: '#6d4c41', faixa: '#6d4c41', rosto: '#fff8e1', padrao: 'estrelas', pc: '#fffde7' } },
        { id: 'rosa', nome: 'Trenzinho rosa', est: { cab: '#ad1457', cald: '#f06292', teto: '#7b1fa2', faixa: '#ffffff', rosto: '#fce4ec' } },
        { id: 'mar', nome: 'Trenzinho do mar', est: { cab: '#01579b', cald: '#0288d1', padrao: 'listras', pc: '#81d4fa', teto: '#ffffff', faixa: '#ffffff', rosto: '#e1f5fe' } },
        { id: 'bombeiro', nome: 'Trenzinho bombeiro', est: { cab: '#c62828', cald: '#e53935', teto: '#ffffff', faixa: '#ffffff', rosto: '#ffebee' } },
        { id: 'chocolate', nome: 'Trenzinho chocolate', est: { cab: '#4e342e', cald: '#795548', teto: '#f8bbd0', faixa: '#f8bbd0', rosto: '#d7ccc8', padrao: 'bolinhas', pc: '#f8bbd0' } },
        { id: 'prateado', nome: 'Trenzinho prateado', est: { cab: '#607d8b', cald: '#b0bec5', teto: '#37474f', faixa: '#1e88e5', rosto: '#eceff1' } },
        { id: 'natal', nome: 'Trenzinho de Natal', est: { cab: '#1b5e20', cald: '#c62828', teto: '#ffffff', faixa: '#1b5e20', rosto: '#ffebee', padrao: 'estrelas', pc: '#ffffff' } },
        { id: 'limao', nome: 'Trenzinho limão', est: { cab: '#827717', cald: '#cddc39', teto: '#33691e', faixa: '#33691e', rosto: '#f9fbe7' } },
        { id: 'ceu', nome: 'Trenzinho do céu', est: { cab: '#0288d1', cald: '#81d4fa', teto: '#ffffff', faixa: '#ffffff', rosto: '#ffffff', padrao: 'bolinhas', pc: '#ffffff' } },
        { id: 'turquesa', nome: 'Trenzinho turquesa', est: { cab: '#00838f', cald: '#26c6da', teto: '#ff7043', faixa: '#ff7043', rosto: '#e0f7fa' } },
        { id: 'coracoes', nome: 'Trenzinho dos corações', est: { cab: '#c2185b', cald: '#f8bbd0', teto: '#c2185b', faixa: '#c2185b', rosto: '#fce4ec', padrao: 'coracoes', pc: '#e91e63' } },
        { id: 'xadrez', nome: 'Trenzinho de corrida', est: { cab: '#212121', cald: '#fafafa', teto: '#e53935', faixa: '#e53935', rosto: '#ffebee', padrao: 'xadrez', pc: '#212121' } },
        { id: 'dino', nome: 'Trenzinho dinossauro', est: { cab: '#2e7d32', cald: '#66bb6a', teto: '#f9a825', faixa: '#f9a825', rosto: '#dcedc8', padrao: 'pintas', pc: '#1b5e20' } },
        { id: 'ondas', nome: 'Trenzinho das ondas', est: { cab: '#0d47a1', cald: '#29b6f6', teto: '#ffffff', faixa: '#ffeb3b', rosto: '#e1f5fe', padrao: 'ondas', pc: '#ffffff' } },
        { id: 'relampago', nome: 'Trenzinho relâmpago', est: { cab: '#f57f17', cald: '#ffeb3b', teto: '#263238', faixa: '#263238', rosto: '#fffde7', padrao: 'zigue', pc: '#ff6f00' } },
        { id: 'joaninha', nome: 'Trenzinho joaninha', est: { cab: '#b71c1c', cald: '#e53935', teto: '#212121', faixa: '#212121', rosto: '#ffcdd2', padrao: 'pintas', pc: '#212121' } },
        { id: 'pastel', nome: 'Trenzinho arco-íris pastel', est: { padrao: 'arcoiris', cores: ['#ffb3ba', '#ffdfba', '#ffffba', '#baffc9', '#bae1ff', '#d7baff'], teto: '#b39ddb', faixa: '#ffffff', rosto: '#ffffff' } },
        { id: 'zebra', nome: 'Trenzinho zebra', est: { cab: '#212121', cald: '#fafafa', teto: '#ff7043', faixa: '#ff7043', rosto: '#eeeeee', padrao: 'listras', pc: '#212121' } },
        { id: 'vulcao', nome: 'Trenzinho vulcão', est: { cab: '#3e2723', cald: '#5d4037', teto: '#ff5722', faixa: '#ff9800', rosto: '#ffccbc', padrao: 'pintas', pc: '#ff7043' } },
        { id: 'arcoiris-noite', nome: 'Trenzinho arco-íris da noite', est: { padrao: 'arcoiris', cores: ['#3949ab', '#5e35b1', '#8e24aa', '#d81b60', '#1e88e5', '#00897b'], teto: '#ffd54f', faixa: '#ffd54f', rosto: '#e8eaf6' } },
        /* Segunda coleção (álbum "Trenzinhos 2"): chega depois dos 30 primeiros. */
        { id: 'sorvete', nome: 'Trenzinho sorvete', est: { cab: '#6d4c41', cald: '#f8bbd0', teto: '#8d6e63', faixa: '#fff59d', rosto: '#fff3e0', padrao: 'bolinhas', pc: '#ffffff' } },
        { id: 'abelha', nome: 'Trenzinho abelha', est: { cab: '#212121', cald: '#fdd835', teto: '#212121', faixa: '#212121', rosto: '#fffde7', padrao: 'listras', pc: '#212121' } },
        { id: 'oceano', nome: 'Trenzinho oceano', est: { cab: '#004d40', cald: '#00acc1', teto: '#e0f7fa', faixa: '#e0f7fa', rosto: '#e0f7fa', padrao: 'ondas', pc: '#b2ebf2' } },
        { id: 'flores', nome: 'Trenzinho jardim', est: { cab: '#558b2f', cald: '#f48fb1', teto: '#fff176', faixa: '#fff176', rosto: '#fce4ec', padrao: 'bolinhas', pc: '#fff176' } },
        { id: 'galaxia', nome: 'Trenzinho galáxia', est: { cab: '#12005e', cald: '#311b92', teto: '#b388ff', faixa: '#b388ff', rosto: '#d1c4e9', padrao: 'estrelas', pc: '#ffffff' } },
        { id: 'laranjada', nome: 'Trenzinho laranjada', est: { cab: '#ef6c00', cald: '#ffb74d', teto: '#2e7d32', faixa: '#2e7d32', rosto: '#fff3e0', padrao: 'listras', pc: '#ffe0b2' } },
        { id: 'azulejo', nome: 'Trenzinho azulejo', est: { cab: '#0d47a1', cald: '#ffffff', teto: '#1565c0', faixa: '#1565c0', rosto: '#e3f2fd', padrao: 'xadrez', pc: '#90caf9' } },
        { id: 'menta', nome: 'Trenzinho menta', est: { cab: '#00897b', cald: '#a5d6a7', teto: '#ffffff', faixa: '#ffffff', rosto: '#e8f5e9' } },
        { id: 'uva', nome: 'Trenzinho uva', est: { cab: '#4a148c', cald: '#7b1fa2', teto: '#c5e1a5', faixa: '#c5e1a5', rosto: '#f3e5f5', padrao: 'bolinhas', pc: '#ce93d8' } },
        { id: 'raio-sol', nome: 'Trenzinho raio de sol', est: { cab: '#ff6f00', cald: '#ffca28', teto: '#e65100', faixa: '#ffffff', rosto: '#fffde7', padrao: 'zigue', pc: '#ffffff' } },
        { id: 'algodao', nome: 'Trenzinho algodão-doce', est: { cab: '#ec407a', cald: '#80deea', teto: '#f8bbd0', faixa: '#f8bbd0', rosto: '#ffffff', padrao: 'listras', pc: '#f8bbd0' } },
        { id: 'floresta', nome: 'Trenzinho da floresta', est: { cab: '#33691e', cald: '#689f38', teto: '#5d4037', faixa: '#5d4037', rosto: '#f1f8e9', padrao: 'pintas', pc: '#33691e' } },
        { id: 'neve', nome: 'Trenzinho da neve', est: { cab: '#455a64', cald: '#eceff1', teto: '#1e88e5', faixa: '#1e88e5', rosto: '#ffffff', padrao: 'estrelas', pc: '#90caf9' } },
        { id: 'cereja', nome: 'Trenzinho cereja', est: { cab: '#880e4f', cald: '#d81b60', teto: '#2e7d32', faixa: '#2e7d32', rosto: '#fce4ec', padrao: 'coracoes', pc: '#f8bbd0' } },
        { id: 'tigre', nome: 'Trenzinho tigre', est: { cab: '#e65100', cald: '#ff9800', teto: '#212121', faixa: '#212121', rosto: '#fff3e0', padrao: 'zigue', pc: '#212121' } },
        { id: 'festa', nome: 'Trenzinho de festa', est: { padrao: 'arcoiris', cores: ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc', '#ec407a', '#26c6da'], teto: '#ffffff', faixa: '#ffeb3b', rosto: '#ffffff' } },
        /* Terceira e quarta coleções (álbuns Trenzinhos 3 e 4): doces, tempo e lugares. */
        { id: 'n-morango', nome: 'Trenzinho morango', est: { cab: '#b71c1c', cald: '#ef5350', teto: '#2e7d32', faixa: '#2e7d32', rosto: '#ffebee', padrao: 'pintas', pc: '#fff59d' } },
        { id: 'n-baunilha', nome: 'Trenzinho baunilha', est: { cab: '#d7a86e', cald: '#fff8e1', teto: '#8d6e63', faixa: '#8d6e63', rosto: '#fffde7' } },
        { id: 'n-mirtilo', nome: 'Trenzinho mirtilo', est: { cab: '#1a237e', cald: '#3f51b5', teto: '#c5cae9', faixa: '#c5cae9', rosto: '#e8eaf6', padrao: 'bolinhas', pc: '#7986cb' } },
        { id: 'n-pessego', nome: 'Trenzinho pêssego', est: { cab: '#e64a19', cald: '#ffab91', teto: '#2e7d32', faixa: '#fff3e0', rosto: '#fbe9e7' } },
        { id: 'n-lavanda', nome: 'Trenzinho lavanda', est: { cab: '#6a1b9a', cald: '#ce93d8', teto: '#fff176', faixa: '#fff176', rosto: '#f3e5f5', padrao: 'listras', pc: '#e1bee7' } },
        { id: 'n-hortela', nome: 'Trenzinho hortelã', est: { cab: '#00695c', cald: '#80cbc4', teto: '#fafafa', faixa: '#fafafa', rosto: '#e0f2f1', padrao: 'ondas', pc: '#e0f2f1' } },
        { id: 'n-caramelo', nome: 'Trenzinho caramelo', est: { cab: '#795548', cald: '#ffb74d', teto: '#4e342e', faixa: '#4e342e', rosto: '#fff3e0', padrao: 'zigue', pc: '#a1887f' } },
        { id: 'n-framboesa', nome: 'Trenzinho framboesa', est: { cab: '#ad1457', cald: '#ec407a', teto: '#fce4ec', faixa: '#fce4ec', rosto: '#fce4ec', padrao: 'pintas', pc: '#880e4f' } },
        { id: 'n-banana', nome: 'Trenzinho banana', est: { cab: '#fbc02d', cald: '#fff176', teto: '#6d4c41', faixa: '#6d4c41', rosto: '#fffde7', padrao: 'listras', pc: '#ffe082' } },
        { id: 'n-coco', nome: 'Trenzinho coco', est: { cab: '#5d4037', cald: '#fafafa', teto: '#8d6e63', faixa: '#8d6e63', rosto: '#efebe9', padrao: 'bolinhas', pc: '#d7ccc8' } },
        { id: 'n-abobora', nome: 'Trenzinho abóbora', est: { cab: '#e65100', cald: '#ff9800', teto: '#33691e', faixa: '#33691e', rosto: '#fff3e0', padrao: 'estrelas', pc: '#fff3e0' } },
        { id: 'n-amora', nome: 'Trenzinho amora', est: { cab: '#311b92', cald: '#512da8', teto: '#e040fb', faixa: '#e040fb', rosto: '#ede7f6', padrao: 'pintas', pc: '#b388ff' } },
        { id: 'n-limonada', nome: 'Trenzinho limonada', est: { cab: '#9e9d24', cald: '#f0f4c3', teto: '#fdd835', faixa: '#fdd835', rosto: '#fffde7', padrao: 'ondas', pc: '#dce775' } },
        { id: 'n-gelatina', nome: 'Trenzinho gelatina', est: { cab: '#c2185b', cald: '#f48fb1', teto: '#ffffff', faixa: '#ffffff', rosto: '#fce4ec', padrao: 'bolinhas', pc: '#ffffff' } },
        { id: 'n-canela', nome: 'Trenzinho canela', est: { cab: '#6d4c41', cald: '#bcaaa4', teto: '#3e2723', faixa: '#3e2723', rosto: '#efebe9', padrao: 'listras', pc: '#8d6e63' } },
        { id: 'n-picole', nome: 'Trenzinho picolé', est: { cab: '#00acc1', cald: '#f06292', teto: '#fff59d', faixa: '#fff59d', rosto: '#ffffff', padrao: 'listras', pc: '#ffffff' } },
        { id: 'n-lua', nome: 'Trenzinho lua', est: { cab: '#263238', cald: '#cfd8dc', teto: '#fff176', faixa: '#fff176', rosto: '#eceff1', padrao: 'estrelas', pc: '#fff176' } },
        { id: 'n-sol', nome: 'Trenzinho sol', est: { cab: '#ef6c00', cald: '#ffd54f', teto: '#d84315', faixa: '#d84315', rosto: '#fff8e1', padrao: 'zigue', pc: '#ff8f00' } },
        { id: 'n-chuva', nome: 'Trenzinho chuva', est: { cab: '#37474f', cald: '#78909c', teto: '#4fc3f7', faixa: '#4fc3f7', rosto: '#eceff1', padrao: 'listras', pc: '#b0bec5' } },
        { id: 'n-nuvem', nome: 'Trenzinho nuvem', est: { cab: '#546e7a', cald: '#ffffff', teto: '#90caf9', faixa: '#90caf9', rosto: '#ffffff', padrao: 'bolinhas', pc: '#e3f2fd' } },
        { id: 'n-vento', nome: 'Trenzinho vento', est: { cab: '#0277bd', cald: '#b3e5fc', teto: '#ffffff', faixa: '#ffffff', rosto: '#e1f5fe', padrao: 'ondas', pc: '#ffffff' } },
        { id: 'n-trovao', nome: 'Trenzinho trovão', est: { cab: '#4a148c', cald: '#7e57c2', teto: '#ffee58', faixa: '#ffee58', rosto: '#ede7f6', padrao: 'zigue', pc: '#ffee58' } },
        { id: 'n-aurora', nome: 'Trenzinho aurora', est: { cab: '#004d40', cald: '#1de9b6', teto: '#7c4dff', faixa: '#7c4dff', rosto: '#e0f2f1', padrao: 'ondas', pc: '#b388ff' } },
        { id: 'n-deserto', nome: 'Trenzinho deserto', est: { cab: '#bf360c', cald: '#ffcc80', teto: '#795548', faixa: '#795548', rosto: '#fff3e0', padrao: 'pintas', pc: '#e65100' } },
        { id: 'n-montanha', nome: 'Trenzinho montanha', est: { cab: '#37474f', cald: '#90a4ae', teto: '#fafafa', faixa: '#fafafa', rosto: '#eceff1', padrao: 'zigue', pc: '#eceff1' } },
        { id: 'n-praia', nome: 'Trenzinho praia', est: { cab: '#0288d1', cald: '#ffe082', teto: '#ff7043', faixa: '#ff7043', rosto: '#fff8e1', padrao: 'ondas', pc: '#4fc3f7' } },
        { id: 'n-campo', nome: 'Trenzinho campo', est: { cab: '#2e7d32', cald: '#aed581', teto: '#fdd835', faixa: '#fdd835', rosto: '#f1f8e9', padrao: 'pintas', pc: '#fdd835' } },
        { id: 'n-cidade', nome: 'Trenzinho cidade', est: { cab: '#37474f', cald: '#546e7a', teto: '#ffca28', faixa: '#ffca28', rosto: '#eceff1', padrao: 'xadrez', pc: '#ffca28' } },
        { id: 'n-circo', nome: 'Trenzinho circo', est: { cab: '#c62828', cald: '#ffffff', teto: '#1565c0', faixa: '#fdd835', rosto: '#ffebee', padrao: 'listras', pc: '#c62828' } },
        { id: 'n-fogos', nome: 'Trenzinho fogos', est: { cab: '#1a237e', cald: '#283593', teto: '#ff4081', faixa: '#ffea00', rosto: '#e8eaf6', padrao: 'estrelas', pc: '#ff4081' } },
        { id: 'n-rainha', nome: 'Trenzinho rainha', est: { cab: '#6a1b9a', cald: '#e1bee7', teto: '#ffd54f', faixa: '#ffd54f', rosto: '#f3e5f5', padrao: 'coracoes', pc: '#ab47bc' } },
        { id: 'n-pirata', nome: 'Trenzinho pirata', est: { cab: '#212121', cald: '#5d4037', teto: '#e53935', faixa: '#fdd835', rosto: '#efebe9', padrao: 'xadrez', pc: '#fafafa' } }
    ];

    /* Ursos aventureiros: personagens originais (desenho próprio, sem marcas de outros jogos). */
    /* pose (opcional, para animar): { passo: -1..1, bracos: 'cima' | 'tchau', aceno: -1..1, olhos: 'fechados', boca: 'aberta' } */
    function desenharUrso(g, cx, cy, tam, lado, est, pose) {
        est = est || {}; pose = pose || {};
        var ps = +pose.passo || 0;
        var pelo = est.pelo || '#8d5a3b', foc = est.foc || '#e2c29f', orelha = est.orelha || '#c98b6b', escuro = '#2b1d14';
        g.save(); g.translate(cx, cy); g.scale(tam * (lado || 1), tam); g.lineJoin = 'round'; g.lineCap = 'round';
        var contorno = est.contorno || null;   // ursos claros ganham uma linha suave para não sumir no fundo branco
        function linha(cor) { if (contorno && (cor === pelo)) { g.strokeStyle = contorno; g.lineWidth = 0.02; g.stroke(); } }
        function circ(x, y, r, cor) { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); linha(cor); }
        function elip(x, y, rx, ry, cor) { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); linha(cor); }
        function poli(pts, cor) { g.fillStyle = cor; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); }
        function estrela(x, y, r, cor) { var pts = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } poli(pts, cor); }
        var acc = est.acc || '';
        // capacete de astronauta fica atrás de tudo (bolha)
        if (acc === 'astronauta') { circ(0, -0.15, 0.39, 'rgba(180,220,255,.35)'); }
        // corpo
        elip(-0.27 + 0.05 * ps, 0.4 - 0.06 * Math.max(0, ps), 0.11, 0.07, pelo); elip(0.27 + 0.05 * ps, 0.4 - 0.06 * Math.max(0, -ps), 0.11, 0.07, pelo);   // pés
        var roupa = acc === 'astronauta' ? '#eceff1' : pelo;
        elip(0, 0.24, 0.27, 0.22, roupa);                                                                // barriga
        if (acc !== 'astronauta') elip(0, 0.27, 0.16, 0.14, foc); else { circ(0, 0.24, 0.07, '#e53935'); circ(0, 0.24, 0.035, '#ffeb3b'); }
        function braco(x, y, ang) { g.save(); g.translate(x, y); g.rotate(ang); elip(0, 0.08, 0.08, 0.12, roupa); g.restore(); }
        if (pose.bracos === 'cima') { braco(-0.3, 0.06, 2.4); braco(0.3, 0.06, -2.4); }                  // braços
        else if (pose.bracos === 'tchau') { braco(-0.28, 0.1, 0.05); braco(0.3, 0.06, -2.6 + 0.35 * (+pose.aceno || 0)); }
        else { braco(-0.28, 0.1 + 0.03 * ps, 0.12 * ps); braco(0.28, 0.1 - 0.03 * ps, 0.12 * ps); }
        if (acc === 'explorador') {                                                                      // alças da mochila
            g.strokeStyle = '#5d4037'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(-0.16, 0.06); g.lineTo(-0.14, 0.38); g.moveTo(0.16, 0.06); g.lineTo(0.14, 0.38); g.stroke();
        }
        // orelhas
        circ(-0.25, -0.36, 0.12, est.manchas ? '#222' : pelo); circ(0.25, -0.36, 0.12, est.manchas ? '#222' : pelo);
        circ(-0.25, -0.36, 0.065, est.manchas ? '#444' : orelha); circ(0.25, -0.36, 0.065, est.manchas ? '#444' : orelha);
        // cabeça
        circ(0, -0.14, 0.3, pelo);
        if (est.manchas) { elip(-0.11, -0.17, 0.075, 0.09, '#222'); elip(0.11, -0.17, 0.075, 0.09, '#222'); }
        elip(0, -0.04, 0.14, 0.105, foc);                                                                 // focinho
        if (pose.olhos === 'fechados') {
            g.strokeStyle = est.manchas ? '#fff' : escuro; g.lineWidth = 0.022;
            g.beginPath(); g.arc(-0.11, -0.18, 0.035, 0.3, Math.PI - 0.3); g.stroke(); g.beginPath(); g.arc(0.11, -0.18, 0.035, 0.3, Math.PI - 0.3); g.stroke();
        } else {
            circ(-0.11, -0.17, 0.038, est.manchas ? '#fff' : escuro); circ(0.11, -0.17, 0.038, est.manchas ? '#fff' : escuro);
            circ(-0.11, -0.17, 0.02, escuro); circ(0.11, -0.17, 0.02, escuro);
            circ(-0.1, -0.185, 0.012, '#fff'); circ(0.12, -0.185, 0.012, '#fff');
        }
        elip(0, -0.08, 0.055, 0.038, escuro);                                                             // nariz
        g.strokeStyle = escuro; g.lineWidth = 0.02; g.beginPath(); g.moveTo(0, -0.045); g.lineTo(0, -0.02); g.stroke();   // sorriso
        if (pose.boca === 'aberta') { g.fillStyle = '#8e2b2b'; g.beginPath(); g.arc(0, -0.035, 0.055, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = '#ff8a80'; g.beginPath(); g.ellipse(0, 0.0, 0.03, 0.014, 0, 0, 7); g.fill(); }
        else { g.beginPath(); g.arc(0, -0.05, 0.06, 0.35, Math.PI - 0.35); g.stroke(); }
        circ(-0.2, -0.06, 0.04, 'rgba(255,120,140,.45)'); circ(0.2, -0.06, 0.04, 'rgba(255,120,140,.45)'); // bochechas
        // acessórios
        var c = est.cor || '#e53935';
        if (acc === 'explorador') {
            elip(0, -0.38, 0.34, 0.07, '#7c8a3c'); poli([[-0.19, -0.39], [-0.15, -0.56], [0.15, -0.56], [0.19, -0.39]], '#8f9e47');
            g.fillStyle = '#5d4037'; g.fillRect(-0.18, -0.45, 0.36, 0.05);
        } else if (acc === 'aviador') {
            g.fillStyle = '#795548'; g.beginPath(); g.arc(0, -0.3, 0.27, Math.PI, 0); g.closePath(); g.fill();
            elip(-0.28, -0.22, 0.06, 0.1, '#795548'); elip(0.28, -0.22, 0.06, 0.1, '#795548');
            g.fillStyle = '#5d4037'; g.fillRect(-0.27, -0.34, 0.54, 0.04);
            circ(-0.1, -0.36, 0.07, '#5d4037'); circ(0.1, -0.36, 0.07, '#5d4037'); circ(-0.1, -0.36, 0.05, '#81d4fa'); circ(0.1, -0.36, 0.05, '#81d4fa');
        } else if (acc === 'cachecol') {
            g.fillStyle = c; g.beginPath(); g.ellipse(0, 0.15, 0.24, 0.055, 0, 0, 7); g.fill();
            g.fillRect(0.08, 0.15, 0.09, 0.17); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0.08, 0.25, 0.09, 0.03);
        } else if (acc === 'faixa') {
            g.fillStyle = c; g.fillRect(-0.29, -0.33, 0.58, 0.07); poli([[0.26, -0.31], [0.42, -0.4], [0.4, -0.27]], c); poli([[0.26, -0.29], [0.44, -0.22], [0.36, -0.16]], c);
        } else if (acc === 'bombeiro') {
            g.fillStyle = '#d32f2f'; g.beginPath(); g.arc(0, -0.3, 0.28, Math.PI, 0); g.closePath(); g.fill();
            elip(0, -0.3, 0.38, 0.05, '#b71c1c'); circ(0, -0.46, 0.07, '#ffca28'); estrela(0, -0.46, 0.045, '#d32f2f');
        } else if (acc === 'astronauta') {
            g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 0.035; g.beginPath(); g.arc(0, -0.15, 0.39, 0, 7); g.stroke();
            g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.03; g.beginPath(); g.arc(0, -0.15, 0.31, -2.4, -1.9); g.stroke();
        } else if (acc === 'mago') {
            poli([[-0.3, -0.33], [0.3, -0.33], [0.06, -0.78]], '#5e35b1'); elip(0, -0.33, 0.33, 0.05, '#4527a0');
            estrela(-0.04, -0.5, 0.05, '#ffd54f'); estrela(0.09, -0.4, 0.035, '#ffd54f'); circ(0.06, -0.78, 0.035, '#ffd54f');
        } else if (acc === 'rei') {
            poli([[-0.2, -0.36], [-0.2, -0.52], [-0.1, -0.43], [0, -0.56], [0.1, -0.43], [0.2, -0.52], [0.2, -0.36]], '#fbc02d');
            circ(0, -0.42, 0.03, '#e53935'); circ(-0.12, -0.4, 0.022, '#1e88e5'); circ(0.12, -0.4, 0.022, '#43a047');
        } else if (acc === 'marinheiro') {
            elip(0, -0.37, 0.27, 0.07, '#ffffff'); g.fillStyle = '#1565c0'; g.fillRect(-0.24, -0.4, 0.48, 0.04);
            poli([[-0.14, 0.04], [0.14, 0.04], [0, 0.16]], '#1565c0'); circ(0, 0.06, 0.03, '#e53935');
        }
        g.restore();
    }
    /* Desenha o personagem que ele escolheu (urso ou trenzinho); outros personagens viram o trenzinho azul. */
    function desenharPersonagem(g, cx, cy, tam, lado, avatar) {
        avatar = String(avatar || 'trem-azul');
        var id = avatar.slice(5), x;
        if (avatar.indexOf('urso:') === 0 && (x = URSOS.filter(function (u) { return u.id === id; })[0])) return desenharUrso(g, cx, cy, tam, lado, x.est);
        x = avatar.indexOf('trem:') === 0 ? TRENS.filter(function (t) { return t.id === id; })[0] : null;
        desenharTrem(g, cx, cy, tam, lado, x ? x.est : null);
    }
    /* "o trem" / "o urso" / "a ursa", conforme o personagem escolhido (para as frases) */
    function quem(avatar) {
        avatar = String(avatar || ''); if (avatar.indexOf('urso:') !== 0) return 'o trem';
        return avatar === 'urso:aviadora' ? 'a ursa' : 'o urso';
    }
    var URSOS = [
        { id: 'explorador', nome: 'Urso Explorador', est: { acc: 'explorador' } },
        { id: 'aviadora', nome: 'Ursa Aviadora', est: { pelo: '#c68642', foc: '#f1d9b5', orelha: '#e0a878', acc: 'aviador' } },
        { id: 'polar', nome: 'Urso Polar', est: { pelo: '#f2f4f7', foc: '#ffffff', orelha: '#d5dbe3', acc: 'cachecol', cor: '#1e88e5', contorno: '#b8c4d2' } },
        { id: 'panda', nome: 'Panda do Bambu', est: { pelo: '#fafafa', foc: '#ffffff', manchas: true, acc: 'faixa', cor: '#43a047', contorno: '#b8c4d2' } },
        { id: 'bombeiro', nome: 'Urso Bombeiro', est: { pelo: '#6d4c41', foc: '#d7b899', orelha: '#a1887f', acc: 'bombeiro' } },
        { id: 'astronauta', nome: 'Urso Astronauta', est: { pelo: '#a1785a', foc: '#ecd3b8', orelha: '#c49a7c', acc: 'astronauta' } },
        { id: 'mago', nome: 'Urso Mago', est: { pelo: '#9c5b34', foc: '#f0cfa8', acc: 'mago' } },
        { id: 'rei', nome: 'Urso Rei', est: { pelo: '#b07a45', foc: '#f3dcb8', acc: 'rei' } },
        { id: 'marinheiro', nome: 'Urso Marinheiro', est: { pelo: '#7b5a44', foc: '#e8cfb0', acc: 'marinheiro' } }
    ];

    var NIVEIS = [
        { id: 'mini', nome: 'Mini', n: 3 },
        { id: 'bem-facil', nome: 'Bem fácil', n: 4 },
        { id: 'facil', nome: 'Fácil', n: 5 },
        { id: 'medio', nome: 'Médio', n: 7 },
        { id: 'dificil', nome: 'Difícil', n: 10 },
        { id: 'muito-dificil', nome: 'Muito difícil', n: 14 }
    ];
    /* Volumes (iguais em todas as telas). Guardados no labirinto-v1:
       volSom 0–10 (5 = normal, 10 = o dobro), volVoz 0–10 (narrador), volGravada 0–10 (vozes da família), velVoz (velocidade do narrador). */
    function cfgJogo() { var c = null; try { c = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {} return (c && typeof c === 'object') ? c : {}; }
    function nivelVol(v, padrao) { v = +v; return isFinite(v) && v >= 0 ? Math.min(10, v) : padrao; }
    function vol(tipo) {
        var c = cfgJogo();
        if (tipo === 'som') return nivelVol(c.volSom, 5) / 5;
        if (tipo === 'voz') return nivelVol(c.volVoz, 10) / 10;
        if (tipo === 'gravada') return c.silencio ? 0 : nivelVol(c.volGravada, 10) / 10;
        return 1;
    }
    function velocidade() { var v = +cfgJogo().velVoz; return v >= 0.5 && v <= 1.3 ? v : 0.85; }
    // Todo som de efeito (trem, plim, melodias) passa por um volume geral: troca o "destination" de cada AudioContext.
    var contextos = [];
    (function () {
        if (typeof window === 'undefined') return;
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC || AC.__lab) return;
        function LabAC(op) {
            var c = op ? new AC(op) : new AC();
            try {
                var mg = c.createGain(); mg.gain.value = vol('som'); mg.connect(c.destination);
                Object.defineProperty(c, 'destination', { value: mg, configurable: true });
                contextos.push(mg);
            } catch (e) {}
            return c;
        }
        LabAC.prototype = AC.prototype; LabAC.__lab = true;
        window.AudioContext = LabAC; if (window.webkitAudioContext) window.webkitAudioContext = LabAC;
    })();
    function atualizarVolume() { var v = vol('som'); contextos.forEach(function (g) { try { g.gain.value = v; } catch (e) {} }); }

    /* Voz falada igual em todas as telas: sem ler emojis, devagar e, se houver, com uma voz do Brasil. */
    var vozBR = null;
    function escolherVoz() {
        try {
            var vs = speechSynthesis.getVoices() || [], pt = vs.filter(function (v) { return /^pt[-_]BR/i.test(v.lang); });
            if (!pt.length) pt = vs.filter(function (v) { return /^pt/i.test(v.lang); });
            vozBR = pt.filter(function (v) { return v.localService; })[0] || pt[0] || null;
        } catch (e) {}
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
        escolherVoz();
        try { speechSynthesis.addEventListener('voiceschanged', escolherVoz); } catch (e) {}
        window.addEventListener('pagehide', function () { try { speechSynthesis.cancel(); } catch (e) {} });   // trocou de tela: para de falar
    }
    /* Janelas abertas (parabéns, álbum, pausa…): o Tab fica dentro da janela, sem escapar para o jogo que está atrás. */
    if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var abertas = document.querySelectorAll('.sobreposicao:not([hidden])'), d = abertas[abertas.length - 1];
        if (!d) return;
        var focaveis = Array.prototype.filter.call(d.querySelectorAll('button, a[href], input, select, textarea, summary'), function (el) { return !el.disabled && el.offsetParent !== null; });
        if (!focaveis.length) return;
        var primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1], atual = document.activeElement;
        if (!d.contains(atual)) { e.preventDefault(); primeiro.focus(); }
        else if (e.shiftKey && atual === primeiro) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && atual === ultimo) { e.preventDefault(); primeiro.focus(); }
    });
    function dizer(txt) {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;
        try {
            var limpo = String(txt).replace(/[^\p{L}\p{N}\s.,!?…:;'"()-]/gu, ' ').replace(/\s+/g, ' ').trim();
            if (!limpo) return;
            speechSynthesis.cancel();
            var v = vol('voz'); if (v <= 0) return;
            var u = new SpeechSynthesisUtterance(limpo); u.lang = 'pt-BR'; u.rate = velocidade(); u.volume = v;
            if (vozBR) u.voice = vozBR;
            speechSynthesis.speak(u);
        } catch (e) {}
    }
    /* Prêmio de qualquer atividade: 1 estrela e o próximo item do álbum (mesmo progresso dos labirintos). */
    function ganharPremio() {
        try {
            var s = JSON.parse(localStorage.getItem('labirinto-v1') || '{}');
            if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
            s.estrelas = (+s.estrelas || 0) + 1;
            if (typeof s.inicioUrsos !== 'number') s.inicioUrsos = +s.concluidos || 0;
            if (typeof s.inicioNovos !== 'number') s.inicioNovos = +s.concluidos || 0;
            if (typeof s.inicioTrens !== 'number') s.inicioTrens = +s.concluidos || 0;
            if (typeof s.inicioTemas !== 'number') s.inicioTemas = +s.concluidos || 0;
            s.concluidos = (+s.concluidos || 0) + 1;
            localStorage.setItem('labirinto-v1', JSON.stringify(s));
            return { estrelas: s.estrelas };
        } catch (e) { return null; }
    }
    function textoPremio(r) { return r ? ' Ganhou uma estrela ⭐ e figurinha nova no álbum! 🆕' : ''; }
    var raiz = typeof window !== 'undefined' ? window : globalThis;
    raiz.LabNucleo = { TRENS: TRENS, DIR: DIR, NIVEIS: NIVEIS, mulberry32: mulberry32, gerar: gerar, caminho: caminho, desenharTrem: desenharTrem, URSOS: URSOS, desenharUrso: desenharUrso, desenharPersonagem: desenharPersonagem, quem: quem, dizer: dizer, ganharPremio: ganharPremio, textoPremio: textoPremio, vol: vol, atualizarVolume: atualizarVolume };
})();
