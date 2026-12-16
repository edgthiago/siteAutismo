(function () {
    'use strict';
    var raiz = document.documentElement;
    function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    // Menu no celular
    var botao = document.getElementById('menuBotao'), menu = document.getElementById('menu');
    if (botao && menu) {
        botao.addEventListener('click', function () {
            var aberto = menu.classList.toggle('aberto');
            botao.setAttribute('aria-expanded', aberto);
        });
        menu.addEventListener('click', function (e) {
            if (e.target.tagName === 'A') { menu.classList.remove('aberto'); botao.setAttribute('aria-expanded', 'false'); }
        });
    }

    // Modo escuro (segue o aparelho até a pessoa escolher)
    var btnTema = document.getElementById('btnTema');
    var pref = ler('portal-tema');
    var escuro = pref ? pref === 'escuro' : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    function aplicarTema() {
        raiz.classList.toggle('escuro', escuro);
        btnTema.setAttribute('aria-pressed', escuro); btnTema.textContent = escuro ? '☀️' : '🌙';
        btnTema.title = escuro ? 'Modo claro' : 'Modo escuro';
    }
    btnTema.addEventListener('click', function () { escuro = !escuro; gravar('portal-tema', escuro ? 'escuro' : 'claro'); aplicarTema(); });
    aplicarTema();

    // Texto maior
    var btnFonte = document.getElementById('btnFonte'), grande = ler('portal-fonte') === 'grande';
    function aplicarFonte() { raiz.classList.toggle('grande', grande); btnFonte.setAttribute('aria-pressed', grande); btnFonte.title = grande ? 'Texto normal' : 'Aumentar o texto'; }
    btnFonte.addEventListener('click', function () { grande = !grande; gravar('portal-fonte', grande ? 'grande' : 'normal'); aplicarFonte(); });
    aplicarFonte();

    // Ao imprimir, abre todas as dúvidas frequentes; depois fecha só as que estavam fechadas.
    var abertasAntes = [];
    window.addEventListener('beforeprint', function () {
        abertasAntes = [];
        document.querySelectorAll('details').forEach(function (d) { if (!d.open) { abertasAntes.push(d); d.open = true; } });
    });
    window.addEventListener('afterprint', function () { abertasAntes.forEach(function (d) { d.open = false; }); abertasAntes = []; });
})();
