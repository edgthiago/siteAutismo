/* Verificação do site, sem instalar nada: `node tools/verificar.js`.
   Roda sozinha no GitHub a cada mudança (.github/workflows/verificar.yml). Confere:
   1. se o número de versão é o mesmo em labirinto/sw.js e labirinto/atualizar.js;
   2. se os arquivos das listas de modo offline existem e se nenhum ficou de fora;
   3. se os arquivos .js não têm erro de escrita;
   4. se os links e arquivos citados nas páginas existem (inclusive as âncoras #…);
   5. se os endereços do sitemap.xml existem. */
'use strict';
var fs = require('fs'), path = require('path'), cp = require('child_process');
var RAIZ = path.join(__dirname, '..'), SITE = 'https://edgthiago.github.io/siteAutismo/', erros = [];
function ler(f) { return fs.readFileSync(path.join(RAIZ, f), 'utf8'); }
function existe(f) { try { return fs.statSync(path.join(RAIZ, f)).isFile(); } catch (e) { return false; } }
function listar(dir, ext) { return fs.readdirSync(path.join(RAIZ, dir)).filter(function (f) { return ext.test(f); }).map(function (f) { return path.posix.join(dir, f); }); }
function erro(t) { erros.push(t); }

// 1. versões
var sw = ler('labirinto/sw.js'), at = ler('labirinto/atualizar.js');
var vSw = (sw.match(/VERSAO = 'labirinto-v(\d+)'/) || [])[1], vApp = (at.match(/VERSAO_APP = (\d+)/) || [])[1];
if (!vSw || !vApp) erro('Não achei o número de versão em labirinto/sw.js ou labirinto/atualizar.js.');
else if (vSw !== vApp) erro('Versões diferentes: labirinto/sw.js está na ' + vSw + ' e labirinto/atualizar.js na ' + vApp + '.');

// 2. listas de modo offline
function listaOffline(arquivoSw, pasta) {
    var bloco = (ler(arquivoSw).match(/var ARQUIVOS = \[([\s\S]*?)\];/) || [])[1] || '';
    return (bloco.match(/'[^']+'/g) || []).map(function (s) { return path.posix.join(pasta, s.slice(1, -1)); });
}
var offJogo = listaOffline('labirinto/sw.js', 'labirinto'), offPortal = listaOffline('sw.js', '.');
offJogo.concat(offPortal).forEach(function (f) {
    if (f === '.' || f === 'labirinto' || /\/$/.test(f)) return;   // './' é a própria pasta
    if (!existe(f)) erro('Lista de modo offline cita um arquivo que não existe: ' + f);
});
listar('labirinto', /\.(html|js|css|webmanifest)$/).forEach(function (f) {
    if (f !== 'labirinto/sw.js' && offJogo.indexOf(f) < 0) erro('Falta em ARQUIVOS de labirinto/sw.js (não abriria sem internet): ' + f);
});
listar('.', /\.html$/).concat(listar('css', /\.css$/), listar('js', /\.js$/)).forEach(function (f) {
    if (f !== '404.html' && offPortal.indexOf(f) < 0) erro('Falta em ARQUIVOS de sw.js (não abriria sem internet): ' + f);
});

// 3. sintaxe dos .js
['.', 'js', 'labirinto', 'tools'].forEach(function (dir) {
    listar(dir, /\.js$/).forEach(function (f) {
        var r = cp.spawnSync(process.execPath, ['--check', path.join(RAIZ, f)], { encoding: 'utf8' });
        if (r.status !== 0) erro('Erro de escrita em ' + f + ':\n' + r.stderr.split('\n').slice(0, 5).join('\n'));
    });
});

// 4. links internos e âncoras
var paginas = listar('.', /\.html$/).concat(listar('labirinto', /\.html$/)), ids = {};
paginas.forEach(function (p) { ids[p] = (ler(p).match(/\sid="[^"]+"/g) || []).map(function (s) { return s.slice(5, -1); }); });
paginas.forEach(function (p) {
    var html = ler(p).replace(/<!--[\s\S]*?-->/g, ''), re = /\s(?:href|src)="([^"]+)"/g, m;
    while ((m = re.exec(html))) {
        var alvo = m[1];
        if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(alvo)) continue;
        var partes = alvo.split('#'), arq = partes[0].split('?')[0], ancora = partes[1];
        var destino = arq ? path.posix.normalize(path.posix.join(path.posix.dirname(p), arq)) : p;
        if (arq.charAt(0) === '/') continue;   // endereço absoluto do site publicado (404.html)
        if (/\/$/.test(arq) || destino === '.') destino = path.posix.join(destino, 'index.html');
        if (!existe(destino)) { erro(p + ': aponta para um arquivo que não existe: ' + alvo); continue; }
        if (ancora && ids[destino] && ids[destino].indexOf(decodeURIComponent(ancora)) < 0) erro(p + ': a âncora não existe na página de destino: ' + alvo);
    }
});

// 5. sitemap
(ler('sitemap.xml').match(/<loc>[^<]+<\/loc>/g) || []).forEach(function (l) {
    var u = l.slice(5, -6);
    if (u.indexOf(SITE) !== 0) { erro('sitemap.xml: endereço fora do site: ' + u); return; }
    var f = u.slice(SITE.length); if (!f || /\/$/.test(f)) f += 'index.html';
    if (!existe(f)) erro('sitemap.xml: página que não existe: ' + u);
});

if (erros.length) { console.error('❌ ' + erros.length + ' problema(s):\n- ' + erros.join('\n- ')); process.exit(1); }
console.log('✅ Tudo certo: versão ' + vSw + ', ' + paginas.length + ' páginas, ' + offJogo.length + ' + ' + offPortal.length + ' arquivos no modo offline.');
