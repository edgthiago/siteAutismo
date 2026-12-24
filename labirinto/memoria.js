(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = window.LabNucleo;

    var jogo = {};
    try { jogo = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {}
    if (!jogo || typeof jogo !== 'object' || Array.isArray(jogo)) jogo = {};
    var h = new Date().getHours(), t = jogo.tema || 'auto';
    if (['mar', 'floresta', 'por-do-sol', 'noite'].indexOf(t) < 0) t = (h >= 19 || h < 6) ? 'noite' : 'mar';
    document.body.setAttribute('data-theme', t);
    if (jogo.menosMov) document.body.classList.add('menos-mov');
    var nome = String(jogo.nome || '').trim().split(' ')[0];
    var familia = (Array.isArray(jogo.familia) ? jogo.familia : [
        { id: 'mamae', e: '👩', nome: 'Mamãe' }, { id: 'papai', e: '👨', nome: 'Papai' }, { id: 'vovo', e: '👵', nome: 'Vovó' }
    ]).filter(function (f) { return f && String(f.nome || '').trim(); });

    var BICHOS = [['🐶', 'Cachorro'], ['🐱', 'Gato'], ['🐰', 'Coelho'], ['🦁', 'Leão'], ['🐘', 'Elefante'], ['🐢', 'Tartaruga'], ['🐧', 'Pinguim'], ['🦒', 'Girafa'], ['🐬', 'Golfinho'], ['🦋', 'Borboleta']];
    var VEICULOS = [['🚂', 'Trem'], ['🚌', 'Ônibus'], ['🚒', 'Bombeiro'], ['✈️', 'Avião'], ['🚀', 'Foguete'], ['🚁', 'Helicóptero'], ['⛵', 'Barco'], ['🚜', 'Trator'], ['🚲', 'Bicicleta'], ['🚑', 'Ambulância']];
    var TEMAS = [
        { id: 'misturado', nome: '🎲 Misturado' }, { id: 'familia', nome: '👨‍👩‍👦 Família' }, { id: 'trens', nome: '🚂 Trenzinhos' },
        { id: 'bichos', nome: '🐾 Bichos' }, { id: 'veiculos', nome: '🚗 Veículos' }, { id: 'ursos', nome: '🐻 Ursos' }
    ];
    var PARES = [2, 3, 4, 6, 8];
    var CH = 'memoria-v1', st = {};
    try { st = JSON.parse(localStorage.getItem(CH) || '{}'); } catch (e) {}
    if (!st || typeof st !== 'object' || Array.isArray(st)) st = {};
    st.pares = PARES.indexOf(st.pares) >= 0 ? st.pares : 3; st.tema = st.tema || 'misturado';
    function salvar() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }

    function grupo(el, itens, atual, cb) {
        el.innerHTML = '';
        itens.forEach(function (it) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'btn pequeno'; b.setAttribute('role', 'radio');
            b.setAttribute('aria-checked', it.v === atual ? 'true' : 'false'); b.setAttribute('aria-pressed', it.v === atual ? 'true' : 'false');
            b.textContent = it.t; b.addEventListener('click', function () { cb(it.v); }); el.appendChild(b);
        });
    }
    function opcoes() {
        grupo($('grupoPares'), PARES.map(function (p) { return { v: p, t: p + ' pares' }; }), st.pares, function (v) { st.pares = v; salvar(); opcoes(); novo(); });
        grupo($('grupoTema'), TEMAS.map(function (x) { return { v: x.id, t: x.nome }; }), st.tema, function (v) { st.tema = v; salvar(); opcoes(); novo(); });
    }

    function embaralhar(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    function itensDoTema(tema) {
        var fam = familia.map(function (f) { return { k: 'f-' + f.id, nome: f.nome, e: f.e || '🙂', foto: f.foto || '', voz: 'pass-' + f.id }; });
        var trens = N.TRENS.slice(0, 20).map(function (x) { return { k: 't-' + x.id, nome: x.nome, trem: x.est }; });
        trens.unshift({ k: 't-azul', nome: 'Trenzinho azul', trem: null });
        var bi = BICHOS.map(function (b) { return { k: 'b-' + b[1], nome: b[1], e: b[0] }; });
        var ve = VEICULOS.map(function (b) { return { k: 'v-' + b[1], nome: b[1], e: b[0] }; });
        if (tema === 'familia') return fam.length ? fam : bi;
        if (tema === 'trens') return trens;
        if (tema === 'bichos') return bi;
        if (tema === 'veiculos') return ve;
        if (tema === 'ursos') return N.URSOS.map(function (u) { return { k: 'u-' + u.id, nome: u.nome, urso: u.est }; });
        return embaralhar(fam.slice()).slice(0, 2).concat(embaralhar(trens.slice()).slice(0, 2), embaralhar(bi.slice()).slice(0, 2), embaralhar(ve.slice()).slice(0, 2));
    }

    var versoImg = (function () {
        var cv = document.createElement('canvas'); cv.width = cv.height = 120;
        N.desenharTrem(cv.getContext('2d'), 60, 64, 100, 1, { cab: '#ffffff', cald: '#e8f4ff', teto: '#f1c40f', faixa: '#f1c40f', rosto: '#ffffff' });
        return cv.toDataURL();
    })();
    function desenhoTrem(est) {
        var cv = document.createElement('canvas'); cv.width = cv.height = 160;
        N.desenharTrem(cv.getContext('2d'), 80, 86, 136, 1, est); cv.setAttribute('aria-hidden', 'true'); return cv;
    }

    var cartas = [], abertas = [], pares = 0, travado = false, jogadas = 0, volta = null, fimT = null, dicaT = null;
    function texto() { return pares + ' de ' + st.pares + ' pares'; }
    function desvirar() {          // devolve as duas cartas erradas ao verso (na hora ou quando o tempo acaba)
        if (!volta) return;
        clearTimeout(volta.t); var v = volta; volta = null;
        v.cartas.forEach(function (x) { x.virada = false; x.el.classList.remove('virada'); x.el.setAttribute('aria-label', 'Carta virada para baixo'); });
        abertas = []; travado = false; $('msg').textContent = 'Encontre os pares! ' + texto() + '.';
    }
    function novo() {
        clearTimeout(volta && volta.t); volta = null; clearTimeout(fimT); clearTimeout(dicaT);   // nada do jogo anterior pode mexer neste
        $('fim').hidden = true;
        var pool = embaralhar(itensDoTema(st.tema).slice());
        var n = st.pares;
        while (pool.length < n) pool = pool.concat(embaralhar(itensDoTema('bichos').slice()).filter(function (x) { return pool.indexOf(x) < 0; }));
        var esc = pool.slice(0, n);
        cartas = embaralhar(esc.concat(esc).map(function (it) { return { it: it, par: false, virada: false }; }));
        abertas = []; pares = 0; travado = false; jogadas = 0;
        var g = $('grade'); g.innerHTML = '';
        var cols = cartas.length <= 4 ? 2 : cartas.length <= 6 ? 3 : cartas.length <= 8 ? 4 : 4;
        g.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
        g.style.setProperty('--maxw', (cols === 2 ? 360 : cols === 3 ? 480 : 560) + 'px');
        g.style.setProperty('--cols', cols); g.style.setProperty('--linhas', Math.ceil(cartas.length / cols));
        cartas.forEach(function (c, i) {
            var b = document.createElement('button'); b.className = 'm-carta'; b.type = 'button';
            b.setAttribute('aria-label', 'Carta ' + (i + 1) + ', virada para baixo');
            var dentro = document.createElement('div'); dentro.className = 'm-dentro';
            var verso = document.createElement('div'); verso.className = 'm-face m-verso';
            var vi = document.createElement('img'); vi.src = versoImg; vi.alt = ''; verso.appendChild(vi);
            var frente = document.createElement('div'); frente.className = 'm-face m-frente';
            if (c.it.foto) { var im = document.createElement('img'); im.className = 'm-foto'; im.src = c.it.foto; im.alt = ''; frente.appendChild(im); }
            else if ('trem' in c.it) frente.appendChild(desenhoTrem(c.it.trem));
            else if (c.it.urso) { var cu = document.createElement('canvas'); cu.width = cu.height = 160; cu.setAttribute('aria-hidden', 'true'); N.desenharUrso(cu.getContext('2d'), 80, 86, 136, 1, c.it.urso); frente.appendChild(cu); }
            else { var e = document.createElement('span'); e.className = 'm-e'; e.setAttribute('aria-hidden', 'true'); e.textContent = c.it.e; frente.appendChild(e); }
            var nm = document.createElement('span'); nm.className = 'm-nome'; nm.textContent = c.it.nome.replace(/^Trenzinho (de |do |da |dos |das )?/, ''); frente.appendChild(nm);
            dentro.setAttribute('aria-hidden', 'true'); dentro.appendChild(verso); dentro.appendChild(frente); b.appendChild(dentro);   // o nome da carta só é lido quando ela vira (aria-label do botão)
            b.addEventListener('click', function () { virar(i); });
            c.el = b; g.appendChild(b);
        });
        $('msg').textContent = 'Encontre os pares!';
    }
    function virar(i) {
        var c = cartas[i];
        if (c.virada || c.par) return;
        if (travado) { desvirar(); }          // tocou numa carta nova enquanto as erradas voltavam: não faz esperar
        cartas.forEach(function (x) { x.el.classList.remove('dica'); });
        c.virada = true; c.el.classList.add('virada'); c.el.setAttribute('aria-label', c.it.nome);
        abertas.push(i);
        if (abertas.length < 2) { $('msg').textContent = c.it.nome + '… onde está o outro?'; return; }
        jogadas++;
        var a = cartas[abertas[0]], b = cartas[abertas[1]];
        if (a.it.k === b.it.k) {
            a.par = b.par = true; a.el.classList.add('par'); b.el.classList.add('par');
            a.el.setAttribute('aria-label', a.it.nome + ', par encontrado'); b.el.setAttribute('aria-label', b.it.nome + ', par encontrado');
            abertas = []; pares++;
            $('msg').textContent = 'Achou! ' + a.it.nome + ' ' + (a.it.e && !a.it.foto ? a.it.e : '⭐');
            if (!(a.it.voz && tocarVoz(a.it.voz))) falar('Achou! ' + a.it.nome);
            plim();
            if (pares < st.pares) setTimeout(function () { if (pares < st.pares && !abertas.length) $('msg').textContent = 'Faltam ' + (st.pares - pares) + '. ' + texto() + '.'; }, 1800);
            if (pares === st.pares) fimT = setTimeout(fim, document.body.classList.contains('menos-mov') ? 300 : 900);
        } else {
            travado = true; $('msg').textContent = 'Não é igual. Vamos tentar de novo!';
            volta = { cartas: [a, b], t: setTimeout(desvirar, 1300) };
        }
    }
    function fim() {
        var r = N.ganharPremio();
        if (window.LabTempo && LabTempo.acabou()) { piui(); LabTempo.mostrarFim(falar); return; }
        $('fimTexto').textContent = (nome ? 'Muito bem, ' + nome + '! ' : 'Muito bem! ') + 'Você achou ' + st.pares + ' pares em ' + jogadas + (jogadas === 1 ? ' jogada.' : ' jogadas.') + N.textoPremio(r);
        // A cada 3 vitórias com o mesmo número de pares, oferece (sem obrigar) mais cartas.
        if (!st.vit || typeof st.vit !== 'object') st.vit = {};
        st.vit[st.pares] = (st.vit[st.pares] || 0) + 1; salvar();
        var ix = PARES.indexOf(st.pares);
        $('btnSubir').hidden = !(ix < PARES.length - 1 && st.vit[st.pares] % 3 === 0);
        $('fim').hidden = false; $('btnDeNovo').focus(); falar($('fimTexto').textContent); piui();
    }

    /* ---------- Som e voz (seguem as escolhas do jogo) ---------- */
    var ctx = null;
    function nota(f, t0, d) {
        var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.02); g.gain.linearRampToValueAtTime(0, t0 + d);
        o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + d + 0.02);
    }
    function plim() { if (!jogo.som) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); nota(660, ctx.currentTime, 0.2); nota(880, ctx.currentTime + 0.12, 0.25); } catch (e) {} }
    function piui() { if (!jogo.som) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); [740, 880].forEach(function (f, i) { nota(f, ctx.currentTime + 0.3 + i * 0.22, 0.2); }); } catch (e) {} }
    function falar(txt) {
        if (!jogo.voz || !window.speechSynthesis) return;
        window.LabNucleo.dizer(txt);
    }
    var vozes = {};   // vozes gravadas da família (mesmo banco do jogo)
    (function () {
        try {
            var r = indexedDB.open('labirinto-voz', 1);
            r.onupgradeneeded = function () { r.result.createObjectStore('audios'); };
            r.onsuccess = function () {
                try {
                    var cur = r.result.transaction('audios', 'readonly').objectStore('audios').openCursor();
                    cur.onsuccess = function () { var c = cur.result; if (c) { if (String(c.key).indexOf('pass-') === 0) vozes[c.key] = URL.createObjectURL(c.value); c.continue(); } };
                } catch (e) {}
            };
        } catch (e) {}
    })();
    function tocarVoz(id) {
        if (!vozes[id] || jogo.usarMinhaVoz === false) return false;
        if (jogo.silencio || jogo.volGravada === 0) return false;
        try { var a = new Audio(vozes[id]); a.volume = N.vol('gravada'); var p = a.play(); if (p && p.catch) p.catch(function () {}); return true; } catch (e) { return false; }
    }

    // Dica suave: a carta aberta pisca junto com a irmã; sem carta aberta, pisca um par qualquer.
    $('btnDica').addEventListener('click', function () {
        if (travado || !$('fim').hidden) return;
        var cand = cartas.filter(function (c) { return !c.par; }), alvo;
        if (abertas.length === 1) alvo = cartas[abertas[0]];
        else alvo = cand[Math.floor(Math.random() * cand.length)];
        if (!alvo) return;
        var par = cand.filter(function (c) { return c !== alvo && c.it.k === alvo.it.k; })[0];
        clearTimeout(dicaT);
        cartas.forEach(function (c) { c.el.classList.remove('dica'); });
        [alvo, par].forEach(function (c) { if (c) c.el.classList.add('dica'); });
        $('msg').textContent = 'Olhe as cartas que estão brilhando ✨';
        dicaT = setTimeout(function () { cartas.forEach(function (c) { c.el.classList.remove('dica'); }); }, 2500);
    });
    $('btnNovo').addEventListener('click', novo);
    $('btnDeNovo').addEventListener('click', novo);
    $('btnSubir').addEventListener('click', function () {
        var ix = PARES.indexOf(st.pares); st.pares = PARES[Math.min(ix + 1, PARES.length - 1)]; salvar(); opcoes(); novo();
    });
    opcoes(); novo();
    if (window.LabTempo) LabTempo.ligar({ antes: $('msg'), jogando: function () { return $('fim').hidden; }, aviso: function (t) { $('msg').textContent = t; } });
})();
