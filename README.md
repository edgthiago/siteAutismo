# siteAutismo

Site publicado em https://edgthiago.github.io/siteAutismo/

- **Portal Autismo** (`index.html`, `css/portal.css`, `js/portal.js`): guia para famílias sobre o TEA — níveis de suporte, sinais, diagnóstico pelo SUS, apoios, direitos no Brasil (com links para as leis), ideias para o dia a dia, crises (antes, durante e depois), ferramentas e dúvidas frequentes. Modo escuro e texto maior.
- **Primeiros passos** (`primeiros-passos.html`): lista do que fazer depois do diagnóstico, salva só no aparelho.
- **Cartão de apresentação** (`cartao.html`): cartão de bolso para imprimir (como a criança se comunica, o que ajuda, contato de emergência).
- **Meus Labirintos** (`labirinto/`): jogo calmo de labirintos com trenzinhos, sem tempo e sem erro, que funciona sem internet. Inclui rotina “primeiro… depois…”, tempo de jogo com aviso suave, pausa calma, quadro de emoções, álbuns de figurinhas uma página de labirintos para imprimir (`labirinto/imprimir.html`), histórias sociais (`historias.html`), aventura do urso (`aventura.html`, plataforma calma sem inimigos) e relógio de espera (`espera.html`).

Não precisa instalar nada: são arquivos estáticos.
Se alterar algum arquivo de `labirinto/`, aumente o número `VERSAO` em `labirinto/sw.js` e `VERSAO_APP` em `labirinto/atualizar.js` para os aparelhos receberem a atualização.

Os números citados no portal vêm do IBGE (Censo 2022) e do CDC (relatório de 2025); revise-os quando houver dados novos.
