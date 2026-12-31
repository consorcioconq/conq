import Link from "next/link";
import { exigirAdmin } from "@/lib/supabase-sessao";
import { mudarStatus } from "../../acoes";
import { ROTAS, STATUS, data, emOrdem, mensagemPara, type Lead } from "../../comum";

export default async function Leads({ searchParams }: { searchParams: Promise<{ status?: string; rota?: string }> }) {
  const { status, rota } = await searchParams;
  const { sb } = await exigirAdmin();
  let consulta = sb.from("leads").select("*").order("criado_em", { ascending: false }).limit(200);
  if (status && status in STATUS) consulta = consulta.eq("status", status);
  if (rota && rota in ROTAS) consulta = consulta.eq("rota", rota);
  const { data: linhas, error } = await consulta;
  if (error) throw new Error(error.message);
  const leads = linhas as Lead[];

  return (
    <>
      <h1>Leads</h1>
      <nav className="filtros">
        <Link href="/admin/leads" className={!status && !rota ? "on" : ""}>Todos</Link>
        <Link href="/admin/leads?rota=A" className={rota === "A" ? "on" : ""}>Qualificados</Link>
        <Link href="/admin/leads?rota=D" className={rota === "D" ? "on" : ""}>Não qualificados</Link>
        <Link href="/admin/leads?rota=S" className={rota === "S" ? "on" : ""}>Simulações (LP)</Link>
        <Link href="/admin/leads?rota=C" className={rota === "C" ? "on" : ""}>Cartas contempladas</Link>
        {Object.entries(STATUS).map(([k, l]) => <Link key={k} href={`/admin/leads?status=${k}`} className={status === k ? "on" : ""}>{l}</Link>)}
        <Link href="/admin/leads/simulacoes">Todas as simulações geradas</Link>
        <a href="/admin/leads/csv" download>Baixar planilha (CSV)</a>
      </nav>
      {!leads.length && <p>Nenhum lead por aqui ainda.</p>}
      {leads.map((l) => (
        <article className="lead card" key={l.id}>
          <div className="lead-topo">
            <span className={`etiqueta ${l.rota === "A" ? "a" : ""}`}>{ROTAS[l.rota]}{(l.rota === "A" || l.rota === "D") && ` · ${l.nota}`}</span>
            <b>{l.nome}</b>
            <a href={mensagemPara(l)} target="_blank" rel="noopener">Conversar no WhatsApp ({l.telefone})</a>
            {l.email && <a href={`mailto:${l.email}`}>{l.email}</a>}
            <span>{data(l.criado_em)}</span>
            <form action={mudarStatus}>
              <input type="hidden" name="id" value={l.id} />
              <select name="status" defaultValue={l.status} key={l.status} aria-label={`Status de ${l.nome}`}>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button>Salvar</button>
            </form>
          </div>
          <details>
            <summary>Ver respostas</summary>
            <dl>
              {emOrdem(l.respostas).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              {l.carta_max && <div><dt>Carta estimada</dt><dd>{Number(l.carta_max).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</dd></div>}
              {l.motivo && <div><dt>Motivo</dt><dd>{l.motivo}</dd></div>}
              {l.alertas.length > 0 && <div><dt>Alertas</dt><dd>{l.alertas.join(", ")}</dd></div>}
              {l.origem.entrada && <div><dt>Chegou pela página</dt><dd>{l.origem.entrada}</dd></div>}
              <div><dt>Origem</dt><dd>{l.origem.utm_source || l.origem.referrer || "direto"}{l.origem.utm_campaign ? ` · ${l.origem.utm_campaign}` : ""}</dd></div>
            </dl>
          </details>
        </article>
      ))}
    </>
  );
}
