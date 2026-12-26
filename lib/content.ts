// Todo o conteúdo da home. Na próxima fase passa a vir do Supabase, editado pelo admin.
// Textos, taxas e faixas são PROVISÓRIOS até o cliente confirmar.

export const site = {
  nome: "CONQ",
  descricao: "A CONQ é uma corretora de consórcio. Planejamento hoje, conquistas para sempre.",
  instagram: "@conq (a definir)",
  avisoLegal: "A CONQ é corretora de consórcio, não administradora. Contemplação por sorteio ou lance, sem data garantida.",
};

export const menu = [
  ["Consórcio", "#consorcio"],
  ["Atendimento", "#atendimento"],
  ["Objetivos", "#objetivos"],
  ["Depoimentos", "#depoimentos"],
  ["A CONQ", "#a-conq"],
  ["FAQ", "#faq"],
] as const;

export const hero = {
  titulo: "Planejamento hoje, conquistas para sempre.",
  destaque: "Seu plano começa antes da compra.",
  texto: "Conte o que você quer conquistar. Um consultor desenha o caminho com prazo e parcela que cabem na sua realidade.",
  cta: "Falar com um consultor",
  ctaSimular: "Simular uma carta",
  nota: "Atendimento feito por consultores de consórcio",
  selo: { rotulo: "No consórcio", valor: "Sem juros", detalhe: "há taxa de administração" },
};

export const manifesto = {
  linhas: [
    { antes: "Casa, carro, o próximo passo do seu negócio.", forte: "", depois: "" },
    { antes: "Todo sonho fica mais perto quando ganha ", forte: "um plano", depois: "." },
    { antes: "A CONQ transforma vontade em parcela, e parcela em ", forte: "conquista", depois: "." },
  ],
};

export const blocos = [
  {
    selo: "Consultoria",
    titulo: "O plano é montado com você.",
    texto: "Primeiro entendemos o objetivo, o prazo e quanto cabe no mês. A proposta só vem depois.",
    subtitulo: "Como funciona",
    itens: [
      ["Conversa", "o que você quer conquistar e quando"],
      ["Diagnóstico", "quanto você pode pagar com folga"],
      ["Proposta", "prazo, parcela e taxa de administração lado a lado"],
    ],
    fecho: "Primeiro o plano, depois a assinatura.",
  },
  {
    selo: "Lances",
    titulo: "Quando vale a pena dar um lance?",
    texto: "Seu consultor analisa os números do grupo e explica o que eles significam para o seu prazo.",
    subtitulo: "O que entra na análise",
    itens: [
      ["Histórico do grupo", "quantas cotas já foram contempladas"],
      ["Percentual dos lances", "quanto foi ofertado nas últimas assembleias"],
      ["Sua posição", "o que isso muda para o seu plano"],
    ],
    fecho: "A decisão é sua, com os números na mesa.",
  },
  {
    selo: "Sem papel",
    titulo: "Tudo resolvido no digital.",
    texto: "Da assinatura ao registro da cota, você acompanha cada etapa sem sair de casa.",
    subtitulo: "O que é feito on-line",
    itens: [
      ["Contrato", "assinatura eletrônica"],
      ["Identidade", "validação pelo celular"],
      ["Registro da cota", "comprovantes enviados por e-mail"],
    ],
    fecho: "Menos burocracia no caminho.",
  },
  {
    selo: "Patrimônio",
    titulo: "Se não for para você, a gente avisa.",
    texto: "Consórcio é ótimo para quem planeja. Quando não é o caminho certo, falamos com clareza.",
    subtitulo: "Quando dizemos para esperar",
    itens: [
      ["Você precisa do bem agora", "consórcio não é compra imediata"],
      ["A parcela aperta o mês", "revemos o plano antes de seguir"],
      ["O objetivo está indefinido", "planejamos primeiro, escolhemos depois"],
    ],
    fecho: "O certo antes do rápido.",
  },
];

export const consultiva = {
  selo: "Consultoria digital",
  titulo: "Entenda com calma. Decida com um consultor.",
  texto: "Informação clara para tirar dúvidas e gente de verdade na hora de montar o plano.",
  analisar: { titulo: "Análise do seu momento", texto: "Objetivo, prazo e orçamento vêm antes de qualquer proposta.", tags: ["Imóvel", "Veículo", "Parcela", "Lance"] },
  conversar: {
    titulo: "Pergunte o que quiser",
    pergunta: "Qual a diferença entre consórcio e financiamento?",
    resposta: "No financiamento há juros. No consórcio há taxa de administração, e o crédito sai por sorteio ou lance.",
  },
  proteger: { titulo: "Documentos sem papel", itens: ["Contrato digital", "Identidade verificada", "Cota registrada"] },
};

export const depoimentos = {
  selo: "Quem já é cliente",
  titulo: "O que os clientes falam da CONQ.",
  texto: "Este espaço está reservado para depoimentos reais, com autorização de cada cliente.",
};

export const faq = {
  Geral: [
    ["O que é a CONQ?", "Uma corretora de consórcio. Ajudamos a escolher a carta, montar a estratégia e acompanhar o plano."],
    ["A CONQ é uma administradora?", "Não. A CONQ é corretora. As cotas são emitidas por administradora autorizada pelo Banco Central."],
  ],
  "Consórcio": [
    ["Consórcio tem juros?", "Não há juros. Há taxa de administração e outros encargos previstos no contrato."],
    ["Como funciona a contemplação?", "Por sorteio ou por lance, nas assembleias do grupo."],
    ["Em quanto tempo sou contemplado?", "Não existe data garantida."],
  ],
  Atendimento: [
    ["Como eu começo?", "Responda o diagnóstico. Se o perfil for compatível, você escolhe um horário com um consultor."],
    ["Falar com um consultor tem custo?", "Não. Você só assina se o plano fizer sentido."],
  ],
};

export const produtos = [
  { nome: "Imóvel", texto: "Comprar, construir, reformar ou sair do financiamento.", itens: ["Sem juros", "Parcelas planejadas", "Estratégia de lance", "Documentos digitais"] },
  { nome: "Veículo", texto: "Carro novo, moto ou frota para o seu negócio.", itens: ["Consultor dedicado", "Estratégia de lance", "Taxa explicada antes de assinar"] },
];

export const sobre = {
  titulo: "Uma corretora de consórcio com gente de verdade.",
  texto: "Atendemos cliente por cliente, com um plano feito para a realidade de cada um.",
};

export const chamada = {
  titulo: "Toda conquista tem um primeiro dia.",
  texto: "Fale com um consultor da CONQ, sem custo e sem compromisso.",
};

export const simulador = {
  taxaAdm: 0.22,
  reducao: 0.5,
  imovel: { rotulo: "o imóvel", bem: [100000, 3000000, 10000, 400000], parcela: [500, 20000, 100, 1500], prazo: [60, 220, 200], atalhos: [120, 160, 180, 200, 220] },
  carro: { rotulo: "o carro", bem: [20000, 250000, 5000, 80000], parcela: [300, 6000, 50, 700], prazo: [24, 100, 80], atalhos: [36, 48, 60, 80, 100] },
};
