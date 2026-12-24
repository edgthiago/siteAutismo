(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = window.LabNucleo;

    // Usa as preferências do jogo: tema, nome, trem escolhido e voz.
    var jogo = {};
    try { jogo = JSON.parse(localStorage.getItem('labirinto-v1') || '{}'); } catch (e) {}
    if (!jogo || typeof jogo !== 'object' || Array.isArray(jogo)) jogo = {};
    (function tema() {
        var t = jogo.tema || 'auto';
        if (['mar', 'floresta', 'por-do-sol', 'noite'].indexOf(t) < 0) { var h = new Date().getHours(); t = (h >= 19 || h < 6) ? 'noite' : 'mar'; }
        document.body.setAttribute('data-theme', t);
    })();
    var nome = String(jogo.nome || '').trim().split(' ')[0];

    // Páginas: [emojis da cena, frase]. Frases curtas, na primeira pessoa, tom calmo.
    var PRONTAS = [
        { id: 'medico', capa: '🩺', titulo: 'Vou ao médico', paginas: [
            ['🩺', 'Hoje eu vou ao médico. O médico ajuda a gente a ficar com saúde.'],
            ['🚗', 'Vamos juntos até o consultório.'],
            ['🪑📖', 'Na sala de espera, às vezes é preciso esperar. Eu posso ver um livro ou brincar com um jogo calmo.'],
            ['👩‍⚕️', 'O médico vai chamar meu nome. Eu entro com alguém da minha família.'],
            ['👂🫀', 'O médico pode olhar meu ouvido, minha garganta e escutar meu coração. Pode ficar geladinho ou fazer cosquinha.'],
            ['🤝', 'Se eu ficar com medo, posso segurar a mão de quem está comigo e respirar devagar.'],
            ['🏠⭐', 'Depois, voltamos para casa. Eu consegui!']
        ] },
        { id: 'cabelo', capa: '💇', titulo: 'Cortar o cabelo', paginas: [
            ['💇', 'Meu cabelo cresce. De vez em quando, é hora de cortar.'],
            ['💺', 'No salão, eu sento numa cadeira que pode subir e descer.'],
            ['🧥', 'Colocam uma capa em mim, para o cabelo não cair na roupa.'],
            ['✂️', 'A tesoura faz “tec, tec”. A máquina faz “zzzz”. O barulho não machuca.'],
            ['🎧✋', 'Se o barulho incomodar, posso usar um abafador ou pedir uma pausa.'],
            ['💅', 'Cortar o cabelo não dói. É como cortar as unhas.'],
            ['🪞⭐', 'No fim, eu me olho no espelho. Pronto! Eu consegui!']
        ] },
        { id: 'dentista', capa: '🦷', titulo: 'Vou ao dentista', paginas: [
            ['🦷', 'O dentista cuida dos meus dentes.'],
            ['💺💡', 'Eu deito numa cadeira grande. Tem uma luz forte. Posso fechar os olhos ou usar óculos escuros.'],
            ['😮', 'Eu abro a boca bem grande: “aaaa”. O dentista olha meus dentes com um espelhinho.'],
            ['🪥', 'A escovinha do dentista faz barulho e pode fazer cócegas.'],
            ['✋', 'Se eu precisar parar, eu levanto a mão. O dentista espera.'],
            ['😁⭐', 'No fim, meus dentes ficam limpinhos. Eu consegui!']
        ] },
        { id: 'escola', capa: '🏫', titulo: 'Vou à escola', paginas: [
            ['🎒', 'Hoje é dia de escola. Eu levo minha mochila.'],
            ['🏫', 'Na escola tem professores e outras crianças.'],
            ['🗓️', 'Tem hora de atividade, hora do lanche e hora de brincar. Posso olhar a rotina para saber o que vem depois.'],
            ['🙋', 'Se eu precisar de ajuda, posso chamar a professora.'],
            ['🎧🌿', 'Se o barulho ficar grande, posso pedir para ir a um lugar mais calmo.'],
            ['👨‍👩‍👦', 'Depois, alguém da minha família vem me buscar.'],
            ['🏠⭐', 'Eu volto para casa. Foi um dia de escola!']
        ] },
        { id: 'mudancas', capa: '🔄', titulo: 'Quando os planos mudam', paginas: [
            ['🗓️', 'Eu gosto de saber o que vai acontecer.'],
            ['🌧️', 'Mas às vezes os planos mudam. Por exemplo: íamos ao parque, mas começou a chover.'],
            ['😟', 'Quando o plano muda, posso ficar triste ou bravo. Tudo bem sentir isso.'],
            ['🌬️🤗', 'Posso respirar devagar e pedir um abraço ou um tempinho.'],
            ['📋', 'Um adulto vai me mostrar o novo plano.'],
            ['🛤️', 'Até o trem às vezes muda de trilho. E continua a viagem!'],
            ['⭐', 'Mudanças acontecem com todo mundo. Eu consigo lidar com elas.']
        ] },
        { id: 'bravo', capa: '😠', titulo: 'Quando eu fico bravo', paginas: [
            ['😠', 'Às vezes eu fico bravo.'],
            ['🔥💓', 'Quando fico bravo, meu corpo fica quente e meu coração bate rápido.'],
            ['👍', 'Tudo bem ficar bravo. Mas não pode machucar ninguém, nem a mim.'],
            ['🌬️', 'Posso respirar bem devagar, como o vapor do trem: puxa… e solta…'],
            ['🛋️🧸', 'Posso ir para o meu cantinho calmo ou apertar uma almofada.'],
            ['🙋', 'Posso pedir ajuda para um adulto.'],
            ['☁️', 'Aos poucos, o bravo vai embora, como a fumaça do trem.'],
            ['💬⭐', 'Depois, eu posso contar o que aconteceu.']
        ] },
        { id: 'mercado', capa: '🛒', titulo: 'Vou ao mercado', paginas: [
            ['🛒', 'Hoje eu vou ao mercado com alguém da minha família.'],
            ['📝', 'A gente leva uma lista. Só compramos o que está na lista.'],
            ['💡🔊', 'No mercado tem muitas luzes, pessoas e barulhos. Posso usar meu abafador ou meus óculos.'],
            ['🤝', 'Eu fico perto do carrinho. Posso ajudar a achar as coisas da lista.'],
            ['🍬✋', 'Às vezes eu quero uma coisa que não está na lista. Se a resposta for “hoje não”, eu respiro devagar.'],
            ['🧍🧍', 'Na fila do caixa é preciso esperar. Posso contar os produtos ou olhar a lista.'],
            ['🛍️🏠⭐', 'Depois de pagar, levamos as sacolas para casa. Eu consegui!']
        ] },
        { id: 'vacina', capa: '💉', titulo: 'Vou tomar vacina', paginas: [
            ['💉', 'Hoje eu vou tomar vacina. A vacina protege meu corpo de doenças.'],
            ['🏥', 'Vamos juntos ao posto de saúde. Às vezes é preciso esperar a minha vez.'],
            ['💪', 'A enfermeira limpa meu braço com um algodão. Fica geladinho.'],
            ['🤗', 'Eu posso sentar no colo e ganhar um abraço bem apertado.'],
            ['⏱️', 'A picada dói um pouquinho, mas é bem rápida. Dá para contar: um, dois, três… e acabou.'],
            ['😢👍', 'Se eu chorar, tudo bem. A dor passa logo.'],
            ['🩹⭐', 'Depois, posso ganhar um curativo. Eu fui corajoso. Eu consegui!']
        ] },
        { id: 'festa', capa: '🎂', titulo: 'Festa de aniversário', paginas: [
            ['🎈', 'Hoje tem uma festa de aniversário.'],
            ['👨‍👩‍👧‍👦🎶', 'Na festa tem muita gente, música e brincadeiras. Pode ficar barulhento.'],
            ['🙋', 'Eu posso brincar, comer ou só olhar. Eu escolho.'],
            ['🎂🕯️', 'Na hora do parabéns, todo mundo canta e bate palmas. Se for alto demais, posso tapar os ouvidos ou ficar mais longe.'],
            ['🕯️😊', 'Quem sopra a vela é o aniversariante. Eu espero a minha fatia de bolo.'],
            ['🌿', 'Se eu cansar, posso pedir para ir a um lugar calmo um pouquinho.'],
            ['👋🏠⭐', 'Quando a festa acaba, eu dou tchau e volto para casa. Eu consegui!']
        ] }
    ];

    var CHAVE = 'historias-pais';
    function minhas() {
        var l = []; try { l = JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (e) {}
        if (!Array.isArray(l)) return [];
        return l.filter(function (h) { return h && typeof h === 'object' && Array.isArray(h.paginas) && h.paginas.length; });
    }
    function salvarMinhas(l) { try { localStorage.setItem(CHAVE, JSON.stringify(l)); } catch (e) { alert('Não foi possível salvar neste aparelho.'); } }

    function personalizar(t) { return nome ? t.replace(/^Hoje eu /, 'Hoje eu, ' + nome + ', ') : t; }

    /* ---------- Lista ---------- */
    function montarLista() {
        var g = $('grade'); g.innerHTML = '';
        PRONTAS.concat(minhas()).forEach(function (h) {
            var b = document.createElement('button'); b.className = 'h-capa' + (h.minha ? ' h-minha' : '');
            b.innerHTML = '<span class="h-emoji" aria-hidden="true"></span><strong></strong><small></small>';
            b.querySelector('.h-emoji').textContent = h.capa || '📖';
            b.querySelector('strong').textContent = h.titulo;
            b.querySelector('small').textContent = h.minha ? 'feita por você' : h.paginas.length + ' páginas';
            b.addEventListener('click', function () { abrir(h); });
            g.appendChild(b);
        });
    }

    /* ---------- Leitura ---------- */
    var atual = null, pag = 0, premiou = false;
    function abrir(h) {
        atual = h; pag = 0; premiou = false;
        $('lista').hidden = true; $('leitura').hidden = false;
        $('btnEditar').hidden = $('btnApagar').hidden = !h.minha;
        mostrar(); window.scrollTo(0, 0); $('btnProx').focus();
    }
    function mostrar() {
        var total = atual.paginas.length, fim = pag >= total;
        var cena = $('cena'); cena.innerHTML = '';
        var emo = fim ? '⭐🎉' : (atual.paginas[pag][0] || '📖');
        var sp = document.createElement('span'); sp.className = 'h-e'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = emo; cena.appendChild(sp);
        var cv = document.createElement('canvas'); cv.width = cv.height = 168; cv.setAttribute('aria-hidden', 'true');
        N.desenharPersonagem(cv.getContext('2d'), 84, 90, 140, 1, jogo.avatar); cena.appendChild(cv);
        var premio = '';
        if (fim && !premiou) { premiou = true; premio = N.textoPremio(N.ganharPremio()); }   // ler a história até o fim também vale estrela
        $('texto').textContent = fim ? 'Fim! ' + (nome ? 'Muito bem, ' + nome + '!' : 'Muito bem!') + premio : personalizar(atual.paginas[pag][1]);
        var pts = $('pontos'); pts.innerHTML = '';
        for (var i = 0; i <= total; i++) { var d = document.createElement('span'); if (i === pag) d.className = 'atual'; pts.appendChild(d); }
        $('btnAnt').disabled = pag === 0;
        $('btnProx').textContent = fim ? '🔁 Ler de novo' : (pag === total - 1 ? 'Terminar ▶' : 'Próxima ▶');
        if (jogo.voz) falar();
    }
    function falar() {
        if (!window.speechSynthesis) return;
        window.LabNucleo.dizer($('texto').textContent);
    }
    $('btnProx').addEventListener('click', function () { pag = pag >= atual.paginas.length ? 0 : pag + 1; mostrar(); });
    $('btnAnt').addEventListener('click', function () { if (pag > 0) { pag--; mostrar(); } });
    $('btnOuvir').addEventListener('click', falar);
    $('btnLista').addEventListener('click', voltarLista);
    function voltarLista() { if (window.speechSynthesis) speechSynthesis.cancel(); $('leitura').hidden = true; $('lista').hidden = false; montarLista(); }
    document.addEventListener('keydown', function (e) {
        if ($('leitura').hidden || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        if (e.key === 'ArrowRight') $('btnProx').click();
        if (e.key === 'ArrowLeft') $('btnAnt').click();
        if (e.key === 'Escape') voltarLista();
    });

    /* ---------- Criar / editar história (pais) ---------- */
    var editando = null;
    function linhaPagina(e, t) {
        var box = document.createElement('div'); box.className = 'h-pag';
        box.innerHTML = '<input type="text" class="campo curto" maxlength="8" aria-label="Emojis da página" placeholder="🙂"><input type="text" class="campo" maxlength="140" aria-label="Frase da página" placeholder="Ex.: Vamos de carro até a casa da vovó."><button type="button" class="btn pequeno" aria-label="Remover página">✕</button>';
        box.children[0].value = e || ''; box.children[1].value = t || '';
        box.children[2].addEventListener('click', function () { if ($('hPaginas').children.length > 1) box.remove(); });
        $('hPaginas').appendChild(box);
    }
    function limparForm() {
        editando = null; $('formHist').reset(); $('hPaginas').innerHTML = ''; linhaPagina(); linhaPagina(); linhaPagina(); $('hCancelar').hidden = true;
    }
    $('hMais').addEventListener('click', function () { if ($('hPaginas').children.length < 12) linhaPagina(); });
    $('hCancelar').addEventListener('click', limparForm);
    $('formHist').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var paginas = Array.prototype.map.call($('hPaginas').children, function (b) { return [b.children[0].value.trim(), b.children[1].value.trim()]; })
            .filter(function (p) { return p[1]; });
        if (!paginas.length) { alert('Escreva pelo menos uma frase.'); return; }
        var l = minhas(), h = { id: editando || ('m' + Date.now()), minha: true, capa: $('hCapa').value.trim() || '📖', titulo: $('hTitulo').value.trim(), paginas: paginas };
        var i = l.findIndex(function (x) { return x.id === h.id; });
        if (i >= 0) l[i] = h; else l.push(h);
        salvarMinhas(l); limparForm(); montarLista(); abrir(h);
    });
    $('btnEditar').addEventListener('click', function () {
        var h = atual; voltarLista(); editando = h.id;
        $('hTitulo').value = h.titulo; $('hCapa').value = h.capa; $('hPaginas').innerHTML = '';
        h.paginas.forEach(function (p) { linhaPagina(p[0], p[1]); });
        $('hCancelar').hidden = false; $('painelPais').open = true; $('hTitulo').focus();
    });
    $('btnApagar').addEventListener('click', function () {
        if (!confirm('Apagar a história “' + atual.titulo + '”?')) return;
        salvarMinhas(minhas().filter(function (x) { return x.id !== atual.id; })); voltarLista();
    });

    limparForm(); montarLista();
    // Abre direto uma história com historias.html#medico
    function pelaUrl() {
        var alvo = location.hash.slice(1);
        var h = alvo && PRONTAS.concat(minhas()).filter(function (x) { return x.id === alvo; })[0];
        if (h) abrir(h);
    }
    window.addEventListener('hashchange', pelaUrl); pelaUrl();
})();
