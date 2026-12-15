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
        { id: 'jantar', e: '🍽️', frase: 'do jantar' }, { id: 'soneca', e: '😴', frase: 'da soneca' },
        { id: 'descanso', e: '🛋️', frase: 'de descansar' }
    ];
    var FIGURINHAS = [
        ['🦁', 'Leão'], ['🌉', 'Ponte'], ['🐘', 'Elefante'], ['🏔️', 'Montanha'], ['🦖', 'Dinossauro'], ['🌳', 'Árvore'],
        ['🐧', 'Pinguim'], ['🏖️', 'Praia'], ['🚁', 'Helicóptero'], ['🦒', 'Girafa'], ['🏰', 'Castelo'], ['🐬', 'Golfinho'],
        ['🌈', 'Arco-íris'], ['🚜', 'Trator'], ['🐢', 'Tartaruga'], ['🎡', 'Roda-gigante'], ['🚒', 'Caminhão de bombeiro'], ['🐄', 'Vaca'],
        ['✈️', 'Avião'], ['🌻', 'Girassol'], ['🐙', 'Polvo'], ['🌋', 'Vulcão'], ['⛵', 'Barco'], ['🦉', 'Coruja'],
        ['🚀', 'Foguete'], ['🍉', 'Melancia'], ['⛄', 'Boneco de neve'], ['🦋', 'Borboleta'], ['🌙', 'Lua'], ['🏆', 'Troféu']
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
        nivel: 'mini', ajuda: true, voz: false, botoes: false, usarMinhaVoz: true, tempo: 0, voltas: false, rotina: { ativa: false, total: 2, depois: 'lanche' }, passageiros: true, foto: '', dias: {}, emocoes: [], nome: '', avatar: 'trem-azul', avatarEscolhido: false, meta: '🚉', tema: 'mar',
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
        var rnd = mulberry32(seed * 7919 + n + (salvo.voltas ? 104729 : 0));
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
        if (salvo.voltas) {          // abre metade dos becos sem saída, criando voltas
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
    var anim = null, animT = 1, px = 0, py = 0, fila = [];
    var VAGOES = [5, 15, 30];   // estrelas necessárias para cada vagão
    var CORES_VAGAO = ['#e74c3c', '#f1c40f', '#2ecc71'];
    function numVagoes(est) { return VAGOES.filter(function (v) { return est >= v; }).length; }        // posição desenhada (em células, fracionária)

    function nivelAtual() { return NIVEIS.filter(function (x) { return x.id === salvo.nivel; })[0] || NIVEIS[0]; }

    function iniciar(seed) {
        var nv = nivelAtual();
        L.nivel = nv; L.n = nv.n; L.seed = seed; salvo.seed = seed;
        L.g = gerar(L.n, seed); L.pos = 0; L.meta = L.n * L.n - 1;
        L.visitados = { 0: true }; L.trilhos = []; L.rota = [0]; L.fim = false; anim = null; fila = []; px = 0; py = 0; L.ajuda = !!salvo.ajuda; botaoAjuda();
        $('numLabirinto').textContent = seed; $('nomeNivel').textContent = nv.nome;
        $('vitoria').hidden = true;
        colocarPassageiros(); renderRotina();
        msg((nome() ? 'Vamos, ' + nome() + '! ' : '') + 'Leve ' + av(salvo.avatar) + ' até ' + salvo.meta + '.' + (L.ajuda ? ' Siga as bolinhas!' : ''), tocarVoz('inicio') ? false : undefined);
        salvar(); desenhar();
    }
    function depoisAtual() { return DEPOIS.filter(function (d) { return d.id === salvo.rotina.depois; })[0] || DEPOIS[0]; }
    var rotinaFim = false, feitosSessao = 0;
    var sessaoAtiva = false, tempoUsado = 0, tempoAcabou = false, avisouMinuto = false;
    function renderTempo() {
        var box = $('tempoBarra'), min = +salvo.tempo || 0;
        box.hidden = !min; if (!min) return;
        var frac = Math.min(1, tempoUsado / (min * 60000));
        $('tempoTrem').style.left = (frac * 100) + '%';
        $('tempoCheio').style.width = (frac * 100) + '%';
        box.classList.toggle('acabou', tempoAcabou);
        var falta = Math.max(0, Math.ceil((min * 60000 - tempoUsado) / 60000));
        box.setAttribute('aria-label', tempoAcabou ? 'O tempo de jogar acabou. Último labirinto.' : 'Tempo de jogar: falta' + (falta > 1 ? 'm ' : ' ') + falta + ' minuto' + (falta > 1 ? 's' : ''));
    }
    setInterval(function () {
        var min = +salvo.tempo || 0;
        if (!min || !sessaoAtiva || tempoAcabou || document.hidden || !$('pausa').hidden) return;
        tempoUsado += 1000;
        if (!avisouMinuto && min * 60000 - tempoUsado <= 60000 && min > 1) { avisouMinuto = true; msg('Falta pouquinho para acabar o tempo de jogar.'); }
        if (tempoUsado >= min * 60000) {
            tempoAcabou = true;
            msg(L.fim ? comNome('Acabou o tempo de jogar!') : 'Último labirinto! Termine este e depois a gente para.');
            if (L.fim) mostrarFimSessao();   // já terminou o labirinto: mostra o fim agora
        }
        renderTempo();
    }, 1000);
    function reiniciarSessao() { feitosSessao = 0; tempoUsado = 0; tempoAcabou = false; avisouMinuto = false; sessaoAtiva = false; renderRotina(); renderTempo(); }
    function mostrarFimSessao() {
        var dp = depoisAtual();
        $('vitEmoji').textContent = dp.e;
        $('vitoria').querySelector('h2').textContent = comNome('Terminou!');
        $('vitTexto').textContent = 'Agora é hora ' + dp.frase + '! ' + dp.e;
        $('vitSubir').hidden = true; $('vitProximo').hidden = true; $('vitFim').hidden = false; $('vitFig').hidden = true;
        $('vitoria').hidden = false; $('vitFim').focus();
        if (!tocarVoz('fim')) falar(comNome('Terminou!') + ' Agora é hora ' + dp.frase + '!');
    }   // quantos labirintos da rotina de hoje já foram feitos (não é salvo)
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
    function desenharVagao(g, cx, cy, tam, cor) {
        g.save(); g.translate(cx, cy); g.scale(tam, tam);
        function ret(x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); }
        function circ(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        ret(-0.42, -0.3, 0.84, 0.52, 0.08, cor);
        ret(-0.46, -0.36, 0.92, 0.09, 0.04, '#34495e');
        ret(-0.32, -0.2, 0.22, 0.18, 0.04, '#e8f4ff'); ret(0.1, -0.2, 0.22, 0.18, 0.04, '#e8f4ff');
        [-0.22, 0.22].forEach(function (x) { circ(x, 0.27, 0.11, '#2b3a4a'); circ(x, 0.27, 0.04, '#f1c40f'); });
        g.restore();
    }
    function desenharVagoes(c) {
        var nv = ehTrem() ? numVagoes(salvo.estrelas) : 0; if (!nv) return;
        var n = L.n, agora = L.rota || [L.pos], antes = anim ? anim.rotaAntes : agora, t = anim ? animT : 1;
        for (var i = nv - 1; i >= 0; i--) {
            var b = agora[agora.length - 2 - i]; if (b === undefined) continue;
            var a = antes[antes.length - 2 - i]; if (a === undefined) a = b;
            var x = ((a % n) + ((b % n) - (a % n)) * t + 0.5) * c, y = ((a / n | 0) + ((b / n | 0) - (a / n | 0)) * t + 0.5) * c;
            if (salvo.avatar === 'trem-azul') desenharVagao(ctx, x, y, c * 0.62, CORES_VAGAO[i]);
            else { var fs = c * 0.5; ctx.font = fs + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; ctx.fillText('🚃', x, y + fs * 0.06); }
        }
    }
    function msg(t, fala) { $('mensagem').textContent = t; if (fala !== false) falar(fala || t); }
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
        if (d.dx) olhando = d.dx; L.trilhos.push([L.pos, ny * n + nx]);
        var rotaAntes = L.rota.slice(), nova = ny * n + nx;
        if (L.rota.length >= 2 && L.rota[L.rota.length - 2] === nova) L.rota.pop(); else L.rota.push(nova);
        L.pos = nova; L.visitados[L.pos] = true; sessaoAtiva = true;
        tom(300 + (L.pos % 5) * 40, 0.05, 0.03);
        if (salvo.menosMov) { px = nx; py = ny; chegou(); desenhar(); proximo(); }
        else {
            anim = { x0: x, y0: y, x1: nx, y1: ny, c0: y * n + x, rotaAntes: rotaAntes, t0: performance.now(), dur: 110 };
            requestAnimationFrame(passo);
        }
        return true;
    }
    function proximo() { if (fila.length && !L.fim) mover(fila.shift()); }
    function passo(agora) {
        if (!anim) return;
        var t = Math.min(1, (agora - anim.t0) / anim.dur); animT = t;
        px = anim.x0 + (anim.x1 - anim.x0) * t; py = anim.y0 + (anim.y1 - anim.y0) * t;
        desenhar();
        if (t < 1) requestAnimationFrame(passo);
        else { anim = null; animT = 1; chegou(); desenhar(); proximo(); }
    }
    function chegou() {
        if (L.pass && L.pass[L.pos]) {
            delete L.pass[L.pos]; L.passPegos++; tom(660, 0.25, 0.05);
            msg('Pegou um passageiro! ' + L.passPegos + ' de ' + L.passTotal + '.');
        }
        if (L.pos !== L.meta) return;
        L.fim = true;
        var vagoesAntes = numVagoes(salvo.estrelas);
        salvo.estrelas++; salvo.concluidos++;
        var ganhouVagao = numVagoes(salvo.estrelas) > vagoesAntes;
        salvo.porNivel[L.nivel.id] = (salvo.porNivel[L.nivel.id] || 0) + 1;
        var dia = hoje(); salvo.dias[dia] = (salvo.dias[dia] || 0) + 1;
        Object.keys(salvo.dias).sort().slice(0, -14).forEach(function (k) { delete salvo.dias[k]; });
        var ro = salvo.rotina, rotinaCompleta = false;
        if (ro.ativa) { feitosSessao++; rotinaCompleta = feitosSessao >= ro.total; renderRotina(); }
        if (tempoAcabou) rotinaCompleta = true;
        salvar(); atualizarStats();
        $('vagoesInfo').textContent = vagoesTexto();
        var ix = NIVEIS.indexOf(L.nivel), podeSubir = ix < NIVEIS.length - 1 && salvo.porNivel[L.nivel.id] % 3 === 0;
        $('vitEmoji').textContent = salvo.meta;
        $('vitoria').querySelector('h2').textContent = comNome((ehTrem() ? MENSAGENS_TREM : MENSAGENS)[(Math.random() * 4) | 0]);
        var texto = 'Você ganhou uma estrela ⭐ Já são ' + salvo.estrelas + '.';
        if (L.passTotal) texto += ' Levou ' + L.passPegos + ' de ' + L.passTotal + (L.passTotal === 1 ? ' passageiro.' : ' passageiros.');
        if (ganhouVagao && ehTrem()) texto += ' 🎁 O trem ganhou um vagão novo!';
        var fig = FIGURINHAS[salvo.concluidos - 1];
        $('vitFig').hidden = !fig;
        if (fig) $('vitFig').innerHTML = '<span class="fig-nova" aria-hidden="true">' + fig[0] + '</span> Figurinha nova: <strong>' + fig[1] + '</strong>';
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
        var titulo = $('vitoria').querySelector('h2').textContent;
        var tocou = tocarVoz(rotinaCompleta ? 'fim' : 'vitoria');
        msg(titulo, tocou ? false : titulo + ' ' + texto);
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
        desenharVagoes(c);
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
        if (!$('vitoria').hidden || !$('emocao').hidden || !$('album').hidden) return;
        var t = e.target.tagName;
        if (t === 'INPUT' || t === 'SUMMARY' || t === 'BUTTON' && e.key === ' ') return;
        var nm = TECLAS[e.key];
        if (nm) { e.preventDefault(); mover(nm); }
    });
    document.querySelectorAll('.dir').forEach(function (b) {
        b.addEventListener('click', function () { mover(b.getAttribute('data-dir')); });
    });

    // arrastar o dedo/mouse pelo labirinto
    function pontoEmCelulas(e) {
        var r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * L.n, y: (e.clientY - r.top) / r.height * L.n };
    }
    function celulaDoPonteiro(e) {
        var p = pontoEmCelulas(e), n = L.n, x = Math.floor(p.x), y = Math.floor(p.y);
        return (x < 0 || y < 0 || x >= n || y >= n) ? -1 : y * n + x;
    }
    function aberto(c, nm) { return !!(L.g[c] & DIR[nm].bit); }
    function vizinho(c, nm) { return c + DIR[nm].dy * L.n + DIR[nm].dx; }
    function saidas(c) { var k = 0; for (var nm in DIR) if (aberto(c, nm)) k++; return k; }
    function andar(passos) {          // executa uma lista de passos a partir da posição atual
        if (!passos.length) return;
        if (anim) { fila = passos; return; }   // termina o passo atual e continua
        fila = passos.slice(1); mover(passos[0]);
    }
    // Arrastar: o trem acompanha o dedo, mas só para células bem próximas (não resolve sozinho).
    function seguirDedo(e) {
        if (L.fim) return;
        var alvo = celulaDoPonteiro(e); if (alvo < 0 || alvo === L.pos) return;
        var cam = caminho(L.pos, alvo); if (cam.length < 2 || cam.length > 3) return;
        var passos = [];
        for (var i = 0; i < cam.length - 1; i++) for (var nm in DIR) { if (vizinho(cam[i], nm) === cam[i + 1] && aberto(cam[i], nm)) { passos.push(nm); break; } }
        andar(passos);
    }
    // Toque: o trem anda na direção tocada até a próxima curva, cruzamento ou até a linha tocada.
    function deslizar(e) {
        if (L.fim) return;
        var p = pontoEmCelulas(e), n = L.n, cx = L.pos % n + 0.5, cy = (L.pos / n | 0) + 0.5, dx = p.x - cx, dy = p.y - cy;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;           // tocou no próprio trem
        var horiz = Math.abs(dx) >= Math.abs(dy);
        var prim = horiz ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        var sec = horiz ? (Math.abs(dy) >= 0.5 ? (dy > 0 ? 'down' : 'up') : null) : (Math.abs(dx) >= 0.5 ? (dx > 0 ? 'right' : 'left') : null);
        var dir = aberto(L.pos, prim) ? prim : (sec && aberto(L.pos, sec) ? sec : null);
        if (!dir) return;                                                 // parede: não anda, sem aviso
        var tx = Math.floor(p.x), ty = Math.floor(p.y), c = L.pos, passos = [];
        while (aberto(c, dir) && passos.length < n) {
            c = vizinho(c, dir); passos.push(dir);
            if ((dir === 'left' || dir === 'right') ? (c % n) === tx : (c / n | 0) === ty) break;
            if (saidas(c) > 2 || L.pass && L.pass[c] || c === L.meta) break;   // cruzamento/passageiro: para e deixa escolher
        }
        andar(passos);
    }
    var toque = null;
    canvas.addEventListener('pointerdown', function (e) {
        toque = { x: e.clientX, y: e.clientY, arrasto: false };
        try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    });
    canvas.addEventListener('pointermove', function (e) {
        if (!toque) return;
        var lim = canvas.getBoundingClientRect().width / L.n * 0.35;
        if (!toque.arrasto && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > lim) toque.arrasto = true;
        if (toque.arrasto) seguirDedo(e);
    });
    canvas.addEventListener('pointerup', function (e) { if (toque && !toque.arrasto) deslizar(e); toque = null; });
    canvas.addEventListener('pointercancel', function () { toque = null; });

    $('btnAjuda').addEventListener('click', function () {
        L.ajuda = !L.ajuda; salvo.ajuda = L.ajuda; salvar(); botaoAjuda(); desenhar();
    });
    function botaoAjuda() {
        var b = $('btnAjuda'); b.setAttribute('aria-pressed', L.ajuda);
        b.textContent = L.ajuda ? '💡 Esconder bolinhas' : '💡 Mostrar bolinhas';
    }
    $('btnRepetir').addEventListener('click', function () { iniciar(L.seed); });
    $('btnNovo').addEventListener('click', function () { if ((salvo.rotina.ativa && feitosSessao >= salvo.rotina.total) || tempoAcabou) reiniciarSessao(); iniciar(novoSeed()); });
    $('vitProximo').addEventListener('click', function () { iniciar(novoSeed()); });
    $('vitFim').addEventListener('click', function () {
        $('vitoria').hidden = true; reiniciarSessao();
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

    /* ---------- Álbum de figurinhas ---------- */
    function abrirAlbum() {
        var g = $('albumGrade'), tem = Math.min(salvo.concluidos, FIGURINHAS.length); g.innerHTML = '';
        FIGURINHAS.forEach(function (f, i) {
            var b = document.createElement('button'); b.className = 'fig' + (i < tem ? '' : ' fig-vazia');
            if (i < tem) {
                b.innerHTML = '<span aria-hidden="true">' + f[0] + '</span><small>' + f[1] + '</small>'; b.setAttribute('aria-label', f[1]);
                b.addEventListener('click', function () { $('albumNome').textContent = f[0] + ' ' + f[1]; falar(f[1]); });
            } else {
                b.innerHTML = '<span aria-hidden="true">❔</span><small>' + (i + 1) + '</small>'; b.setAttribute('aria-label', 'Figurinha ' + (i + 1) + ', ainda escondida'); b.disabled = true;
            }
            g.appendChild(b);
        });
        $('albumConta').textContent = tem + ' de ' + FIGURINHAS.length + (tem >= FIGURINHAS.length ? ' — álbum completo! 🏆' : '');
        $('albumNome').textContent = tem ? 'Toque numa figurinha.' : 'Complete um labirinto para ganhar a primeira!';
        $('album').hidden = false; $('albumFechar').focus();
    }
    $('btnAlbum').addEventListener('click', abrirAlbum);
    $('albumFechar').addEventListener('click', function () { $('album').hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('album').hidden = true; });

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

    /* ---------- Voz dos pais (gravada e guardada só neste aparelho) ---------- */
    var FRASES = [
        { id: 'inicio', rotulo: 'Começo do labirinto', ex: '“Vamos lá, filho!”' },
        { id: 'vitoria', rotulo: 'Quando chega', ex: '“Muito bem! Chegou!”' },
        { id: 'fim', rotulo: 'Fim da rotina', ex: '“Terminou! Agora é hora do lanche.”' }
    ];
    var audios = {}, gravador = null, gravandoId = null, tocando = null;
    function banco() {
        return new Promise(function (ok, erro) {
            if (!window.indexedDB) return erro('sem indexedDB');
            var r = indexedDB.open('labirinto-voz', 1);
            r.onupgradeneeded = function () { r.result.createObjectStore('audios'); };
            r.onsuccess = function () { ok(r.result); }; r.onerror = function () { erro(r.error); };
        });
    }
    function bancoGravar(id, blob) {
        return banco().then(function (db) {
            return new Promise(function (ok, erro) {
                var tx = db.transaction('audios', 'readwrite'), st = tx.objectStore('audios');
                if (blob) st.put(blob, id); else st.delete(id);
                tx.oncomplete = ok; tx.onerror = function () { erro(tx.error); };
            });
        });
    }
    function bancoLerTudo() {
        return banco().then(function (db) {
            return new Promise(function (ok) {
                var res = {}, tx = db.transaction('audios', 'readonly'), cur = tx.objectStore('audios').openCursor();
                cur.onsuccess = function () { var c = cur.result; if (c) { res[c.key] = c.value; c.continue(); } else ok(res); };
                cur.onerror = function () { ok(res); };
            });
        });
    }
    function definirAudio(id, blob) {
        if (audios[id]) URL.revokeObjectURL(audios[id]);
        if (blob) audios[id] = URL.createObjectURL(blob); else delete audios[id];
    }
    function tocarVoz(id) {
        if (!audios[id] || salvo.usarMinhaVoz === false) return false;
        try { if (tocando) tocando.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); tocando = new Audio(audios[id]); var pr = tocando.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) { return false; }
        return true;
    }
    function montarVozes() {
        var box = $('listaVozes'); if (!box) return;
        if (!window.MediaRecorder || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            box.innerHTML = '<p class="dica">Este navegador não permite gravar áudio.</p>'; return;
        }
        box.innerHTML = '';
        FRASES.forEach(function (f) {
            var linha = document.createElement('div'); linha.className = 'voz-linha';
            var tem = !!audios[f.id], grav = gravandoId === f.id;
            linha.innerHTML = '<div class="voz-txt"><strong>' + f.rotulo + '</strong><br><small>Ex.: ' + f.ex + '</small></div>';
            var bG = document.createElement('button'); bG.className = 'btn pequeno' + (grav ? ' gravando' : '');
            bG.textContent = grav ? '⏹️ Parar' : (tem ? '🎙️ Regravar' : '🎙️ Gravar');
            bG.addEventListener('click', function () { grav ? pararGravacao() : gravar(f.id); });
            linha.appendChild(bG);
            if (tem && !grav) {
                var bO = document.createElement('button'); bO.className = 'btn pequeno'; bO.textContent = '▶️ Ouvir';
                bO.addEventListener('click', function () { var u = salvo.usarMinhaVoz; salvo.usarMinhaVoz = true; tocarVoz(f.id); salvo.usarMinhaVoz = u; });
                var bA = document.createElement('button'); bA.className = 'btn pequeno'; bA.textContent = '🗑️'; bA.setAttribute('aria-label', 'Apagar gravação: ' + f.rotulo);
                bA.addEventListener('click', function () { definirAudio(f.id, null); bancoGravar(f.id, null).catch(function () {}); montarVozes(); });
                linha.appendChild(bO); linha.appendChild(bA);
            }
            box.appendChild(linha);
        });
    }
    function gravar(id) {
        if (gravador) pararGravacao();
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
            var pedacos = [], rec = new MediaRecorder(stream);
            gravador = rec; gravandoId = id; montarVozes();
            rec.ondataavailable = function (e) { if (e.data && e.data.size) pedacos.push(e.data); };
            rec.onstop = function () {
                stream.getTracks().forEach(function (t) { t.stop(); });
                var blob = new Blob(pedacos, { type: rec.mimeType || 'audio/webm' });
                gravador = null; gravandoId = null;
                if (blob.size) { definirAudio(id, blob); bancoGravar(id, blob).catch(function () {}); }
                montarVozes();
            };
            rec.start();
            setTimeout(function () { if (gravador === rec && rec.state === 'recording') rec.stop(); }, 6000);   // no máximo 6 segundos
        }).catch(function () {
            gravador = null; gravandoId = null; montarVozes();
            alert('Não foi possível usar o microfone. Verifique a permissão do navegador.');
        });
    }
    function pararGravacao() { if (gravador && gravador.state === 'recording') gravador.stop(); }
    bancoLerTudo().then(function (tudo) { for (var k in tudo) definirAudio(k, tudo[k]); montarVozes(); }).catch(function () { montarVozes(); });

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
    function vagoesTexto() {
        var nv = numVagoes(salvo.estrelas), prox = VAGOES[nv];
        return 'Vagões do trem: ' + nv + ' de ' + VAGOES.length + (prox ? ' (próximo com ' + prox + ' estrelas, faltam ' + (prox - salvo.estrelas) + ')' : ' — todos conquistados! 🎉');
    }
    function atualizarStats() { if ($('vagoesInfo')) $('vagoesInfo').textContent = vagoesTexto(); $('totalEstrelas').textContent = salvo.estrelas; $('statTotal').textContent = salvo.concluidos; }

    $('optVoz').checked = !!salvo.voz; $('optBotoes').checked = !!salvo.botoes; aplicarBotoes();
    $('optSom').checked = !!salvo.som; $('optRastro').checked = !!salvo.rastro; $('optMov').checked = !!salvo.menosMov;
    $('optSom').addEventListener('change', function () { salvo.som = this.checked; salvar(); tom(440, 0.3, 0.06); });
    $('campoNome').value = nome();
    $('campoNome').addEventListener('input', function () { salvo.nome = this.value; salvar(); });
    $('campoNome').addEventListener('change', function () { msg(comNome('Olá!')); });
    $('optMinhaVoz').checked = salvo.usarMinhaVoz !== false;
    $('optMinhaVoz').addEventListener('change', function () { salvo.usarMinhaVoz = this.checked; salvar(); });
    $('optVoz').addEventListener('change', function () { salvo.voz = this.checked; salvar(); falar('Olá! Vamos brincar?'); });
    $('optBotoes').addEventListener('change', function () { salvo.botoes = this.checked; aplicarBotoes(); salvar(); });
    function aplicarBotoes() { document.querySelector('.direcoes').hidden = !salvo.botoes; }
    [0, 5, 10, 15, 20].forEach(function (m) {
        chip($('grupoTempo'), 'tempo', String(m), m ? m + ' min' : 'Sem limite', m === (+salvo.tempo || 0), function (v) { salvo.tempo = +v; salvar(); reiniciarSessao(); });
    });
    $('optVoltas').checked = !!salvo.voltas;
    $('optVoltas').addEventListener('change', function () { salvo.voltas = this.checked; salvar(); iniciar(L.seed); });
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
    (function () {   // trenzinho azul na barra de tempo
        var tt = $('tempoTrem'), cv = document.createElement('canvas'); cv.width = cv.height = 64; cv.style.cssText = 'width:32px;height:32px;display:block';
        desenharTrem(cv.getContext('2d'), 32, 34, 54, 1); tt.textContent = ''; tt.appendChild(cv);
    })();
    aplicarTema(); aplicarMov(); montarGrupos(); atualizarStats(); listas(); mostrarFoto(); renderTempo();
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
