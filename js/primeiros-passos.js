(function () {
    'use strict';
    // [id, texto, detalhe]
    var GRUPOS = [
        { t: '🩺 Saúde e terapias', itens: [
            ['laudo', 'Guardar o laudo e os relatórios numa pasta', 'Tenha cópias (em papel e foto no celular). Muitos pedidos vão exigir esses documentos.'],
            ['plano', 'Pedir à equipe um plano de cuidado por escrito', 'Quais terapias, quantas vezes por semana e quais objetivos. Isso ajuda a cobrar e a acompanhar.'],
            ['terapias', 'Começar as terapias indicadas', 'Pelo SUS, a UBS encaminha para um CER ou CAPSi. No plano de saúde, faça o pedido por escrito. As normas da ANS não permitem limitar o número de sessões quando há indicação médica. Se negarem, peça o protocolo e reclame na ANS (0800 701 9656).'],
            ['pediatra', 'Manter o acompanhamento com o pediatra', 'Sono, alimentação, intestino, visão e audição também importam, e às vezes explicam comportamentos.'],
            ['diario', 'Começar um caderno de observações', 'Anote avanços, crises e o que veio antes delas. Vídeos curtos ajudam muito nas consultas.']
        ] },
        { t: '🪪 Documentos e direitos', itens: [
            ['ciptea', 'Tirar a Carteira de Identificação da Pessoa com TEA (CIPTEA)', 'Facilita o atendimento prioritário. É emitida por órgãos do estado ou da cidade (procure “CIPTEA” e o nome do seu estado).'],
            ['cadunico', 'Fazer ou atualizar o CadÚnico no CRAS', 'Se a família tem baixa renda. É a porta de entrada para benefícios sociais, inclusive o BPC.'],
            ['bpc', 'Ver se tem direito ao BPC/LOAS', 'Um salário mínimo por mês para pessoas com deficiência de famílias de baixa renda. O pedido é feito pelo Meu INSS ou pelo telefone 135. Mantenha o CadÚnico atualizado (a cada 2 anos) e a biometria em dia.'],
            ['transporte', 'Pesquisar o passe livre no transporte', 'O interestadual é federal, para pessoas com deficiência de baixa renda. O municipal e o intermunicipal dependem da sua cidade e do seu estado.'],
            ['prioridade', 'Conhecer os direitos do dia a dia', 'Atendimento prioritário e assento reservado no transporte coletivo, meia-entrada em eventos para a pessoa e o acompanhante quando necessário, cordão de girassol (opcional) e benefícios na compra de carro conforme as regras, que mudaram com a reforma tributária.']
        ] },
        { t: '🏫 Escola', itens: [
            ['conversa', 'Conversar com a escola', 'Conte o que ajuda e o que atrapalha seu filho. Entregar relatórios da equipe ajuda a escola a planejar.'],
            ['pei', 'Pedir um plano individualizado (PEI)', 'Um plano com objetivos e adaptações para seu filho, feito pela escola com a família. Peça também o Atendimento Educacional Especializado (AEE), que não depende de laudo.'],
            ['acompanhante', 'Ver se há necessidade de acompanhante especializado', 'A Lei 12.764/2012 garante acompanhante na sala comum quando a necessidade é comprovada.'],
            ['transicoes', 'Combinar como avisar mudanças', 'Troca de professor, passeios e festas: peça para ser avisada antes e prepare com uma história social.']
        ] },
        { t: '🏠 Casa e família', itens: [
            ['rotina', 'Montar uma rotina visual', 'Mostrar o “agora” e o “depois” com figuras diminui a ansiedade. Pode ser com fotos, desenhos ou figuras impressas, na altura dos olhos da criança.'],
            ['calmo', 'Criar um cantinho calmo', 'Um lugar com pouca luz e barulho, almofadas e objetos de conforto, para quando tudo ficar “demais”.'],
            ['aprender', 'Aprender sobre autismo com fontes confiáveis', 'Desconfie de promessas de cura, dietas milagrosas e tratamentos caros sem comprovação.'],
            ['rede', 'Encontrar outras famílias', 'Grupos de apoio e associações ajudam com informação e acolhimento.'],
            ['familia', 'Explicar para irmãos, avós e quem cuida', 'Quanto mais gente entende, mais a criança é respeitada e mais coerente fica o cuidado.'],
            ['voce', 'Cuidar de você', 'Descanso, revezamento e apoio emocional não são luxo: quem cuida também precisa ser cuidado.']
        ] }
    ];
    var CH = 'portal-passos';
    var feitos = {};
    try { feitos = JSON.parse(localStorage.getItem(CH) || '{}'); } catch (e) {}
    if (!feitos || typeof feitos !== 'object' || Array.isArray(feitos)) feitos = {};
    function salvar() { try { localStorage.setItem(CH, JSON.stringify(feitos)); } catch (e) {} }
    var total = 0, box = document.getElementById('listas');
    GRUPOS.forEach(function (g) {
        var sec = document.createElement('div'); sec.className = 'grupo-passos';
        var h = document.createElement('h2'); h.textContent = g.t; sec.appendChild(h);
        var ul = document.createElement('ul'); ul.className = 'checklist';
        g.itens.forEach(function (it) {
            total++;
            var li = document.createElement('li'), id = 'p-' + it[0];
            li.innerHTML = '<input type="checkbox"><label><strong></strong><span></span></label>';
            var cb = li.firstChild, lb = li.lastChild;
            cb.id = id; lb.htmlFor = id; cb.checked = !!feitos[it[0]];
            lb.firstChild.textContent = it[1]; lb.lastChild.textContent = it[2];
            cb.addEventListener('change', function () { if (cb.checked) feitos[it[0]] = 1; else delete feitos[it[0]]; salvar(); progresso(); });
            ul.appendChild(li);
        });
        sec.appendChild(ul); box.appendChild(sec);
    });
    function progresso() {
        var n = box.querySelectorAll('input:checked').length;
        document.getElementById('barra').style.width = (100 * n / total) + '%';
        document.getElementById('progTexto').textContent = n === total ? 'Tudo marcado! 🎉 Que caminhada.' : n + ' de ' + total + ' passos feitos.';
    }
    document.getElementById('btnLimpar').addEventListener('click', function () {
        if (!confirm('Desmarcar todos os passos?')) return;
        feitos = {}; salvar(); box.querySelectorAll('input').forEach(function (c) { c.checked = false; }); progresso();
    });
    progresso();
})();
