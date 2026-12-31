// Descreve o formulário do editor. Cada campo aponta para uma chave do conteúdo.
export type Campo =
  | { chave: string; rotulo: string; tipo?: "texto" | "longo" | "numero" | "cor" | "imagem" | "simnao" | "video" }
  | { chave: string; rotulo: string; tipo: "lista"; item: string; fixo?: boolean; campos: Campo[] }
  | { chave: string; rotulo: string; tipo: "grupo"; campos: Campo[] }
  | { chave: string; rotulo: string; tipo: "opcao"; opcoes: [string, string][] };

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
  { id: "lp", nome: "Landing page (/lp)", chave: "lp", campos: [
    t("abaTitulo", "Título da aba do navegador"), t("selo", "Etiqueta"), t("tituloAntes", "Título: começo"), t("antesImovel", "Começo ao escolher imóvel"), t("antesCarro", "Começo ao escolher carro"), t("tituloDestaque", "Título: destaque"), t("tituloDepois", "Título: final"), l("texto", "Texto"),
    img("imagem", "Foto da pessoa (vazio esconde)"),
    { chave: "fotoVideo", rotulo: "Foto da aba Vídeo", tipo: "grupo", campos: [img("imagem", "Mesmo enquadramento da principal (vazio repete)")] },
    { chave: "fotoDuvidas", rotulo: "Foto da aba Dúvidas", tipo: "grupo", campos: [img("imagem", "Recorte mais largo, com a mão (vazio repete a principal)")] },
    { chave: "fundoPadrao", rotulo: "Fundo: padrão", tipo: "grupo", campos: [img("imagem", "Foto de fundo")] },
    { chave: "fundoImovel", rotulo: "Fundo: ao escolher imóvel", tipo: "grupo", campos: [img("imagem", "Foto de fundo (vazio mantém o padrão)")] },
    { chave: "fundoCarro", rotulo: "Fundo: ao escolher carro", tipo: "grupo", campos: [img("imagem", "Foto de fundo (vazio mantém o padrão)")] },
    { chave: "escolhaImovel", rotulo: "Botão Imóvel", tipo: "grupo", campos: [img("imagem", "Foto (vazio mostra só o ícone)")] },
    { chave: "escolhaCarro", rotulo: "Botão Carro", tipo: "grupo", campos: [img("imagem", "Foto (vazio mostra só o ícone)")] },
    { chave: "abas", rotulo: "Nomes das abas", tipo: "grupo", campos: [t("simular", "Simular"), t("como", "Como funciona"), t("cartas", "Contempladas"), t("video", "Exemplo"), t("duvidas", "Dúvidas")] },
    t("pergunta", "Simulador: pergunta inicial"), t("botaoAvancar", "Simulador: botão para avançar"), t("tituloContato", "Contato: título"), t("botaoEnviar", "Contato: botão"), t("tituloPronto", "Confirmação: título"), t("textoPronto", "Confirmação: texto"), t("botaoTopo", "Botão que volta para a simulação"),
    { chave: "video", rotulo: "Aba Exemplo (antes Vídeo)", tipo: "grupo", campos: [{ chave: "exibir", rotulo: "Nesta aba mostrar", tipo: "opcao", opcoes: [["card", "Só o card do exemplo"], ["ambos", "Animação e vídeo"], ["animacao", "Só a animação"], ["video", "Só o vídeo"]] }, { chave: "formato", rotulo: "Formato do vídeo (reel do Instagram é sempre vertical)", tipo: "opcao", opcoes: [["vertical", "Vertical (stories)"], ["horizontal", "Horizontal (16:9)"]] }, t("titulo", "Título"), t("destaque", "Palavra destacada no título"), l("texto", "Texto"), { chave: "link", rotulo: "Link do YouTube ou Instagram, ou envie o arquivo", tipo: "video" }, img("capa", "Capa (só para arquivo enviado)"), { chave: "pontos", rotulo: "Pontos junto do card", tipo: "lista", item: "Ponto", campos: [t("texto", "Texto")] }] },
    { chave: "animacao", rotulo: "Animação explicativa", tipo: "grupo", campos: [{ chave: "cenas", rotulo: "Cenas", tipo: "lista", item: "Cena", fixo: true, campos: [t("titulo", "Título"), l("texto", "Texto")] }] },
    { chave: "exemplo", rotulo: "Card do exemplo", tipo: "grupo", campos: [t("titulo", "Título"), { chave: "valor", rotulo: "Valor do imóvel (R$)", tipo: "numero" }, t("botao", "Botão"), l("nota", "Aviso")] },
    { chave: "instagram", rotulo: "Botão do Instagram", tipo: "grupo", campos: [t("usuario", "@ ou endereço do perfil. Vazio esconde o botão"), t("botao", "Texto do botão"), t("link", "Outro destino (https://). Preenchido, vale no lugar do @"), img("imagem", "Imagem do botão (vazio mostra o ícone)")] },
    { chave: "recursos", rotulo: "Simulador: entrada e bilhete", tipo: "grupo", campos: [t("rotulo", "Nome da opção"), t("campo", "Texto dentro do campo da entrada"), t("analisando", "Texto enquanto analisa"), t("achou", "Aviso depois da análise"), t("achouTexto", "Complemento do aviso"), t("botao", "Botão de conversar no WhatsApp"), t("contato", "Botão de pedir contato"), t("selo", "Escrito na carta dourada")] },
    { chave: "whatsapp", rotulo: "Botão do WhatsApp", tipo: "grupo", campos: [t("link", "Outro destino (https://). Vazio usa o número do WhatsApp"), img("imagem", "Imagem do botão (vazio mostra o ícone)")] },
    { chave: "mostrar", rotulo: "Partes da página", tipo: "grupo", campos: ([["passos", "Passos"], ["comparacao", "Comparação com financiamento"], ["cartas", "Cartas contempladas"], ["instagram", "Instagram"], ["recursos", "Recursos próprios no simulador"]] as const).map(([chave, rotulo]): Campo => ({ chave, rotulo, tipo: "simnao" })) },
    t("passosTitulo", "Como funciona: título"), t("passosDestaque", "Como funciona: palavra destacada"), { chave: "passos", rotulo: "Passos", tipo: "lista", item: "Passo", campos: [t("titulo", "Título"), t("texto", "Texto")] },
    { chave: "destino", rotulo: "Fim do caminho", tipo: "grupo", campos: [t("titulo", "Título"), t("texto", "Texto")] },
    t("botaoComparar", "Botão da comparação"), t("comparaTitulo", "Comparação: título"), t("comparaTexto", "Comparação: texto"), { chave: "compara", rotulo: "Comparação: linhas", tipo: "lista", item: "Linha", campos: [t("item", "Assunto"), t("consorcio", "No consórcio"), t("financiamento", "No financiamento")] },
    t("cartasTitulo", "Cartas: título"), t("cartasDestaque", "Cartas: palavra destacada"), t("cartasMais", "Cartas: botão para a página completa"), l("cartasNota", "Cartas: aviso"),
    t("duvidasTitulo", "Dúvidas: título"), t("duvidasDestaque", "Dúvidas: palavra destacada"), t("duvidasTexto", "Dúvidas: texto"), { chave: "duvidas", rotulo: "Dúvidas", tipo: "lista", item: "Pergunta", campos: [t("pergunta", "Pergunta"), l("resposta", "Resposta")] },
  ] },
  { id: "contempladas", nome: "Textos da página de cartas", chave: "contempladas", campos: [
    t("abaTitulo", "Título da aba do navegador"), t("selo", "Etiqueta"), t("titulo", "Título"), t("destaque", "Título: palavra destacada"), l("texto", "Texto"),
    { chave: "fundo", rotulo: "Foto de fundo do topo", tipo: "grupo", campos: [img("imagem", "Foto")] },
    { chave: "administradoras", rotulo: "Logos de outras administradoras", tipo: "lista", item: "Administradora", campos: [t("nome", "Nome, como está na carta"), img("imagem", "Logo (vazio mostra o nome)")] },
    t("buscaTitulo", "Busca: título"), t("buscaBotao", "Busca: botão"),
    { chave: "vantagens", rotulo: "Faixa de vantagens", tipo: "lista", item: "Vantagem", campos: [t("titulo", "Título"), t("texto", "Texto")] },
    t("sobreTitulo", "O que é: título"), t("sobreDestaque", "O que é: palavra destacada"), l("sobreTexto", "O que é: texto"),
    { chave: "sobre", rotulo: "O que é: quadros", tipo: "lista", item: "Quadro", campos: [t("titulo", "Título"), l("texto", "Texto")] },
    t("cartasTitulo", "Cartas: título"), t("cartasDestaque", "Cartas: palavra destacada"), l("cartasTexto", "Cartas: texto"), t("botaoCarta", "Botão das cartas (vale aqui e na landing page)"), { chave: "entrada", rotulo: "Entrada nas cartas (vale aqui e na landing page)", tipo: "opcao", opcoes: [["consulta", "Sob consulta"], ["valor", "Mostrar o valor"]] }, l("nota", "Cartas: aviso"),
    t("comparaTitulo", "Comparação: título"), t("comparaDestaque", "Comparação: palavra destacada"),
    { chave: "compara", rotulo: "Comparação: linhas", tipo: "lista", item: "Linha", campos: [t("item", "Assunto"), t("carta", "Na carta contemplada"), t("financiamento", "No financiamento")] },
    t("passosTitulo", "Transferência: título"), t("passosDestaque", "Transferência: palavra destacada"), t("passosTexto", "Transferência: texto"),
    { chave: "passos", rotulo: "Etapas", tipo: "lista", item: "Etapa", campos: [t("titulo", "Título"), t("texto", "Texto")] },
    t("duvidasTitulo", "Dúvidas: título"), t("duvidasDestaque", "Dúvidas: palavra destacada"),
    { chave: "duvidas", rotulo: "Dúvidas", tipo: "lista", item: "Pergunta", campos: [t("pergunta", "Pergunta"), l("resposta", "Resposta")] },
  ] },
  { id: "privacidade", nome: "Política de privacidade", chave: "privacidade", campos: [{ chave: "", rotulo: "Partes", tipo: "lista", item: "Parte", campos: [t("titulo", "Título"), l("texto", "Texto")] }] },
];
