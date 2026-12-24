# siteAutismo

Site publicado em https://edgthiago.github.io/siteAutismo/

- **Portal Autismo** (`index.html`, `css/portal.css`, `js/portal.js`): guia para famílias sobre o TEA — níveis de suporte, sinais, diagnóstico pelo SUS, apoios, direitos no Brasil (com links para as leis), ideias para o dia a dia, crises (antes, durante e depois), ferramentas e dúvidas frequentes. Busca por palavra, botão “Compartilhar” em cada seção, modo escuro, texto maior e botão “Ouvir” que lê cada seção em voz alta (só aparece quando o aparelho tem voz em português).
- **Primeiros passos** (`primeiros-passos.html`): lista do que fazer depois do diagnóstico, salva só no aparelho.
- **Cartão de apresentação** (`cartao.html`): cartão de bolso para imprimir (como a criança se comunica, o que ajuda, contato de emergência).
- **Fontes e referências** (`referencias.html`): todas as fontes usadas no portal, por tema (dados, saúde, leis, benefícios, desinformação, associações, símbolos e acessibilidade).
- **Meus Labirintos** (`labirinto/`): jogo calmo de labirintos com trenzinhos, sem tempo e sem erro, que funciona sem internet. Inclui rotina “primeiro… depois…”, tempo de jogo com aviso suave, pausa calma, quadro de emoções, álbuns de figurinhas uma página de labirintos para imprimir (`labirinto/imprimir.html`), histórias sociais (`historias.html`), aventura do urso (`aventura.html`, plataforma calma sem inimigos) relógio de espera (`espera.html`), prancha de comunicação “Quero falar” (`falar.html`), quadro de rotina “Meu dia” (`dia.html`) e resumo para pais e terapeutas (`resumo.html`).

Não precisa instalar nada: são arquivos estáticos.
O símbolo do portal é o infinito colorido (`images/infinito.svg`), preferido por muitas pessoas autistas no lugar do quebra-cabeça. A versão com contorno branco (`images/infinito-contorno.svg`) é para fundos azuis, como a faixa do cartão. Os ícones da aba e do celular são `images/icone.svg`, `images/icone-32.png` e `images/icone-180.png`.
Se alterar algum arquivo de `labirinto/`, aumente o número `VERSAO` em `labirinto/sw.js` e `VERSAO_APP` em `labirinto/atualizar.js` para os aparelhos receberem a atualização. Arquivo novo em `labirinto/` também entra na lista `ARQUIVOS` de `labirinto/sw.js`.

O portal também abre sem internet (`sw.js` na raiz). Ele busca sempre a versão mais nova quando há internet, então só mude a `VERSAO` dele se a lista `ARQUIVOS` mudar.

Antes de publicar, rode `node tools/verificar.js`: confere as versões, as listas de modo offline, os links internos e o sitemap. O GitHub roda a mesma verificação a cada mudança (`.github/workflows/verificar.yml`).

`arte/ursos.png` é a folha de referência dos nove ursos; nenhuma página usa esse arquivo.

Os números citados no portal vêm do IBGE (Censo 2022), da OMS (ficha de 2025) e do CDC (relatório de 2025); revise-os quando houver dados novos.

Revise todo ano, de preferência em dezembro:
- **Compra de carro:** a isenção de IPI da Lei 8.989/1995 vale para compras até 31/12/2026 e, em dezembro de 2026, não tinha sido prorrogada. Depois disso, valem a alíquota zero de IBS e CBS da reforma tributária (Lei Complementar 214/2025) e a decisão do STF de 2026. Atualize o cartão “Compra de carro” em `index.html` e o item “prioridade” em `js/primeiros-passos.js`.
- **Novidades:** o aviso “🆕 Novidades” fica em `index.html` (seção Ferramentas) e em `labirinto/index.html`; ao trocar a lista do jogo, aumente `NOVIDADES` em `labirinto/app.js` para o aviso reaparecer.
- **Links:** confira os endereços de `referencias.html` e a data “Links conferidos em …” no fim da página. Alguns sites do governo bloqueiam robôs, então teste no navegador.
