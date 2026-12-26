// Estilos escolhidos no editor. A chave é "tipo:caminho" do elemento; só valores desta lista viram CSS.
export type Estilo = Record<string, string | number>;
export type Estilos = Record<string, Estilo>;
export type Tipo = "texto" | "botao" | "cartao" | "foto" | "secao";

export type Controle =
  | { prop: string; rotulo: string; tipo: "cor" }
  | { prop: string; rotulo: string; tipo: "numero"; min: number; max: number }
  | { prop: string; rotulo: string; tipo: "opcao"; opcoes: [string, string][] }
  | { prop: string; rotulo: string; tipo: "marca" };

const cor = (prop: string, rotulo: string): Controle => ({ prop, rotulo, tipo: "cor" });
const numero = (prop: string, rotulo: string, min: number, max: number): Controle => ({ prop, rotulo, tipo: "numero", min, max });
const opcao = (prop: string, rotulo: string, opcoes: [string, string][]): Controle => ({ prop, rotulo, tipo: "opcao", opcoes });
const marca = (prop: string, rotulo: string): Controle => ({ prop, rotulo, tipo: "marca" });

export const FONTES: [string, string][] = [["rubik", "Rubik"], ["poppins", "Poppins"], ["montserrat", "Montserrat"], ["oswald", "Oswald"], ["playfair", "Playfair Display"], ["lora", "Lora"], ["dancing", "Dancing Script"]];
const SOMBRAS: Record<string, string> = { nenhuma: "none", suave: "0 10px 30px rgb(0 0 0 / .08)", media: "0 16px 40px rgb(0 0 0 / .16)", forte: "0 26px 60px rgb(0 0 0 / .3)" };

const fonte = opcao("fonte", "Fonte", FONTES);
const tamanho = numero("tamanho", "Tamanho (px)", 8, 120);
const peso = opcao("peso", "Espessura da letra", [["300", "Fina"], ["400", "Normal"], ["500", "Média"], ["600", "Seminegrito"], ["700", "Negrito"], ["800", "Extra"]]);
const borda = [cor("borda", "Cor da borda"), numero("espessura", "Borda (px)", 0, 12), numero("raio", "Cantos (px)", 0, 80)];
const sombra = opcao("sombra", "Sombra", [["nenhuma", "Sem sombra"], ["suave", "Suave"], ["media", "Média"], ["forte", "Forte"]]);
const entrada = opcao("entrada", "Animação ao aparecer", [["nenhuma", "Sem animação"], ["subir", "Subir"], ["aparecer", "Só aparecer"], ["esquerda", "Vir da esquerda"], ["direita", "Vir da direita"], ["zoom", "Aproximar"]]);

export const CONTROLES: Record<Tipo, Controle[]> = {
  texto: [cor("cor", "Cor"), fonte, tamanho, peso, opcao("alinhar", "Alinhamento", [["left", "Esquerda"], ["center", "Centro"], ["right", "Direita"]]), marca("italico", "Itálico"), marca("sublinhado", "Sublinhado"), marca("maiusculas", "Maiúsculas"), opcao("hover", "Ao passar o mouse", [["nenhum", "Parado"], ["subir", "Subir"], ["crescer", "Crescer"]]), cor("corHover", "Cor no mouse")],
  botao: [cor("fundo", "Cor do botão"), cor("cor", "Cor do texto"), ...borda, fonte, tamanho, peso, sombra, opcao("hover", "Ao passar o mouse", [["nenhum", "Parado"], ["subir", "Subir"], ["crescer", "Crescer"]]), cor("fundoHover", "Cor do botão no mouse"), cor("corHover", "Cor do texto no mouse")],
  cartao: [cor("fundo", "Cor do card"), cor("cor", "Cor do texto"), ...borda, sombra, opcao("hover", "Ao passar o mouse", [["nenhum", "Parado"], ["subir", "Subir"], ["crescer", "Crescer"], ["sombra", "Ganhar sombra"]]), entrada],
  foto: [numero("raio", "Cantos (px)", 0, 200), sombra, opcao("hover", "Ao passar o mouse", [["nenhum", "Parada"], ["crescer", "Crescer"], ["subir", "Subir"]]), entrada],
  secao: [cor("fundo", "Cor de fundo"), cor("cor", "Cor do texto"), numero("espaco", "Espaço acima e abaixo (px)", 0, 240)],
};

const HEX = /^#[0-9a-f]{6}$/i;
const CHAVE = /^(texto|botao|cartao|foto|secao):[a-zA-Z0-9.#_-]{1,80}$/;
export const tipoDe = (chave: string) => chave.split(":")[0] as Tipo;

function valido(c: Controle, v: unknown) {
  if (c.tipo === "cor") return typeof v === "string" && HEX.test(v);
  if (c.tipo === "numero") return typeof v === "number" && v >= c.min && v <= c.max;
  if (c.tipo === "marca") return v === "sim";
  return c.opcoes.some(([k]) => k === v);
}

export function limparEstilos(dado: unknown): Estilos {
  if (typeof dado !== "object" || !dado) return {};
  const saida: Estilos = {};
  for (const [chave, estilo] of Object.entries(dado).slice(0, 400)) {
    if (!CHAVE.test(chave) || typeof estilo !== "object" || !estilo) continue;
    const limpo = CONTROLES[tipoDe(chave)].flatMap((c) => {
      const v = (estilo as Estilo)[c.prop];
      return valido(c, v) ? [[c.prop, v] as const] : [];
    });
    if (limpo.length) saida[chave] = Object.fromEntries(limpo);
  }
  return saida;
}

const HOVER: Record<string, string> = { subir: "transform:translateY(-6px)!important", crescer: "transform:scale(1.05)!important", nenhum: "transform:none!important", sombra: `box-shadow:${SOMBRAS.forte}!important` };

export function gerarCSS(estilos: Estilos) {
  return Object.entries(limparEstilos(estilos)).map(([chave, e]) => {
    const alvo = `[data-est="${chave}"][data-est][data-est]`;
    const d: string[] = [];
    const por = (prop: string, valor: string) => d.push(`${prop}:${valor}!important`);
    if (e.cor) por("color", `${e.cor}`);
    if (e.fundo) por("background", `${e.fundo}`);
    if (e.fonte) por("font-family", `var(--f-${e.fonte}),sans-serif`);
    // Letras grandes encolhem em telas estreitas.
    if (e.tamanho) por("font-size", Number(e.tamanho) > 20 ? `min(${e.tamanho}px,max(20px,${(Number(e.tamanho) / 7).toFixed(2)}vw))` : `${e.tamanho}px`);
    if (e.peso) por("font-weight", `${e.peso}`);
    if (e.alinhar) por("text-align", `${e.alinhar}`);
    if (e.italico) por("font-style", "italic");
    if (e.sublinhado) por("text-decoration", "underline");
    if (e.maiusculas) por("text-transform", "uppercase");
    if (e.borda || e.espessura !== undefined) por("border", `${e.espessura ?? 2}px solid ${e.borda ?? "currentColor"}`);
    if (e.raio !== undefined) por("border-radius", `${e.raio}px`);
    if (e.sombra) por("box-shadow", SOMBRAS[`${e.sombra}`]);
    if (e.espaco !== undefined) { por("padding-top", `${e.espaco}px`); por("padding-bottom", `${e.espaco}px`); }
    if (e.entrada) d.push(`--entrada:${e.entrada}`);

    let css = d.length ? `${alvo}{${d.join(";")}}` : "";
    // Parágrafos e títulos têm cor própria; a cor do card ou da seção vale para eles também.
    if (e.cor && /^(cartao|secao):/.test(chave)) css += `${alvo} :is(h1,h2,h3,p,small,b,li,dt,dd,label){color:${e.cor}!important}`;
    const h = [e.hover && HOVER[`${e.hover}`], e.fundoHover && `background:${e.fundoHover}!important`, e.corHover && `color:${e.corHover}!important`].filter(Boolean);
    if (e.hover || e.fundoHover || e.corHover) css += `[data-est="${chave}"]{transition:transform .3s,box-shadow .3s,background-color .2s,color .2s}`;
    // Trecho solto no meio de uma frase só se move como bloco.
    if (/^texto:/.test(chave) && (e.hover === "subir" || e.hover === "crescer")) css += `ed-t${alvo}{display:inline-block}`;
    if (h.length) css += `@media (hover:hover){${alvo}:hover{${h.join(";")}}}`;
    return css;
  }).join("");
}

export const temaCSS = (t: { marca: string; texto: string; fundo: string; escuro: string }) => `:root{--red:${t.marca};--ink:${t.texto};--bg:${t.fundo};--night:${t.escuro}}`;

// Marcas no HTML: na prévia, em tudo; no site, só no que recebeu estilo.
export function marcas(estilos: Estilos, editar: boolean) {
  const est = (chave: string): { "data-est"?: string } => (editar || estilos[chave] ? { "data-est": chave } : {});
  const ed = (caminho: string): { "data-ed"?: string; "data-est"?: string } => ({ ...(editar ? { "data-ed": caminho } : {}), ...est(`texto:${caminho}`) });
  return { est, ed };
}
