(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = window.LabNucleo;
    var KEY = 'labirinto-v1';

    var jogo = {};
    try { jogo = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    if (!jogo || typeof jogo !== 'object' || Array.isArray(jogo)) jogo = {};
    var h = new Date().getHours(), t = jogo.tema || 'auto';
    if (t === 'auto') t = (h >= 19 || h < 6) ? 'noite' : 'mar';
    document.body.setAttribute('data-theme', t);
    var menosMov = !!jogo.menosMov; if (menosMov) document.body.classList.add('menos-mov');
    var nome = String(jogo.nome || '').trim().split(' ')[0];
    function estTrem() {
        var a = jogo.avatar || 'trem-azul';
        if (a.indexOf('trem:') !== 0) return null;
        var id = a.slice(5), x = N.TRENS.filter(function (k) { return k.id === id; })[0];
        return x ? x.est : null;
    }
    var tremImg = (function () {
        var cv = document.createElement('canvas'); cv.width = cv.height = 160;
        N.desenharTrem(cv.getContext('2d'), 80, 86, 136, 1, estTrem()); return cv.toDataURL();
    })();
    $('trem').src = tremImg;

    // Lados: cima=1, direita=2, baixo=4, esquerda=8. Girar no sentido do relógio leva cada lado para o próximo.
    var CIMA = 1, DIR = 2, BAIXO = 4, ESQ = 8;
    function girar(m) { return ((m << 1) | (m >> 3)) & 15; }
    function girarN(m, k) { for (var i = 0; i < k; i++) m = girar(m); return m; }
    var RETA = DIR | ESQ, CURVA = ESQ | CIMA;   // desenho base de cada peça
    var CENARIO = ['🌳', '🌷', '🏡', '🌲', '🌻', '🐄', '🐑', '🌼', '⛺', '🍄'];
    var NIVEIS = [{ id: 'facil', nome: '🙂 Fácil (3×3)', n: 3, extras: false }, { id: 'medio', nome: '😊 Médio (4×4)', n: 4, extras: false }, { id: 'dificil', nome: '😎 Difícil (5×5)', n: 5, extras: true }];
    var CH = 'trilhos-v1', st = {};
    try { st = JSON.parse(localStorage.getItem(CH) || '{}'); } catch (e) {}
    if (!st || typeof st !== 'object' || Array.isArray(st)) st = {};
    st.nivel = st.nivel || 'facil'; st.seed = Math.max(1, Math.floor(+st.seed) || 1);
    function salvarSt() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
    function nivel() { return NIVEIS.filter(function (x) { return x.id === st.nivel; })[0] || NIVEIS[0]; }

    function svgPeca(base) {
        var trilho = base === RETA
            ? 'M0 50 L100 50'
            : 'M0 50 A50 50 0 0 0 50 0';
        var dorm = '';
        if (base === RETA) for (var x = 8; x < 100; x += 17) dorm += '<rect x="' + x + '" y="30" width="8" height="40" rx="2" fill="#8a6a4a"/>';
        else for (var k = 0; k < 5; k++) {
            var a = (k + 0.5) * (Math.PI / 2) / 5, cx = 50 * Math.cos(a), cy = 50 * Math.sin(a);
            dorm += '<rect x="-4" y="-20" width="8" height="40" rx="2" fill="#8a6a4a" transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + (a * 180 / Math.PI - 90).toFixed(1) + ')"/>';
        }
        var trilhos = base === RETA
            ? '<path class="t-trilho" d="M0 38 L100 38 M0 62 L100 62" stroke="#7b8794" stroke-width="6" fill="none"/>'
            : '<path class="t-trilho" d="M0 38 A38 38 0 0 0 38 0 M0 62 A62 62 0 0 0 62 0" stroke="#7b8794" stroke-width="6" fill="none"/>';
        return '<svg viewBox="0 0 100 100" aria-hidden="true">' + dorm + trilhos + '</svg>';
    }

    var L = null, travado = false;
    function novo(proximo) {
        if (proximo) { st.seed++; salvarSt(); }
        $('fim').hidden = true; travado = false;
        var nv = nivel(), n = nv.n, rnd = N.mulberry32(st.seed * 31 + n);
        var g = N.gerar(n, st.seed + n * 1000, false);
        var r0 = (rnd() * n) | 0, r1 = (rnd() * n) | 0;
        var cam = N.caminho(g, n, r0 * n, r1 * n + n - 1);
        var pecas = new Array(n * n).fill(null);
        cam.forEach(function (c, i) {
            var lado = function (a, b) { var dx = b % n - a % n, dy = ((b / n) | 0) - ((a / n) | 0); return dx === 1 ? DIR : dx === -1 ? ESQ : dy === 1 ? BAIXO : CIMA; };
            var entra = i === 0 ? ESQ : lado(c, cam[i - 1]), sai = i === cam.length - 1 ? DIR : lado(c, cam[i + 1]);
            var precisa = entra | sai, base = (precisa === RETA || precisa === (CIMA | BAIXO)) ? RETA : CURVA, certo = 0;
            while (girarN(base, certo) !== precisa) certo++;
            var errado = base === RETA ? (certo + 1) % 4 : (certo + 1 + ((rnd() * 3) | 0)) % 4;
            pecas[c] = { base: base, rot: errado, certo: certo, caminho: true };
        });
        for (var c = 0; c < n * n; c++) {
            if (pecas[c]) continue;
            if (nv.extras && rnd() < 0.6) pecas[c] = { base: rnd() < 0.5 ? RETA : CURVA, rot: (rnd() * 4) | 0, caminho: false };
            else pecas[c] = { cenario: CENARIO[(rnd() * CENARIO.length) | 0] };
        }
        L = { n: n, r0: r0, r1: r1, cam: cam, pecas: pecas };
        montar();
        $('msg').textContent = 'Toque nos trilhos para girar. Ligue o trem até a estação!';
    }

    function montar() {
        var n = L.n, g = $('grade'); g.innerHTML = '';
        g.style.gridTemplateColumns = 'repeat(' + (n + 2) + ', minmax(0, 1fr))'; $('tabuleiro').style.setProperty('--n', n);
        for (var y = 0; y < n; y++) for (var x = -1; x <= n; x++) {
            var cel = document.createElement('div'); cel.className = 't-cel';
            if (x === -1 || x === n) {
                if (x === n && y === L.r1) { cel.className += ' t-borda'; cel.textContent = '🚉'; cel.setAttribute('aria-label', 'Estação'); }
                g.appendChild(cel); continue;
            }
            var i = y * n + x, p = L.pecas[i];
            if (p.cenario) { cel.className += ' t-cenario'; cel.textContent = p.cenario; cel.setAttribute('aria-hidden', 'true'); }
            else {
                var b = document.createElement('button'); b.type = 'button'; b.className = 't-peca';
                b.innerHTML = svgPeca(p.base); p.el = b; p.graus = p.rot * 90;
                b.querySelector('svg').style.transform = 'rotate(' + p.graus + 'deg)';
                b.setAttribute('aria-label', 'Trilho na linha ' + (y + 1) + ', coluna ' + (x + 1));
                (function (p) { b.addEventListener('click', function () { tocar(p); }); })(p);
                cel.appendChild(b);
            }
            g.appendChild(cel);
        }
        posicionarTrem(-1, L.r0, 0);
    }
    function tamCel() { var g = $('grade'); return (g.clientWidth - 12) / (L.n + 2); }
    function posicionarTrem(x, y, ang) {
        var c = tamCel(), tr = $('trem');
        tr.style.width = tr.style.height = (c * 0.9) + 'px';
        var px = 6 + (x + 1) * c + c * 0.05, py = 6 + y * c + c * 0.05;
        tr.style.transform = 'translate(' + px + 'px,' + py + 'px)' + (ang === 180 ? ' scaleX(-1)' : '');
    }
    window.addEventListener('resize', function () { if (L && !travado) posicionarTrem(-1, L.r0, 0); });

    function tocar(p) {
        if (travado) return;
        p.rot = (p.rot + 1) % 4; p.graus += 90;
        p.el.querySelector('svg').style.transform = 'rotate(' + p.graus + 'deg)';
        p.el.classList.remove('dica'); clique();
        verificar();
    }
    function aberto(p) { return p && !p.cenario ? girarN(p.base, p.rot) : 0; }
    function verificar() {
        // Segue o trilho a partir da entrada (lado esquerdo da linha do trem)
        var n = L.n, x = 0, y = L.r0, vem = ESQ, passos = [];
        L.pecas.forEach(function (p) { if (p.el) p.el.classList.remove('ok'); });
        for (var guarda = 0; guarda < n * n + 1; guarda++) {
            if (x < 0 || y < 0 || x >= n || y >= n) break;
            var p = L.pecas[y * n + x], m = aberto(p);
            if (!(m & vem)) break;
            p.el.classList.add('ok'); passos.push([x, y]);
            var sai = m & ~vem;
            if (x === n - 1 && y === L.r1 && sai === DIR) { chegou(passos); return; }
            if (sai === DIR) { x++; vem = ESQ; } else if (sai === ESQ) { x--; vem = DIR; } else if (sai === CIMA) { y--; vem = BAIXO; } else { y++; vem = CIMA; }
        }
    }
    function chegou(passos) {
        travado = true;
        $('msg').textContent = 'Trilho pronto! Lá vai o trem… 🚂';
        var i = 0, ux = -1, uy = L.r0, ang = 0, dur = menosMov ? 0 : 340;
        (function anda() {
            if (i < passos.length) {
                var px = passos[i][0], py = passos[i][1];
                if (px < ux) ang = 180; else if (px > ux) ang = 0;
                ux = px; uy = py; posicionarTrem(px, py, ang); tchuc(); i++;
                setTimeout(anda, dur);
            } else {
                posicionarTrem(L.n, L.r1, 0);
                setTimeout(vitoria, dur + 150);
            }
        })();
    }
    function vitoria() {
        var est = ganharEstrela();
        if (window.LabTempo && LabTempo.acabou()) { piui(); LabTempo.mostrarFim(falar); return; }
        $('fimTexto').textContent = (nome ? 'Muito bem, ' + nome + '! ' : 'Muito bem! ') + 'Você montou o trilho.' + (est ? ' Ganhou uma estrela ⭐ ' + (est === 1 ? 'É a sua primeira!' : 'Já são ' + est + '.') : '');
        // A cada 3 trilhos no mesmo tamanho, oferece (sem obrigar) um tamanho maior.
        if (!st.vit || typeof st.vit !== 'object') st.vit = {};
        st.vit[st.nivel] = (st.vit[st.nivel] || 0) + 1; salvarSt();
        var ix = NIVEIS.indexOf(nivel());
        $('btnSubir').hidden = !(ix < NIVEIS.length - 1 && st.vit[st.nivel] % 3 === 0);
        $('fim').hidden = false; $('btnProximo').focus(); piui(); falar('O trem chegou! ' + $('fimTexto').textContent);
    }
    function ganharEstrela() {   // vale no mesmo progresso dos labirintos (estrelas e álbum)
        try {
            var s = JSON.parse(localStorage.getItem(KEY) || '{}');
            s.estrelas = (s.estrelas || 0) + 1; s.concluidos = (s.concluidos || 0) + 1;
            localStorage.setItem(KEY, JSON.stringify(s)); return s.estrelas;
        } catch (e) { return 0; }
    }

    $('btnDica').addEventListener('click', function () {
        if (travado) return;
        var p = L.cam.map(function (c) { return L.pecas[c]; }).filter(function (q) { return girarN(q.base, q.rot) !== girarN(q.base, q.certo); })[0];
        if (!p) return;
        while (girarN(p.base, p.rot) !== girarN(p.base, p.certo)) { p.rot = (p.rot + 1) % 4; p.graus += 90; }
        p.el.querySelector('svg').style.transform = 'rotate(' + p.graus + 'deg)';
        p.el.classList.remove('dica'); void p.el.offsetWidth; p.el.classList.add('dica');
        verificar();
    });
    $('btnNovo').addEventListener('click', function () { novo(true); });
    $('btnProximo').addEventListener('click', function () { novo(true); });
    $('btnSubir').addEventListener('click', function () {
        var ix = NIVEIS.indexOf(nivel()); st.nivel = NIVEIS[Math.min(ix + 1, NIVEIS.length - 1)].id; salvarSt(); niveis(); novo(true);
    });

    function niveis() {
        var gr = $('grupoNivel'); gr.innerHTML = '';
        NIVEIS.forEach(function (nv) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'btn pequeno'; b.textContent = nv.nome;
            b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', nv.id === st.nivel); b.setAttribute('aria-pressed', nv.id === st.nivel);
            b.addEventListener('click', function () { st.nivel = nv.id; salvarSt(); niveis(); novo(false); });
            gr.appendChild(b);
        });
    }

    /* ---------- Sons e voz (seguem as escolhas do jogo) ---------- */
    var ctx = null;
    function ac() { return ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); }
    function nota(f, t0, d, v) {
        var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || 0.05, t0 + 0.02); g.gain.linearRampToValueAtTime(0, t0 + d);
        o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + d + 0.02);
    }
    function clique() { if (!jogo.som) return; try { ac(); nota(420, ctx.currentTime, 0.06, 0.03); } catch (e) {} }
    function tchuc() { if (!jogo.som) return; try { ac(); nota(180, ctx.currentTime, 0.08, 0.03); } catch (e) {} }
    function piui() { if (!jogo.som) return; try { ac(); [740, 880].forEach(function (f, i) { nota(f, ctx.currentTime + i * 0.22, 0.2); }); } catch (e) {} }
    function falar(txt) {
        if (!jogo.voz || !window.speechSynthesis) return;
        window.LabNucleo.dizer(txt);
    }

    niveis(); novo(false);
    if (window.LabTempo) LabTempo.ligar({ antes: $('msg'), jogando: function () { return $('fim').hidden && !travado; }, aviso: function (t) { $('msg').textContent = t; } });
})();
