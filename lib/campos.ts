// Descreve o formulário do editor. Cada campo aponta para uma chave do conteúdo.
export type Campo =
  | { chave: string; rotulo: string; tipo?: "texto" | "longo" | "numero" | "cor" | "imagem" | "simnao" | "video" }
  | { chave: string; rotulo: string; tipo: "lista"; item: string; fixo?: boolean; campos: Campo[] }
  | { chave: string; rotulo: string; tipo: "grupo"; campos: Campo[] };

const t = (chave: string, rotulo: string): Campo => ({ chave, rotulo });
const l = (chave: string, rotulo: string): Campo => ({ chave, rotulo, tipo: "longo" });
const n = (chave: string, rotulo: string): Campo => ({ chave, rotulo, tipo: "numero" });
const img = (chave: string, rotulo: string): Campo => ({ chave, rotulo, tipo: "imagem" });
const cor = (chave: string, rotulo: string): Campo => ({ chave, rotulo, tipo: "cor" });

const faixaSimulador: Campo[] = [
  n("bemMin", "Valor do bem: mínimo"), n("bemMax", "Valor do bem: máximo"), n("bemPasso", "Valor do bem: passo"), n("bemInicial", "Valor do bem: inicial"),
  n("parcelaMin", "Parcela: mínima"), n("parcelaMax", "Parcela: máxima"), n("parcelaPasso", "Parcela: passo"), n("parcelaInicial", "Parcela: inicial"),
  n("prazoMin", "Prazo mínimo (meses)"), n("prazoMax", "Prazo máximo (meses)"), n("prazoInicial", "Prazo inicial (meses)"), t("atalhos", "Botões de prazo (separe por vírgula)"),
];

// id = seção da home; chave = parte do conteúdo que ela edita.
export const PAINEIS: { id: string; nome: string; chave: string; campos: Campo[] }[] = [
  { id: "whatsapp", nome: "WhatsApp", chave: "site", campos: [t("whatsapp", "Número com DDD"), t("whatsappMensagem", "Mensagem que o cliente já encontra escrita")] },
  { id: "cores", nome: "Cores", chave: "tema", campos: [cor("marca", "Cor da marca"), cor("texto", "Cor dos títulos"), cor("fundo", "Fundo da página"), cor("escuro", "Fundo escuro")] },
  { id: "geral", nome: "Dados gerais", chave: "site", campos: [{ chave: "abertura", rotulo: "Animação de abertura da home", tipo: "simnao" }, img("logo", "Logo"), t("titulo", "Título da aba do navegador"), l("descricao", "Descrição no Google"), t("slogan", "Slogan no rodapé"), t("instagram", "Instagram"), l("avisoLegal", "Aviso legal")] },
  { id: "menu", nome: "Menu e botões", chave: "menu", campos: [t("consorcio", "Link: consórcio"), t("atendimento", "Link: atendimento"), t("objetivos", "Link: objetivos"), t("depoimentos", "Link: depoimentos"), t("sobre", "Link: sobre"), t("faq", "Link: FAQ"), t("botao", "Botão principal")] },
  { id: "topo", nome: "Topo", chave: "topo", campos: [t("titulo", "Título"), t("destaque", "Destaque"), l("texto", "Texto"), t("botao", "Botão principal"), t("botaoSimular", "Botão do simulador"), t("nota", "Nota abaixo dos botões"), img("imagem", "Foto"), t("descricaoImagem", "Descrição da foto"), t("seloRotulo", "Cartão: rótulo"), t("seloValor", "Cartão: destaque (vazio esconde)"), t("seloDetalhe", "Cartão: detalhe")] },
  { id: "consorcio", nome: "Frase de impacto", chave: "manifesto", campos: [img("imagem", "Foto"), { chave: "linhas", rotulo: "Frases", tipo: "lista", item: "Frase", campos: [t("antes", "Começo"), t("forte", "Trecho destacado"), t("depois", "Final")] }] },
  { id: "blocos", nome: "Blocos de explicação", chave: "blocos", campos: [{ chave: "", rotulo: "Blocos", tipo: "lista", item: "Bloco", fixo: true, campos: [t("selo", "Etiqueta"), t("titulo", "Título"), l("texto", "Texto"), img("imagem", "Foto"), t("subtitulo", "Subtítulo"), { chave: "itens", rotulo: "Itens", tipo: "lista", item: "Item", campos: [t("titulo", "Título"), t("texto", "Texto")] }, t("fecho", "Frase final")] }] },
  { id: "atendimento", nome: "Consultoria digital", chave: "consultiva", campos: [t("selo", "Etiqueta"), t("titulo", "Título"), l("texto", "Texto"), t("analisePilula", "Card 1: etiqueta do alto"), t("analiseTitulo", "Card 1: título"), l("analiseTexto", "Card 1: texto"), t("etiquetas", "Card 1: etiquetas (separe por vírgula)"), t("conversaPilula", "Card 2: etiqueta do alto"), t("conversaTitulo", "Card 2: título"), l("conversaTexto", "Card 2: texto"), t("pergunta", "Card 2: pergunta"), l("resposta", "Card 2: resposta"), t("conversaBotao", "Card 2: botão"), t("documentosPilula", "Card 3: etiqueta do alto"), t("documentosTitulo", "Card 3: título"), l("documentosTexto", "Card 3: texto"), t("contratoNome", "Card 3: nome do contrato"), t("contratoDetalhe", "Card 3: detalhe do contrato"), t("contratoSelo", "Card 3: selo"), t("documentos", "Card 3: itens (separe por vírgula)")] },
  { id: "depoimentos", nome: "Depoimentos", chave: "depoimentos", campos: [t("selo", "Etiqueta"), t("titulo", "Título"), l("texto", "Texto"),
    { chave: "videos", rotulo: "Vídeos", tipo: "lista", item: "Vídeo", campos: [t("nome", "Nome"), t("detalhe", "Profissão ou detalhe"), { chave: "link", rotulo: "Vídeo: envie o arquivo ou cole um link (https://)", tipo: "video" }, img("capa", "Capa")] },
    { chave: "textos", rotulo: "Depoimentos escritos", tipo: "lista", item: "Depoimento", campos: [l("texto", "Texto"), t("nome", "Nome"), t("detalhe", "Consultor e data"), { chave: "estrelas", rotulo: "Estrelas (0 a 5)", tipo: "numero" }] }] },
  { id: "objetivos", nome: "Objetivos e produtos", chave: "objetivos", campos: [t("selo", "Etiqueta"), t("tituloAntes", "Título: começo"), t("tituloDestaque", "Título: destaque"), t("tituloDepois", "Título: final"), l("texto", "Texto"),
    { chave: "produtos", rotulo: "Produtos", tipo: "lista", item: "Produto", campos: [t("nome", "Nome"), l("texto", "Texto"), img("imagem", "Foto"), t("itens", "Vantagens (separe por vírgula)")] }, t("outroTitulo", "Faixa: título"), t("outroTexto", "Faixa: texto")] },
  { id: "simulador", nome: "Regras do simulador", chave: "simulador", campos: [t("titulo", "Título"), n("taxaAdm", "Taxa de administração (%)"), n("parcelaReduzida", "Parcela até a contemplação (% da cheia)"), { chave: "imovel", rotulo: "Imóvel", tipo: "grupo", campos: faixaSimulador }, { chave: "carro", rotulo: "Carro", tipo: "grupo", campos: faixaSimulador }] },
  { id: "a-conq", nome: "Sobre a empresa", chave: "sobre", campos: [t("selo", "Etiqueta"), t("titulo", "Título"), l("texto", "Texto"), img("imagem", "Foto (layout texto e foto)")] },
  { id: "faq", nome: "Perguntas frequentes", chave: "faq", campos: [t("tituloAntes", "Título: começo"), t("tituloDestaque", "Título: destaque"), { chave: "grupos", rotulo: "Abas", tipo: "lista", item: "Aba", campos: [t("nome", "Nome da aba"), { chave: "perguntas", rotulo: "Perguntas", tipo: "lista", item: "Pergunta", campos: [t("pergunta", "Pergunta"), l("resposta", "Resposta")] }] }] },
  { id: "chamada", nome: "Chamada final", chave: "chamada", campos: [t("titulo", "Título"), l("texto", "Texto"), t("botao", "Botão")] },
  { id: "privacidade", nome: "Política de privacidade", chave: "privacidade", campos: [{ chave: "", rotulo: "Partes", tipo: "lista", item: "Parte", campos: [t("titulo", "Título"), l("texto", "Texto")] }] },
];
