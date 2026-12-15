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

    var DEPOIS = [
        { id: 'lanche', e: '🍎', frase: 'do lanche' }, { id: 'desenho', e: '📺', frase: 'do desenho' },
        { id: 'parque', e: '🛝', frase: 'do parque' }, { id: 'banho', e: '🛁', frase: 'do banho' },
        { id: 'jantar', e: '🍽️', frase: 'do jantar' }, { id: 'soneca', e: '😴', frase: 'da soneca' }
    ];
    var PASSAGEIROS = ['🧒', '👧', '👦', '🐶', '🐱', '🐰'];
    var EMOCOES = [
        { e: '😀', t: 'Estou feliz' }, { e: '😌', t: 'Estou calmo' }, { e: '😴', t: 'Estou cansado' },
        { e: '🍽️', t: 'Estou com fome' }, { e: '😢', t: 'Estou triste' }, { e: '😠', t: 'Estou bravo' },
        { e: '🙋', t: 'Preciso de ajuda' }
    ];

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
        nivel: 'mini', ajuda: true, voz: false, botoes: false, rotina: { ativa: false, total: 2, depois: 'lanche' }, passageiros: true, foto: '', dias: {}, emocoes: [], nome: '', avatar: 'trem-azul', avatarEscolhido: false, meta: '🚉', tema: 'mar',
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
        colocarPassageiros(); renderRotina();
        msg((nome() ? 'Vamos, ' + nome() + '! ' : '') + 'Leve ' + av(salvo.avatar) + ' até ' + salvo.meta + '. Siga as bolinhas!');
        salvar(); desenhar();
    }
    function depoisAtual() { return DEPOIS.filter(function (d) { return d.id === salvo.rotina.depois; })[0] || DEPOIS[0]; }
    var rotinaFim = false, feitosSessao = 0;   // quantos labirintos da rotina de hoje já foram feitos (não é salvo)
    function renderRotina() {
        var r = $('rotina'), ro = salvo.rotina;
        r.hidden = !ro.ativa; if (!ro.ativa) return;
        var d = depoisAtual(), txt = 'Primeiro ', itens = '';
        for (var i = 0; i < ro.total; i++) itens += '<span class="' + (i < feitosSessao ? 'feito' : '') + '">' + (i < feitosSessao ? '✅' : '🧩') + '</span>';
        r.innerHTML = '<span class="rot-t">Primeiro</span>' + itens + '<span class="seta" aria-hidden="true">➜</span><span class="rot-t">Depois</span><span class="rot-dep">' + d.e + '</span>';
        r.setAttribute('aria-label', txt + ro.total + ' labirinto' + (ro.total > 1 ? 's' : '') + ', depois ' + d.id + '. Feitos: ' + Math.min(feitosSessao, ro.total));
    }
    function colocarPassageiros() {
        L.pass = {}; L.passTotal = 0; L.passPegos = 0;
        if (!salvo.passageiros) return;
        var cam = caminho(0, L.meta), k = Math.min(L.n <= 3 ? 1 : L.n <= 6 ? 2 : 3, cam.length - 2);
        for (var i = 0; i < k; i++) {
            var ix = Math.round((i + 1) * (cam.length - 1) / (k + 1));
            if (ix > 0 && ix < cam.length - 1 && !L.pass[cam[ix]]) { L.pass[cam[ix]] = PASSAGEIROS[(L.seed + i * 3) % PASSAGEIROS.length]; L.passTotal++; }
        }
    }
    function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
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
        if (L.pass && L.pass[L.pos]) {
            delete L.pass[L.pos]; L.passPegos++; tom(660, 0.25, 0.05);
            msg('Pegou um passageiro! ' + L.passPegos + ' de ' + L.passTotal + '.');
        }
        if (L.pos !== L.meta) return;
        L.fim = true;
        salvo.estrelas++; salvo.concluidos++;
        salvo.porNivel[L.nivel.id] = (salvo.porNivel[L.nivel.id] || 0) + 1;
        var dia = hoje(); salvo.dias[dia] = (salvo.dias[dia] || 0) + 1;
        Object.keys(salvo.dias).sort().slice(0, -14).forEach(function (k) { delete salvo.dias[k]; });
        var ro = salvo.rotina, rotinaCompleta = false;
        if (ro.ativa) { feitosSessao++; rotinaCompleta = feitosSessao >= ro.total; renderRotina(); }
        salvar(); atualizarStats();
        var ix = NIVEIS.indexOf(L.nivel), podeSubir = ix < NIVEIS.length - 1 && salvo.porNivel[L.nivel.id] % 3 === 0;
        $('vitEmoji').textContent = salvo.meta;
        $('vitoria').querySelector('h2').textContent = comNome((ehTrem() ? MENSAGENS_TREM : MENSAGENS)[(Math.random() * 4) | 0]);
        var texto = 'Você ganhou uma estrela ⭐ Já são ' + salvo.estrelas + '.';
        if (L.passTotal) texto += ' Levou ' + L.passPegos + ' de ' + L.passTotal + ' passageiros.';
        if (rotinaCompleta) {
            var dp = depoisAtual();
            $('vitEmoji').textContent = dp.e;
            $('vitoria').querySelector('h2').textContent = comNome('Terminou!');
            texto = 'Agora é hora ' + dp.frase + '! ' + dp.e;
        }
        $('vitTexto').textContent = texto;
        $('vitSubir').hidden = rotinaCompleta || !podeSubir;
        $('vitProximo').hidden = rotinaCompleta; $('vitFim').hidden = !rotinaCompleta;
        var mostraFoto = salvo.foto && (rotinaCompleta || (!ro.ativa && salvo.concluidos % 3 === 0));
        $('vitFoto').hidden = !mostraFoto; if (mostraFoto) $('vitFoto').src = salvo.foto;
        rotinaFim = rotinaCompleta;
        msg($('vitoria').querySelector('h2').textContent + ' ' + texto);
        melodia();
        setTimeout(function () { $('vitoria').hidden = false; (rotinaCompleta ? $('vitFim') : $('vitProximo')).focus(); }, salvo.menosMov ? 0 : 350);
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

        // passageiros esperando no caminho
        if (L.pass) {
            var pe = c * 0.5; ctx.font = pe + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
            for (var pk in L.pass) ctx.fillText(L.pass[pk], (pk % n + 0.5) * c, ((pk / n | 0) + 0.5) * c + pe * 0.06);
        }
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
        if (!$('vitoria').hidden || !$('emocao').hidden) return;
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
    $('btnNovo').addEventListener('click', function () { if (salvo.rotina.ativa && feitosSessao >= salvo.rotina.total) feitosSessao = 0; iniciar(novoSeed()); });
    $('vitProximo').addEventListener('click', function () { iniciar(novoSeed()); });
    $('vitFim').addEventListener('click', function () {
        $('vitoria').hidden = true; feitosSessao = 0; renderRotina();
        msg(comNome('Terminou!') + ' Agora é hora ' + depoisAtual().frase + '! ' + depoisAtual().e);
    });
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

    /* ---------- Como eu estou? ---------- */
    function abrirEmocao() {
        $('emResp').hidden = true; $('emGrade').hidden = false; $('tEmocao').hidden = false; $('emocao').hidden = false;
        var g = $('emGrade'); g.innerHTML = '';
        EMOCOES.forEach(function (x) {
            var b = document.createElement('button'); b.className = 'em-btn'; b.setAttribute('aria-label', x.t);
            b.innerHTML = '<span aria-hidden="true">' + x.e + '</span><small>' + x.t.replace('Estou ', '') + '</small>';
            b.addEventListener('click', function () { escolherEmocao(x); }); g.appendChild(b);
        });
        g.firstChild.focus();
    }
    function escolherEmocao(x) {
        salvo.emocoes.push({ t: Date.now(), e: x.e, txt: x.t }); salvo.emocoes = salvo.emocoes.slice(-30); salvar(); listas();
        $('emGrade').hidden = true; $('tEmocao').hidden = true; $('emResp').hidden = false;
        $('emEmoji').textContent = x.e; $('emTexto').textContent = comNome(x.t + '.');
        var triste = (x.e === '😢' || x.e === '😠' || x.e === '🙋');
        $('emSugestao').hidden = !triste; $('emPausa').hidden = !triste;
        $('emFechar').focus(); falar(x.t + (triste ? '. Quer respirar um pouquinho?' : '. Obrigado por me contar.'));
    }
    function fecharEmocao() { $('emocao').hidden = true; }
    $('btnEmocao').addEventListener('click', abrirEmocao);
    $('emFechar').addEventListener('click', fecharEmocao);
    $('emPausa').addEventListener('click', function () { fecharEmocao(); abrirPausa(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('emocao').hidden) fecharEmocao(); });

    /* ---------- Listas para os pais ---------- */
    function listas() {
        var ul = $('listaDias'), dias = Object.keys(salvo.dias).sort().reverse().slice(0, 7); ul.innerHTML = '';
        if (!dias.length) ul.innerHTML = '<li>Ainda não há labirintos completados.</li>';
        dias.forEach(function (d) {
            var p = d.split('-'), rot = d === hoje() ? 'Hoje' : p[2] + '/' + p[1], n = salvo.dias[d], li = document.createElement('li');
            li.textContent = rot + ': ' + n + (n === 1 ? ' labirinto ' : ' labirintos ') + '⭐'.repeat(Math.min(n, 10)); ul.appendChild(li);
        });
        var ue = $('listaEmocoes'), em = salvo.emocoes.slice(-8).reverse(); ue.innerHTML = '';
        if (!em.length) ue.innerHTML = '<li>Nenhum registro ainda.</li>';
        em.forEach(function (x) {
            var dt = new Date(x.t), li = document.createElement('li');
            li.textContent = ('0' + dt.getDate()).slice(-2) + '/' + ('0' + (dt.getMonth() + 1)).slice(-2) + ' ' + ('0' + dt.getHours()).slice(-2) + ':' + ('0' + dt.getMinutes()).slice(-2) + ' — ' + x.e + ' ' + x.txt;
            ue.appendChild(li);
        });
    }

    /* ---------- Foto de prêmio (fica só no aparelho) ---------- */
    function mostrarFoto() { $('fotoPrev').hidden = !salvo.foto; if (salvo.foto) $('fotoPrev').src = salvo.foto; $('btnTirarFoto').hidden = !salvo.foto; }
    $('campoFoto').addEventListener('change', function () {
        var f = this.files && this.files[0]; if (!f) return;
        var url = URL.createObjectURL(f), img = new Image();
        img.onload = function () {
            var m = 480, k = Math.min(1, m / Math.max(img.width, img.height)), cv = document.createElement('canvas');
            cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
            salvo.foto = cv.toDataURL('image/jpeg', 0.8); salvar(); mostrarFoto();
        };
        img.onerror = function () { URL.revokeObjectURL(url); };
        img.src = url; this.value = '';
    });
    $('btnTirarFoto').addEventListener('click', function () { salvo.foto = ''; salvar(); mostrarFoto(); });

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
        ['grupoNivel', 'grupoAvatar', 'grupoMeta', 'grupoTema', 'grupoTotal', 'grupoDepois'].forEach(function (id) { $(id).innerHTML = ''; });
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
        [1, 2, 3, 4, 5].forEach(function (n) {
            chip($('grupoTotal'), 'total', String(n), String(n), n === salvo.rotina.total, function (v) { salvo.rotina.total = +v; feitosSessao = 0; salvar(); renderRotina(); });
        });
        DEPOIS.forEach(function (d) {
            chip($('grupoDepois'), 'depois', d.id, d.e, d.id === salvo.rotina.depois, function (v) { salvo.rotina.depois = v; salvar(); renderRotina(); }, d.id[0].toUpperCase() + d.id.slice(1));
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
    $('optRotina').checked = !!salvo.rotina.ativa; $('optPass').checked = !!salvo.passageiros;
    $('optRotina').addEventListener('change', function () { salvo.rotina.ativa = this.checked; feitosSessao = 0; salvar(); renderRotina(); });
    $('optPass').addEventListener('change', function () { salvo.passageiros = this.checked; salvar(); iniciar(L.seed); });
    $('optRastro').addEventListener('change', function () { salvo.rastro = this.checked; salvar(); desenhar(); });
    $('optMov').addEventListener('change', function () { salvo.menosMov = this.checked; aplicarMov(); salvar(); });
    $('btnZerar').addEventListener('click', function () {
        if (!confirm('Zerar estrelas e progresso deste aparelho?')) return;
        salvo.estrelas = 0; salvo.concluidos = 0; salvo.porNivel = {}; salvo.dias = {}; salvo.emocoes = []; salvar(); atualizarStats(); listas();
    });

    try {
        var jaTinha = JSON.parse(localStorage.getItem(KEY) || '{}');
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !('menosMov' in jaTinha)) {
            salvo.menosMov = true; $('optMov').checked = true;
        }
    } catch (e) {}

    /* ---------- Início ---------- */
    window.addEventListener('resize', ajustarTamanho);
    aplicarTema(); aplicarMov(); montarGrupos(); atualizarStats(); listas(); mostrarFoto();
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
