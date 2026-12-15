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
    if (tema === 'auto') tema = (hora >= 19 || hora < 6) ? 'noite' : 'mar';
    document.body.setAttribute('data-theme', tema);
    var noite = tema === 'noite';
    var menosMov = !!jogo.menosMov; if (menosMov) document.body.classList.add('menos-mov');
    var nome = String(jogo.nome || '').trim().split(' ')[0];

    var CH = 'aventura-v1', st = {};
    try { st = JSON.parse(localStorage.getItem(CH) || '{}'); } catch (e) {}
    if (!st || typeof st !== 'object' || Array.isArray(st)) st = {};
    st.fase = Math.max(1, Math.min(999, Math.floor(+st.fase) || 1));
    st.sozinho = !!st.sozinho; st.alto = !!st.alto;
    if (typeof st.urso !== 'string') st.urso = '';
    function salvarSt() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }

    function ursoAtual() {
        var id = st.urso || (String(jogo.avatar || '').indexOf('urso:') === 0 ? String(jogo.avatar).slice(5) : 'explorador');
        return N.URSOS.filter(function (u) { return u.id === id; })[0] || N.URSOS[0];
    }

    /* ---------- Cenários ---------- */
    var BIOMAS = [
        { id: 'floresta', nome: 'Floresta 🌳', ceu: ['#a9dcff', '#eaf7ff'], topo: '#63b545', terra: '#8a5a3b', morro: '#9fd58a', deco: ['🌳', '🌲', '🌷', '🍄'], amigos: ['🐰', '🐿️', '🦋', '🦔'] },
        { id: 'praia', nome: 'Praia 🏖️', ceu: ['#8fd6ff', '#fff1cf'], topo: '#f0d27e', terra: '#cfa45c', morro: '#7cc7e8', deco: ['🌴', '🐚', '⛱️', '🌴'], amigos: ['🦀', '🐢', '🐦', '🦀'] },
        { id: 'neve', nome: 'Neve ❄️', ceu: ['#cfe6ff', '#ffffff'], topo: '#ffffff', terra: '#8fa9c2', morro: '#e3eef8', deco: ['🌲', '⛄', '🌲', '❄️'], amigos: ['🐧', '🦊', '🐇', '🦉'] },
        { id: 'campo', nome: 'Campo 🌻', ceu: ['#ffd9a8', '#fff6e3'], topo: '#86c94f', terra: '#a06b45', morro: '#b9de8a', deco: ['🌻', '🌼', '🌾', '🌻'], amigos: ['🐄', '🐑', '🐝', '🐓'] }
    ];

    /* ---------- Fase (sempre a mesma para o mesmo número: dá para repetir) ---------- */
    var F = null;   // { W, chao[], plats[], mel[], deco[], casa, bioma }
    function gerarFase(n) {
        var r = N.mulberry32(n * 7919 + 13), W = Math.min(34 + n * 6, 100);
        var chao = [], h = 2, i, run = 0, plats = [], mel = [], deco = [];
        for (i = 0; i < W; i++) {
            if (i >= 6 && i < W - 9 && run <= 0) {
                var sobe = r() < (n === 1 ? 0.55 : 0.5) ? 1 : -1;
                if (h + sobe < 1 || h + sobe > 4) sobe = -sobe;
                h += sobe; run = 3 + Math.floor(r() * 4);
            }
            chao.push(h); run--;
        }
        // trechos planos: plataformas de madeira e potes de mel
        var ultimoMel = 3;
        for (i = 7; i < W - 7; i++) {
            var plano = chao[i - 1] === chao[i] && chao[i] === chao[i + 1] && chao[i + 1] === chao[i + 2];
            if (n > 1 && plano && r() < 0.18 && !plats.some(function (p) { return i - p.x1 < 4; })) {
                var p = { x0: i - 0.5, x1: i + 2.5, y: chao[i] + 1.6 };
                plats.push(p); mel.push({ x: i + 1, y: p.y + 0.55 }); ultimoMel = i + 1; i += 3; continue;
            }
            if (i - ultimoMel >= 3 && chao[i - 1] === chao[i] && chao[i] === chao[i + 1]) {
                mel.push({ x: i + 0.5, y: chao[i] + (r() < 0.3 ? 1.5 : 0.55) }); ultimoMel = i;
            }
        }
        var b = BIOMAS[(n - 1) % BIOMAS.length];
        for (i = 2; i < W - 6; i += 2 + Math.floor(r() * 3)) {
            var amigo = r() < 0.3;
            deco.push({ x: i + 0.5, e: amigo ? b.amigos[Math.floor(r() * b.amigos.length)] : b.deco[Math.floor(r() * b.deco.length)], amigo: amigo, fase: r() * 6 });
        }
        var nuvens = []; for (i = 0; i < 8; i++) nuvens.push({ x: r() * 40, y: 5.6 + r() * 1.6, s: 0.7 + r() * 0.6 });
        return { W: W, chao: chao, plats: plats, mel: mel, deco: deco, nuvens: nuvens, casa: W - 4, bioma: b };
    }

    /* ---------- Estado do urso ---------- */
    var G = 30, VEL = 4.2, MEIA = 0.32;
    var u = { x: 2.5, y: 2, vy: 0, chao: true, lado: 1, andando: false, desde: 0 };
    var pegos = 0, chegou = false, tCoiote = 0, tPulo = 0, parado = 0, avisouPulo = false, tempoJogo = 0, brilhos = [];
    var segura = { esq: false, dir: false }, passoTeclado = 0, passoLado = 1;

    function novo(proxima, repetir) {
        if (proxima) { st.fase++; salvarSt(); }
        F = gerarFase(st.fase);
        u = { x: 2.5, y: F.chao[2], vy: 0, chao: true, lado: 1, andando: false };
        pegos = 0; chegou = false; parado = 0; brilhos = []; tempoJogo = 0;
        F.mel.forEach(function (m) { m.pego = false; });
        $('fim').hidden = true; $('btnPular').classList.remove('chama');
        $('hudFase').textContent = 'Fase ' + st.fase + ' · ' + F.bioma.nome;
        hud(); ajustar();
        var t = 'Vamos levar ' + (ursoAtual().nome.indexOf('Ursa') === 0 ? 'a ursa' : 'o urso') + ' até a casinha! Pegue os potes de mel.';
        $('msg').textContent = 'Leve o urso até a casinha 🏠 e pegue os potes de mel 🍯.';
        falar(repetir ? 'Vamos de novo!' : t);
    }
    function hud() {
        $('hudMel').textContent = '🍯 ' + pegos + ' de ' + F.mel.length;
        $('barraCaminho').style.width = Math.max(0, Math.min(100, (u.x - 2.5) / (F.casa - 2.5) * 100)).toFixed(1) + '%';
    }

    /* ---------- Física simples em "quadradinhos" ---------- */
    function alturaCol(c) { return (c < 0 || c >= F.W) ? 99 : F.chao[c]; }
    function pedirPulo() { if (!chegou) tPulo = 0.15; ac(); }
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
        u.andando = andou && u.chao;
        // pulo (com uma folguinha antes e depois do chão, para não frustrar)
        tCoiote = u.chao ? 0.12 : Math.max(0, tCoiote - dt);
        if (tPulo > 0) {
            tPulo -= dt;
            if (tCoiote > 0) { u.vy = st.alto ? 13 : 11; u.chao = false; tCoiote = 0; tPulo = 0; boing(); }
        }
        // cair
        var y0 = u.y; u.vy -= G * dt; if (u.vy < -18) u.vy = -18; u.y += u.vy * dt;
        var base = Math.max(alturaCol(Math.floor(u.x - MEIA + 0.02)), alturaCol(Math.floor(u.x + MEIA - 0.02)));
        if (u.vy <= 0) F.plats.forEach(function (p) {
            if (y0 >= p.y - 0.001 && u.y <= p.y && u.x + MEIA > p.x0 && u.x - MEIA < p.x1) base = Math.max(base, p.y);
        });
        if (u.y <= base) { u.y = base; u.vy = 0; u.chao = true; } else u.chao = false;
        // ficou parado num degrau? mostra o botão de pular
        if (dir && !andou && u.chao) parado += dt; else parado = 0;
        if (parado > 1.2) {
            $('btnPular').classList.add('chama');
            if (!avisouPulo) { avisouPulo = true; $('msg').textContent = 'Toque em ⬆ Pular para subir!'; falar('Toque em pular para subir!'); }
        } else if (!u.chao) $('btnPular').classList.remove('chama');
        // mel
        F.mel.forEach(function (m) {
            if (!m.pego && Math.abs(u.x - m.x) < 0.65 && Math.abs(u.y + 0.45 - m.y) < 0.8) {
                m.pego = true; pegos++; plim();
                if (!menosMov) brilhos.push({ x: m.x, y: m.y, t: 0 });
                $('msg').textContent = pegos === F.mel.length ? 'Pegou todos os potes de mel! 🍯' : 'Mel! 🍯 ' + pegos + ' de ' + F.mel.length;
            }
        });
        brilhos = brilhos.filter(function (b) { b.t += dt; return b.t < 0.7; });
        if (andou || !u.chao) hud();
        if (u.x >= F.casa) terminar();
    }

    function terminar() {
        chegou = true; segura.esq = segura.dir = false;
        $('btnPular').classList.remove('chama');
        setTimeout(function () {
            var r = N.ganharPremio();   // mesmo progresso dos labirintos (estrelas e álbum)
            festa();
            if (window.LabTempo && LabTempo.acabou()) { LabTempo.mostrarFim(falar); novo(true); return; }
            var t = (nome ? 'Muito bem, ' + nome + '! ' : 'Muito bem! ') + 'Chegou na casinha. ' +
                (pegos === F.mel.length ? 'Pegou todos os ' + pegos + ' potes de mel!' : 'Pegou ' + pegos + ' de ' + F.mel.length + ' potes de mel.');
            $('fimTexto').textContent = t + N.textoPremio(r);
            $('fim').hidden = false; $('btnProximo').focus();
            falar('Chegou na casinha! ' + $('fimTexto').textContent);
        }, 450);
    }

    /* ---------- Desenho ---------- */
    var cv = $('tela'), g = cv.getContext('2d'), T = 40, dpr = 1, ursoImg = {}, camX = 0;
    function ajustar() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        var w = cv.clientWidth || 320, h = cv.clientHeight || 240;
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        T = cv.height / 8;
        var est = ursoAtual().est, tam = T * 1.15, S = Math.ceil(tam * 1.6);
        [1, -1].forEach(function (lado) {
            var c = document.createElement('canvas'); c.width = c.height = S;
            N.desenharUrso(c.getContext('2d'), S / 2, S - 0.5 * tam, tam, lado, est);
            ursoImg[lado] = c;
        });
        desenhar();
    }
    function emoji(e, x, y, tam) { g.fillStyle = "#000"; g.font = Math.round(tam) + 'px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.fillText(e, x, y); }
    function desenhar() {
        if (!F) return;
        var W = cv.width, H = cv.height, b = F.bioma, vis = W / T;
        camX = Math.max(0, Math.min(Math.max(0, F.W - vis), u.x - vis * 0.38));
        var sx = function (wx) { return (wx - camX) * T; }, sy = function (wy) { return H - wy * T; };
        // céu
        var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, b.ceu[0]); gr.addColorStop(1, b.ceu[1]);
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        // nuvens e morros ao fundo (sem deslizar quando "menos movimento")
        var par = menosMov ? 0 : 0.3;
        g.fillStyle = 'rgba(255,255,255,.9)';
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
            if (d.x < c0 - 1 || d.x > c1 + 1) return;
            var pulinho = d.amigo && !menosMov ? Math.abs(Math.sin(tempoJogo * 2 + d.fase)) * T * 0.12 : 0;
            emoji(d.e, sx(d.x), sy(F.chao[Math.floor(d.x)]) - pulinho + T * 0.08, d.amigo ? T * 0.75 : T * 1.15);
        });
        // casinha
        var hc = F.chao[F.casa];
        emoji('🏠', sx(F.casa + 1), sy(hc) + T * 0.2, T * 2.3);
        emoji('🚩', sx(F.casa - 0.2), sy(hc) + T * 0.1, T * 0.9);
        // chão
        for (var c = c0; c <= c1; c++) {
            var x = sx(c), y = sy(F.chao[c]);
            g.fillStyle = b.terra; g.fillRect(Math.floor(x), y, Math.ceil(T) + 1, H - y);
            g.fillStyle = b.topo; g.fillRect(Math.floor(x), y, Math.ceil(T) + 1, T * 0.24);
            g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(Math.floor(x), y + T * 0.24, Math.ceil(T) + 1, T * 0.06);
        }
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
        brilhos.forEach(function (bb) { g.globalAlpha = 1 - bb.t / 0.7; emoji('✨', sx(bb.x), sy(bb.y + bb.t * 1.2) + T * 0.3, T * 0.6); g.globalAlpha = 1; });
        // urso
        var img = ursoImg[u.lado] || ursoImg[1];
        if (img) {
            var bob = (u.andando && !menosMov) ? Math.abs(Math.sin(tempoJogo * 14)) * T * 0.07 : 0;
            g.drawImage(img, sx(u.x) - img.width / 2, sy(u.y) - img.height - bob + T * 0.02);
        }
        if (noite) { g.fillStyle = 'rgba(12,22,52,.32)'; g.fillRect(0, 0, W, H); }
    }

    /* ---------- Laço do jogo ---------- */
    var ultimo = 0;
    function quadro(t) {
        var dt = ultimo ? Math.min((t - ultimo) / 1000, 1 / 30) : 0; ultimo = t;
        var tempoFim = $('tempoFim');
        if (F && !chegou && $('fim').hidden && !(tempoFim && !tempoFim.hidden) && dt > 0) passo(dt);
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
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); pedirPulo(); });
    function emCampo(e) { var tg = e.target; return tg && (tg.tagName === 'INPUT' || tg.tagName === 'SUMMARY' || tg.tagName === 'A' || (tg.tagName === 'BUTTON' && !tg.classList.contains('av-botao'))); }
    document.addEventListener('keydown', function (e) {
        if (emCampo(e) || !$('fim').hidden) return;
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

    /* ---------- Opções ---------- */
    function aplicarSozinho() { document.body.classList.toggle('sozinho', st.sozinho); }
    $('optSozinho').checked = st.sozinho; $('optAlto').checked = st.alto; aplicarSozinho();
    $('optSozinho').addEventListener('change', function () { st.sozinho = this.checked; salvarSt(); aplicarSozinho(); });
    $('optAlto').addEventListener('change', function () { st.alto = this.checked; salvarSt(); });
    function ursos() {
        var gr = $('grupoUrso'), atual = ursoAtual().id; gr.innerHTML = '';
        N.URSOS.forEach(function (x) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'btn pequeno';
            var c = document.createElement('canvas'); c.width = c.height = 80; c.setAttribute('aria-hidden', 'true');
            N.desenharUrso(c.getContext('2d'), 40, 43, 68, 1, x.est);
            b.appendChild(c); b.appendChild(document.createTextNode(x.nome));
            b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', x.id === atual); b.setAttribute('aria-pressed', x.id === atual);
            b.addEventListener('click', function () { st.urso = x.id; salvarSt(); ursos(); ajustar(); });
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
    function boing() { if (!jogo.som || !ac()) return; try { nota(260, ctx.currentTime, 0.14, 0.03, 430); } catch (e) {} }
    function plim() { if (!jogo.som || !ac()) return; try { nota(880, ctx.currentTime, 0.12, 0.04); nota(1175, ctx.currentTime + 0.09, 0.16, 0.04); } catch (e) {} }
    function festa() { if (!jogo.som || !ac()) return; try { [660, 784, 988].forEach(function (f, i) { nota(f, ctx.currentTime + i * 0.18, 0.2); }); } catch (e) {} }
    function falar(txt) { if (!jogo.voz || !window.speechSynthesis) return; N.dizer(txt); }

    ursos(); novo(false); requestAnimationFrame(quadro);
    if (window.LabTempo) LabTempo.ligar({ antes: $('msg'), jogando: function () { return $('fim').hidden && !chegou; }, aviso: function (t) { $('msg').textContent = t; } });
})();
