import Link from "next/link";
import { data, emOrdem, mensagemPara } from "../../../comum";
import { simulacoes } from "./dados";

export default async function Simulacoes({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const { codigo = "" } = await searchParams;
  const linhas = await simulacoes(200, codigo);
  return (
    <>
      <h1>Simulações geradas</h1>
      <p>Toda simulação feita na landing page. Quem chama no WhatsApp leva o código na mensagem: procure por ele aqui.</p>
      <nav className="filtros">
        <Link href="/admin/leads">‹ Voltar aos leads</Link>
        <form action="/admin/leads/simulacoes">
          <input name="codigo" defaultValue={codigo} placeholder="Código, ex.: CQ-7K3MP" aria-label="Procurar pelo código" />
          <button>Procurar</button>
        </form>
        <a href="/admin/leads/simulacoes/csv" download>Baixar planilha (CSV)</a>
      </nav>
      {!linhas.length && <p>{codigo ? "Nenhuma simulação com esse código." : "Nenhuma simulação por aqui ainda."}</p>}
      {linhas.map((s) => (
        <article className="lead card" key={s.id}>
          <div className="lead-topo">
            <span className={`etiqueta ${s.lead ? "a" : ""}`}>{s.lead ? "Deixou contato" : "Sem contato"}</span>
            <b>{s.codigo}</b>
            {s.lead && <a href={mensagemPara(s.lead)} target="_blank" rel="noopener">WhatsApp de {s.lead.nome}</a>}
            <span>{s.dados.Objetivo} · carta de {s.dados["Carta de crédito"]}{s.dados.Entrada ? ` · entrada de ${s.dados.Entrada}` : ""}</span>
            <span>{data(s.criado_em)}</span>
          </div>
          <details>
            <summary>Ver a simulação</summary>
            <dl>
              {emOrdem(s.dados).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              <div><dt>Origem</dt><dd>{s.origem.utm_source || s.origem.referrer || "direto"}{s.origem.utm_campaign ? ` · ${s.origem.utm_campaign}` : ""}</dd></div>
            </dl>
          </details>
        </article>
      ))}
    </>
  );
}
