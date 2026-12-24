(function () {
    'use strict';

    /* ---------- Configurações ---------- */
    var NIVEIS = LabNucleo.NIVEIS;
    var AVATARES = ['trem-azul', '🚂', '🚃', '🚀', '🐢', '🐱', '🐶', '🦊', '🤖'];
    var METAS = ['🚉', '⭐', '🏠', '🍎', '🏁', '🌈'];
    // Cores da tela. (Não confundir com TEMAS, os álbuns temáticos mais abaixo: com o mesmo nome, um apagava o outro.)
    var CORES = [
        { id: 'auto', nome: '🌙 Automático' }, { id: 'mar', nome: 'Mar' }, { id: 'floresta', nome: 'Floresta' },
        { id: 'por-do-sol', nome: 'Pôr do sol' }, { id: 'noite', nome: 'Noite' }
    ];
    var MENSAGENS_TREM = ['Piuí! Chegou na estação!', 'Que viagem boa!', 'Muito bem, maquinista!', 'Trem na estação!'];
    var MENSAGENS = ['Você conseguiu!', 'Muito bem!', 'Que caminho bonito!', 'Chegou! Parabéns!', 'Isso mesmo!'];

    var DEPOIS = window.LabTempo.DEPOIS;   // o que vem depois (mesma lista para todos os jogos)
    var FIGURINHAS = [
        ['🦁', 'Leão'], ['🌉', 'Ponte'], ['🐘', 'Elefante'], ['🏔️', 'Montanha'], ['🦖', 'Dinossauro'], ['🌳', 'Árvore'],
        ['🐧', 'Pinguim'], ['🏖️', 'Praia'], ['🚁', 'Helicóptero'], ['🦒', 'Girafa'], ['🏰', 'Castelo'], ['🐬', 'Golfinho'],
        ['🌈', 'Arco-íris'], ['🚜', 'Trator'], ['🐢', 'Tartaruga'], ['🎡', 'Roda-gigante'], ['🚒', 'Caminhão de bombeiro'], ['🐄', 'Vaca'],
        ['✈️', 'Avião'], ['🌻', 'Girassol'], ['🐙', 'Polvo'], ['🌋', 'Vulcão'], ['⛵', 'Barco'], ['🦉', 'Coruja'],
        ['🚀', 'Foguete'], ['🍉', 'Melancia'], ['⛄', 'Boneco de neve'], ['🦋', 'Borboleta'], ['🌙', 'Lua'], ['🏆', 'Troféu']
    ];
    var FIG_A3 = [
        ['🐳', 'Baleia'], ['🚲', 'Bicicleta'], ['🐼', 'Panda'], ['🚌', 'Ônibus'], ['🦜', 'Papagaio'], ['🛸', 'Disco voador'],
        ['🦓', 'Zebra'], ['🚤', 'Lancha'], ['🐨', 'Coala'], ['🏕️', 'Acampamento'], ['🦀', 'Caranguejo'], ['🚠', 'Teleférico'],
        ['🦕', 'Braquiossauro'], ['🌵', 'Cacto'], ['🚓', 'Carro de polícia'], ['🐝', 'Abelha'], ['🦩', 'Flamingo'], ['🚑', 'Ambulância'],
        ['🍄', 'Cogumelo'], ['🐿️', 'Esquilo'], ['🛶', 'Canoa'], ['🦔', 'Ouriço'], ['🎠', 'Carrossel'], ['🐞', 'Joaninha'],
        ['🛰️', 'Satélite'], ['🦭', 'Foca'], ['🌍', 'Planeta Terra'], ['🎪', 'Circo'], ['🧸', 'Ursinho'], ['🎆', 'Fogos de artifício']
    ];
    // Álbuns temáticos (24 figurinhas cada), liberados depois dos três primeiros.
    var TEMAS = [
        { id: 4, nome: '🌊 Fundo do mar', figs: [
            ['🐠', 'Peixe colorido'], ['🦈', 'Tubarão'], ['🐡', 'Baiacu'], ['🦑', 'Lula'], ['🦞', 'Lagosta'], ['🐚', 'Concha'],
            ['🦐', 'Camarão'], ['🐟', 'Peixinho'], ['🦦', 'Lontra'], ['🐋', 'Baleia azul'], ['⚓', 'Âncora'], ['🤿', 'Máscara de mergulho'],
            ['🚢', 'Navio'], ['🏝️', 'Ilha'], ['🌊', 'Onda'], ['🐊', 'Jacaré'], ['⛴️', 'Balsa'], ['🎣', 'Vara de pescar'],
            ['🐸', 'Sapo'], ['🏄', 'Surfista'], ['🦆', 'Pato'], ['🦢', 'Cisne'], ['🏊', 'Nadador'], ['🔱', 'Tridente'] ] },
        { id: 5, nome: '🚗 Veículos', figs: [
            ['🚄', 'Trem-bala'], ['🚇', 'Metrô'], ['🚋', 'Bonde'], ['🚝', 'Monotrilho'], ['🚞', 'Trem da montanha'], ['🚉', 'Estação'],
            ['🛤️', 'Ferrovia'], ['🚚', 'Caminhão'], ['🏎️', 'Carro de corrida'], ['🏍️', 'Moto'], ['🚕', 'Táxi'], ['🚙', 'Jipe'],
            ['🚐', 'Van'], ['🚛', 'Carreta'], ['🚧', 'Obras'], ['🏗️', 'Guindaste'], ['🚎', 'Ônibus elétrico'], ['🛴', 'Patinete'],
            ['🚦', 'Semáforo'], ['⛽', 'Posto de gasolina'], ['🚔', 'Viatura'], ['🛺', 'Tuk-tuk'], ['🚖', 'Táxi chegando'], ['🚥', 'Sinal'] ] },
        { id: 6, nome: '🌌 Céu e espaço', figs: [
            ['🌞', 'Sol'], ['⭐', 'Estrela'], ['☄️', 'Cometa'], ['🪐', 'Saturno'], ['🌕', 'Lua cheia'], ['🌠', 'Estrela cadente'],
            ['👨‍🚀', 'Astronauta'], ['🔭', 'Telescópio'], ['☁️', 'Nuvem'], ['⛈️', 'Tempestade'], ['❄️', 'Floco de neve'], ['🌪️', 'Tornado'],
            ['⚡', 'Raio'], ['🌅', 'Nascer do sol'], ['🌌', 'Via Láctea'], ['🌤️', 'Sol com nuvem'], ['💧', 'Gota de chuva'], ['🌬️', 'Vento'],
            ['🎈', 'Balão'], ['🪁', 'Pipa'], ['🌖', 'Lua minguante'], ['🌏', 'Terra vista do espaço'], ['🌟', 'Estrela brilhante'], ['🌑', 'Lua nova'] ] },
        { id: 7, nome: '🍓 Comidas', figs: [
            ['🍎', 'Maçã'], ['🍌', 'Banana'], ['🍇', 'Uva'], ['🍓', 'Morango'], ['🍒', 'Cereja'], ['🍍', 'Abacaxi'],
            ['🥝', 'Kiwi'], ['🥕', 'Cenoura'], ['🌽', 'Milho'], ['🥦', 'Brócolis'], ['🍐', 'Pera'], ['🍊', 'Laranja'],
            ['🍋', 'Limão'], ['🥥', 'Coco'], ['🥑', 'Abacate'], ['🍞', 'Pão'], ['🧀', 'Queijo'], ['🥚', 'Ovo'],
            ['🍕', 'Pizza'], ['🍪', 'Biscoito'], ['🍦', 'Sorvete'], ['🎂', 'Bolo'], ['🧁', 'Cupcake'], ['🥨', 'Pretzel'] ] },
        { id: 8, nome: '🐾 Bichos', figs: [
            ['🐶', 'Cachorro'], ['🐱', 'Gato'], ['🐭', 'Ratinho'], ['🐹', 'Hamster'], ['🐰', 'Coelho'], ['🦊', 'Raposa'],
            ['🐻', 'Urso'], ['🐷', 'Porquinho'], ['🐵', 'Macaco'], ['🐔', 'Galinha'], ['🐥', 'Pintinho'], ['🦅', 'Águia'],
            ['🐺', 'Lobo'], ['🐴', 'Cavalo'], ['🦄', 'Unicórnio'], ['🐑', 'Ovelha'], ['🐐', 'Cabra'], ['🦌', 'Veado'],
            ['🦘', 'Canguru'], ['🦛', 'Hipopótamo'], ['🦏', 'Rinoceronte'], ['🐌', 'Caracol'], ['🐜', 'Formiga'], ['🦥', 'Bicho-preguiça'] ] }
    ];
    // Mais temas (para quem já completou tudo): contam a partir de salvo.inicioTemas, uma figurinha por atividade.
    var TEMAS_NOVOS = [
        { id: 17, nome: '🏠 Minha casa', figs: [
            ['🛏️', 'Cama'], ['🛋️', 'Sofá'], ['🚪', 'Porta'], ['🪑', 'Cadeira'], ['🚿', 'Chuveiro'], ['🛁', 'Banheira'],
            ['🚽', 'Vaso sanitário'], ['🪞', 'Espelho'], ['🪟', 'Janela'], ['💡', 'Lâmpada'], ['📺', 'Televisão'], ['🧺', 'Cesto de roupa'],
            ['🍳', 'Frigideira'], ['🥄', 'Colher'], ['🍴', 'Garfo e faca'], ['🥛', 'Copo de leite'], ['☕', 'Xícara'], ['🧹', 'Vassoura'],
            ['🧽', 'Esponja'], ['🔑', 'Chave'], ['⏰', 'Despertador'], ['🕯️', 'Vela'], ['🌡️', 'Termômetro'], ['📚', 'Livros'] ] },
        { id: 18, nome: '🧼 Minha rotina', figs: [
            ['🪥', 'Escova de dentes'], ['🧼', 'Sabonete'], ['🧴', 'Hidratante'], ['🚿', 'Hora do banho'], ['👕', 'Camiseta'], ['👖', 'Calça'],
            ['🧦', 'Meias'], ['👟', 'Tênis'], ['🧥', 'Casaco'], ['🧢', 'Boné'], ['🧤', 'Luvas'], ['🧣', 'Cachecol'],
            ['👗', 'Vestido'], ['🩳', 'Bermuda'], ['🥾', 'Bota'], ['🎒', 'Mochila da escola'], ['✏️', 'Lápis'], ['📒', 'Caderno'],
            ['🍎', 'Lanche'], ['🌙', 'Hora de dormir'], ['😴', 'Sono'], ['🛏️', 'Cama quentinha'], ['🌞', 'Bom dia'], ['🤗', 'Abraço'] ] },
        { id: 19, nome: '🦖 Dinossauros e répteis', figs: [
            ['🦖', 'Tiranossauro'], ['🦕', 'Pescoçudo'], ['🐊', 'Crocodilo'], ['🐢', 'Tartaruga'], ['🦎', 'Lagarto'], ['🐍', 'Cobra'],
            ['🥚', 'Ovo de dinossauro'], ['🦴', 'Osso'], ['🌋', 'Vulcão antigo'], ['🌴', 'Palmeira grande'], ['🐉', 'Dragão'], ['🐲', 'Cara de dragão'],
            ['🦷', 'Dente'], ['🐾', 'Pegada'], ['🪨', 'Rocha'], ['🌿', 'Samambaia'], ['🌫️', 'Neblina'], ['🦂', 'Escorpião'],
            ['🕷️', 'Aranha'], ['🦟', 'Mosquito'], ['🪰', 'Mosca'], ['🐸', 'Perereca'], ['🦜', 'Ave colorida'], ['🦇', 'Morcego'] ] },
        { id: 20, nome: '🎉 Festa e doces', figs: [
            ['🎂', 'Bolo de aniversário'], ['🎈', 'Balão de festa'], ['🎁', 'Presente'], ['🎉', 'Confete'], ['🎊', 'Bola de confete'], ['🍭', 'Pirulito'],
            ['🍬', 'Bala'], ['🍫', 'Chocolate'], ['🍩', 'Rosquinha'], ['🍰', 'Fatia de bolo'], ['🍿', 'Pipoca'], ['🥤', 'Suco com canudo'],
            ['🧃', 'Caixinha de suco'], ['🍯', 'Mel'], ['🥧', 'Torta'], ['🍮', 'Pudim'], ['🧇', 'Waffle'], ['🥞', 'Panquecas'],
            ['🎀', 'Laço'], ['🪩', 'Globo de festa'], ['🎵', 'Música da festa'], ['🕯️', 'Velinha'], ['📸', 'Foto'], ['🥳', 'Cara de festa'] ] },
        { id: 21, nome: '🌎 Lugares do mundo', figs: [
            ['🗽', 'Estátua da Liberdade'], ['🗼', 'Torre'], ['🏰', 'Castelo grande'], ['🕌', 'Mesquita'], ['⛪', 'Igreja'], ['🏯', 'Castelo japonês'],
            ['🗿', 'Estátua da Ilha de Páscoa'], ['🎡', 'Roda-gigante grande'], ['🌉', 'Ponte à noite'], ['🏝️', 'Ilha deserta'], ['🏞️', 'Parque nacional'], ['🌄', 'Nascer do sol na montanha'],
            ['🌇', 'Cidade ao entardecer'], ['🌆', 'Cidade'], ['🏙️', 'Prédios'], ['🏡', 'Casa com jardim'], ['🏫', 'Escola'], ['🏥', 'Hospital'],
            ['🏪', 'Mercadinho'], ['⛲', 'Fonte'], ['🛕', 'Templo'], ['🗻', 'Monte Fuji'], ['🧭', 'Bússola do viajante'], ['🧳', 'Mala de viagem'] ] },
        { id: 22, nome: '🔧 Ferramentas e obras', figs: [
            ['🔧', 'Chave inglesa'], ['🔨', 'Martelo'], ['🪛', 'Chave de fenda'], ['🪚', 'Serra'], ['🧰', 'Caixa de ferramentas'], ['⚙️', 'Engrenagem'],
            ['🔩', 'Parafuso'], ['🧱', 'Tijolo'], ['🪜', 'Escada'], ['🚜', 'Trator'], ['🏗️', 'Guindaste alto'], ['🚧', 'Cone de obra'],
            ['⛏️', 'Picareta'], ['🪓', 'Machado'], ['📏', 'Régua'], ['📐', 'Esquadro'], ['🧲', 'Ímã'], ['🔌', 'Tomada'],
            ['🔋', 'Pilha'], ['💡', 'Ideia'], ['🔦', 'Lanterna forte'], ['🪝', 'Gancho'], ['⛓️', 'Corrente'], ['🛠️', 'Conserto'] ] }
    ];
    var TRENS_TODOS = LabNucleo.TRENS, TRENS = TRENS_TODOS.slice(0, 30), TRENS_MAIS = TRENS_TODOS.slice(30, 46), TRENS_T3 = TRENS_TODOS.slice(46, 62), TRENS_T4 = TRENS_TODOS.slice(62), TRENS_INICIAIS = 20, URSOS = LabNucleo.URSOS;
    // Álbum dos ursos aventureiros: anda junto com os outros (cada atividade concluída libera um item aqui também).
    var FIG_URSO = [['🗺️', 'Mapa do tesouro'], ['🧭', 'Bússola'], ['🎒', 'Mochila'], ['🔦', 'Lanterna'], ['🍯', 'Pote de mel'], ['🌲', 'Pinheiro'],
        ['🔥', 'Fogueira'], ['💎', 'Tesouro brilhante'], ['🗝️', 'Chave antiga'], ['🌰', 'Castanha'], ['🏞️', 'Vale do rio'], ['⛰️', 'Morro'],
        ['🍂', 'Folhas de outono'], ['🐾', 'Pegadas'], ['🌿', 'Folhinha']];
    var ALBUM_URSOS = 9, ALBUM_TRENS2 = 10, ALBUM_TRENS3 = 15, ALBUM_TRENS4 = 16;
    // Novos álbuns (para quem já completou tudo): trenzinhos 2 e mais quatro temas, 24 figurinhas cada.
    var TEMAS_MAIS = [
        { id: 11, nome: '🎵 Música', figs: [
            ['🎹', 'Piano'], ['🥁', 'Tambor'], ['🎸', 'Violão'], ['🎺', 'Trompete'], ['🎻', 'Violino'], ['🎷', 'Saxofone'],
            ['🪕', 'Banjo'], ['🎵', 'Nota musical'], ['🔔', 'Sino'], ['🎤', 'Microfone'], ['🎧', 'Fones de ouvido'], ['📻', 'Rádio'],
            ['🎼', 'Partitura'], ['🎶', 'Notas musicais'], ['🪘', 'Tambor comprido'], ['🎙️', 'Microfone de estúdio'], ['💃', 'Dançarina'], ['🕺', 'Dançarino'],
            ['🎭', 'Teatro'], ['🎬', 'Cinema'], ['📯', 'Corneta'], ['📣', 'Megafone'], ['🎚️', 'Mesa de som'], ['🔊', 'Caixa de som'] ] },
        { id: 12, nome: '🌳 Natureza', figs: [
            ['🌳', 'Árvore'], ['🌲', 'Pinheiro grande'], ['🌴', 'Palmeira'], ['🌹', 'Rosa'], ['🌷', 'Tulipa'], ['🌼', 'Margarida'],
            ['🌺', 'Hibisco'], ['🌸', 'Flor de cerejeira'], ['🍁', 'Folha de bordo'], ['🍀', 'Trevo'], ['🌾', 'Espiga'], ['🪨', 'Pedra'],
            ['⛰️', 'Montanha'], ['🏔️', 'Montanha com neve'], ['🏜️', 'Deserto'], ['🌈', 'Arco-íris'], ['🪵', 'Tronco'], ['🍃', 'Folhas ao vento'],
            ['🐛', 'Lagarta'], ['🪲', 'Besouro'], ['🦗', 'Grilo'], ['🐦', 'Passarinho'], ['🌱', 'Brotinho'], ['🏖️', 'Praia'] ] },
        { id: 13, nome: '👩‍🚒 Profissões', figs: [
            ['👩‍🚒', 'Bombeira'], ['👨‍🚒', 'Bombeiro'], ['👩‍⚕️', 'Médica'], ['👨‍⚕️', 'Médico'], ['👩‍🏫', 'Professora'], ['👨‍🍳', 'Cozinheiro'],
            ['👩‍🌾', 'Agricultora'], ['👨‍✈️', 'Piloto'], ['👮', 'Policial'], ['👷', 'Construtor'], ['👩‍🔧', 'Mecânica'], ['👨‍🎨', 'Pintor'],
            ['👩‍🔬', 'Cientista'], ['🧑‍🚀', 'Astronauta'], ['🧑‍🏫', 'Professor'], ['🧑‍🍳', 'Cozinheira'], ['🧑‍🔧', 'Mecânico'], ['🧑‍🌾', 'Fazendeiro'],
            ['📮', 'Carteiro'], ['🛠️', 'Ferramentas'], ['🩺', 'Estetoscópio'], ['🧑‍⚕️', 'Enfermeiro'], ['🧑‍🚒', 'Bombeiro da equipe'], ['🧑‍✈️', 'Aviadora'] ] },
        { id: 14, nome: '⚽ Brincadeiras', figs: [
            ['⚽', 'Bola de futebol'], ['🏀', 'Basquete'], ['🎾', 'Tênis'], ['🏐', 'Vôlei'], ['🏓', 'Pingue-pongue'], ['🛹', 'Skate'],
            ['🪀', 'Ioiô'], ['🧩', 'Quebra-cabeça'], ['🎲', 'Dado'], ['🪁', 'Pipa colorida'], ['🎯', 'Alvo'], ['🧸', 'Ursinho de pelúcia'],
            ['🎨', 'Tintas'], ['🪆', 'Boneca russa'], ['🪂', 'Paraquedas'], ['🎡', 'Roda-gigante'], ['🎢', 'Montanha-russa'], ['🚴', 'Ciclista'],
            ['🏊', 'Natação'], ['🤸', 'Cambalhota'], ['🧗', 'Escalada'], ['⛸️', 'Patinação'], ['🥇', 'Medalha'], ['🪅', 'Piñata'] ] }
    ];
    var ALBUNS = [{ id: 1, nome: '🦁 Álbum 1' }, { id: 2, nome: '🚂 Trenzinhos' }, { id: 3, nome: '🐳 Álbum 3' }]
        .concat(TEMAS.map(function (t) { return { id: t.id, nome: t.nome }; }))
        .concat([{ id: ALBUM_URSOS, nome: '🐻 Aventura do Urso' }, { id: ALBUM_TRENS2, nome: '🚂 Trenzinhos 2' }])
        .concat(TEMAS_MAIS.map(function (t) { return { id: t.id, nome: t.nome }; }))
        .concat([{ id: ALBUM_TRENS3, nome: '🚂 Trenzinhos 3' }, { id: ALBUM_TRENS4, nome: '🚂 Trenzinhos 4' }])
        .concat(TEMAS_NOVOS.map(function (t) { return { id: t.id, nome: t.nome }; }));
    // Ordem de liberação: álbum 1; depois o trenzinho arco-íris de presente; depois alternando figurinhas do álbum 3 e trenzinhos.
    var SEQ = (function () {
        var q = [], a = 0, t = 1;
        FIGURINHAS.forEach(function (f) { q.push({ album: 1, e: f[0], nome: f[1] }); });
        q.push({ album: 2, trem: TRENS[0] });
        while (a < FIG_A3.length || t < TRENS_INICIAIS) {
            if (a < FIG_A3.length) { q.push({ album: 3, e: FIG_A3[a][0], nome: FIG_A3[a][1] }); a++; }
            if (t < TRENS_INICIAIS) q.push({ album: 2, trem: TRENS[t++] });
        }
        // Depois: um álbum temático por vez, com um trenzinho novo a cada 12 figurinhas.
        TEMAS.forEach(function (tm) {
            tm.figs.forEach(function (f, k) {
                q.push({ album: tm.id, e: f[0], nome: f[1] });
                if ((k + 1) % 12 === 0 && t < TRENS.length) q.push({ album: 2, trem: TRENS[t++] });
            });
        });
        while (t < TRENS.length) q.push({ album: 2, trem: TRENS[t++] });
        // Ursos: um urso, duas figurinhas, um urso… (o primeiro urso vem de presente)
        var u = 0, f = 0, k = 0;
        while (u < URSOS.length || f < FIG_URSO.length) {
            if (u < URSOS.length && (k % 3 === 0 || f >= FIG_URSO.length)) q.push({ album: ALBUM_URSOS, urso: URSOS[u++], kUrso: k });
            else { q.push({ album: ALBUM_URSOS, e: FIG_URSO[f][0], nome: FIG_URSO[f][1], kUrso: k }); f++; }
            k++;
        }
        // Álbuns novos: contam a partir de quando chegaram (salvo.inicioNovos); o 1º trenzinho vem de presente
        // e depois um trenzinho a cada 6 figurinhas, tema por tema.
        var m = 0, kn = 0;
        function novoTrem() { if (m < TRENS_MAIS.length) q.push({ album: ALBUM_TRENS2, trem: TRENS_MAIS[m++], kNovo: kn++ }); }
        novoTrem();
        TEMAS_MAIS.forEach(function (tm) {
            tm.figs.forEach(function (f, j) {
                q.push({ album: tm.id, e: f[0], nome: f[1], kNovo: kn++ });
                if ((j + 1) % 6 === 0) novoTrem();
            });
        });
        while (m < TRENS_MAIS.length) novoTrem();
        // Trenzinhos 3 e 4: um trenzinho novo a cada 2 atividades, contando a partir de salvo.inicioTrens (o 1º vem de presente).
        var kt = 0;
        TRENS_T3.forEach(function (t) { q.push({ album: ALBUM_TRENS3, trem: t, kTrem: kt++ }); });
        TRENS_T4.forEach(function (t) { q.push({ album: ALBUM_TRENS4, trem: t, kTrem: kt++ }); });
        var ktm = 0;   // temas novos: um por vez, da primeira figurinha (que vem de presente) à última
        TEMAS_NOVOS.forEach(function (tm) { tm.figs.forEach(function (f) { q.push({ album: tm.id, e: f[0], nome: f[1], kTema: ktm++ }); }); });
        return q;
    })();
    var PASSAGEIROS = ['🧒', '👧', '👦', '🐶', '🐱', '🐰'];   // usados se a família estiver vazia
    var FAMILIA_PADRAO = [{ id: 'mamae', e: '👩', nome: 'Mamãe' }, { id: 'papai', e: '👨', nome: 'Papai' }, { id: 'vovo', e: '👵', nome: 'Vovó' }];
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
        nivel: 'mini', ajuda: true, voz: false, botoes: false, usarMinhaVoz: true, tempo: 0, voltas: false, rotina: { ativa: false, total: 2, depois: 'lanche' }, passageiros: true, familia: FAMILIA_PADRAO.slice(), foto: '', dias: {}, emocoes: [], nome: '', avatar: 'trem-azul', avatarEscolhido: false, meta: '🚉', tema: 'auto', hojeFeito: '',
        som: false, rastro: true, menosMov: false,
        novVisto: 0, estrelas: 0, concluidos: 0, porNivel: {}, seed: 1, vistos: null, barra: true, inicioUrsos: null, inicioNovos: null, inicioTrens: null, inicioTemas: null,
        volSom: 5, volVoz: 10, volGravada: 10, velVoz: 0.85, silencio: false
    };
    try {
        var lido = JSON.parse(localStorage.getItem(KEY) || '{}');
        for (var k in lido) {   // só aceita valores do tipo certo (protege contra dados velhos ou cópia estragada)
            if (!(k in salvo)) continue;
            var d = salvo[k], v = lido[k];
            var ok = d === null ? (v === null || typeof v === 'number') : Array.isArray(d) ? Array.isArray(v) : (v !== null && typeof v === typeof d && !Array.isArray(v));
            if (!ok) continue;
            salvo[k] = (typeof d === 'object' && d && !Array.isArray(d) && k === 'rotina') ? Object.assign({}, d, v) : v;
        }
        salvo.familia = salvo.familia.filter(function (f) { return f && typeof f === 'object' && f.id; });
        if (salvo.avatar === '🚂' && !lido.avatarEscolhido) salvo.avatar = 'trem-azul';
    } catch (e) { /* sem armazenamento: segue sem salvar */ }
    function salvar() { try { localStorage.setItem(KEY, JSON.stringify(salvo)); } catch (e) {} }
    if (!CORES.some(function (c) { return c.id === salvo.tema; })) { salvo.tema = 'auto'; salvar(); }   // conserta cor inválida gravada por um defeito antigo
    // Novidades: aparecem embaixo (sem mexer no tabuleiro) até alguém tocar em "Entendi". Aumente NOVIDADES ao trocar a lista no index.html.
    var NOVIDADES = 1;
    if (salvo.novVisto !== NOVIDADES) $('novidades').hidden = false;
    $('novOk').addEventListener('click', function () { salvo.novVisto = NOVIDADES; salvar(); $('novidades').hidden = true; });
    if (salvo.inicioUrsos == null) { salvo.inicioUrsos = salvo.concluidos; salvar(); }   // os ursos começam agora; o 1º chega de presente
    if (salvo.inicioTemas == null) { salvo.inicioTemas = salvo.concluidos; salvar(); }   // idem para os temas novos
    if (salvo.inicioTrens == null) { salvo.inicioTrens = salvo.concluidos; salvar(); }   // idem para os trenzinhos 3 e 4
    if (salvo.inicioNovos == null) { salvo.inicioNovos = salvo.concluidos; salvar(); }   // idem para os álbuns novos

    /* ---------- Gerador de labirinto (determinístico por número) ---------- */
    function gerar(n, seed) { return LabNucleo.gerar(n, seed, !!salvo.voltas); }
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

    function nivelAtual() { return NIVEIS.filter(function (x) { return x.id === salvo.nivel; })[0] || NIVEIS[0]; }

    function seedHoje() {
        var d = new Date(), v = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
        return (Math.imul(v, 2654435761) >>> 0) % 9999 + 1;
    }
    function iniciar(seed, deHoje) {
        var nv = nivelAtual(); L.deHoje = !!deHoje;
        L.nivel = nv; L.n = nv.n; L.seed = seed; salvo.seed = seed;
        L.g = gerar(L.n, seed); L.pos = 0; L.meta = L.n * L.n - 1;
        L.visitados = { 0: true }; L.trilhos = []; L.rota = [0]; L.fim = false; anim = null; fila = []; px = 0; py = 0; L.ajuda = !!salvo.ajuda; botaoAjuda();
        $('numLabirinto').textContent = seed + (L.deHoje ? ' (o de hoje 📅)' : ''); $('nomeNivel').textContent = nv.nome; botaoHoje();
        $('vitoria').hidden = true;
        colocarPassageiros(); renderRotina();
        msg((nome() ? 'Vamos, ' + nome() + '! ' : '') + 'Leve ' + av(salvo.avatar) + ' até ' + salvo.meta + '.' + (L.ajuda ? ' Siga as bolinhas!' : ''), tocarVoz('inicio') ? false : undefined);
        salvar(); desenhar();
    }
    function depoisAtual() { return DEPOIS.filter(function (d) { return d.id === salvo.rotina.depois; })[0] || DEPOIS[0]; }
    var rotinaFim = false, feitosSessao = 0;
    var sessaoAtiva = false, tempoUsado = LabTempo.usado(), tempoAcabou = LabTempo.acabou(), avisouMinuto = false;   // o tempo é o mesmo em todos os jogos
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
        var ts = LabTempo.somar(1000); tempoUsado = ts.usado; avisouMinuto = avisouMinuto || ts.avisou;
        if (!avisouMinuto && min * 60000 - tempoUsado <= 60000 && min > 1) { avisouMinuto = true; LabTempo.marcarAviso(); msg('Falta pouquinho para acabar o tempo de jogar.'); }
        if (tempoUsado >= min * 60000) {
            tempoAcabou = true;
            msg(L.fim ? comNome('Acabou o tempo de jogar!') : 'Último labirinto! Termine este e depois a gente para.');
            if (L.fim) mostrarFimSessao();   // já terminou o labirinto: mostra o fim agora
        }
        renderTempo();
    }, 1000);
    function reiniciarSessao() { LabTempo.zerar(); feitosSessao = 0; tempoUsado = 0; tempoAcabou = false; avisouMinuto = false; sessaoAtiva = false; renderRotina(); renderTempo(); }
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
        var fam = familia(); L.passLevados = [];
        if (fam.length) k = Math.min(k, fam.length);
        for (var i = 0; i < k; i++) {
            var ix = Math.round((i + 1) * (cam.length - 1) / (k + 1));
            if (ix > 0 && ix < cam.length - 1 && !L.pass[cam[ix]]) {
                L.pass[cam[ix]] = fam.length ? fam[(L.seed + i) % fam.length] : { e: PASSAGEIROS[(L.seed + i * 3) % PASSAGEIROS.length] };
                L.passTotal++;
            }
        }
    }
    function familia() {
        return (Array.isArray(salvo.familia) ? salvo.familia : []).filter(function (f) { return f && String(f.nome || '').trim(); });
    }
    function listaNomes(l) {
        var n = l.map(function (x) { return x.toLowerCase(); });
        return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n[0];
    }
    var fotosFam = {};   // imagens carregadas das fotos da família
    function imgFamilia(f) {
        if (!f.foto) return null;
        var im = fotosFam[f.id];
        if (!im || im.src !== f.foto) { im = fotosFam[f.id] = new Image(); im.onload = function () { desenhar(); }; im.src = f.foto; }
        return im.complete && im.naturalWidth ? im : null;
    }
    function desenharPassageiro(p, x, y, c, pe) {
        var im = p.nome ? imgFamilia(p) : null, r = c * 0.3;
        if (im) {
            ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.closePath();
            ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip(); ctx.drawImage(im, x - r, y - r, r * 2, r * 2); ctx.restore();
            ctx.save(); ctx.lineWidth = Math.max(2, c * 0.04); ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore();
        } else ctx.fillText(p.e || '🙂', x, y + pe * 0.06);
        if (p.nome && c >= 56) {
            var fs = Math.max(11, c * 0.16); ctx.save(); ctx.font = '800 ' + fs + 'px system-ui, sans-serif';
            ctx.lineWidth = fs * 0.28; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.fillStyle = '#1f3a4d';
            ctx.strokeText(p.nome, x, y + r + fs * 0.65); ctx.fillText(p.nome, x, y + r + fs * 0.65); ctx.restore();
        }
    }
    function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function limite(i) {
        if (SEQ[i].kTema != null) return (salvo.inicioTemas || 0) + SEQ[i].kTema;   // temas novos: uma figurinha por atividade
        if (SEQ[i].kTrem != null) return (salvo.inicioTrens || 0) + SEQ[i].kTrem * 2;   // trenzinhos 3 e 4: um a cada 2 atividades
        if (SEQ[i].kNovo != null) return (salvo.inicioNovos || 0) + SEQ[i].kNovo;   // álbuns novos: idem
        if (SEQ[i].urso && SEQ[i].urso.id === 'rei') return salvo.inicioUrsos || 0;   // o Urso Rei vem de presente, como o primeiro urso
        if (SEQ[i].kUrso != null) return (salvo.inicioUrsos || 0) + SEQ[i].kUrso;   // ursos: contam a partir de quando chegaram
        return i < 30 ? i + 1 : i;
    }       // o 31º item (arco-íris) vem de presente junto com o último do álbum 1
    function liberado(i) { return salvo.concluidos >= limite(i); }
    function nomeItem(it) { return it.trem ? it.trem.nome : it.urso ? it.urso.nome : it.nome; }
    function ursoDoAvatar(a) {
        if (!a || a.indexOf('urso:') !== 0) return null;
        var id = a.slice(5); return URSOS.filter(function (u) { return u.id === id; })[0] || null;
    }
    function ursoLiberado(id) { for (var i = 0; i < SEQ.length; i++) if (SEQ[i].urso && SEQ[i].urso.id === id) return liberado(i); return false; }
    function miniUrso(est, px) {
        var cv = document.createElement('canvas'); cv.width = cv.height = px * 2; cv.style.width = cv.style.height = px + 'px'; cv.style.verticalAlign = 'middle';
        LabNucleo.desenharUrso(cv.getContext('2d'), px, px * 1.06, px * 1.7, 1, est); return cv;
    }
    function miniItem(it, px) { return it.trem ? miniTrem(it.trem.est, px) : miniUrso(it.urso.est, px); }
    function tremDoAvatar(a) {
        if (a === 'trem-azul') return { id: 'azul', nome: 'Trenzinho azul', est: null };
        if (a && a.indexOf('trem:') === 0) { var id = a.slice(5); return TRENS_TODOS.filter(function (t) { return t.id === id; })[0] || null; }
        return null;
    }
    function tremLiberado(id) { for (var i = 0; i < SEQ.length; i++) if (SEQ[i].trem && SEQ[i].trem.id === id) return liberado(i); return false; }
    function miniTrem(est, px) {
        var cv = document.createElement('canvas'); cv.width = cv.height = px * 2; cv.style.width = cv.style.height = px + 'px'; cv.style.verticalAlign = 'middle';
        desenharTrem(cv.getContext('2d'), px, px * 1.05, px * 1.72, 1, est); return cv;
    }
    function ehTrem() { return !!tremDoAvatar(salvo.avatar) || salvo.avatar === '🚂' || salvo.avatar === '🚃'; }
    function nome() { return String(salvo.nome || '').trim().slice(0, 30); }
    function comNome(t) { var n = nome(); return n ? t.replace(/[!.]+$/, '') + ', ' + n + '!' : t; }
    function av(a) {
        var u = ursoDoAvatar(a); if (u) return (/^Ursa/.test(u.nome) ? 'a ' : 'o ') + u.nome.toLowerCase();
        var t = tremDoAvatar(a); return t ? (a === 'trem-azul' ? 'o trenzinho' : 'o ' + t.nome.toLowerCase()) : a;
    }
    var olhando = 1;   // 1 = trem virado para a direita, -1 = para a esquerda

    var desenharTrem = LabNucleo.desenharTrem;   // trenzinho azul (personagem original, sem marcas)
    function msg(t, fala) { $('mensagem').textContent = t; if (fala !== false) falar(fala || t); }
    function falar(t) {
        if (!salvo.voz || !window.speechSynthesis) return;
        // Emojis que fazem parte da frase viram palavras (senão a voz diria "Leve até .")
        var PAL = { '🚉': 'a estação', '⭐': 'a estrela', '🏠': 'a casa', '🍎': 'a maçã', '🏁': 'a bandeira', '🌈': 'o arco-íris',
            '🚂': 'o trem', '🚃': 'o vagão', '🚀': 'o foguete', '🐢': 'a tartaruga', '🐱': 'o gatinho', '🐶': 'o cachorrinho', '🦊': 'a raposa', '🤖': 'o robô' };
        t = String(t).replace(/(Leve |até )([^\s.,!?]+)/g, function (m, a, e) { return PAL[e] ? a + PAL[e] : m; });
        window.LabNucleo.dizer(t);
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
        if (ehTrem()) tchuc(); else tom(300 + (L.pos % 5) * 40, 0.05, 0.03);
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
            var pg = L.pass[L.pos]; delete L.pass[L.pos]; L.passPegos++; tom(660, 0.25, 0.05);
            if (pg.nome) {
                L.passLevados.push(pg.nome);
                var tocouP = pg.id && tocarVoz('pass-' + pg.id);
                msg(pg.nome + (ehTrem() ? ' entrou no trem! ' : ' veio junto! ') + pg.e, tocouP ? false : undefined);
            } else msg('Pegou um passageiro! ' + L.passPegos + ' de ' + L.passTotal + '.');
        }
        if (L.pos !== L.meta) return;
        L.fim = true;
        salvo.estrelas++; salvo.concluidos++;
        salvo.porNivel[L.nivel.id] = (salvo.porNivel[L.nivel.id] || 0) + 1;
        if (L.deHoje) { salvo.hojeFeito = hoje(); botaoHoje(); }
        var dia = hoje(); salvo.dias[dia] = (salvo.dias[dia] || 0) + 1;
        Object.keys(salvo.dias).sort().slice(0, -14).forEach(function (k) { delete salvo.dias[k]; });
        var ro = salvo.rotina, rotinaCompleta = false;
        if (ro.ativa) { feitosSessao++; rotinaCompleta = feitosSessao >= ro.total; renderRotina(); }
        if (tempoAcabou) rotinaCompleta = true;
        salvar(); atualizarStats();
        var ix = NIVEIS.indexOf(L.nivel), podeSubir = ix < NIVEIS.length - 1 && salvo.porNivel[L.nivel.id] % 3 === 0;
        $('vitEmoji').textContent = salvo.meta;
        $('vitoria').querySelector('h2').textContent = comNome((ehTrem() ? MENSAGENS_TREM : MENSAGENS)[(Math.random() * 4) | 0]);
        var texto = 'Você ganhou uma estrela ⭐ ' + (salvo.estrelas === 1 ? 'É a sua primeira!' : 'Já são ' + salvo.estrelas + '.');
        if (L.passTotal && L.passLevados.length === L.passTotal) texto += ' Levou ' + listaNomes(L.passLevados) + ' até a estação!';
        else if (L.passTotal) texto += ' Levou ' + L.passPegos + ' de ' + L.passTotal + (L.passTotal === 1 ? ' passageiro.' : ' passageiros.');
        var novos = SEQ.filter(function (it, i) { return limite(i) === salvo.concluidos; });
        mostrarNovas(novos);
        if (novos.some(function (it) { return it.trem || it.urso; })) montarGrupos();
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
            for (var pk in L.pass) desenharPassageiro(L.pass[pk], (pk % n + 0.5) * c, ((pk / n | 0) + 0.5) * c, c, pe);
        }
        // personagem
        var ps = c * 0.68;
        var trAv = tremDoAvatar(salvo.avatar);
        var urAv = trAv ? null : ursoDoAvatar(salvo.avatar);
        if (trAv) desenharTrem(ctx, (px + 0.5) * c, (py + 0.5) * c, c * 0.85, olhando, trAv.est);
        else if (urAv) LabNucleo.desenharUrso(ctx, (px + 0.5) * c, (py + 0.5) * c, c * 0.86, 1, urAv.est);
        else {
            ctx.font = ps + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
            ctx.fillText(salvo.avatar, (px + 0.5) * c, (py + 0.5) * c + ps * 0.06);
        }
    }

    /* ---------- Entradas ---------- */
    // Tecla ou botão apertado enquanto o personagem ainda anda: guarda para o passo seguinte (antes o toque se perdia).
    function pedir(nm) { if (anim) fila = [nm]; else mover(nm); }
    var TECLAS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
    document.addEventListener('keydown', function (e) {
        if (!$('pausa').hidden) { if (e.key === 'Escape') fecharPausa(); return; }
        if (!$('vitoria').hidden || !$('emocao').hidden || !$('album').hidden) return;
        var t = e.target.tagName;
        if (t === 'INPUT' || t === 'SUMMARY' || t === 'BUTTON' && e.key === ' ') return;
        var nm = TECLAS[e.key];
        if (nm) { e.preventDefault(); pedir(nm); }
    });
    document.querySelectorAll('.dir').forEach(function (b) {
        b.addEventListener('click', function () { pedir(b.getAttribute('data-dir')); });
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
        b.setAttribute('aria-label', L.ajuda ? 'Bolinhas ligadas. Tocar para esconder' : 'Bolinhas desligadas. Tocar para mostrar');
    }
    $('btnRepetir').addEventListener('click', function () { iniciar(L.seed, L.deHoje); });
    function botaoHoje() {
        var b = $('btnHoje'); if (!b) return;
        var feito = salvo.hojeFeito === hoje();
        b.querySelector('span').textContent = feito ? '✅' : '📅';
        b.setAttribute('aria-label', 'Labirinto de hoje' + (feito ? ', já feito' : ''));
    }
    $('btnHoje').addEventListener('click', function () { if (tempoAcabou || (salvo.rotina.ativa && feitosSessao >= salvo.rotina.total)) reiniciarSessao(); iniciar(seedHoje(), true); });
    $('btnNovo').addEventListener('click', function () { if ((salvo.rotina.ativa && feitosSessao >= salvo.rotina.total) || tempoAcabou) reiniciarSessao(); iniciar(novoSeed()); });
    $('vitProximo').addEventListener('click', function () { iniciar(novoSeed()); });
    $('vitFim').addEventListener('click', function () {
        $('vitoria').hidden = true; reiniciarSessao();
        msg(comNome('Terminou!') + ' Agora é hora ' + depoisAtual().frase + '! ' + depoisAtual().e);
    });
    $('vitRepetir').addEventListener('click', function () { iniciar(L.seed, L.deHoje); });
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

    function mostrarNovas(novos) {
        var box = $('vitFig'); box.innerHTML = ''; box.hidden = !novos.length; if (!novos.length) return;
        box.appendChild(document.createTextNode(novos.length > 1 ? 'Figurinhas novas: ' : 'Figurinha nova: '));
        novos.forEach(function (it, k) {
            if (k) box.appendChild(document.createTextNode(k === novos.length - 1 ? ' e ' : ', '));
            var ic = (it.trem || it.urso) ? miniItem(it, 34) : document.createElement('span');
            if (!it.trem && !it.urso) { ic.className = 'fig-nova'; ic.textContent = it.e; }
            ic.setAttribute('aria-hidden', 'true'); box.appendChild(ic);
            var b = document.createElement('strong'); b.textContent = ' ' + nomeItem(it); box.appendChild(b);
        });
        if (novos.some(function (it) { return it.trem; })) box.appendChild(document.createTextNode('. Você já pode brincar com ele! 🚂'));
        else if (novos.some(function (it) { return it.urso; })) box.appendChild(document.createTextNode('. Você já pode jogar com ele! 🐻'));
    }

    /* ---------- Álbum de figurinhas ---------- */
    var albumAtual = 1, tremEscolhidoAlbum = null;
    function quantosLiberados() { return SEQ.filter(function (it, i) { return liberado(i); }).length; }
    function marcarNovidade() {   // 🆕 no botão do álbum quando há figurinhas que ele ainda não viu
        var novas = quantosLiberados() - (salvo.vistos || 0);
        $('btnAlbum').textContent = '📒 Meu álbum' + (novas > 0 ? ' 🆕' : '');
        $('btnAlbum').classList.toggle('tem-novidade', novas > 0);
    }
    function abrirAlbum() {
        var ult = 1, mx = -1; SEQ.forEach(function (it, i) { if (liberado(i) && limite(i) >= mx) { mx = limite(i); ult = it.album; } });   // abre no álbum do último item ganho
        albumAtual = ult; mostrarAlbum(); $('album').hidden = false; $('albumFechar').focus();
        salvo.vistos = quantosLiberados(); salvar(); marcarNovidade();
    }
    function mostrarAlbum() {
        // Um álbum por vez, com setas ◀ ▶ e bolinhas mostrando em qual está (mais simples que muitas abas).
        var pontos = $('albumAbas'); pontos.innerHTML = '';
        var ix = 0;
        ALBUNS.forEach(function (al, k) {
            var itens = SEQ.filter(function (it) { return it.album === al.id; });
            var tem = SEQ.filter(function (it, i) { return it.album === al.id && liberado(i); }).length;
            var d = document.createElement('span'); d.className = 'ponto' + (al.id === albumAtual ? ' atual' : '') + (tem === itens.length ? ' completo' : '');
            pontos.appendChild(d);
            if (al.id === albumAtual) ix = k;
        });
        var alAtual = ALBUNS[ix];
        $('albumNomeAlbum').textContent = alAtual.nome;
        $('albumPos').textContent = 'Álbum ' + (ix + 1) + ' de ' + ALBUNS.length;
        $('albumAnt').disabled = ix === 0; $('albumProx').disabled = ix === ALBUNS.length - 1;
        var g = $('albumGrade'), tem = 0, total = 0, num = 0; g.innerHTML = ''; tremEscolhidoAlbum = null; $('albumUsar').hidden = true;
        SEQ.forEach(function (it, i) {
            if (it.album !== albumAtual) return;
            total++; num++; var ok = liberado(i); if (ok) tem++;
            var b = document.createElement('button'); b.className = 'fig' + (ok ? '' : ' fig-vazia');
            if (ok) {
                if (it.trem || it.urso) { var sp = document.createElement('span'); sp.appendChild(miniItem(it, 40)); b.appendChild(sp); }
                else { b.innerHTML = '<span aria-hidden="true">' + it.e + '</span>'; }
                var sm = document.createElement('small'); sm.textContent = it.trem ? it.trem.nome.replace('Trenzinho ', '') : nomeItem(it); b.appendChild(sm);
                b.setAttribute('aria-label', nomeItem(it));
                b.addEventListener('click', function () {
                    $('albumNome').textContent = (it.trem || it.urso ? '' : it.e + ' ') + nomeItem(it); falar(nomeItem(it));
                    tremEscolhidoAlbum = it.trem ? 'trem:' + it.trem.id : it.urso ? 'urso:' + it.urso.id : null; $('albumUsar').hidden = !tremEscolhidoAlbum;
                    if (it.trem) $('albumUsar').textContent = salvo.avatar === 'trem:' + it.trem.id ? '✅ Você já está com este trem' : '🚂 Brincar com este trem';
                    if (it.urso) $('albumUsar').textContent = salvo.avatar === 'urso:' + it.urso.id ? '✅ Você já está com este urso' : '🐻 Jogar com este urso';
                });
            } else {
                b.innerHTML = '<small>' + num + '</small>'; b.setAttribute('aria-label', 'Figurinha ' + num + ', ainda escondida'); b.disabled = true;
            }
            g.appendChild(b);
        });
        var todos = SEQ.every(function (it, i) { return liberado(i); });
        $('albumConta').textContent = tem + ' de ' + total + (tem >= total ? ' — álbum completo! 🏆' : '') + (todos ? ' Todos os álbuns completos!' : '');
        $('albumNome').textContent = tem ? ((albumAtual === 2 || albumAtual === ALBUM_TRENS2 || albumAtual === ALBUM_TRENS3 || albumAtual === ALBUM_TRENS4) ? 'Toque num trenzinho para brincar com ele.' : 'Toque numa figurinha.') : 'Continue fazendo labirintos para ganhar figurinhas aqui!';
    }
    function usarTrem(a) {   // a = 'trem:id' ou 'urso:id'
        salvo.avatar = a; salvo.avatarEscolhido = true; salvar();
        montarGrupos(); tremBarra(); desenhar();
        msg('Agora você está com ' + av(a) + '!');
    }
    $('albumUsar').addEventListener('click', function () { if (tremEscolhidoAlbum) { usarTrem(tremEscolhidoAlbum); $('album').hidden = true; } });
    $('btnAlbum').addEventListener('click', abrirAlbum);
    $('albumFechar').addEventListener('click', function () { $('album').hidden = true; });
    function trocarAlbum(passo) {
        var ix = 0; ALBUNS.forEach(function (al, k) { if (al.id === albumAtual) ix = k; });
        var novo = Math.max(0, Math.min(ALBUNS.length - 1, ix + passo)); if (novo === ix) return;
        albumAtual = ALBUNS[novo].id; mostrarAlbum(); falar(ALBUNS[novo].nome);
    }
    $('albumAnt').addEventListener('click', function () { trocarAlbum(-1); });
    $('albumProx').addEventListener('click', function () { trocarAlbum(1); });
    (function () {   // deslizar o dedo para o lado troca de álbum
        var x0 = null, y0 = 0;
        $('albumGrade').addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
        $('albumGrade').addEventListener('touchend', function (e) {
            if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
            if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) trocarAlbum(dx < 0 ? 1 : -1);
        }, { passive: true });
    })();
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
        if (!audios[id] || salvo.usarMinhaVoz === false || salvo.silencio || !(salvo.volGravada > 0)) return false;
        try { if (tocando) tocando.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); tocando = new Audio(audios[id]); tocando.volume = Math.min(1, salvo.volGravada / 10); var pr = tocando.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) { return false; }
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
            gravador = rec; gravandoId = id; montarVozes(); montarFamilia();
            rec.ondataavailable = function (e) { if (e.data && e.data.size) pedacos.push(e.data); };
            rec.onstop = function () {
                stream.getTracks().forEach(function (t) { t.stop(); });
                var blob = new Blob(pedacos, { type: rec.mimeType || 'audio/webm' });
                gravador = null; gravandoId = null;
                if (blob.size) { definirAudio(id, blob); bancoGravar(id, blob).catch(function () {}); }
                montarVozes(); montarFamilia();
            };
            rec.start();
            setTimeout(function () { if (gravador === rec && rec.state === 'recording') rec.stop(); }, 6000);   // no máximo 6 segundos
        }).catch(function () {
            gravador = null; gravandoId = null; montarVozes(); montarFamilia();
            alert('Não foi possível usar o microfone. Verifique a permissão do navegador.');
        });
    }
    function pararGravacao() { if (gravador && gravador.state === 'recording') gravador.stop(); }
    bancoLerTudo().then(function (tudo) { for (var k in tudo) definirAudio(k, tudo[k]); montarVozes(); montarFamilia(); }).catch(function () { montarVozes(); montarFamilia(); });

    /* ---------- Passageiros da família ---------- */
    var EMOJIS_FAM = ['👩', '👨', '👵', '👴', '👧', '👦', '👶', '🧑', '👱‍♀️', '👱', '🧔', '👩‍🦱', '👨‍🦱', '🐶', '🐱'];
    function montarFamilia() {
        var box = $('listaFamilia'); if (!box) return;
        box.innerHTML = '';
        var lista = Array.isArray(salvo.familia) ? salvo.familia : (salvo.familia = []);
        var podeGravar = !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
        lista.forEach(function (f, i) {
            var linha = document.createElement('div'); linha.className = 'fam-linha';
            var bE = document.createElement('button'); bE.type = 'button'; bE.className = 'btn pequeno fam-emoji';
            bE.setAttribute('aria-label', 'Trocar figura de ' + (f.nome || 'passageiro'));
            if (f.foto) { var im = document.createElement('img'); im.src = f.foto; im.alt = ''; bE.appendChild(im); } else bE.textContent = f.e || '🙂';
            bE.addEventListener('click', function () { if (f.foto) return; f.e = EMOJIS_FAM[(EMOJIS_FAM.indexOf(f.e) + 1) % EMOJIS_FAM.length]; mudouFamilia(); });
            var inp = document.createElement('input'); inp.type = 'text'; inp.className = 'campo fam-nome'; inp.maxLength = 16; inp.value = f.nome || '';
            inp.placeholder = 'Nome (ex.: Vovó)'; inp.setAttribute('aria-label', 'Nome do passageiro ' + (i + 1));
            inp.addEventListener('change', function () { f.nome = inp.value.trim(); mudouFamilia(true); });
            linha.appendChild(bE); linha.appendChild(inp);
            var acoes = document.createElement('div'); acoes.className = 'fam-acoes';
            var lF = document.createElement('label'); lF.className = 'btn pequeno'; lF.textContent = f.foto ? '📷 Trocar foto' : '📷 Foto';
            var cF = document.createElement('input'); cF.type = 'file'; cF.accept = 'image/*'; cF.className = 'sr';
            cF.addEventListener('change', function () { if (cF.files && cF.files[0]) fotoRedonda(cF.files[0], function (url) { f.foto = url; mudouFamilia(); }); });
            lF.appendChild(cF); acoes.appendChild(lF);
            if (f.foto) acoes.appendChild(botaoP('✕ Foto', 'Tirar a foto de ' + f.nome, function () { f.foto = ''; mudouFamilia(); }));
            if (podeGravar) {
                var vid = 'pass-' + f.id, grav = gravandoId === vid;
                var bG = botaoP(grav ? '⏹️ Parar' : (audios[vid] ? '🎙️ Regravar voz' : '🎙️ Gravar voz'), 'Gravar a voz de ' + f.nome, function () { grav ? pararGravacao() : gravar(vid); });
                if (grav) bG.classList.add('gravando');
                acoes.appendChild(bG);
                if (audios[vid] && !grav) {
                    acoes.appendChild(botaoP('▶️', 'Ouvir a voz de ' + f.nome, function () { var u = salvo.usarMinhaVoz; salvo.usarMinhaVoz = true; tocarVoz(vid); salvo.usarMinhaVoz = u; }));
                }
            }
            acoes.appendChild(botaoP('🗑️', 'Remover ' + (f.nome || 'passageiro'), function () {
                if (!confirm('Remover ' + (f.nome || 'este passageiro') + '?')) return;
                lista.splice(i, 1); definirAudio('pass-' + f.id, null); bancoGravar('pass-' + f.id, null).catch(function () {}); mudouFamilia();
            }));
            linha.appendChild(acoes);
            box.appendChild(linha);
        });
        $('btnMaisFam').disabled = lista.length >= 8;
    }
    function botaoP(txt, rotulo, fn) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn pequeno'; b.textContent = txt; b.setAttribute('aria-label', rotulo);
        b.addEventListener('click', fn); return b;
    }
    function mudouFamilia(semRemontar) { salvar(); if (!semRemontar) montarFamilia(); iniciar(L.seed); }
    function fotoRedonda(arquivo, pronto) {   // recorta no centro e reduz para 160×160, para caber no aparelho
        var url = URL.createObjectURL(arquivo), im = new Image();
        im.onload = function () {
            var lado = Math.min(im.width, im.height), cv = document.createElement('canvas'); cv.width = cv.height = 160;
            cv.getContext('2d').drawImage(im, (im.width - lado) / 2, (im.height - lado) / 2, lado, lado, 0, 0, 160, 160);
            URL.revokeObjectURL(url); pronto(cv.toDataURL('image/jpeg', 0.8));
        };
        im.onerror = function () { URL.revokeObjectURL(url); alert('Não foi possível abrir esta foto.'); };
        im.src = url;
    }
    $('btnMaisFam').addEventListener('click', function () {
        salvo.familia = Array.isArray(salvo.familia) ? salvo.familia : [];
        salvo.familia.push({ id: 'p' + Date.now().toString(36), e: EMOJIS_FAM[salvo.familia.length % EMOJIS_FAM.length], nome: '' });
        salvar(); montarFamilia();
        var ins = $('listaFamilia').querySelectorAll('.fam-nome'); if (ins.length) ins[ins.length - 1].focus();
    });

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
        if (ehTrem()) { piui(); return; }
        [523, 659, 784].forEach(function (f, i) { setTimeout(function () { tom(f, 0.5, 0.08); }, i * 220); });
    }
    // "tchuc" baixinho: um sopro curto de ruído filtrado, como o vapor do trem
    var ruido = null;
    function tchuc() {
        if (!salvo.som) return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            if (!ruido) {
                ruido = audio.createBuffer(1, audio.sampleRate * 0.2, audio.sampleRate);
                var d = ruido.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            }
            var fonte = audio.createBufferSource(), filtro = audio.createBiquadFilter(), g = audio.createGain(), t = audio.currentTime;
            fonte.buffer = ruido; filtro.type = 'bandpass'; filtro.frequency.value = 900; filtro.Q.value = 0.8;
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
            fonte.connect(filtro); filtro.connect(g); g.connect(audio.destination); fonte.start(t); fonte.stop(t + 0.15);
        } catch (e) {}
    }
    // "piuí" suave: duas notas com leve vibrato, volume baixo
    function piui() {
        if (!salvo.som) return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            [[740, 0, 0.35], [880, 0.38, 0.6]].forEach(function (n) {
                var t = audio.currentTime + n[1], o = audio.createOscillator(), o2 = audio.createOscillator(), lfo = audio.createOscillator(), lg = audio.createGain(), g = audio.createGain();
                o.type = 'sine'; o2.type = 'sine'; o.frequency.value = n[0]; o2.frequency.value = n[0] * 1.5;
                lfo.frequency.value = 6; lg.gain.value = 6; lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
                g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.06); g.gain.setValueAtTime(0.05, t + n[2] - 0.08); g.gain.linearRampToValueAtTime(0, t + n[2]);
                o.connect(g); o2.connect(g); g.connect(audio.destination);
                [o, o2, lfo].forEach(function (x) { x.start(t); x.stop(t + n[2] + 0.05); });
            });
        } catch (e) {}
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
    // Ursos que ainda não chegaram: aparecem apagados, com quantas atividades faltam, para a criança ver o que vem.
    function ursosBloqueados() {
        SEQ.forEach(function (it, i) {
            if (!it.urso || liberado(i)) return;
            var falta = limite(i) - salvo.concluidos, txt = it.urso.nome + ': ' + (falta === 1 ? 'falta 1 atividade' : 'faltam ' + falta + ' atividades');
            var b = document.createElement('button'); b.type = 'button'; b.className = 'chip-falta'; b.setAttribute('aria-label', txt);
            var cv = miniUrso(it.urso.est, 36), n = document.createElement('small');
            n.textContent = '🔒 ' + falta; b.appendChild(cv); b.appendChild(n);
            b.addEventListener('click', function () { msg('🔒 ' + txt + '.'); });
            $('grupoAvatar').appendChild(b);
        });
    }
    function montarGrupos() {
        ['grupoNivel', 'grupoAvatar', 'grupoMeta', 'grupoTema', 'grupoTotal', 'grupoDepois'].forEach(function (id) { $(id).innerHTML = ''; });
        NIVEIS.forEach(function (nv) {
            chip($('grupoNivel'), 'nivel', nv.id, nv.nome, nv.id === salvo.nivel, function (v) { salvo.nivel = v; iniciar(novoSeed()); });
        });
        var lista = URSOS.filter(function (u) { return ursoLiberado(u.id); }).map(function (u) { return 'urso:' + u.id; })
            .concat(['trem-azul'], TRENS_TODOS.filter(function (t) { return tremLiberado(t.id); }).map(function (t) { return 'trem:' + t.id; })).concat(AVATARES.slice(1));
        var ursosTem = URSOS.filter(function (u) { return ursoLiberado(u.id); }).length, secao = '';
        lista.forEach(function (a) {
            var tr = tremDoAvatar(a), ur = ursoDoAvatar(a);
            var sc = ur ? 'ursos' : tr ? 'trens' : 'outros';
            if (sc !== secao) {   // títulos separam trenzinhos, ursos e outros
                if (secao === 'ursos') ursosBloqueados();
                secao = sc; var t = document.createElement('p'); t.className = 'grupo-titulo';
                t.textContent = sc === 'trens' ? '🚂 Trenzinhos' : sc === 'ursos' ? '🐻 Ursos (' + ursosTem + ' de ' + URSOS.length + ')' : '🙂 Outros';
                $('grupoAvatar').appendChild(t);
            }
            var sp = chip($('grupoAvatar'), 'avatar', a, tr || ur ? '' : a, a === salvo.avatar, function (v) { salvo.avatar = v; salvo.avatarEscolhido = true; salvar(); tremBarra(); msg('Leve ' + av(v) + ' até ' + salvo.meta + '.'); desenhar(); }, tr ? tr.nome : ur ? ur.nome : null);
            if (tr) sp.appendChild(miniTrem(tr.est, 36));
            if (ur) sp.appendChild(miniUrso(ur.est, 36));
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
        CORES.forEach(function (t) {
            chip($('grupoTema'), 'tema', t.id, t.nome, t.id === salvo.tema, function (v) { salvo.tema = v; aplicarTema(); salvar(); });
        });
    }
    function temaEfetivo() {
        if (salvo.tema !== 'auto') return salvo.tema;
        var hr = new Date().getHours();
        return (hr >= 19 || hr < 6) ? 'noite' : 'mar';      // noite: cores escuras e calmas
    }
    function aplicarTema() {
        var t = temaEfetivo();
        if (document.body.getAttribute('data-theme') !== t) document.body.setAttribute('data-theme', t);
        var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'noite' ? '#1d2433' : '#1d6fa5');
        desenhar();
    }
    setInterval(function () { if (salvo.tema === 'auto' && document.body.getAttribute('data-theme') !== temaEfetivo()) aplicarTema(); }, 60000);
    function aplicarMov() { document.body.classList.toggle('menos-mov', !!salvo.menosMov); }
    function atualizarStats() { marcarNovidade(); $('totalEstrelas').textContent = salvo.estrelas; $('statTotal').textContent = salvo.concluidos; }

    $('optBotoes').checked = !!salvo.botoes; aplicarBotoes();
    $('optRastro').checked = !!salvo.rastro; $('optMov').checked = !!salvo.menosMov;
    /* ---------- Sons e volume ---------- */
    var MODOS_SOM = [{ v: 'tudo', t: '🔊 Tudo', som: true, voz: true }, { v: 'narrador', t: '🗣️ Só narrador', som: false, voz: true },
        { v: 'sons', t: '🚂 Só sons do trem', som: true, voz: false }, { v: 'silencio', t: '🔇 Silêncio', som: false, voz: false }];
    function modoSomAtual() {
        if (salvo.silencio) return 'silencio';
        return salvo.som && salvo.voz ? 'tudo' : salvo.voz ? 'narrador' : salvo.som ? 'sons' : 'silencio';
    }
    function montarSom() {
        $('grupoModoSom').innerHTML = ''; $('grupoVelVoz').innerHTML = '';
        MODOS_SOM.forEach(function (m) {
            chip($('grupoModoSom'), 'modoSom', m.v, m.t, m.v === modoSomAtual(), function () {
                salvo.som = m.som; salvo.voz = m.voz; salvo.silencio = m.v === 'silencio'; salvar(); montarSom();
                if (m.voz) falar('Olá! Eu sou o narrador.'); else if (window.speechSynthesis) speechSynthesis.cancel();
                if (m.som) tchucTeste();
            });
        });
        [[0.7, '🐢 Bem devagar'], [0.85, '🙂 Devagar'], [1, '🐇 Normal']].forEach(function (x) {
            chip($('grupoVelVoz'), 'velVoz', String(x[0]), x[1], Math.abs(x[0] - salvo.velVoz) < 0.01, function () { salvo.velVoz = x[0]; salvar(); falar('Assim está bom?'); });
        });
        var desligado = { volSom: !salvo.som, volVoz: !salvo.voz, volGravada: salvo.silencio };
        ['volSom', 'volVoz', 'volGravada'].forEach(function (id) {
            $(id).value = salvo[id];
            var n = +salvo[id], pct = id === 'volSom' ? Math.round(n * 20) : n * 10;
            $(id + 'Txt').textContent = desligado[id] ? 'desligado' : (n === 0 ? 'mudo' : pct + '%');
            $(id).setAttribute('aria-valuetext', $(id + 'Txt').textContent);
        });
    }
    function tchucTeste() { var s = salvo.som; salvo.som = true; tchuc(); setTimeout(tchuc, 180); salvo.som = s; }
    var testeVol = null;
    ['volSom', 'volVoz', 'volGravada'].forEach(function (id) {
        $(id).addEventListener('input', function () {
            salvo[id] = +this.value; salvar(); montarSom();
            if (id === 'volSom') LabNucleo.atualizarVolume();
            clearTimeout(testeVol);
            testeVol = setTimeout(function () {   // toca um exemplo quando para de mexer
                if (id === 'volSom') tchucTeste();
                else if (id === 'volVoz') { var v = salvo.voz; salvo.voz = true; falar('Este é o volume do narrador.'); salvo.voz = v; }
                else { var u = salvo.usarMinhaVoz; salvo.usarMinhaVoz = true; if (!tocarVoz('vitoria') && !tocarVoz('inicio')) { var fam = (salvo.familia || []).filter(function (f) { return audios['pass-' + f.id]; })[0]; if (fam) tocarVoz('pass-' + fam.id); } salvo.usarMinhaVoz = u; }
            }, 350);
        });
    });
    montarSom();
    $('campoNome').value = nome();
    $('campoNome').addEventListener('input', function () { salvo.nome = this.value; salvar(); });
    $('campoNome').addEventListener('change', function () { msg(comNome('Olá!')); });
    $('optMinhaVoz').checked = salvo.usarMinhaVoz !== false;
    $('optMinhaVoz').addEventListener('change', function () { salvo.usarMinhaVoz = this.checked; salvar(); });
    $('optBotoes').addEventListener('change', function () { salvo.botoes = this.checked; aplicarBotoes(); salvar(); });
    function aplicarBotoes() { document.querySelector('.direcoes').hidden = !salvo.botoes; }
    [0, 5, 10, 15, 20].forEach(function (m) {
        chip($('grupoTempo'), 'tempo', String(m), m ? m + ' min' : 'Sem limite', m === (+salvo.tempo || 0), function (v) { salvo.tempo = +v; salvar(); reiniciarSessao(); });
    });
    $('optBarra').checked = salvo.barra !== false;
    $('optBarra').addEventListener('change', function () {
        salvo.barra = this.checked; salvar();
        var nav = document.querySelector('.barra-jogos');
        if (!nav) { location.reload(); return; }
        nav.hidden = !this.checked; document.body.classList.toggle('com-barra', this.checked);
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
    function tremBarra() {   // o trem da barra de tempo é o mesmo que ele escolheu
        var ur = ursoDoAvatar(salvo.avatar), tr = tremDoAvatar(salvo.avatar) || tremDoAvatar('trem-azul'), tt = $('tempoTrem'), cv = ur ? miniUrso(ur.est, 32) : miniTrem(tr.est, 32);
        cv.style.display = 'block'; tt.textContent = ''; tt.appendChild(cv);
    }
    if (salvo.avatar.indexOf('trem:') === 0 && !(tremDoAvatar(salvo.avatar) && tremLiberado(salvo.avatar.slice(5)))) salvo.avatar = 'trem-azul';
    if (salvo.avatar.indexOf('urso:') === 0 && !(ursoDoAvatar(salvo.avatar) && ursoLiberado(salvo.avatar.slice(5)))) salvo.avatar = 'trem-azul';
    tremBarra();
    // Versões antigas não guardavam o que ele já viu: considera visto até o fim dos três primeiros álbuns.
    var NA_VERSAO_ANTERIOR = 80, chegaramNovas = false;
    if (salvo.vistos == null) { salvo.vistos = Math.min(quantosLiberados(), NA_VERSAO_ANTERIOR); salvar(); }
    chegaramNovas = quantosLiberados() > salvo.vistos;
    aplicarTema(); aplicarMov(); montarGrupos(); atualizarStats(); listas(); mostrarFoto(); renderTempo();
    iniciar(salvo.seed || 1);
    ajustarTamanho();
    if (chegaramNovas) msg('Chegaram figurinhas novas no álbum! 🆕');
    if (tempoAcabou) msg('O tempo de jogar acabou. Este é o último labirinto! Depois é hora ' + depoisAtual().frase + ' ' + depoisAtual().e);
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
