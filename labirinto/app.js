(function () {
    'use strict';

    /* ---------- Configurações ---------- */
    var NIVEIS = [
        { id: 'mini', nome: 'Mini', n: 3 },
        { id: 'bem-facil', nome: 'Bem fácil', n: 4 },
        { id: 'facil', nome: 'Fácil', n: 5 },
        { id: 'medio', nome: 'Médio', n: 7 },
        { id: 'dificil', nome: 'Difícil', n: 10 },
        { id: 'muito-dificil', nome: 'Muito difícil', n: 14 }
    ];
    var AVATARES = ['trem-azul', '🚂', '🚃', '🚀', '🐢', '🐱', '🐶', '🦊', '🤖'];
    var METAS = ['🚉', '⭐', '🏠', '🍎', '🏁', '🌈'];
    var TEMAS = [
        { id: 'mar', nome: 'Mar' }, { id: 'floresta', nome: 'Floresta' },
        { id: 'por-do-sol', nome: 'Pôr do sol' }, { id: 'noite', nome: 'Noite' }
    ];
    var MENSAGENS_TREM = ['Piuí! Chegou na estação!', 'Que viagem boa!', 'Muito bem, maquinista!', 'Trem na estação!'];
    var MENSAGENS = ['Você conseguiu!', 'Muito bem!', 'Que caminho bonito!', 'Chegou! Parabéns!', 'Isso mesmo!'];

    var DIR = {
        up:    { dx: 0,  dy: -1, bit: 1, opp: 4 },
        right: { dx: 1,  dy: 0,  bit: 2, opp: 8 },
        down:  { dx: 0,  dy: 1,  bit: 4, opp: 1 },
        left:  { dx: -1, dy: 0,  bit: 8, opp: 2 }
    };

    var $ = function (id) { return document.getElementById(id); };
    var canvas = $('canvas'), ctx = canvas.getContext('2d');

    /* ---------- Estado salvo ---------- */
    var KEY = 'labirinto-v1';
    var salvo = {
        nivel: 'mini', ajuda: true, voz: false, botoes: false, nome: '', avatar: 'trem-azul', avatarEscolhido: false, meta: '🚉', tema: 'mar',
        som: false, rastro: true, menosMov: false,
        estrelas: 0, concluidos: 0, porNivel: {}, seed: 1
    };
    try {
        var lido = JSON.parse(localStorage.getItem(KEY) || '{}');
        for (var k in lido) { if (k in salvo) salvo[k] = lido[k]; }
        if (salvo.avatar === '🚂' && !lido.avatarEscolhido) salvo.avatar = 'trem-azul';
    } catch (e) { /* sem armazenamento: segue sem salvar */ }
    function salvar() { try { localStorage.setItem(KEY, JSON.stringify(salvo)); } catch (e) {} }

    /* ---------- Gerador de labirinto (determinístico por número) ---------- */
    function mulberry32(a) {
        return function () {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            var t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    function gerar(n, seed) {
        var rnd = mulberry32(seed * 7919 + n);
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
        return g;
    }
    function caminho(de, para) {            // BFS: lista de células de 'de' até 'para'
        var n = L.n, ant = new Array(n * n).fill(-1), fila = [de]; ant[de] = de;
        while (fila.length) {
            var c = fila.shift(); if (c === para) break;
            for (var nm in DIR) {
                var d = DIR[nm];
                if (!(L.g[c] & d.bit)) continue;
                var nc = ((c / n | 0) + d.dy) * n + (c % n) + d.dx;
                if (ant[nc] === -1) { ant[nc] = c; fila.push(nc); }
            }
        }
        if (ant[para] === -1) return [de];
        var r = [para]; while (r[0] !== de) r.unshift(ant[r[0]]);
        return r;
    }

    /* ---------- Jogo ---------- */
    var L = { n: 3, g: [], seed: 1, pos: 0, meta: 0, visitados: {}, trilhos: [], ajuda: true, fim: false, nivel: NIVEIS[1] };
    var anim = null, px = 0, py = 0, fila = [];        // posição desenhada (em células, fracionária)

    function nivelAtual() { return NIVEIS.filter(function (x) { return x.id === salvo.nivel; })[0] || NIVEIS[0]; }

    function iniciar(seed) {
        var nv = nivelAtual();
        L.nivel = nv; L.n = nv.n; L.seed = seed; salvo.seed = seed;
        L.g = gerar(L.n, seed); L.pos = 0; L.meta = L.n * L.n - 1;
        L.visitados = { 0: true }; L.trilhos = []; L.fim = false; anim = null; fila = []; px = 0; py = 0; L.ajuda = !!salvo.ajuda; botaoAjuda();
        $('numLabirinto').textContent = seed; $('nomeNivel').textContent = nv.nome;
        $('vitoria').hidden = true;
        msg((nome() ? 'Vamos, ' + nome() + '! ' : '') + 'Leve ' + av(salvo.avatar) + ' até ' + salvo.meta + '. Siga as bolinhas!');
        salvar(); desenhar();
    }
    function ehTrem() { return salvo.avatar === 'trem-azul' || salvo.avatar === '🚂' || salvo.avatar === '🚃'; }
    function nome() { return String(salvo.nome || '').trim().slice(0, 30); }
    function comNome(t) { var n = nome(); return n ? t.replace(/[!.]+$/, '') + ', ' + n + '!' : t; }
    function av(a) { return a === 'trem-azul' ? 'o trenzinho' : a; }
    var olhando = 1;   // 1 = trem virado para a direita, -1 = para a esquerda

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
    function msg(t) { $('mensagem').textContent = t; falar(t); }
    function falar(t) {
        if (!salvo.voz || !window.speechSynthesis) return;
        try {
            speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(t.replace(/[^\p{L}\p{N}\s.,!?]/gu, '')); u.lang = 'pt-BR'; u.rate = 0.85;
            speechSynthesis.speak(u);
        } catch (e) {}
    }
    function novoSeed() { return 1 + Math.floor(Math.random() * 9999); }

    function mover(nm) {
        if (L.fim || anim) return false;
        var d = DIR[nm], n = L.n;
        if (!(L.g[L.pos] & d.bit)) { fila = []; return false; }  // parede: apenas não anda, sem aviso
        var x = L.pos % n, y = (L.pos / n) | 0, nx = x + d.dx, ny = y + d.dy;
        if (d.dx) olhando = d.dx; L.trilhos.push([L.pos, ny * n + nx]); L.pos = ny * n + nx; L.visitados[L.pos] = true;
        tom(300 + (L.pos % 5) * 40, 0.05, 0.03);
        if (salvo.menosMov) { px = nx; py = ny; chegou(); desenhar(); proximo(); }
        else {
            anim = { x0: x, y0: y, x1: nx, y1: ny, t0: performance.now(), dur: 110 };
            requestAnimationFrame(passo);
        }
        return true;
    }
    function proximo() { if (fila.length && !L.fim) mover(fila.shift()); }
    function passo(agora) {
        if (!anim) return;
        var t = Math.min(1, (agora - anim.t0) / anim.dur);
        px = anim.x0 + (anim.x1 - anim.x0) * t; py = anim.y0 + (anim.y1 - anim.y0) * t;
        desenhar();
        if (t < 1) requestAnimationFrame(passo);
        else { anim = null; chegou(); desenhar(); proximo(); }
    }
    function chegou() {
        if (L.pos !== L.meta) return;
        L.fim = true;
        salvo.estrelas++; salvo.concluidos++;
        salvo.porNivel[L.nivel.id] = (salvo.porNivel[L.nivel.id] || 0) + 1;
        salvar(); atualizarStats();
        var ix = NIVEIS.indexOf(L.nivel), podeSubir = ix < NIVEIS.length - 1 && salvo.porNivel[L.nivel.id] % 3 === 0;
        $('vitEmoji').textContent = salvo.meta;
        $('vitoria').querySelector('h2').textContent = comNome((ehTrem() ? MENSAGENS_TREM : MENSAGENS)[(Math.random() * 4) | 0]);
        $('vitTexto').textContent = 'Você ganhou uma estrela ⭐ Já são ' + salvo.estrelas + '.';
        $('vitSubir').hidden = !podeSubir;
        msg($('vitoria').querySelector('h2').textContent);
        melodia();
        setTimeout(function () { $('vitoria').hidden = false; $('vitProximo').focus(); }, salvo.menosMov ? 0 : 350);
    }

    /* ---------- Desenho ---------- */
    function cores() {
        var cs = getComputedStyle(document.body);
        return {
            parede: cs.getPropertyValue('--parede').trim(), chao: cs.getPropertyValue('--chao').trim(),
            rastro: cs.getPropertyValue('--rastro').trim(), caminho: cs.getPropertyValue('--caminho').trim()
        };
    }
    function trilhos(c, co) {
        var n = L.n, segs = L.trilhos.slice();
        ctx.lineCap = 'butt';
        segs.forEach(function (sg) {
            var ax = (sg[0] % n + 0.5) * c, ay = ((sg[0] / n | 0) + 0.5) * c;
            var bx = (sg[1] % n + 0.5) * c, by = ((sg[1] / n | 0) + 0.5) * c;
            var dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
            var largura = c * 0.2, passo = c / 5;
            ctx.strokeStyle = '#a07a52'; ctx.lineWidth = Math.max(2, c * 0.05);
            ctx.beginPath();
            for (var t = 0; t <= len; t += passo) {
                var qx = ax + ux * t, qy = ay + uy * t;
                ctx.moveTo(qx - nx * largura, qy - ny * largura); ctx.lineTo(qx + nx * largura, qy + ny * largura);
            }
            ctx.stroke();
            ctx.strokeStyle = '#7d8b97'; ctx.lineWidth = Math.max(2, c * 0.045);
            [-1, 1].forEach(function (lado) {
                ctx.beginPath();
                ctx.moveTo(ax + nx * lado * largura * 0.6, ay + ny * lado * largura * 0.6);
                ctx.lineTo(bx + nx * lado * largura * 0.6, by + ny * lado * largura * 0.6);
                ctx.stroke();
            });
        });
        ctx.lineCap = 'round';
    }
    function ajustarTamanho() {
        var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth;
        if (!w) return;
        canvas.width = canvas.height = Math.round(w * dpr); desenhar();
    }
    function desenhar() {
        var n = L.n, W = canvas.width, c = W / n, co = cores();
        ctx.clearRect(0, 0, W, W);
        ctx.fillStyle = co.chao; ctx.fillRect(0, 0, W, W);

        if (salvo.rastro && ehTrem()) { trilhos(c, co); }
        else if (salvo.rastro) {
            ctx.fillStyle = co.rastro;
            for (var k in L.visitados) {
                var cx = k % n, cy = (k / n) | 0;
                ctx.fillRect(cx * c, cy * c, c, c);
            }
        }
        // objetivo
        var fs = c * 0.7;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = fs + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
        ctx.fillStyle = '#000';
        ctx.fillText(salvo.meta, (n - 0.5) * c, (n - 0.5) * c + fs * 0.06);

        // caminho de ajuda
        if (L.ajuda && !L.fim) {
            var cam = caminho(L.pos, L.meta);
            ctx.strokeStyle = co.caminho; ctx.lineWidth = Math.max(3, c * 0.16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.setLineDash([c * 0.05, c * 0.28]);
            ctx.beginPath();
            ctx.moveTo((px + 0.5) * c, (py + 0.5) * c);
            cam.forEach(function (q, i) { if (i) ctx.lineTo((q % n + 0.5) * c, ((q / n | 0) + 0.5) * c); });
            ctx.stroke(); ctx.setLineDash([]);
        }

        // paredes
        ctx.strokeStyle = co.parede; ctx.lineWidth = Math.max(3, c * 0.1); ctx.lineCap = 'round';
        ctx.beginPath();
        for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
            var cel = L.g[y * n + x], x0 = x * c, y0 = y * c;
            if (!(cel & 1)) { ctx.moveTo(x0, y0); ctx.lineTo(x0 + c, y0); }
            if (!(cel & 8)) { ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + c); }
            if (y === n - 1 && !(cel & 4)) { ctx.moveTo(x0, y0 + c); ctx.lineTo(x0 + c, y0 + c); }
            if (x === n - 1 && !(cel & 2)) { ctx.moveTo(x0 + c, y0); ctx.lineTo(x0 + c, y0 + c); }
        }
        ctx.stroke();

        // personagem
        var ps = c * 0.68;
        if (salvo.avatar === 'trem-azul') desenharTrem(ctx, (px + 0.5) * c, (py + 0.5) * c, c * 0.85, olhando);
        else {
            ctx.font = ps + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
            ctx.fillText(salvo.avatar, (px + 0.5) * c, (py + 0.5) * c + ps * 0.06);
        }
    }

    /* ---------- Entradas ---------- */
    var TECLAS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
    document.addEventListener('keydown', function (e) {
        if (!$('pausa').hidden) { if (e.key === 'Escape') fecharPausa(); return; }
        if (!$('vitoria').hidden) return;
        var t = e.target.tagName;
        if (t === 'INPUT' || t === 'SUMMARY' || t === 'BUTTON' && e.key === ' ') return;
        var nm = TECLAS[e.key];
        if (nm) { e.preventDefault(); mover(nm); }
    });
    document.querySelectorAll('.dir').forEach(function (b) {
        b.addEventListener('click', function () { mover(b.getAttribute('data-dir')); });
    });

    // arrastar o dedo/mouse pelo labirinto
    var arrastando = false;
    function celulaDoPonteiro(e) {
        var r = canvas.getBoundingClientRect(), n = L.n;
        var x = Math.floor((e.clientX - r.left) / r.width * n), y = Math.floor((e.clientY - r.top) / r.height * n);
        return (x < 0 || y < 0 || x >= n || y >= n) ? -1 : y * n + x;
    }
    function seguir(e) {
        if (!arrastando || L.fim) return;
        var alvo = celulaDoPonteiro(e); if (alvo < 0 || alvo === L.pos) return;
        var cam = caminho(L.pos, alvo);
        if (cam.length < 2 || cam.length > 9) return;   // toque/arraste: anda sozinho até o ponto
        var n = L.n, passos = [];
        for (var i = 0; i < cam.length - 1; i++) {
            for (var nm in DIR) { if (((cam[i] / n | 0) + DIR[nm].dy) * n + cam[i] % n + DIR[nm].dx === cam[i + 1]) { passos.push(nm); break; } }
        }
        fila = passos.slice(1); mover(passos[0]);
    }
    canvas.addEventListener('pointerdown', function (e) { arrastando = true; canvas.setPointerCapture(e.pointerId); seguir(e); });
    canvas.addEventListener('pointermove', seguir);
    canvas.addEventListener('pointerup', function () { arrastando = false; });
    canvas.addEventListener('pointercancel', function () { arrastando = false; });

    $('btnAjuda').addEventListener('click', function () {
        L.ajuda = !L.ajuda; salvo.ajuda = L.ajuda; salvar(); botaoAjuda(); desenhar();
    });
    function botaoAjuda() {
        var b = $('btnAjuda'); b.setAttribute('aria-pressed', L.ajuda);
        b.textContent = L.ajuda ? '💡 Esconder bolinhas' : '💡 Mostrar bolinhas';
    }
    $('btnRepetir').addEventListener('click', function () { iniciar(L.seed); });
    $('btnNovo').addEventListener('click', function () { iniciar(novoSeed()); });
    $('vitProximo').addEventListener('click', function () { iniciar(novoSeed()); });
    $('vitRepetir').addEventListener('click', function () { iniciar(L.seed); });
    $('vitSubir').addEventListener('click', function () {
        var ix = NIVEIS.indexOf(L.nivel); salvo.nivel = NIVEIS[Math.min(ix + 1, NIVEIS.length - 1)].id;
        montarGrupos(); iniciar(novoSeed());
    });

    /* ---------- Pausa calma ---------- */
    var timerPausa = null;
    function abrirPausa() {
        $('vitoria').hidden = true; $('pausa').hidden = false;
        var r = $('respiracao'), t = $('pausaTexto'), dentro = true;
        r.classList.add('respirando'); t.textContent = 'Puxe o ar devagar… 🌬️';
        clearInterval(timerPausa);
        timerPausa = setInterval(function () {
            dentro = !dentro; t.textContent = dentro ? 'Puxe o ar devagar… 🌬️' : 'Solte o ar devagar… 😮‍💨';
        }, 4000);
        $('pausaFechar').focus();
    }
    function fecharPausa() {
        clearInterval(timerPausa); $('respiracao').classList.remove('respirando'); $('pausa').hidden = true;
        if (L.fim) $('vitoria').hidden = false;
    }
    $('btnPausa').addEventListener('click', abrirPausa);
    $('vitPausa').addEventListener('click', abrirPausa);
    $('pausaFechar').addEventListener('click', fecharPausa);

    /* ---------- Sons suaves (desligados por padrão) ---------- */
    var audio = null;
    function tom(freq, dur, vol) {
        if (!salvo.som) return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
            o.type = 'sine'; o.frequency.value = freq;
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur + 0.05);
        } catch (e) {}
    }
    function melodia() {
        [523, 659, 784].forEach(function (f, i) { setTimeout(function () { tom(f, 0.5, 0.08); }, i * 220); });
    }

    /* ---------- Configurações na tela ---------- */
    function chip(grupo, nome, valor, rotulo, marcado, aoMudar, aria) {
        var l = document.createElement('label'); l.className = 'chip';
        var i = document.createElement('input'); i.type = 'radio'; i.name = nome; i.value = valor; i.checked = marcado;
        var s = document.createElement('span'); s.textContent = rotulo;
        if (aria) i.setAttribute('aria-label', aria);
        i.addEventListener('change', function () { aoMudar(valor); });
        l.appendChild(i); l.appendChild(s); grupo.appendChild(l); return s;
    }
    function montarGrupos() {
        ['grupoNivel', 'grupoAvatar', 'grupoMeta', 'grupoTema'].forEach(function (id) { $(id).innerHTML = ''; });
        NIVEIS.forEach(function (nv) {
            chip($('grupoNivel'), 'nivel', nv.id, nv.nome, nv.id === salvo.nivel, function (v) { salvo.nivel = v; iniciar(novoSeed()); });
        });
        AVATARES.forEach(function (a) {
            var sp = chip($('grupoAvatar'), 'avatar', a, a === 'trem-azul' ? '' : a, a === salvo.avatar, function (v) { salvo.avatar = v; salvo.avatarEscolhido = true; salvar(); msg('Leve ' + av(v) + ' até ' + salvo.meta + '.'); desenhar(); }, a === 'trem-azul' ? 'Trenzinho azul' : null);
            if (a === 'trem-azul') {
                var mini = document.createElement('canvas'); mini.width = mini.height = 72; mini.style.cssText = 'width:36px;height:36px;vertical-align:middle';
                desenharTrem(mini.getContext('2d'), 36, 38, 62, 1); sp.appendChild(mini);
            }
        });
        METAS.forEach(function (m) {
            chip($('grupoMeta'), 'meta', m, m, m === salvo.meta, function (v) { salvo.meta = v; salvar(); msg('Leve ' + av(salvo.avatar) + ' até ' + v + '.'); desenhar(); });
        });
        TEMAS.forEach(function (t) {
            chip($('grupoTema'), 'tema', t.id, t.nome, t.id === salvo.tema, function (v) { salvo.tema = v; aplicarTema(); salvar(); });
        });
    }
    function aplicarTema() { document.body.setAttribute('data-theme', salvo.tema); desenhar(); }
    function aplicarMov() { document.body.classList.toggle('menos-mov', !!salvo.menosMov); }
    function atualizarStats() { $('totalEstrelas').textContent = salvo.estrelas; $('statTotal').textContent = salvo.concluidos; }

    $('optVoz').checked = !!salvo.voz; $('optBotoes').checked = !!salvo.botoes; aplicarBotoes();
    $('optSom').checked = !!salvo.som; $('optRastro').checked = !!salvo.rastro; $('optMov').checked = !!salvo.menosMov;
    $('optSom').addEventListener('change', function () { salvo.som = this.checked; salvar(); tom(440, 0.3, 0.06); });
    $('campoNome').value = nome();
    $('campoNome').addEventListener('input', function () { salvo.nome = this.value; salvar(); });
    $('campoNome').addEventListener('change', function () { msg(comNome('Olá!')); });
    $('optVoz').addEventListener('change', function () { salvo.voz = this.checked; salvar(); falar('Olá! Vamos brincar?'); });
    $('optBotoes').addEventListener('change', function () { salvo.botoes = this.checked; aplicarBotoes(); salvar(); });
    function aplicarBotoes() { document.querySelector('.direcoes').hidden = !salvo.botoes; }
    $('optRastro').addEventListener('change', function () { salvo.rastro = this.checked; salvar(); desenhar(); });
    $('optMov').addEventListener('change', function () { salvo.menosMov = this.checked; aplicarMov(); salvar(); });
    $('btnZerar').addEventListener('click', function () {
        if (!confirm('Zerar estrelas e progresso deste aparelho?')) return;
        salvo.estrelas = 0; salvo.concluidos = 0; salvo.porNivel = {}; salvar(); atualizarStats();
    });

    try {
        var jaTinha = JSON.parse(localStorage.getItem(KEY) || '{}');
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !('menosMov' in jaTinha)) {
            salvo.menosMov = true; $('optMov').checked = true;
        }
    } catch (e) {}

    /* ---------- Início ---------- */
    window.addEventListener('resize', ajustarTamanho);
    aplicarTema(); aplicarMov(); montarGrupos(); atualizarStats();
    iniciar(salvo.seed || 1);
    ajustarTamanho();
})();

/* ---------- Tela cheia e instalação ---------- */
(function () {
    var $ = function (id) { return document.getElementById(id); };
    var instalado = (window.matchMedia && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches)) || navigator.standalone;
    var cheia = $('btnTelaCheia'), inst = $('btnInstalar');
    var el = document.documentElement;
    var podeCheia = !instalado && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
    if (podeCheia) {
        cheia.hidden = false;
        cheia.addEventListener('click', function () {
            var ativa = document.fullscreenElement || document.webkitFullscreenElement;
            try {
                if (ativa) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
                else { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); }
            } catch (e) {}
        });
        var rot = function () { cheia.textContent = (document.fullscreenElement || document.webkitFullscreenElement) ? '⛶ Sair da tela cheia' : '⛶ Tela cheia'; setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 150); };
        document.addEventListener('fullscreenchange', rot); document.addEventListener('webkitfullscreenchange', rot);
    }
    if (instalado) { $('dicaInstalar').hidden = true; }
    var adiado = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); adiado = e; if (!instalado) inst.hidden = false; });
    inst.addEventListener('click', function () {
        if (!adiado) return; adiado.prompt(); adiado.userChoice.then(function () { adiado = null; inst.hidden = true; });
    });
    window.addEventListener('appinstalled', function () { inst.hidden = true; $('dicaInstalar').hidden = true; });
})();
