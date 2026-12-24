/* Aventura do urso: jogo de plataforma calmo e original.
   Sem inimigos, sem buracos, sem vidas e sem tempo correndo. O urso só precisa chegar na casinha;
   os potes de mel são um extra. Opção de andar sozinho: a criança só toca para pular. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = window.LabNucleo;

    var jogo = {};
    try { jogo = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {}
    if (!jogo || typeof jogo !== 'object' || Array.isArray(jogo)) jogo = {};
    var hora = new Date().getHours(), tema = jogo.tema || 'auto';
    if (['mar', 'floresta', 'por-do-sol', 'noite'].indexOf(tema) < 0) tema = (hora >= 19 || hora < 6) ? 'noite' : 'mar';
    document.body.setAttribute('data-theme', tema);
    var noite = tema === 'noite';
    var menosMov = !!jogo.menosMov; if (menosMov) document.body.classList.add('menos-mov');
    var nome = String(jogo.nome || '').trim().split(' ')[0];

    var CH = 'aventura-v1', st = {};
    try { st = JSON.parse(localStorage.getItem(CH) || '{}'); } catch (e) {}
    if (!st || typeof st !== 'object' || Array.isArray(st)) st = {};
    st.fase = Math.max(1, Math.min(999, Math.floor(+st.fase) || 1));
    st.max = Math.max(0, Math.min(999, Math.floor(+st.max) || 0));
    st.sozinho = !!st.sozinho; st.alto = !!st.alto; st.viu = !!st.viu;
    st.contar = st.contar !== false; st.musica = !!st.musica; st.pulaSozinho = !!st.pulaSozinho; st.melTotal = Math.max(0, Math.floor(+st.melTotal) || 0);
    if (!st.douradas || typeof st.douradas !== 'object' || Array.isArray(st.douradas)) st.douradas = {};
    if (!st.amigos || typeof st.amigos !== 'object' || Array.isArray(st.amigos)) st.amigos = {};
    if (typeof st.urso !== 'string') st.urso = '';
    if (!st.melhor || typeof st.melhor !== 'object' || Array.isArray(st.melhor)) st.melhor = {};
    function salvarSt() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }

    function ursoAtual() {
        var id = st.urso || (String(jogo.avatar || '').indexOf('urso:') === 0 ? String(jogo.avatar).slice(5) : 'explorador');
        return N.URSOS.filter(function (x) { return x.id === id; })[0] || N.URSOS[0];
    }
    function oUrso() { return ursoAtual().nome.indexOf('Ursa') === 0 ? 'a ursa' : 'o urso'; }

    /* ---------- Cenários ---------- */
    var BIOMAS = [
        { nome: 'Floresta', e: '🌳', ceu: ['#a9dcff', '#eaf7ff'], topo: '#63b545', terra: '#8a5a3b', morro: '#9fd58a', deco: ['🌳', '🌲', '🌷', '🍄'], amigos: ['🐰', '🐿️', '🦋', '🦔'] },
        { nome: 'Praia', e: '🏖️', casa: '🏡', ceu: ['#8fd6ff', '#fff1cf'], topo: '#f0d27e', terra: '#cfa45c', morro: '#7cc7e8', deco: ['🌴', '🐚', '⛱️', '🌴'], amigos: ['🦀', '🐢', '🐦', '🦀'] },
        { nome: 'Neve', e: '❄️', neve: true, ceu: ['#cfe6ff', '#ffffff'], topo: '#ffffff', terra: '#8fa9c2', morro: '#e3eef8', deco: ['🌲', '⛄', '🌲', '❄️'], amigos: ['🐧', '🦊', '🐇', '🦉'] },
        { nome: 'Campo', e: '🌻', casa: '🏡', ceu: ['#ffd9a8', '#fff6e3'], topo: '#86c94f', terra: '#a06b45', morro: '#b9de8a', deco: ['🌻', '🌼', '🌾', '🌻'], amigos: ['🐄', '🐑', '🐝', '🐓'] },
        { nome: 'Noite estrelada', e: '🌙', escuro: true, ceu: ['#1d2a5c', '#46518f'], topo: '#5b8f62', terra: '#5a4334', morro: '#33406e', deco: ['🌲', '🍄', '🌳', '🌲'], amigos: ['🦉', '🐸', '🦔', '🐌'] }
    ];
    var NOMES = { '🐰': 'Coelho', '🐇': 'Lebre', '🐿️': 'Esquilo', '🦋': 'Borboleta', '🦔': 'Ouriço', '🦀': 'Caranguejo', '🐢': 'Tartaruga', '🐦': 'Passarinho',
        '🐧': 'Pinguim', '🦊': 'Raposa', '🦉': 'Coruja', '🐄': 'Vaca', '🐑': 'Ovelha', '🐝': 'Abelha', '🐓': 'Galo', '🐸': 'Sapo', '🐌': 'Caracol' };
    var TODOS_AMIGOS = ['🐰', '🐿️', '🦋', '🦔', '🦀', '🐢', '🐦', '🐧', '🦊', '🐇', '🦉', '🐄', '🐑', '🐝', '🐓', '🐸', '🐌'];
    var FEM = { 'Lebre': 1, 'Sapo': 0, 'Borboleta': 1, 'Tartaruga': 1, 'Raposa': 1, 'Coruja': 1, 'Vaca': 1, 'Ovelha': 1, 'Abelha': 1 };
    function oBicho(e) { var n = NOMES[e] || 'Amigo'; return (FEM[n] ? 'a ' : 'o ') + n.toLowerCase(); }
    // alguém da família espera na casinha (troca a cada fase)
    var familia = (Array.isArray(jogo.familia) ? jogo.familia : [{ id: 'mamae', e: '👩', nome: 'Mamãe' }, { id: 'papai', e: '👨', nome: 'Papai' }, { id: 'vovo', e: '👵', nome: 'Vovó' }]).filter(function (f) { return f && typeof f === 'object' && String(f.nome || '').trim(); });
    var fotos = {};
    function quemEspera(n) {
        if (!familia.length) return null;
        var f = familia[(n - 1) % familia.length];
        if (f.foto && typeof f.foto === 'string' && !fotos[f.id]) { fotos[f.id] = new Image(); fotos[f.id].src = f.foto; }
        return { nome: String(f.nome).trim(), e: typeof f.e === 'string' && f.e ? f.e : '🙂', foto: f.foto ? fotos[f.id] : null };
    }
    function bioma(n) { return BIOMAS[(n - 1) % BIOMAS.length]; }

    /* ---------- Fase (sempre a mesma para o mesmo número: dá para repetir) ---------- */
    var F = null;
    function gerarFase(n) {
        var r = N.mulberry32(n * 7919 + 13), W = Math.min(34 + n * 6, 100);
        var chao = [], h = 2, i, run = 0, plats = [], mel = [], deco = [], camas = [];
        for (i = 0; i < W; i++) {
            if (i >= 6 && i < W - 9 && run <= 0) {
                var sobe = r() < (n === 1 ? 0.55 : 0.5) ? 1 : -1;
                if (h + sobe < 1 || h + sobe > 4) sobe = -sobe;
                h += sobe; run = 3 + Math.floor(r() * 4);
            }
            chao.push(h); run--;
        }
        // trechos planos: plataformas de madeira, camas elásticas e potes de mel
        var ultimoMel = 3, rios = [], longe = function (i) { return !plats.some(function (p) { return i - p.x1 < 4; }) && !camas.some(function (c) { return i - c.x < 4; }) && !rios.some(function (c) { return i - c < 4; }); };
        for (i = 7; i < W - 10; i++) {
            var plano = chao[i - 1] === chao[i] && chao[i] === chao[i + 1] && chao[i + 1] === chao[i + 2];
            if (n > 2 && plano && chao[i] <= 2 && (r() < 0.14 || (!camas.length && i > 9)) && longe(i)) {
                camas.push({ x: i + 0.5, mola: 0 }); mel.push({ x: i + 1.7, y: chao[i] + 3.2 }); ultimoMel = i + 1; i += 3; continue;
            }
            if (n > 1 && plano && r() < 0.12 && longe(i)) {   // rio com ponte (a ponte é firme, ninguém cai)
                rios.push(i, i + 1, i + 2); mel.push({ x: i + 1.5, y: chao[i] + 1.5 }); ultimoMel = i + 1; i += 3; continue;
            }
            if (n > 1 && plano && r() < 0.18 && longe(i)) {
                var p = { x0: i - 0.5, x1: i + 2.5, y: chao[i] + 1.6 };
                plats.push(p); mel.push({ x: i + 1, y: p.y + 0.55 }); ultimoMel = i + 1; i += 3; continue;
            }
            if (i - ultimoMel >= 3 && chao[i - 1] === chao[i] && chao[i] === chao[i + 1]) {
                mel.push({ x: i + 0.5, y: chao[i] + (r() < 0.3 ? 1.5 : 0.55) }); ultimoMel = i;
            }
        }
        var b = bioma(n);
        for (i = 2; i < W - 8; i += 2 + Math.floor(r() * 3)) {
            if (camas.some(function (c) { return Math.abs(c.x - i - 0.5) < 1; })) continue;
            if (rios.indexOf(i) >= 0 || rios.indexOf(i - 1) >= 0 || rios.indexOf(i + 1) >= 0) continue;
            var amigo = r() < 0.3;
            deco.push({ x: i + 0.5, e: amigo ? b.amigos[Math.floor(r() * b.amigos.length)] : b.deco[Math.floor(r() * b.deco.length)], amigo: amigo, fase: r() * 6, salto: 0, balao: '', tBalao: 0, oi: false });
        }
        var nuvens = []; for (i = 0; i < 8; i++) nuvens.push({ x: r() * 40, y: 5.6 + r() * 1.6, s: 0.7 + r() * 0.6 });
        var estrelas = []; for (i = 0; i < 40; i++) estrelas.push({ x: r(), y: 0.45 + r() * 0.5, s: 0.5 + r(), f: r() * 6 });
        var vagalumes = []; for (i = 0; i < W / 3; i++) vagalumes.push({ x: r() * W, y: 2 + r() * 3, f: r() * 6 });
        var rio = {}; rios.forEach(function (c) { rio[c] = true; });
        var dourada;
        if (camas.length) { var cm0 = camas[0]; dourada = { x: cm0.x + 2.2, y: chao[Math.floor(cm0.x)] + 3.7 }; }
        else if (plats.length) { var pm = plats[Math.floor(plats.length / 2)]; dourada = { x: pm.x0 + 2.5, y: pm.y + 1.7 }; }
        else {
            for (var dc = Math.floor(W / 2); dc < W - 10; dc++) if (chao[dc - 1] === chao[dc] && chao[dc] === chao[dc + 1] && !mel.some(function (m) { return Math.abs(m.x - dc - 0.5) < 1.6; })) break;
            dourada = { x: dc + 0.5, y: chao[dc] + 1.6 };
        }
        var flocos = []; for (i = 0; i < 45; i++) flocos.push({ x: r(), y: r(), v: 0.04 + r() * 0.05, s: 0.5 + r(), f: r() * 6 });
        return { dourada: dourada, flocos: flocos, n: n, W: W, chao: chao, plats: plats, mel: mel, deco: deco, camas: camas, nuvens: nuvens, estrelas: estrelas, vagalumes: vagalumes, rio: rio, casa: W - 6, bioma: b };
    }

    /* ---------- Estado ---------- */
    var G = 30, VEL = 4.2, MEIA = 0.32;
    var u = { x: 2.5, y: 2, vy: 0, chao: true, lado: 1, andando: false };
    var pegos = 0, chegou = false, tCoiote = 0, tPulo = 0, parado = 0, avisouPulo = false, tempoJogo = 0, brilhos = [], confete = [];
    var achouDourada = false, frutas = [], distAndada = 0, tParado = 0, tFeliz = 0, tPiscar = 0, proxPiscar = 3, tEntrada = -1, alfaUrso = 1, naCama = null, pulosCama = 0, junto = null, rastro = [], pouso = 0, poeira = [], espera = null, avisouEspera = false;
    var segura = { esq: false, dir: false }, passoTeclado = 0, passoLado = 1;

    function novo(proxima, repetir) {
        if (proxima) { st.fase++; salvarSt(); }
        F = gerarFase(st.fase);
        u = { x: 2.5, y: F.chao[2], vy: 0, chao: true, lado: 1, andando: false };
        pegos = 0; chegou = false; parado = 0; achouDourada = false; frutas = []; brilhos = []; confete = []; tempoJogo = 0; tEntrada = -1; alfaUrso = 1; naCama = null; pulosCama = 0;
        junto = null; tParado = 0; tFeliz = 0; rastro = [{ x: u.x, y: u.y }]; pouso = 0; poeira = []; espera = quemEspera(st.fase); avisouEspera = false;
        $('fim').hidden = true; $('btnPular').classList.remove('chama');
        $('hudFase').textContent = 'Fase ' + st.fase + ' ' + F.bioma.e;
        hud(); ajustar();
        $('msg').textContent = 'Leve ' + oUrso() + ' até a casinha 🏠 e pegue os potes de mel 🍯.';
        $('inicioE').textContent = F.bioma.e; $('inicioFase').textContent = 'Fase ' + st.fase;
        $('inicioNome').textContent = F.bioma.nome; $('inicioQuem').textContent = espera ? '🏠 ' + espera.nome + ' espera na casinha' : '🏠 Até a casinha!';
        $('inicio').hidden = false; tInicio = 2.4;
        if ($('ajuda').hidden) falar(fraseInicio(repetir));
    }
    var tInicio = 0;
    function fraseInicio(repetir) {
        return (repetir ? 'Vamos de novo! ' : 'Fase ' + st.fase + '. ' + F.bioma.nome + '! ') + 'Vamos levar ' + oUrso() + ' até a casinha.' + (espera ? ' ' + espera.nome + ' está esperando.' : '');
    }
    function tirarInicio() { if (!$('inicio').hidden) { $('inicio').hidden = true; tInicio = 0; } }
    $('inicio').addEventListener('pointerdown', function (e) { e.preventDefault(); ac(); tirarInicio(); });
    function hud() {
        $('hudMel').textContent = '🍯 ' + pegos + ' de ' + F.mel.length + (achouDourada ? ' ⭐' : '');
        var pc = Math.max(0, Math.min(100, (u.x - 2.5) / (F.casa - 2.5) * 100)).toFixed(1) + '%';
        $('barraCaminho').style.width = pc; $('marcaUrso').style.left = pc;
    }

    /* ---------- Física simples em "quadradinhos" ---------- */
    function alturaCol(c) { return (c < 0 || c >= F.W) ? 99 : F.chao[c]; }
    function pedirPulo() { if (!$('inicio').hidden) { tirarInicio(); return; } if (!chegou) tPulo = 0.15; ac(); }
    function passo(dt) {
        tempoJogo += dt;
        var dir = 0;
        if (st.sozinho) dir = 1;
        else {
            if (segura.dir || (passoTeclado > 0 && passoLado > 0)) dir += 1;
            if (segura.esq || (passoTeclado > 0 && passoLado < 0)) dir -= 1;
        }
        if (passoTeclado > 0) passoTeclado -= dt;
        if (dir) u.lado = dir;
        // andar
        var x0 = u.x, nx = u.x + dir * VEL * dt;
        if (dir > 0) { var cf = Math.floor(nx + MEIA); if (alturaCol(cf) > u.y + 0.05) nx = cf - MEIA - 0.001; }
        if (dir < 0) { var ct = Math.floor(nx - MEIA); if (alturaCol(ct) > u.y + 0.05) nx = ct + 1 + MEIA + 0.001; }
        u.x = Math.max(0.5, Math.min(F.W - 0.5, nx));
        var andou = Math.abs(u.x - x0) > 0.0005;
        distAndada += Math.abs(u.x - x0);
        if (andou || dir || !u.chao || tPulo > 0) tParado = 0; else tParado += dt;
        u.andando = andou && u.chao;
        // pulo (com uma folguinha antes e depois do chão, para não frustrar)
        tCoiote = u.chao ? 0.12 : Math.max(0, tCoiote - dt);
        if (tPulo > 0) {
            tPulo -= dt;
            if (tCoiote > 0) {
                var sobreCama = F.camas.filter(function (c) { return Math.abs(u.x - c.x) < 0.55 && Math.abs(u.y - F.chao[Math.floor(c.x)]) < 0.01; })[0];
                if (sobreCama) { u.vy = 15; sobreCama.mola = 0.3; molejo(); pulosCama = 1; } else { u.vy = st.alto ? 13 : 11; boing(); }
                u.chao = false; tCoiote = 0; tPulo = 0;
            }
        }
        // cair
        var y0 = u.y; u.vy -= G * dt; if (u.vy < -18) u.vy = -18; u.y += u.vy * dt;
        var base = Math.max(alturaCol(Math.floor(u.x - MEIA + 0.02)), alturaCol(Math.floor(u.x + MEIA - 0.02)));
        if (u.vy <= 0) F.plats.forEach(function (p) {
            if (y0 >= p.y - 0.001 && u.y <= p.y && u.x + MEIA > p.x0 && u.x - MEIA < p.x1) base = Math.max(base, p.y);
        });
        var estavaNoAr = !u.chao, vyQueda = u.vy;
        if (u.y <= base) { u.y = base; u.vy = 0; u.chao = true; } else u.chao = false;
        if (estavaNoAr && u.chao && vyQueda < -6 && !menosMov) {
            pouso = 0.16;
            for (var k = 0; k < 6; k++) poeira.push({ x: u.x + (k - 2.5) * 0.12, y: u.y + 0.05, vx: (k - 2.5) * 0.5, t: 0 });
        }
        // cama elástica: pula sozinho ao pisar (um pulo grande e um menor, depois para)
        var cama = null;
        if (u.chao) F.camas.forEach(function (c) { if (Math.abs(u.x - c.x) < 0.55 && Math.abs(u.y - F.chao[Math.floor(c.x)]) < 0.01) cama = c; });
        if (cama && cama !== naCama && pulosCama < 2) {
            u.vy = pulosCama ? 9 : 15; u.chao = false; pulosCama++; cama.mola = 0.3; molejo();
        } else if (!cama && u.chao) pulosCama = 0;
        if (u.chao) naCama = cama; else naCama = null;
        F.camas.forEach(function (c) { c.mola = Math.max(0, c.mola - dt); });
        // ficou parado num degrau? mostra o botão de pular
        if (dir && !andou && u.chao) parado += dt; else parado = 0;
        if (st.pulaSozinho && parado > 0.25 && tPulo <= 0) tPulo = 0.15;
        if (parado > 1.2) {
            $('btnPular').classList.add('chama');
            if (!avisouPulo) { avisouPulo = true; $('msg').textContent = 'Toque em ⬆ Pular para subir!'; falar('Toque em pular para subir!'); }
        } else if (!u.chao) $('btnPular').classList.remove('chama');
        // mel
        F.mel.forEach(function (m) {
            if (!m.pego && Math.abs(u.x - m.x) < 0.65 && Math.abs(u.y + 0.45 - m.y) < 0.8) {
                m.pego = true; pegos++; plim(); tFeliz = 0.7;
                if (!menosMov) brilhos.push({ x: m.x, y: m.y, t: 0 });
                var todos = pegos === F.mel.length;
                $('msg').textContent = todos ? 'Pegou todos os potes de mel! 🍯' : 'Mel! 🍯 ' + pegos + ' de ' + F.mel.length;
                if (st.contar) falar(todos ? pegos + '! Todos os potes!' : String(pegos));
            }
        });
        // estrela dourada escondida
        var D = F.dourada;
        if (!achouDourada && Math.abs(u.x - D.x) < 0.7 && Math.abs(u.y + 0.45 - D.y) < 0.85) {
            achouDourada = true; st.douradas[st.fase] = true; salvarSt(); brilho(); tFeliz = 1.2; hud();
            if (!menosMov) for (var bi = 0; bi < 5; bi++) brilhos.push({ x: D.x + (bi - 2) * 0.3, y: D.y, t: -bi * 0.08 });
            $('msg').textContent = 'Achou a estrela dourada escondida! ⭐'; falar('Achou a estrela dourada!');
        }
        // amigos dizem "oi" quando o urso passa
        F.deco.forEach(function (d) {
            if (d.amigo && !d.oi && Math.abs(u.x - d.x) < 1.1) {
                d.oi = true;
                if (!junto) {
                    junto = { e: d.e, x: d.x, y: F.chao[Math.floor(d.x)] }; d.foi = true; piu();
                    junto.novo = !st.amigos[d.e]; st.amigos[d.e] = (+st.amigos[d.e] || 0) + 1; salvarSt();
                    rastro = [{ x: d.x, y: junto.y }, { x: u.x, y: u.y }];
                    var txt = oBicho(d.e).replace(/^./, function (c) { return c.toUpperCase(); }) + ' vai junto!';
                    $('msg').textContent = txt + ' ' + d.e; falar(txt);
                } else cumprimentar(d, 'Oi!', false);
            }
        });
        var ul = rastro[rastro.length - 1];
        if (Math.abs(u.x - ul.x) + Math.abs(u.y - ul.y) > 0.05) { rastro.push({ x: u.x, y: u.y }); if (rastro.length > 60) rastro.shift(); }
        if (espera && !avisouEspera && F.casa - u.x < 5) { avisouEspera = true; $('msg').textContent = espera.nome + ' está esperando na casinha! 🏠'; }
        if (andou || !u.chao) hud();
        if (u.x >= F.casa) chegar();
    }
    function cumprimentar(d, txt, falarNome) {
        d.balao = txt; d.tBalao = 1.8; d.salto = 0.5; piu();
        if (falarNome) falar(txt);
    }
    function animar(dt) {
        brilhos = brilhos.filter(function (b) { b.t += dt; return b.t < 0.7; });
        frutas = frutas.filter(function (f) { f.t += dt; if (f.y > f.chao) { f.vy -= 20 * dt; f.y = Math.max(f.chao, f.y + f.vy * dt); } return f.t < 2.2; });
        if (F && F.bioma.neve && !menosMov) F.flocos.forEach(function (fl) { fl.y = (fl.y + fl.v * dt) % 1; });
        if (F) F.deco.forEach(function (d) { if (d.mexe) d.mexe = Math.max(0, d.mexe - dt); });
        poeira = poeira.filter(function (p) { p.t += dt; p.x += p.vx * dt; p.y += 0.4 * dt; return p.t < 0.4; });
        pouso = Math.max(0, pouso - dt); tFeliz = Math.max(0, tFeliz - dt);
        proxPiscar -= dt; if (proxPiscar <= 0) { tPiscar = 0.15; proxPiscar = 2.5 + Math.random() * 2.5; } tPiscar = Math.max(0, tPiscar - dt);
        if (junto) {   // o amigo segue o urso, uns passinhos atrás
            var alvo = rastro[Math.max(0, rastro.length - 16)];
            junto.lado = alvo.x > junto.x + 0.01 ? 1 : alvo.x < junto.x - 0.01 ? -1 : junto.lado || 1;
            junto.anda = Math.abs(alvo.x - junto.x) > 0.02;
            junto.x += (alvo.x - junto.x) * Math.min(1, dt * 8); junto.y += (alvo.y - junto.y) * Math.min(1, dt * 8);
        }
        confete = confete.filter(function (c) { c.t += dt; c.y -= c.v * dt; c.x += Math.sin(c.t * 3 + c.f) * 0.6 * dt; return c.t < 3; });
        if (F) F.deco.forEach(function (d) { d.salto = Math.max(0, d.salto - dt); d.tBalao = Math.max(0, d.tBalao - dt); });
    }

    /* ---------- Chegada: o urso entra na casinha ---------- */
    function chegar() {
        chegou = true; segura.esq = segura.dir = false; tEntrada = 0;
        $('btnPular').classList.remove('chama'); festa();
        if (!menosMov) for (var i = 0; i < 40; i++) confete.push({ x: camX + Math.random() * (cv.width / T), y: 8.5 + Math.random() * 2, v: 1.2 + Math.random() * 1.2, f: Math.random() * 6, t: 0, cor: ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'][i % 5] });
    }
    function entrar(dt) {
        tEntrada += dt; u.lado = 1; u.andando = true;
        if (u.x < F.casa + 1) { distAndada += Math.min(2 * dt, F.casa + 1 - u.x); u.x = Math.min(F.casa + 1, u.x + 2 * dt); } else u.andando = false;
        rastro.push({ x: u.x, y: u.y });
        alfaUrso = Math.max(0, 1 - tEntrada / 0.9);
        if (tEntrada >= 1.3) { tEntrada = -1; vitoria(); }
    }
    function vitoria() {
        var r = N.ganharPremio();   // mesmo progresso dos labirintos (estrelas e álbum)
        var todos = pegos === F.mel.length;
        var antes = st.melTotal; st.melTotal += pegos;
        st.max = Math.max(st.max, st.fase); st.melhor[st.fase] = Math.max(+st.melhor[st.fase] || 0, pegos); salvarSt(); resumo();
        var marco = Math.floor(st.melTotal / 50) > Math.floor(antes / 50) ? Math.floor(st.melTotal / 50) * 50 : 0;
        if (window.LabTempo && LabTempo.acabou()) { LabTempo.mostrarFim(falar); novo(true); return; }
        $('fimIcone').textContent = todos ? '🍯' : '🏠';
        $('tFim').textContent = todos ? 'Pegou todos os potes!' : 'Chegou na casinha!';
        var t = (nome ? 'Muito bem, ' + nome + '! ' : 'Muito bem! ') + (todos ? 'Chegou na casinha com todos os ' + pegos + ' potes de mel! 🌟' : 'Chegou na casinha e pegou ' + pegos + ' de ' + F.mel.length + ' potes de mel.');
        if (junto) t += ' ' + oBicho(junto.e).replace(/^./, function (c) { return c.toUpperCase(); }) + ' veio junto!' + (junto.novo ? ' Amigo novo nos 🐾 Amigos!' : '');
        if (achouDourada) t += ' Achou a estrela dourada! ⭐';
        if (espera) t += ' ' + espera.nome + ' estava esperando!';
        if (marco) t += ' Você já juntou ' + marco + ' potes de mel! 🍯🎉';
        var potes = $('fimPotes'); potes.innerHTML = '';
        F.mel.forEach(function (m, i) { var sp = document.createElement('span'); sp.textContent = '🍯'; if (i >= pegos) sp.className = 'vazio'; potes.appendChild(sp); });
        $('fimTexto').textContent = t + N.textoPremio(r);
        $('fim').hidden = false; $('btnProximo').focus();
        falar($('tFim').textContent + ' ' + $('fimTexto').textContent);
    }

    /* ---------- Desenho ---------- */
    var cv = $('tela'), g = cv.getContext('2d'), T = 40, dpr = 1, ursoImg = {}, ursoMedida = null, camX = 0;
    /* Quadros do urso, feitos na hora e guardados: andar (4), pulo, aceno, piscar e sorriso */
    var PASSOS = [1, 0, -1, 0];
    function quadroUrso(chave, lado) {
        var k = chave + lado; if (ursoImg[k]) return ursoImg[k];
        var m = ursoMedida, pose = {};
        if (chave.indexOf('andar') === 0) pose.passo = PASSOS[+chave.charAt(5)];
        if (chave.indexOf('pulo') === 0) { pose.bracos = 'cima'; pose.passo = 0.6; }
        if (chave.indexOf('tchau') === 0) { pose.bracos = 'tchau'; pose.aceno = chave.charAt(5) === '1' ? 1 : -1; pose.boca = 'aberta'; }
        if (chave.indexOf('F') > 0) pose.boca = 'aberta';
        if (chave.indexOf('P') > 0) pose.olhos = 'fechados';
        var c = document.createElement('canvas'); c.width = c.height = m.S;
        N.desenharUrso(c.getContext('2d'), m.S / 2, m.S - 0.5 * m.tam, m.tam, lado, m.est, pose);
        return (ursoImg[k] = c);
    }
    function chaveUrso() {
        var k;
        if (!u.chao && tEntrada < 0) k = 'pulo';
        else if (u.andando) k = 'andar' + (Math.floor(distAndada / 0.22) % 4);
        else if (tParado > 5 && (tParado - 5) % 9 < 2.4) k = 'tchau' + (Math.floor(tParado * 5) % 2);
        else k = 'parado';
        if (tFeliz > 0 && k.indexOf('tchau') < 0) k += '-F';
        if (tPiscar > 0 && k !== 'pulo') k += '-P';
        return k;
    }
    function ajustar() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        var w = cv.clientWidth || 320, h = cv.clientHeight || 240;
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        T = cv.height / 8;
        var est = ursoAtual().est, tam = T * 1.15, S = Math.ceil(tam * 1.6);
        ursoImg = {}; ursoMedida = { est: est, tam: tam, S: S };
        desenhar();
    }
    var spriteEmoji = {}, nSprites = 0;
    function emoji(e, x, y, tam) {
        var k = e + '|' + Math.round(tam), c = spriteEmoji[k];
        if (!c) {
            if (nSprites > 300) { spriteEmoji = {}; nSprites = 0; }
            var lado = Math.ceil(tam * 1.5); c = document.createElement('canvas'); c.width = c.height = lado;
            var cg = c.getContext('2d'); cg.textAlign = 'center'; cg.textBaseline = 'alphabetic'; cg.fillStyle = '#000';
            cg.font = Math.round(tam) + 'px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; cg.fillText(e, lado / 2, lado * 0.8);
            spriteEmoji[k] = c; nSprites++;
        }
        g.drawImage(c, x - c.width / 2, y - c.height * 0.8);
    }
    function balao(txt, x, y) {
        g.font = '800 ' + Math.round(T * 0.42) + 'px system-ui,sans-serif';
        var w = g.measureText(txt).width + T * 0.5, h = T * 0.66, bx = Math.max(4, Math.min(cv.width - w - 4, x - w / 2)), by = y - h;
        g.fillStyle = '#fff'; g.strokeStyle = '#2b3a4a'; g.lineWidth = Math.max(2, T * 0.04);
        g.beginPath(); if (g.roundRect) g.roundRect(bx, by, w, h, h / 2); else g.rect(bx, by, w, h);
        g.moveTo(x - T * 0.12, by + h); g.lineTo(x, by + h + T * 0.18); g.lineTo(x + T * 0.12, by + h);
        g.fill(); g.stroke();
        g.fillStyle = '#1b2a3a'; g.textBaseline = 'middle'; g.fillText(txt, bx + w / 2, by + h / 2); g.textBaseline = 'alphabetic';
    }
    function desenhar() {
        if (!F) return;
        var W = cv.width, H = cv.height, b = F.bioma, vis = W / T;
        camX = Math.max(0, Math.min(Math.max(0, F.W - vis), u.x - vis * 0.38));
        var sx = function (wx) { return (wx - camX) * T; }, sy = function (wy) { return H - wy * T; };
        // céu
        var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, b.ceu[0]); gr.addColorStop(1, b.ceu[1]);
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        // nuvens e morros ao fundo (sem deslizar quando "menos movimento")
        if (b.escuro) {   // lua, estrelas piscando devagar
            F.estrelas.forEach(function (e) { g.globalAlpha = menosMov ? 0.8 : 0.5 + 0.4 * Math.sin(tempoJogo * 1.5 + e.f); g.fillStyle = '#fff8d0'; g.beginPath(); g.arc(e.x * W, (1 - e.y) * H, T * 0.03 * e.s, 0, 7); g.fill(); });
            g.globalAlpha = 1; g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(W * 0.8, H * 0.2, T * 0.5, 0, 7); g.fill();
            g.fillStyle = b.ceu[0]; g.beginPath(); g.arc(W * 0.8 + T * 0.22, H * 0.2 - T * 0.1, T * 0.42, 0, 7); g.fill();
        }
        var par = menosMov ? 0 : 0.3;
        g.fillStyle = b.escuro ? 'rgba(200,210,255,.18)' : 'rgba(255,255,255,.9)';
        F.nuvens.forEach(function (n) {
            var x = ((n.x * T - camX * T * par) % (W + 3 * T) + W + 3 * T) % (W + 3 * T) - 1.5 * T, y = sy(n.y), s = n.s * T;
            g.beginPath(); g.ellipse(x, y, s * 0.9, s * 0.42, 0, 0, 7); g.ellipse(x + s * 0.55, y + s * 0.08, s * 0.6, s * 0.32, 0, 0, 7); g.ellipse(x - s * 0.55, y + s * 0.1, s * 0.5, s * 0.28, 0, 0, 7); g.fill();
        });
        var parM = menosMov ? 0 : 0.5;
        g.fillStyle = b.morro; g.beginPath(); g.moveTo(0, H);
        for (var px = 0; px <= W + 8; px += 8) { var wx = px / T + camX * parM; g.lineTo(px, sy(2.6 + Math.sin(wx * 0.33) * 0.9 + Math.sin(wx * 0.11) * 0.6)); }
        g.lineTo(W, H); g.closePath(); g.fill();
        g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        // enfeites e amigos (atrás do chão)
        var c0 = Math.max(0, Math.floor(camX) - 1), c1 = Math.min(F.W - 1, Math.ceil(camX + vis) + 1);
        F.deco.forEach(function (d) {
            if (d.foi || d.x < c0 - 1 || d.x > c1 + 1) return;
            var pulinho = d.amigo && !menosMov ? Math.abs(Math.sin(tempoJogo * 2 + d.fase)) * T * 0.12 : 0;
            if (d.salto > 0) pulinho += Math.sin(d.salto / 0.5 * Math.PI) * T * 0.45;
            var dx0 = sx(d.x), dy0 = sy(F.chao[Math.floor(d.x)]) - pulinho + T * 0.08;
            if (d.mexe > 0) { g.save(); g.translate(dx0, dy0); g.rotate(Math.sin(d.mexe * 22) * 0.14 * (d.mexe / 0.6)); emoji(d.e, 0, 0, T * 1.15); g.restore(); }
            else emoji(d.e, dx0, dy0, d.amigo ? T * 0.75 : T * 1.15);
        });
        // casinha
        var hc = F.chao[F.casa];
        emoji(b.casa || '🏠', sx(F.casa + 1), sy(hc) + T * 0.2, T * 2.3);
        emoji('🚩', sx(F.casa - 0.2), sy(hc) + T * 0.1, T * 0.9);
        if (espera) {
            var ex = sx(F.casa + 2.6), ey = sy(hc), r = T * 0.42, acena = menosMov ? 0 : Math.abs(Math.sin(tempoJogo * 2.5)) * T * 0.08;
            if (espera.foto && espera.foto.complete && espera.foto.naturalWidth) {
                g.save(); g.beginPath(); g.arc(ex, ey - r - T * 0.1 - acena, r, 0, 7); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.clip();
                var im = espera.foto, k = Math.max(2 * r / im.naturalWidth, 2 * r / im.naturalHeight);
                g.drawImage(im, ex - im.naturalWidth * k / 2, ey - r - T * 0.1 - acena - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
                g.restore(); g.strokeStyle = '#fff'; g.lineWidth = T * 0.06; g.beginPath(); g.arc(ex, ey - r - T * 0.1 - acena, r, 0, 7); g.stroke();
            } else emoji(espera.e, ex, ey - acena + T * 0.05, T * 0.9);
            if (F.casa - u.x < 6) balao(espera.nome, ex, ey - T * 1.05);
        }
        // chão
        for (var c = c0; c <= c1; c++) {
            var x = sx(c), y = sy(F.chao[c]);
            if (F.rio[c]) {   // água com ondinhas e uma ponte de madeira firme por cima
                var wx0 = Math.floor(x), ww = Math.ceil(T) + 1;
                g.fillStyle = b.escuro ? '#2b5c8f' : '#4fb3e8'; g.fillRect(wx0, y + T * 0.45, ww, H - y);
                g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, T * 0.04);
                for (var o = 0; o < 3; o++) { var oy = y + T * (0.8 + o * 0.6), of = menosMov ? 0 : Math.sin(tempoJogo * 2 + c + o) * T * 0.1; g.beginPath(); g.moveTo(wx0 + T * 0.15 + of, oy); g.quadraticCurveTo(wx0 + T * 0.35 + of, oy - T * 0.1, wx0 + T * 0.55 + of, oy); g.stroke(); }
                g.fillStyle = '#a5693a'; g.fillRect(wx0, y, ww, T * 0.2);
                g.fillStyle = '#7a4a25'; for (var tb = 0; tb < 3; tb++) g.fillRect(wx0 + tb * T / 3, y, Math.max(1, T * 0.03), T * 0.2);
                g.fillRect(wx0 + T * 0.45, y - T * 0.45, T * 0.08, T * 0.45); g.fillRect(wx0, y - T * 0.42, ww, T * 0.06);
                continue;
            }
            g.fillStyle = b.terra; g.fillRect(Math.floor(x), y, Math.ceil(T) + 1, H - y);
            g.fillStyle = b.topo; g.fillRect(Math.floor(x), y, Math.ceil(T) + 1, T * 0.24);
            g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(Math.floor(x), y + T * 0.24, Math.ceil(T) + 1, T * 0.06);
        }
        // peixinho que pula no rio (só de enfeite)
        for (var cr = c0; cr <= c1; cr++) if (F.rio[cr] && F.rio[cr + 1] && !F.rio[cr - 1] && !menosMov) {
            var fp = (tempoJogo * 0.6 + cr * 0.37) % 3; if (fp < 0.8) emoji('🐟', sx(cr + 1.5), sy(F.chao[cr] - 0.4 - Math.sin(fp / 0.8 * Math.PI) * 0.7), T * 0.5);
        }
        if (b.escuro) F.vagalumes.forEach(function (v) {   // vaga-lumes
            var vx = v.x + (menosMov ? 0 : Math.sin(tempoJogo * 0.7 + v.f) * 0.4), vy = v.y + (menosMov ? 0 : Math.cos(tempoJogo * 0.9 + v.f) * 0.3);
            if (vx < c0 - 1 || vx > c1 + 1) return;
            g.globalAlpha = menosMov ? 0.8 : 0.45 + 0.45 * Math.sin(tempoJogo * 2 + v.f); g.fillStyle = '#fff59d';
            g.beginPath(); g.arc(sx(vx), sy(vy), T * 0.06, 0, 7); g.fill(); g.globalAlpha = 0.25; g.beginPath(); g.arc(sx(vx), sy(vy), T * 0.16, 0, 7); g.fill(); g.globalAlpha = 1;
        });
        // camas elásticas (listradas, afundam um pouco quando o urso pula)
        F.camas.forEach(function (cm) {
            if (cm.x < c0 - 1 || cm.x > c1 + 1) return;
            var x = sx(cm.x - 0.6), y = sy(F.chao[Math.floor(cm.x)]), w = 1.2 * T, af = cm.mola > 0 ? T * 0.12 * (cm.mola / 0.3) : 0;
            for (var k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#e53935'; g.fillRect(x + k * w / 6, y + af, w / 6 + 0.5, T * 0.2); }
            g.fillStyle = '#455a64'; g.fillRect(x - T * 0.06, y - T * 0.04, T * 0.1, T * 0.34); g.fillRect(x + w - T * 0.04, y - T * 0.04, T * 0.1, T * 0.34);
            g.globalAlpha = menosMov ? 0.7 : 0.55 + 0.25 * Math.sin(tempoJogo * 3); emoji('⬆️', sx(cm.x), y - T * 0.25, T * 0.45); g.globalAlpha = 1;
        });
        // plataformas de madeira
        F.plats.forEach(function (p) {
            var x = sx(p.x0), y = sy(p.y), w = (p.x1 - p.x0) * T;
            g.fillStyle = '#a5693a'; g.fillRect(x, y, w, T * 0.32);
            g.fillStyle = '#7a4a25'; g.fillRect(x, y + T * 0.26, w, T * 0.06);
            g.fillStyle = '#c8874f'; g.fillRect(x, y, w, T * 0.07);
        });
        // mel
        F.mel.forEach(function (m) {
            if (m.pego || m.x < c0 - 1 || m.x > c1 + 1) return;
            var f = menosMov ? 0 : Math.sin(tempoJogo * 3 + m.x) * T * 0.06;
            emoji('🍯', sx(m.x), sy(m.y) + T * 0.3 + f, T * 0.7);
        });
        // estrela dourada (gira devagar e brilha)
        if (!achouDourada && F.dourada.x > c0 - 1 && F.dourada.x < c1 + 1) {
            var dxs = sx(F.dourada.x), dys = sy(F.dourada.y), rr = T * 0.32, gi = menosMov ? 0 : tempoJogo * 1.2;
            g.globalAlpha = 0.35; g.fillStyle = '#fff59d'; g.beginPath(); g.arc(dxs, dys, rr * 1.7, 0, 7); g.fill(); g.globalAlpha = 1;
            g.fillStyle = '#ffc107'; g.strokeStyle = '#b8860b'; g.lineWidth = Math.max(1.5, T * 0.04); g.beginPath();
            for (var si = 0; si < 10; si++) { var sa = gi - Math.PI / 2 + si * Math.PI / 5, sr = si % 2 ? rr * 0.45 : rr; g.lineTo(dxs + Math.cos(sa) * sr, dys + Math.sin(sa) * sr); }
            g.closePath(); g.fill(); g.stroke();
        }
        frutas.forEach(function (f) { g.globalAlpha = Math.min(1, (2.2 - f.t) / 0.5); emoji(f.e, sx(f.x), sy(f.y) + T * 0.05, T * 0.45); g.globalAlpha = 1; });
        brilhos.forEach(function (bb) { if (bb.t < 0) return; g.globalAlpha = 1 - bb.t / 0.7; emoji('✨', sx(bb.x), sy(bb.y + bb.t * 1.2) + T * 0.3, T * 0.6); g.globalAlpha = 1; });
        // urso
        if (junto && alfaUrso > 0) {   // amigo que vai junto, atrás do urso
            var jb = (junto.anda && !menosMov) ? Math.abs(Math.sin(tempoJogo * 12 + 1)) * T * 0.12 : 0;
            g.globalAlpha = alfaUrso; emoji(junto.e, sx(junto.x), sy(junto.y) - jb + T * 0.08, T * 0.7); g.globalAlpha = 1;
        }
        var img = ursoMedida ? quadroUrso(chaveUrso(), u.lado || 1) : null;
        if (img && alfaUrso > 0) {
            var bob = (u.andando && !menosMov) ? Math.abs(Math.sin(tempoJogo * 14)) * T * 0.07 : 0;
            var ex2 = 1, ey2 = 1;   // achata ao pousar e estica ao subir
            if (!menosMov) { if (pouso > 0) { var q = pouso / 0.16; ey2 = 1 - 0.16 * q; ex2 = 1 + 0.12 * q; } else if (!u.chao && u.vy > 3) { ey2 = 1.06; ex2 = 0.96; } }
            g.globalAlpha = alfaUrso; g.save(); g.translate(sx(u.x), sy(u.y) - bob + T * 0.02); g.scale(ex2, ey2);
            g.drawImage(img, -img.width / 2, -img.height); g.restore();
            g.globalAlpha = 1;
        }
        poeira.forEach(function (p) { g.globalAlpha = 0.5 * (1 - p.t / 0.4); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx(p.x), sy(p.y), T * (0.08 + p.t * 0.25), 0, 7); g.fill(); g.globalAlpha = 1; });
        // balões dos amigos
        F.deco.forEach(function (d) {
            if (d.tBalao > 0 && d.x > c0 - 1 && d.x < c1 + 1) { g.globalAlpha = Math.min(1, d.tBalao / 0.3); balao(d.balao, sx(d.x), sy(F.chao[Math.floor(d.x)] + 1.05)); g.globalAlpha = 1; }
        });
        // neve caindo devagar
        if (b.neve && !menosMov) { g.fillStyle = 'rgba(255,255,255,.9)'; F.flocos.forEach(function (fl) { var fx = ((fl.x * W + Math.sin(tempoJogo + fl.f) * T * 0.3) % W + W) % W; g.beginPath(); g.arc(fx, fl.y * H, T * 0.045 * fl.s, 0, 7); g.fill(); }); }
        // confete da chegada
        confete.forEach(function (cf) { g.fillStyle = cf.cor; g.save(); g.translate(sx(cf.x), sy(cf.y)); g.rotate(cf.t * 4 + cf.f); g.fillRect(-T * 0.08, -T * 0.04, T * 0.16, T * 0.08); g.restore(); });
        if (noite && !b.escuro) { g.fillStyle = 'rgba(12,22,52,.32)'; g.fillRect(0, 0, W, H); }
    }

    /* ---------- Laço do jogo (para quando há uma janela aberta) ---------- */
    var ultimo = 0;
    function janelaAberta() { return !!document.querySelector('.sobreposicao:not([hidden])'); }
    function quadro(t) {
        var dt = ultimo ? Math.min((t - ultimo) / 1000, 1 / 30) : 0; ultimo = t;
        if (F && dt > 0) {
            if (tEntrada >= 0) { tempoJogo += dt; entrar(dt); }
            else if (!$('inicio').hidden) { if (!janelaAberta()) { tInicio -= dt; if (tInicio <= 0) tirarInicio(); } }
            else if (!chegou && !janelaAberta()) passo(dt);
            animar(dt);
        }
        desenhar();
        requestAnimationFrame(quadro);
    }
    document.addEventListener('visibilitychange', function () { ultimo = 0; segura.esq = segura.dir = false; });

    /* ---------- Controles ---------- */
    function segurar(btn, lado) {
        var b = $(btn);
        function solta() { segura[lado] = false; b.classList.remove('ativo'); }
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); ac(); segura[lado] = true; b.classList.add('ativo'); try { b.setPointerCapture(e.pointerId); } catch (x) {} });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, solta); });
        b.addEventListener('click', function (e) { if (e.detail === 0) { passoTeclado = 0.35; passoLado = lado === 'dir' ? 1 : -1; } });
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    segurar('btnEsq', 'esq'); segurar('btnDir', 'dir');
    var bp = $('btnPular');
    bp.addEventListener('pointerdown', function (e) { e.preventDefault(); bp.classList.add('ativo'); pedirPulo(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { bp.addEventListener(ev, function () { bp.classList.remove('ativo'); }); });
    bp.addEventListener('click', function (e) { if (e.detail === 0) pedirPulo(); });
    bp.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // tocar num bichinho: ele pula e diz o nome; tocar em outro lugar: o urso pula
    cv.addEventListener('pointerdown', function (e) {
        e.preventDefault(); ac();
        if (!F) return;
        var r = cv.getBoundingClientRect(), wx = (e.clientX - r.left) * dpr / T + camX, wy = (cv.height - (e.clientY - r.top) * dpr) / T;
        var amigo = F.deco.filter(function (d) { var hy = F.chao[Math.floor(d.x)]; return d.amigo && !d.foi && Math.abs(wx - d.x) < 0.8 && wy > hy - 0.3 && wy < hy + 1.4; })[0];
        if (amigo) { cumprimentar(amigo, NOMES[amigo.e] || 'Oi!', true); return; }
        var enfeite = F.deco.filter(function (d) { var hy = F.chao[Math.floor(d.x)]; return !d.amigo && Math.abs(wx - d.x) < 0.7 && wy > hy - 0.2 && wy < hy + 1.5; })[0];
        if (enfeite) {
            enfeite.mexe = 0.6; tlim(enfeite.e);
            var fruta = { '🌳': '🍎', '🌴': '🥥', '🌲': '🌰', '🌻': '🌼', '🌷': '🌸' }[enfeite.e], hy = F.chao[Math.floor(enfeite.x)];
            if (fruta && frutas.length < 6) frutas.push({ e: fruta, x: enfeite.x + (Math.random() - 0.5) * 0.5, y: hy + 1, vy: 0, chao: hy + 0.05, t: 0 });
        }
        pedirPulo();
    });
    function emCampo(e) { var tg = e.target; return tg && (tg.tagName === 'INPUT' || tg.tagName === 'SUMMARY' || tg.tagName === 'A' || (tg.tagName === 'BUTTON' && !tg.classList.contains('av-botao'))); }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (!$('pausa').hidden) fecharPausa(); else if (!$('amigos').hidden) fecharAmigos(); else if (!$('mapa').hidden) fecharMapa(); else if (!$('ajuda').hidden) fecharAjuda(); return; }
        if (emCampo(e) || janelaAberta()) return;
        if (e.key === 'ArrowRight') { segura.dir = true; e.preventDefault(); }
        else if (e.key === 'ArrowLeft') { segura.esq = true; e.preventDefault(); }
        else if (e.key === 'ArrowUp' || (e.key === ' ' && !(e.target && e.target.classList && e.target.classList.contains('av-botao')))) { if (!e.repeat) pedirPulo(); e.preventDefault(); }
    });
    document.addEventListener('keyup', function (e) {
        if (e.key === 'ArrowRight') segura.dir = false;
        if (e.key === 'ArrowLeft') segura.esq = false;
    });
    window.addEventListener('blur', function () { segura.esq = segura.dir = false; });
    window.addEventListener('resize', ajustar);
    window.addEventListener('orientationchange', function () { setTimeout(ajustar, 200); });

    $('btnProximo').addEventListener('click', function () { novo(true); });
    $('btnDeNovo').addEventListener('click', function () { novo(false, true); });

    /* ---------- Como jogar (aparece na primeira vez) ---------- */
    function abrirAjuda() {
        $('passoAndar').textContent = st.sozinho ? 'O urso anda sozinho' : 'Segure ▶ para andar';
        $('ajuda').hidden = false; $('btnVamos').focus();
    }
    function fecharAjuda() {
        ac(); $('ajuda').hidden = true; st.viu = true; salvarSt(); ultimo = 0;
        falar(fraseInicio(false));
    }
    $('btnVamos').addEventListener('click', fecharAjuda);
    $('btnComoJogar').addEventListener('click', abrirAjuda);

    /* ---------- Mapa das fases ---------- */
    function resumo() {
        var amg = TODOS_AMIGOS.filter(function (e) { return st.amigos[e]; }).length, dour = Object.keys(st.douradas).length, feitas = Object.keys(st.melhor).length;
        $('resumo').textContent = 'Fases feitas: ' + feitas + ' · Estrelas douradas: ' + dour + ' · Amigos: ' + amg + ' de ' + TODOS_AMIGOS.length + ' · Potes de mel juntados: ' + st.melTotal;
    }
    function abrirMapa() {
        $('mapaTotal').textContent = '🍯 ' + st.melTotal + ' potes de mel juntados ao todo';
        var lista = $('listaFases'), ate = Math.max(st.max + 1, st.fase); lista.innerHTML = '';
        for (var n = 1; n <= ate; n++) (function (n) {
            var b = document.createElement('button'), total = gerarFase(n).mel.length, m = Math.min(+st.melhor[n] || 0, total), feita = n <= st.max && st.melhor[n] !== undefined;
            b.type = 'button'; b.className = 'av-fase' + (n === st.fase ? ' atual' : '') + (feita ? ' feita' : '');
            b.innerHTML = '<span class="av-fase-e" aria-hidden="true">' + bioma(n).e + '</span><strong>' + n + '</strong><small>' +
                (feita ? '🍯 ' + m + '/' + total + (m === total ? ' 🌟' : '') + (st.douradas[n] ? ' ⭐' : '') : 'Nova') + '</small>';
            b.setAttribute('aria-label', 'Fase ' + n + ', ' + bioma(n).nome + (feita ? ', pegou ' + m + ' de ' + total + ' potes de mel' + (st.douradas[n] ? ', achou a estrela dourada' : '') : ', nova'));
            b.addEventListener('click', function () { st.fase = n; salvarSt(); fecharMapa(); novo(false); });
            lista.appendChild(b);
        })(n);
        $('mapa').hidden = false;
        var atual = lista.querySelector('.atual'); if (atual) { atual.focus(); atual.scrollIntoView({ block: 'nearest' }); }
    }
    function fecharMapa() { $('mapa').hidden = true; ultimo = 0; $('btnMapa').focus(); }
    $('btnMapa').addEventListener('click', abrirMapa);

    /* ---------- Amigos que já vieram junto ---------- */
    function abrirAmigos() {
        var lista = $('listaAmigos'), achados = TODOS_AMIGOS.filter(function (e) { return st.amigos[e]; }).length; lista.innerHTML = '';
        $('contaAmigos').textContent = achados + ' de ' + TODOS_AMIGOS.length;
        TODOS_AMIGOS.forEach(function (e) {
            var tem = !!st.amigos[e], b = document.createElement('button'); b.type = 'button'; b.className = 'av-amigo' + (tem ? '' : ' falta');
            b.innerHTML = '<span aria-hidden="true">' + (tem ? e : '❔') + '</span><small>' + (tem ? NOMES[e] : '?') + '</small>';
            b.setAttribute('aria-label', tem ? NOMES[e] + ', veio junto ' + st.amigos[e] + (st.amigos[e] > 1 ? ' vezes' : ' vez') : 'Amigo ainda não encontrado');
            b.addEventListener('click', function () { if (tem) { falar(NOMES[e]); piu(); } else falar('Esse amigo ainda está escondido.'); });
            lista.appendChild(b);
        });
        $('amigos').hidden = false; $('btnFecharAmigos').focus();
    }
    function fecharAmigos() { $('amigos').hidden = true; ultimo = 0; $('btnAmigos').focus(); }
    $('btnAmigos').addEventListener('click', abrirAmigos);
    $('btnFecharAmigos').addEventListener('click', fecharAmigos);
    $('btnFecharMapa').addEventListener('click', fecharMapa);

    /* ---------- Pausa calma: o urso respira junto (enche e esvazia devagar) ---------- */
    var pausaRaf = 0, pausaT0 = 0, pausaFase = '';
    function abrirPausa() {
        segura.esq = segura.dir = false; ac();
        $('pausa').hidden = false; $('btnVoltarPausa').focus(); pausaT0 = performance.now(); pausaFase = '';
        cancelAnimationFrame(pausaRaf); respirar();
    }
    function respirar() {
        if ($('pausa').hidden) return;
        var c = $('pausaUrso'), pg = c.getContext('2d'), t = (performance.now() - pausaT0) / 1000, ciclo = t % 8, enche = ciclo < 4;
        var k = enche ? ciclo / 4 : 1 - (ciclo - 4) / 4, suave = 0.5 - 0.5 * Math.cos(k * Math.PI), esc = 1 + (menosMov ? 0.08 : 0.18) * suave;
        pg.clearRect(0, 0, c.width, c.height);
        pg.globalAlpha = 0.25; pg.fillStyle = '#7cc7e8'; pg.beginPath(); pg.arc(c.width / 2, c.height / 2, c.width * (0.3 + 0.16 * suave), 0, 7); pg.fill(); pg.globalAlpha = 1;
        N.desenharUrso(pg, c.width / 2, c.height * 0.54, c.width * 0.5 * esc, 1, ursoAtual().est, { olhos: 'fechados' });
        var fase = enche ? 'enche' : 'solta';
        if (fase !== pausaFase) {
            pausaFase = fase; var n = Math.floor(t / 8) + 1;
            $('pausaTexto').textContent = enche ? 'Puxa o ar devagar… 🌬️' : 'Solta o ar devagar… 😌';
            $('pausaConta').textContent = n <= 3 ? 'Respiração ' + n + ' de 3' : 'Quando quiser, volte a jogar 🐻';
            if (n <= 3) falar(enche ? 'Puxa o ar' : 'Solta o ar');
        }
        pausaRaf = requestAnimationFrame(respirar);
    }
    function fecharPausa() { $('pausa').hidden = true; cancelAnimationFrame(pausaRaf); ultimo = 0; $('btnPausa').focus(); }
    $('btnPausa').addEventListener('click', abrirPausa);
    $('btnVoltarPausa').addEventListener('click', fecharPausa);

    /* ---------- Tela cheia (só o jogo, sem distrações) ---------- */
    var raiz = document.documentElement, podeCheia = !!(raiz.requestFullscreen || raiz.webkitRequestFullscreen);
    function emCheia() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
    if (!podeCheia) $('btnCheia').hidden = true;
    $('btnCheia').addEventListener('click', function () {
        try {
            if (emCheia()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
            else { var pr = (raiz.requestFullscreen || raiz.webkitRequestFullscreen).call(raiz); if (pr && pr.catch) pr.catch(function () {}); }
        } catch (e) {}
    });
    function mudouCheia() {
        var on = emCheia(); document.body.classList.toggle('cheia', on);
        $('btnCheia').textContent = on ? '✖ Sair da tela cheia' : '⛶ Tela cheia';
        setTimeout(ajustar, 120);
    }
    document.addEventListener('fullscreenchange', mudouCheia); document.addEventListener('webkitfullscreenchange', mudouCheia);

    /* ---------- Opções ---------- */
    function aplicarSozinho() { document.body.classList.toggle('sozinho', st.sozinho); }
    $('optSozinho').checked = st.sozinho; $('optAlto').checked = st.alto; $('optContar').checked = st.contar; $('optMusica').checked = st.musica; $('optPulaSozinho').checked = st.pulaSozinho; aplicarSozinho();
    $('optSozinho').addEventListener('change', function () { st.sozinho = this.checked; salvarSt(); aplicarSozinho(); });
    $('optAlto').addEventListener('change', function () { st.alto = this.checked; salvarSt(); });
    $('optPulaSozinho').addEventListener('change', function () { st.pulaSozinho = this.checked; salvarSt(); });
    $('optContar').addEventListener('change', function () { st.contar = this.checked; salvarSt(); });
    $('optMusica').addEventListener('change', function () { st.musica = this.checked; salvarSt(); if (st.musica) ac(); });
    function ursos() {
        var gr = $('grupoUrso'), atual = ursoAtual().id; gr.innerHTML = '';
        N.URSOS.forEach(function (x) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'btn pequeno';
            var c = document.createElement('canvas'); c.width = c.height = 80; c.setAttribute('aria-hidden', 'true');
            N.desenharUrso(c.getContext('2d'), 40, 43, 68, 1, x.est);
            b.appendChild(c); b.appendChild(document.createTextNode(x.nome));
            b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', x.id === atual); b.setAttribute('aria-pressed', x.id === atual);
            b.addEventListener('click', function () { st.urso = x.id; salvarSt(); ursos(); ajustar(); $('msg').textContent = 'Leve ' + oUrso() + ' até a casinha 🏠 e pegue os potes de mel 🍯.'; });
            gr.appendChild(b);
        });
    }

    /* ---------- Sons e voz (seguem as escolhas do jogo) ---------- */
    var ctx = null;
    function ac() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} return ctx; }
    function nota(f, t0, d, v, f2) {
        var o = ctx.createOscillator(), gn = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t0);
        if (f2) o.frequency.linearRampToValueAtTime(f2, t0 + d);
        gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(v || 0.05, t0 + 0.02); gn.gain.linearRampToValueAtTime(0, t0 + d);
        o.connect(gn); gn.connect(ctx.destination); o.start(t0); o.stop(t0 + d + 0.02);
    }
    function som(fn) { if (!jogo.som || !ac()) return; try { fn(ctx.currentTime); } catch (e) {} }
    function boing() { som(function (t) { nota(260, t, 0.14, 0.03, 430); }); }
    function molejo() { som(function (t) { nota(180, t, 0.25, 0.04, 520); }); }
    function plim() { som(function (t) { nota(880, t, 0.12, 0.04); nota(1175, t + 0.09, 0.16, 0.04); }); }
    function brilho() { som(function (t) { [988, 1319, 1568, 1976].forEach(function (f, i) { nota(f, t + i * 0.07, 0.18, 0.035); }); }); }
    function tlim(e) { var f = { '🌳': 392, '🌲': 440, '🌴': 349, '🌷': 659, '🌻': 587, '🌼': 698, '🍄': 523, '⛄': 330, '🐚': 784 }[e] || 494; som(function (t) { nota(f, t, 0.25, 0.03); }); }
    function piu() { som(function (t) { nota(1320, t, 0.07, 0.02); nota(1560, t + 0.08, 0.07, 0.02); }); }
    function festa() { som(function (t) { [660, 784, 988, 1320].forEach(function (f, i) { nota(f, t + i * 0.16, 0.2); }); }); }
    // musiquinha de caixinha de música, bem baixinha (opcional, começa desligada)
    var MELODIA = [659, 0, 784, 0, 880, 784, 659, 0, 587, 0, 659, 0, 523, 0, 0, 0, 587, 0, 659, 0, 784, 659, 587, 0, 523, 0, 587, 0, 659, 0, 0, 0], passoMus = 0;
    setInterval(function () {
        if (!st.musica || !jogo.som || !ctx || document.hidden || janelaAberta()) return;
        som(function (t) {
            var f = MELODIA[passoMus % MELODIA.length];
            if (f) nota(f, t, 0.5, 0.012);
            if (passoMus % 8 === 0) nota(passoMus % 16 ? 196 : 262, t, 0.9, 0.01);
        });
        passoMus++;
    }, 300);
    function falar(txt) { if (!jogo.voz || !window.speechSynthesis) return; N.dizer(txt); }

    if (/[?&]teste\b/.test(location.search)) window.avTeste = { junto: function () { return junto; }, espera: function () { return espera; }, fase: function () { return F; }, urso: function () { return u; }, cam: function () { return { camX: camX, T: T, dpr: dpr }; } };
    ursos(); resumo();
    if (!st.viu) abrirAjuda();
    novo(false); requestAnimationFrame(quadro);
    if (window.LabTempo) LabTempo.ligar({ antes: $('msg'), jogando: function () { return !janelaAberta() && !chegou; }, aviso: function (t) { $('msg').textContent = t; } });
})();
