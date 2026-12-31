// Conteúdo original do site. É o que aparece enquanto nada for publicado pelo editor.
// Textos, taxas e faixas são PROVISÓRIOS até o cliente confirmar.

import { limparEstilos, type Estilos } from "./estilos";

export const conteudoPadrao = {
  estilos: {} as Estilos,
  tema: { marca: "#c00008", texto: "#3d0306", fundo: "#f8f0f0", escuro: "#2a0103" },
  site: {
    titulo: "CONQ · Corretora de consórcio",
    descricao: "A CONQ é uma corretora de consórcio. Planejamento hoje, conquistas para sempre.",
    logo: "/brand/conq-logo-red.svg",
    abertura: true,
    slogan: "Planejamento hoje, conquistas para sempre.",
    instagram: "@conq (a definir)",
    whatsapp: "",
    whatsappMensagem: "Olá! Vim pelo site e quero saber mais sobre consórcio.",
    avisoLegal: "A CONQ é corretora de consórcio, não administradora. Contemplação por sorteio ou lance, sem data garantida.",
  },
  secoes: [
    { id: "topo", visivel: true, layout: "foto-direita" },
    { id: "consorcio", visivel: true, layout: "foto-direita" },
    { id: "blocos", visivel: true, layout: "empilhados" },
    { id: "atendimento", visivel: true, layout: "escuro" },
    { id: "depoimentos", visivel: true, layout: "padrao" },
    { id: "objetivos", visivel: true, layout: "simulador-primeiro" },
    { id: "a-conq", visivel: true, layout: "centralizado" },
    { id: "faq", visivel: true, layout: "centralizado" },
    { id: "chamada", visivel: true, layout: "escuro" },
  ],
  menu: { consorcio: "Consórcio", atendimento: "Atendimento", objetivos: "Objetivos", depoimentos: "Depoimentos", sobre: "A CONQ", faq: "FAQ", botao: "Falar com um consultor" },
  topo: {
    titulo: "Planejamento hoje, conquistas para sempre.",
    destaque: "Seu plano começa antes da compra.",
    texto: "Conte o que você quer conquistar. Um consultor desenha o caminho com prazo e parcela que cabem na sua realidade.",
    botao: "Falar com um consultor",
    botaoSimular: "Simular uma carta",
    nota: "Atendimento feito por consultores de consórcio",
    imagem: "/imagens%20modelo%20site/hero-mulher.webp",
    descricaoImagem: "Mulher de camiseta vermelha olhando para cima, sorrindo",
    seloRotulo: "No consórcio",
    seloValor: "Sem juros",
    seloDetalhe: "há taxa de administração",
  },
  manifesto: {
    imagem: "",
    linhas: [
      { antes: "Casa, carro, o próximo passo do seu negócio.", forte: "", depois: "" },
      { antes: "Todo sonho fica mais perto quando ganha ", forte: "um plano", depois: "." },
      { antes: "A CONQ transforma vontade em parcela, e parcela em ", forte: "conquista", depois: "." },
    ],
  },
  blocos: [
    { id: "consultoria", selo: "Consultoria", titulo: "O plano é montado com você.", texto: "Primeiro entendemos o objetivo, o prazo e quanto cabe no mês. A proposta só vem depois.", subtitulo: "Como funciona", fecho: "Primeiro o plano, depois a assinatura.", imagem: "",
      itens: [{ titulo: "Conversa", texto: "o que você quer conquistar e quando" }, { titulo: "Diagnóstico", texto: "quanto você pode pagar com folga" }, { titulo: "Proposta", texto: "prazo, parcela e taxa de administração lado a lado" }] },
    { id: "lances", selo: "Lances", titulo: "Quando vale a pena dar um lance?", texto: "Seu consultor analisa os números do grupo e explica o que eles significam para o seu prazo.", subtitulo: "O que entra na análise", fecho: "A decisão é sua, com os números na mesa.", imagem: "",
      itens: [{ titulo: "Histórico do grupo", texto: "quantas cotas já foram contempladas" }, { titulo: "Percentual dos lances", texto: "quanto foi ofertado nas últimas assembleias" }, { titulo: "Sua posição", texto: "o que isso muda para o seu plano" }] },
    { id: "sem-papel", selo: "Sem papel", titulo: "Tudo resolvido no digital.", texto: "Da assinatura ao registro da cota, você acompanha cada etapa sem sair de casa.", subtitulo: "O que é feito on-line", fecho: "Menos burocracia no caminho.", imagem: "",
      itens: [{ titulo: "Contrato", texto: "assinatura eletrônica" }, { titulo: "Identidade", texto: "validação pelo celular" }, { titulo: "Registro da cota", texto: "comprovantes enviados por e-mail" }] },
    { id: "patrimonio", selo: "Patrimônio", titulo: "Se não for para você, a gente avisa.", texto: "Consórcio é ótimo para quem planeja. Quando não é o caminho certo, falamos com clareza.", subtitulo: "Quando dizemos para esperar", fecho: "O certo antes do rápido.", imagem: "",
      itens: [{ titulo: "Você precisa do bem agora", texto: "consórcio não é compra imediata" }, { titulo: "A parcela aperta o mês", texto: "revemos o plano antes de seguir" }, { titulo: "O objetivo está indefinido", texto: "planejamos primeiro, escolhemos depois" }] },
  ],
  consultiva: {
    selo: "Consultoria digital",
    titulo: "Entenda com calma. Decida com um consultor.",
    texto: "Informação clara para tirar dúvidas e gente de verdade na hora de montar o plano.",
    analisePilula: "Analisar",
    analiseTitulo: "Análise que entende o seu momento",
    analiseTexto: "Antes de qualquer proposta, olhamos o que você quer conquistar, o prazo e quanto cabe no mês.",
    etiquetas: "Imóvel, Veículo, Parcela, Lance, Taxa clara",
    conversaPilula: "Conversar",
    conversaTitulo: "Pergunte o que quiser sobre consórcio",
    conversaTexto: "Prazo, taxa de administração, como funciona o lance e a diferença em relação ao financiamento.",
    pergunta: "Qual a diferença entre consórcio e financiamento?",
    resposta: "No financiamento há juros. No consórcio há taxa de administração, e o crédito sai por sorteio ou lance.",
    conversaBotao: "Conversar agora",
    documentosPilula: "Proteger",
    documentosTitulo: "Documentos sem papel",
    documentosTexto: "Contrato, identidade e registro da cota resolvidos no digital.",
    contratoNome: "Contrato de adesão",
    contratoDetalhe: "PDF · assinatura eletrônica",
    contratoSelo: "Assinado",
    documentos: "Contrato digital, Identidade verificada, Cota registrada",
  },
  depoimentos: {
    selo: "Quem já é cliente",
    titulo: "O que os clientes falam da CONQ.",
    texto: "Este espaço está reservado para depoimentos reais, com autorização de cada cliente.",
    videos: [{ nome: "", detalhe: "", link: "", capa: "" }],
    // Nomes e falas fictícios, só para mostrar o desenho (o site marca cada um como "Exemplo").
    textos: [
      { texto: "Gostei de entender prazo, parcela e taxa antes de assinar. Nada ficou no ar.", nome: "Mariana Alves", detalhe: "atendimento on-line · mar/2026", estrelas: 5 },
      { texto: "Explicaram a diferença entre sorteio e lance com calma, quantas vezes precisei.", nome: "Rafael Moreira", detalhe: "atendimento on-line · abr/2026", estrelas: 5 },
      { texto: "O plano coube no meu orçamento. Começamos pela parcela que eu podia pagar.", nome: "Juliana Castro", detalhe: "atendimento on-line · mai/2026", estrelas: 5 },
      { texto: "Assinei tudo pelo celular, sem sair de casa e sem complicação.", nome: "Bruno Teixeira", detalhe: "atendimento on-line · jun/2026", estrelas: 5 },
      { texto: "Atendimento atencioso do começo ao fim. Senti segurança para decidir.", nome: "Camila Ferreira", detalhe: "atendimento on-line · jul/2026", estrelas: 5 },
      { texto: "Foram transparentes sobre a contemplação: não prometeram data.", nome: "Diego Santana", detalhe: "atendimento on-line · ago/2026", estrelas: 5 },
      { texto: "Cheguei pensando em financiar e entendi que dava para planejar de outro jeito.", nome: "Patrícia Nogueira", detalhe: "atendimento on-line · set/2026", estrelas: 5 },
      { texto: "Depois da adesão continuaram respondendo minhas dúvidas sobre o grupo.", nome: "Lucas Barbosa", detalhe: "atendimento on-line · out/2026", estrelas: 5 },
      { texto: "Conversa direta, sem pressa e sem enrolação. Indico para quem quer se planejar.", nome: "Fernanda Rocha", detalhe: "atendimento on-line · nov/2026", estrelas: 5 },
    ],
  },
  objetivos: {
    selo: "Objetivos",
    tituloAntes: "Para onde você quer ir, ",
    tituloDestaque: "sem juros",
    tituloDepois: " no caminho.",
    texto: "Todo consórcio começa com uma conquista em mente. Qual é a sua?",
    produtos: [
      { nome: "Imóvel", texto: "Comprar, construir, reformar ou sair do financiamento.", imagem: "", itens: "Sem juros, Parcelas planejadas, Estratégia de lance, Documentos digitais" },
      { nome: "Veículo", texto: "Carro novo, moto ou frota para o seu negócio.", imagem: "", itens: "Consultor dedicado, Estratégia de lance, Taxa explicada antes de assinar" },
    ],
    outroTitulo: "Tem um objetivo diferente?",
    outroTexto: "Um consultor monta o plano sob medida.",
  },
  simulador: {
    titulo: "Faça a conta da sua conquista.",
    taxaAdm: 22,
    parcelaReduzida: 50,
    imovel: { bemMin: 100000, bemMax: 3000000, bemPasso: 10000, bemInicial: 400000, parcelaMin: 500, parcelaMax: 20000, parcelaPasso: 100, parcelaInicial: 1500, prazoMin: 60, prazoMax: 220, prazoInicial: 200, atalhos: "120, 160, 180, 200, 220" },
    carro: { bemMin: 20000, bemMax: 250000, bemPasso: 5000, bemInicial: 80000, parcelaMin: 300, parcelaMax: 6000, parcelaPasso: 50, parcelaInicial: 700, prazoMin: 24, prazoMax: 100, prazoInicial: 80, atalhos: "36, 48, 60, 80, 100" },
  },
  sobre: { selo: "A CONQ", titulo: "Uma corretora de consórcio com gente de verdade.", texto: "Atendemos cliente por cliente, com um plano feito para a realidade de cada um.", imagem: "" },
  faq: {
    tituloAntes: "Nós temos as ",
    tituloDestaque: "respostas",
    grupos: [
      { nome: "Geral", perguntas: [{ pergunta: "O que é a CONQ?", resposta: "Uma corretora de consórcio. Ajudamos a escolher a carta, montar a estratégia e acompanhar o plano." }, { pergunta: "A CONQ é uma administradora?", resposta: "Não. A CONQ é corretora. As cotas são emitidas por administradora autorizada pelo Banco Central." }] },
      { nome: "Consórcio", perguntas: [{ pergunta: "Consórcio tem juros?", resposta: "Não há juros. Há taxa de administração e outros encargos previstos no contrato." }, { pergunta: "Como funciona a contemplação?", resposta: "Por sorteio ou por lance, nas assembleias do grupo." }, { pergunta: "Em quanto tempo sou contemplado?", resposta: "Não existe data garantida." }] },
      { nome: "Atendimento", perguntas: [{ pergunta: "Como eu começo?", resposta: "Responda o diagnóstico. Se o perfil for compatível, um consultor fala com você." }, { pergunta: "Falar com um consultor tem custo?", resposta: "Não. Você só assina se o plano fizer sentido." }] },
    ],
  },
  chamada: { titulo: "Toda conquista tem um primeiro dia.", texto: "Fale com um consultor da CONQ, sem custo e sem compromisso.", botao: "Falar com um consultor" },
  lp: {
    abaTitulo: "Simule seu consórcio · CONQ",
    botaoTopo: "Simular agora",
    selo: "Simulação gratuita",
    // O começo do título muda quando a pessoa escolhe imóvel ou carro.
    tituloAntes: "Seu imóvel ou carro ",
    antesImovel: "Seu imóvel ",
    antesCarro: "Seu carro ",
    tituloDestaque: "sem juros",
    tituloDepois: ", com parcela que cabe no mês.",
    texto: "Simule em poucos toques e receba a proposta de um consultor. Consórcio tem taxa de administração e não tem data garantida de contemplação.",
    pergunta: "O que você quer conquistar?",
    botaoAvancar: "Quero essa proposta",
    tituloContato: "Para onde enviamos a proposta?",
    botaoEnviar: "Receber proposta",
    tituloPronto: "Recebemos a sua simulação.",
    textoPronto: "Um consultor vai falar com você pelo WhatsApp.",
    imagem: "/imagens%20modelo%20site/hero-mulher.webp",
    // O fundo padrão dá lugar ao do bem escolhido no simulador; vazio mantém o padrão.
    // Foto da aba Vídeo, no mesmo enquadramento da principal; vazio repete a principal.
    fotoVideo: { imagem: "/imagens%20modelo%20site/hero-mulher-celular.webp" },
    fotoDuvidas: { imagem: "/imagens%20modelo%20site/hero-mulher-aponta.webp" },
    fundoPadrao: { imagem: "/imagens%20modelo%20site/fundo-padrao.webp" },
    fundoImovel: { imagem: "/imagens%20modelo%20site/fundo-casa.webp" },
    fundoCarro: { imagem: "/imagens%20modelo%20site/fundo-carro.webp" },
    // Fotos dos dois botões do simulador; vazio mostra só o ícone.
    escolhaImovel: { imagem: "/imagens%20modelo%20site/escolha-imovel.webp" },
    escolhaCarro: { imagem: "/imagens%20modelo%20site/escolha-carro.webp" },
    abas: { simular: "Simular", como: "Como funciona", cartas: "Contempladas", video: "Exemplo", duvidas: "Dúvidas" },
    mostrar: { passos: true, comparacao: true, cartas: true, instagram: true, recursos: true },
    cartasTitulo: "Crédito já contemplado.",
    cartasDestaque: "contemplado",
    cartasBotao: "Quero essa",
    cartasMais: "Mais opções de cartas",
    cartasNota: "Disponibilidade confirmada pelo consultor. A transferência da cota depende de análise e aprovação da administradora.",
    // Animação "duas formas de comprar a mesma casa", opcional na aba Vídeo.
    animacao: {
      cenas: [
        { titulo: "A mesma casa", texto: "Duas formas de chegar até ela." },
        { titulo: "À vista", texto: "Você recebe a casa agora, mas o dinheiro sai todo de uma vez." },
        { titulo: "No consórcio", texto: "Sai a parcela, mês a mês. A casa vem quando você for contemplado." },
        { titulo: "A conta completa", texto: "No total o consórcio custa mais, por causa da taxa. Em troca, a reserva não sai de uma vez." },
      ],
    },
    video: { exibir: "card", formato: "vertical", titulo: "Entenda antes de decidir.", destaque: "decidir", texto: "Veja por que quem planeja nem sempre compra à vista.", link: "https://www.instagram.com/reel/DhahSrzB9oa/", capa: "", pontos: [{ texto: "Sem juros, com taxa de administração" }, { texto: "Sem entrada obrigatória" }, { texto: "Contemplação por sorteio ou lance" }] },
    // Conta mostrada ao lado do vídeo; usa taxa e prazo do simulador.
    exemplo: { titulo: "Uma casa no consórcio", valor: 500000, botao: "Simular esse valor", nota: "Estimativa. Crédito e parcelas podem ter correção anual, conforme o contrato." },
    instagram: { usuario: "conqconsorcio", botao: "Seguir no Instagram", link: "", imagem: "" },
    whatsapp: { link: "", imagem: "" },
    rolagem: false,
    // Opção do simulador para quem já tem um valor: cruza com as cartas cadastradas.
    recursos: {
      rotulo: "Tenho recursos próprios",
      campo: "Sua entrada",
      analisando: "Analisando o seu perfil...",
      achou: "Existe uma carta que se encaixa no seu perfil!",
      achouTexto: "Fale com um consultor para saber qual é.",
      botao: "Iniciar conversa",
      contato: "Me chamem depois",
      selo: "Plano sob medida",
    },
    passosTitulo: "Do clique à conquista.",
    passosDestaque: "conquista",
    passos: [
      { titulo: "Simule", texto: "Escolha o bem, o valor e o prazo." },
      { titulo: "Converse", texto: "Um consultor explica taxa, lance e sorteio." },
      { titulo: "Planeje", texto: "Você só assina se couber no seu mês." },
      { titulo: "Contemplação", texto: "Por sorteio ou lance, sem data garantida." },
    ],
    destino: { titulo: "Sua conquista", texto: "Com o crédito liberado, você compra o seu bem." },
    botaoComparar: "Comparar com financiamento",
    comparaTitulo: "Consórcio ou financiamento?",
    comparaTexto: "Cada um serve a um momento. Veja a diferença antes de decidir.",
    compara: [
      { item: "Juros", consorcio: "Não há juros", financiamento: "Há juros todo mês" },
      { item: "Custo", consorcio: "Taxa de administração e encargos", financiamento: "Juros, seguros e tarifas" },
      { item: "Entrada", consorcio: "Não é obrigatória", financiamento: "Normalmente exigida" },
      { item: "Quando recebe", consorcio: "Na contemplação, sem data garantida", financiamento: "Após a aprovação" },
    ],
    duvidasTitulo: "Ficou com alguma dúvida?",
    duvidasDestaque: "dúvida",
    duvidasTexto: "Toque em uma pergunta e veja a resposta.",
    duvidas: [
      { pergunta: "Consórcio tem juros?", resposta: "Não há juros. Há taxa de administração e outros encargos previstos no contrato." },
      { pergunta: "Quando recebo o crédito?", resposta: "Na contemplação, por sorteio ou lance. Não existe data garantida." },
      { pergunta: "O que é lance?", resposta: "É uma oferta para tentar antecipar a contemplação. Dar um lance não garante que você será contemplado." },
      { pergunta: "A simulação tem custo?", resposta: "Não. Simular e conversar com o consultor não custa nada." },
    ],
  },
  // Página própria das cartas contempladas (/contempladas).
  contempladas: {
    abaTitulo: "Cartas contempladas · CONQ",
    // Logos além dos que acompanham o sistema; o nome precisa aparecer na administradora da carta.
    administradoras: [{ nome: "Porto Seguro", imagem: "" }],
    selo: "Crédito já liberado",
    titulo: "Cartas contempladas para comprar sem esperar sorteio.",
    destaque: "sem esperar",
    texto: "Escolha um crédito já contemplado e fale com um consultor. A CONQ acompanha a transferência junto à administradora.",
    fundo: { imagem: "/imagens%20modelo%20site/fundo-padrao.webp" },
    buscaTitulo: "Encontre a sua carta",
    buscaBotao: "Ver cartas",
    vantagens: [
      { titulo: "Sem juros de financiamento", texto: "Há taxa de administração e encargos do contrato" },
      { titulo: "Crédito já contemplado", texto: "Sem depender de sorteio ou lance" },
      { titulo: "Transferência oficial", texto: "Feita pela própria administradora" },
    ],
    sobreTitulo: "O que é uma carta contemplada?",
    sobreDestaque: "contemplada",
    sobreTexto: "É uma cota de consórcio que já ganhou o direito ao crédito. Quem tem a cota passa ela para você, que assume as parcelas que faltam.",
    sobre: [
      { titulo: "O crédito já existe", texto: "A cota foi contemplada por sorteio ou lance antes de chegar até você." },
      { titulo: "Você assume a cota", texto: "Paga a entrada combinada e segue com as parcelas restantes." },
      { titulo: "Compra negociando", texto: "Com o crédito aprovado, você negocia o bem como quem paga à vista." },
    ],
    cartasTitulo: "Cartas disponíveis agora.",
    cartasDestaque: "agora",
    cartasTexto: "Filtre pelo que cabe no seu bolso. O consultor confirma a disponibilidade antes de qualquer pagamento.",
    botaoCarta: "Consulte",
    // "consulta" esconde do visitante o valor da entrada; "valor" mostra o que está cadastrado.
    entrada: "consulta",
    nota: "Valores sujeitos a alteração e disponibilidade. A transferência da cota depende de análise e aprovação da administradora.",
    comparaTitulo: "Carta contemplada ou financiamento?",
    comparaDestaque: "financiamento",
    compara: [
      { item: "Juros", carta: "Não há juros; há taxa de administração e encargos", financiamento: "Juros durante todo o contrato" },
      { item: "Para começar", carta: "Entrada da carta, paga a quem transfere a cota", financiamento: "Entrada para o vendedor do bem" },
      { item: "Aprovação", carta: "Análise da administradora", financiamento: "Análise do banco" },
      { item: "Parcelas", carta: "As que restam na cota, com possível correção anual", financiamento: "Definidas na contratação" },
    ],
    passosTitulo: "Como funciona a transferência.",
    passosDestaque: "transferência",
    passosTexto: "Quatro etapas, com um consultor ao seu lado.",
    passos: [
      { titulo: "Escolha a carta", texto: "Diga qual crédito e parcela fazem sentido para você." },
      { titulo: "Envie os documentos", texto: "A administradora analisa o seu cadastro." },
      { titulo: "Assine a transferência", texto: "A cota passa oficialmente para o seu nome." },
      { titulo: "Use o crédito", texto: "Depois de aprovado o bem, a administradora libera o pagamento." },
    ],
    duvidasTitulo: "Dúvidas sobre cartas contempladas.",
    duvidasDestaque: "Dúvidas",
    duvidas: [
      { pergunta: "Posso usar a carta em qualquer bem?", resposta: "O uso segue o tipo da cota (imóvel ou veículo) e as regras do contrato da administradora." },
      { pergunta: "A aprovação é garantida?", resposta: "Não. A administradora analisa o seu cadastro e a sua capacidade de pagamento antes de transferir a cota." },
      { pergunta: "O que é a entrada?", resposta: "É o valor pago a quem está passando a cota, além das parcelas que ainda faltam." },
      { pergunta: "Quando pago a entrada?", resposta: "Só depois de conferir a carta e as condições com o consultor. Desconfie de quem pede pagamento antes disso." },
    ],
  },
  privacidade: [
    { titulo: "Versão provisória", texto: "Razão social, CNPJ, endereço e canal de privacidade: a definir." },
    { titulo: "O que coletamos", texto: "Nome, e-mail, WhatsApp, as respostas do diagnóstico (incluindo faixa de renda e situação do CPF) e a origem da sua visita. Se você não recusar os cookies, registramos também como o site é usado (páginas, cliques, rolagem e tempo), com um identificador aleatório. O que você digita nos campos não entra nesse registro." },
    { titulo: "Para que usamos", texto: "Para avaliar o perfil, entrar em contato sobre consórcio e medir o desempenho do site e dos anúncios." },
    { titulo: "Com quem compartilhamos", texto: "Com a administradora de consórcio, quando você decidir seguir, e com fornecedores de hospedagem e banco de dados, que podem estar fora do Brasil." },
    { titulo: "Seus direitos", texto: "Você pode pedir acesso, correção ou exclusão dos seus dados, conforme a LGPD." },
  ],
};

export type Conteudo = typeof conteudoPadrao;
export type SecaoId = "topo" | "consorcio" | "blocos" | "atendimento" | "depoimentos" | "objetivos" | "a-conq" | "faq" | "chamada";

export const SECOES_SITE: Record<SecaoId, { nome: string; layouts: [string, string][] }> = {
  topo: { nome: "Topo", layouts: [["foto-direita", "Foto à direita"], ["foto-esquerda", "Foto à esquerda"], ["centralizado", "Centralizado"]] },
  consorcio: { nome: "Frase de impacto", layouts: [["foto-direita", "Foto à direita"], ["foto-esquerda", "Foto à esquerda"], ["so-texto", "Só o texto"]] },
  blocos: { nome: "Blocos de explicação", layouts: [["empilhados", "Cards empilhados"], ["lista", "Um abaixo do outro"], ["grade", "Grade de 2 colunas"]] },
  atendimento: { nome: "Consultoria digital", layouts: [["escuro", "Fundo escuro"], ["claro", "Fundo claro"]] },
  depoimentos: { nome: "Depoimentos", layouts: [["padrao", "Vídeos primeiro"], ["textos-primeiro", "Textos primeiro"]] },
  objetivos: { nome: "Objetivos e simulador", layouts: [["simulador-primeiro", "Simulador primeiro"], ["produtos-primeiro", "Produtos primeiro"]] },
  "a-conq": { nome: "Sobre a empresa", layouts: [["centralizado", "Centralizado"], ["com-foto", "Texto e foto"]] },
  faq: { nome: "Perguntas frequentes", layouts: [["centralizado", "Centralizado"], ["lado-a-lado", "Título ao lado"]] },
  chamada: { nome: "Chamada final", layouts: [["escuro", "Fundo escuro"], ["marca", "Cor da marca"]] },
};

// Só aceita o formato do conteúdo original: descarta campos desconhecidos, tipos errados e links perigosos.
const HEX = /^#[0-9a-f]{6}$/i;
const LINK = /^(https:\/\/|\/(?!\/))/;
function ajustar(modelo: unknown, dado: unknown, chave: string): unknown {
  if (Array.isArray(modelo)) return Array.isArray(dado) ? dado.slice(0, 30).map((d) => ajustar(modelo[0], d, chave)) : modelo;
  if (typeof modelo === "object" && modelo) {
    const d = (typeof dado === "object" && dado ? dado : {}) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(modelo).map(([k, v]) => [k, ajustar(v, d[k], k)]));
  }
  if (typeof dado !== typeof modelo) return modelo;
  if (typeof dado === "number") return Number.isFinite(dado) && dado >= 0 && dado <= 1e9 ? dado : modelo;
  if (typeof dado === "string") {
    if (HEX.test(modelo as string)) return HEX.test(dado) ? dado : modelo;
    if (["logo", "imagem", "capa", "link"].includes(chave)) return dado === "" || LINK.test(dado) ? dado.slice(0, 500) : "";
    return dado.slice(0, 3000);
  }
  return dado;
}

export function normalizar(dado: unknown): Conteudo {
  const c = ajustar(conteudoPadrao, dado, "") as Conteudo;
  // Conteúdo salvo antes dos exemplos tem um único depoimento em branco. Lista vazia continua vazia.
  const [primeiro, ...outros] = c.depoimentos.textos;
  if (primeiro && !outros.length && !primeiro.texto && !primeiro.nome && !primeiro.detalhe) c.depoimentos = { ...c.depoimentos, textos: conteudoPadrao.depoimentos.textos };
  // A aba tinha um vídeo: sem ele, os nomes padrão antigos deixam de fazer sentido.
  if (c.lp.video.exibir === "card") {
    if (c.lp.abas.video === "Vídeo") c.lp.abas = { ...c.lp.abas, video: conteudoPadrao.lp.abas.video };
    if (c.lp.exemplo.titulo === "A casa do vídeo no consórcio") c.lp.exemplo = { ...c.lp.exemplo, titulo: conteudoPadrao.lp.exemplo.titulo };
  }
  // O aviso de carta mostrava os valores; os textos padrão daquela versão são trocados.
  const antigos = { achou: "Existe uma cota para o seu perfil!", achouTexto: "Com alta probabilidade de aprovação.", botao: "Quero ver essa carta" };
  for (const [k, v] of Object.entries(antigos) as [keyof typeof antigos, string][]) if (c.lp.recursos[k] === v) c.lp.recursos = { ...c.lp.recursos, [k]: conteudoPadrao.lp.recursos[k] };
  // Os dois botões ficam lado a lado e pedem um texto curto.
  if (c.lp.recursos.contato === "Prefiro que entrem em contato") c.lp.recursos = { ...c.lp.recursos, contato: conteudoPadrao.lp.recursos.contato };
  // O valor passou a ser descontado da carta, como entrada.
  if (["Quanto você tem disponível?", "Quanto você tem de entrada?"].includes(c.lp.recursos.campo)) c.lp.recursos = { ...c.lp.recursos, campo: conteudoPadrao.lp.recursos.campo };
  // Texto padrão anterior do botão das cartas.
  if (c.contempladas.botaoCarta === "Tenho interesse") c.contempladas = { ...c.contempladas, botaoCarta: conteudoPadrao.contempladas.botaoCarta };
  // As chaves dos estilos são livres, então têm a própria limpeza.
  c.estilos = limparEstilos((dado as Partial<Conteudo> | null)?.estilos);
  // Cada seção aparece exatamente uma vez, com um layout que existe.
  const vistas = new Set<string>();
  const secoes = [...c.secoes, ...conteudoPadrao.secoes].filter((s) => s.id in SECOES_SITE && !vistas.has(s.id) && vistas.add(s.id));
  c.secoes = secoes.map((s) => {
    const layouts = SECOES_SITE[s.id as SecaoId].layouts;
    return layouts.some(([k]) => k === s.layout) ? s : { ...s, layout: layouts[0][0] };
  });
  return c;
}
