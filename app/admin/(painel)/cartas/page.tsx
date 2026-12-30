import Link from "next/link";
import { reais, SITUACOES, TIPOS, type Carta } from "@/lib/cartas";
import { exigirAdmin } from "@/lib/supabase-sessao";
import { excluir, mudarSituacao } from "./acoes";
import FormCarta from "./FormCarta";
import Formularios from "./Formularios";

export default async function PaginaCartas({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const { sb } = await exigirAdmin();
  let consulta = sb.from("cartas").select("*").order("criado_em", { ascending: false }).limit(1000);
  if (status && status in SITUACOES) consulta = consulta.eq("status", status);
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);
  const cartas = data as Carta[];

  return (
    <>
      <h1>Cartas contempladas</h1>
      <p>Só as cartas disponíveis aparecem na landing page. Sem nenhuma, a aba fica escondida.</p>
      <Formularios />
      <nav className="filtros">
        <Link href="/admin/cartas" className={!status ? "on" : ""}>Todas</Link>
        {Object.entries(SITUACOES).map(([k, l]) => <Link key={k} href={`/admin/cartas?status=${k}`} className={status === k ? "on" : ""}>{l}</Link>)}
      </nav>
      {!cartas.length && <p>Nenhuma carta por aqui ainda.</p>}
      {cartas.map((c) => (
        <article className="lead card" key={c.id} id={`c-${c.id}`}>
          <div className="lead-topo">
            <span className={`etiqueta ${c.status === "disponivel" ? "a" : ""}`}>{SITUACOES[c.status]}</span>
            <b>{TIPOS[c.tipo]} · {reais(Number(c.credito))}</b>
            <span>Entrada: {c.entrada === null ? "sob consulta" : reais(Number(c.entrada))}</span>
            <span>{c.parcelas}x {reais(Number(c.parcela))}</span>
            <span>{[c.administradora, c.codigo && `Cód. ${c.codigo}`].filter(Boolean).join(" · ")}</span>
            <form action={mudarSituacao}>
              <input type="hidden" name="id" value={c.id} />
              <select name="status" defaultValue={c.status} key={c.status} aria-label="Situação da carta">
                {Object.entries(SITUACOES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button>Salvar</button>
            </form>
          </div>
          <details>
            <summary>Editar</summary>
            <FormCarta key={JSON.stringify(c)} carta={c} />
          </details>
          {/* Excluir pede dois cliques. */}
          <details>
            <summary>Excluir</summary>
            <form action={excluir}><input type="hidden" name="id" value={c.id} /><button className="cartas-excluir">Excluir de vez esta carta</button></form>
          </details>
        </article>
      ))}
    </>
  );
}
