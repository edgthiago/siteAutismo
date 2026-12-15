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
        { id: 'arcoiris-noite', nome: 'Trenzinho arco-íris da noite', est: { padrao: 'arcoiris', cores: ['#3949ab', '#5e35b1', '#8e24aa', '#d81b60', '#1e88e5', '#00897b'], teto: '#ffd54f', faixa: '#ffd54f', rosto: '#e8eaf6' } }
    ];

    var NIVEIS = [
        { id: 'mini', nome: 'Mini', n: 3 },
        { id: 'bem-facil', nome: 'Bem fácil', n: 4 },
        { id: 'facil', nome: 'Fácil', n: 5 },
        { id: 'medio', nome: 'Médio', n: 7 },
        { id: 'dificil', nome: 'Difícil', n: 10 },
        { id: 'muito-dificil', nome: 'Muito difícil', n: 14 }
    ];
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
    function dizer(txt) {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;
        try {
            var limpo = String(txt).replace(/[^\p{L}\p{N}\s.,!?…:;'"()-]/gu, ' ').replace(/\s+/g, ' ').trim();
            if (!limpo) return;
            speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(limpo); u.lang = 'pt-BR'; u.rate = 0.85;
            if (vozBR) u.voice = vozBR;
            speechSynthesis.speak(u);
        } catch (e) {}
    }
    var raiz = typeof window !== 'undefined' ? window : globalThis;
    raiz.LabNucleo = { TRENS: TRENS, DIR: DIR, NIVEIS: NIVEIS, mulberry32: mulberry32, gerar: gerar, caminho: caminho, desenharTrem: desenharTrem, dizer: dizer };
})();
