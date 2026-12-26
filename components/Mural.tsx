import { conteudoPadrao } from "@/lib/content";

export type Fala = { texto: string; nome: string; detalhe: string; estrelas: number; n: number };

// Enquanto o texto for o de fábrica, o card se identifica como exemplo.
const EXEMPLOS = new Set(conteudoPadrao.depoimentos.textos.map((t) => t.texto));

type Marca = (chave: string) => { "data-ed"?: string; "data-est"?: string };
type Props = { falas: Fala[]; editar?: boolean; ed: Marca; est: Marca };

// Depoimentos em colunas que rolam sozinhas. Com poucos, vira uma grade parada.
export default function Mural({ falas, editar, ed, est }: Props) {
  const cartao = (f: Fala, chave: string, copia = false) => {
    const estrelas = Math.min(5, Math.max(0, Math.round(f.estrelas)));
    return (
      <article key={chave} className="card fala" {...est("cartao:depoimentos.textos")} aria-hidden={copia || undefined}>
        {estrelas > 0 && <span className="estrelas" role="img" aria-label={`${estrelas} de 5 estrelas`}>{"★".repeat(estrelas)}</span>}
        {EXEMPLOS.has(f.texto) && <span className="exemplo">Exemplo</span>}
        <p {...ed(`depoimentos.textos.${f.n}.texto`)}>{f.texto}</p>
        <b {...ed(`depoimentos.textos.${f.n}.nome`)}>{f.nome}</b>
        <small {...ed(`depoimentos.textos.${f.n}.detalhe`)}>{f.detalhe}</small>
      </article>
    );
  };

  if (falas.length < 6) return <div className="falas">{falas.map((f) => cartao(f, `${f.n}`))}</div>;

  const coluna = (itens: Fala[], chave: string, segundos: number) => {
    // Na prévia cada card aparece uma vez. No site, a lista se repete para a volta não ter emenda.
    let volta = itens;
    while (!editar && volta.length < 4) volta = [...volta, ...itens];
    return (
      <div className={`coluna ${chave}`} key={chave}>
        <div className="trilho" style={{ animationDuration: `${volta.length * segundos}s` }}>
          {volta.map((f, i) => cartao(f, `a${i}`, i >= itens.length))}
          {!editar && volta.map((f, i) => cartao(f, `b${i}`, true))}
        </div>
      </div>
    );
  };

  return (
    <div className="mural">
      {[9, 12, 10].map((segundos, c) => coluna(falas.filter((_, i) => i % 3 === c), `larga c${c}`, segundos))}
      {!editar && coluna(falas, "estreita", 8)}
    </div>
  );
}
