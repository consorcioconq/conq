import Link from "next/link";
import { perguntas } from "@/lib/perguntas";
import { exigirAdmin } from "@/lib/supabase-sessao";
import { PERIODOS, SECOES, periodo } from "../comum";

type Item = { rotulo: string; total: number };
type Metricas = {
  visitantes: number; sessoes: number; paginas_vistas: number; segundos_medios: number; leads: number; qualificados: number;
  por_dia: Item[]; origens: Item[]; aparelhos: Item[]; paginas: Item[]; cliques: Item[]; rolagem: Item[]; secoes: Item[]; abandono: Item[]; funil: Item[];
};

function Barras({ titulo, itens, vazio = "Ainda sem dados." }: { titulo: string; itens: Item[]; vazio?: string }) {
  const maior = Math.max(1, ...itens.map((i) => i.total));
  return (
    <section className="painel card">
      <h2>{titulo}</h2>
      {itens.some((i) => i.total) ? itens.map((i) => (
        <div className="barra-linha" key={i.rotulo}>
          <span title={i.rotulo}>{i.rotulo}</span>
          <span><i style={{ display: "block", width: `${(i.total / maior) * 100}%` }} /></span>
          <b>{i.total}</b>
        </div>
      )) : <p>{vazio}</p>}
    </section>
  );
}

export default async function Metricas({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const dias = periodo((await searchParams).dias);
  const { sb } = await exigirAdmin();
  const { data, error } = await sb.rpc("painel_metricas", { dias });
  if (error) throw new Error(error.message);
  const m = data as Metricas;
  const porPagina = (await sb.rpc("painel_paginas", { dias })).data as { pagina: string; visitas: number; leads: number }[] | null;
  const NOMES: Record<string, string> = { "/": "Site", "/lp": "Landing page", "/contempladas": "Cartas contempladas" };

  const ordenar = (itens: Item[], ordem: string[], nomes: Record<string, string>) =>
    ordem.map((k) => ({ rotulo: nomes[k] ?? k, total: itens.find((i) => i.rotulo === k)?.total ?? 0 }));
  const etapas = ["inicio", ...perguntas.map((p) => p.id), "contato", "resultado"];
  const nomes = { inicio: "Abriu o diagnóstico", contato: "Formulário de contato", resultado: "Viu o resultado", ...Object.fromEntries(perguntas.map((p) => [p.id, p.rotulo])) };
  const funilLp = { "lp-inicio": "Abriu a landing page", "lp-valores": "Mexeu na simulação", "lp-resultado": "Viu o bilhete", "lp-contato": "Pediu contato", "lp-enviado": "Enviou o contato" };
  const maiorDia = Math.max(1, ...m.por_dia.map((d) => d.total));
  const numeros = [
    ["Visitantes", m.visitantes], ["Visitas", m.sessoes], ["Páginas vistas", m.paginas_vistas],
    ["Tempo médio", `${Math.floor(m.segundos_medios / 60)}m ${m.segundos_medios % 60}s`],
    ["Leads", m.leads], ["Qualificados", m.qualificados],
    ["Visita que vira lead", m.sessoes ? `${((m.leads / m.sessoes) * 100).toFixed(1)}%` : "0%"],
  ];

  return (
    <>
      <h1>Métricas</h1>
      <nav className="filtros">
        {PERIODOS.map((d) => <Link key={d} href={`/admin?dias=${d}`} className={d === dias ? "on" : ""}>{d === 1 ? "24 horas" : `${d} dias`}</Link>)}
      </nav>
      <div className="numeros">{numeros.map(([r, v]) => <div className="card" key={r}><small>{r}</small><strong>{v}</strong></div>)}</div>
      <div className="grade">
        {porPagina && (
          <section className="painel card larga">
            <h2>Qual página rende mais</h2>
            <table className="comparar">
              <thead><tr><th>Página de entrada</th><th>Visitas</th><th>Leads</th><th>Conversão</th></tr></thead>
              <tbody>{porPagina.map((x) => <tr key={x.pagina}><td>{NOMES[x.pagina] ?? x.pagina}</td><td>{x.visitas}</td><td>{x.leads}</td><td>{x.visitas ? `${((x.leads / x.visitas) * 100).toFixed(1)}%` : "-"}</td></tr>)}</tbody>
            </table>
            <p>A visita e o lead contam para a página por onde a pessoa chegou.</p>
          </section>
        )}
        <section className="painel card larga">
          <h2>Visitas por dia</h2>
          {m.por_dia.length ? <div className="dias">{m.por_dia.map((d) => <i key={d.rotulo} style={{ height: `${(d.total / maiorDia) * 100}%` }} title={`${d.rotulo.split("-").reverse().join("/")}: ${d.total}`} />)}</div> : <p>Ainda sem dados.</p>}
        </section>
        <Barras titulo="De onde vêm" itens={m.origens} />
        <Barras titulo="Aparelho" itens={m.aparelhos} />
        <Barras titulo="Funil do diagnóstico" itens={m.funil.length ? ordenar(m.funil, etapas, nomes) : []} />
        <Barras titulo="Funil da landing page" itens={m.funil.some((i) => i.rotulo in funilLp) ? ordenar(m.funil, Object.keys(funilLp), funilLp) : []} />
        <Barras titulo="Partes mais clicadas" itens={m.cliques} />
        <Barras titulo="Até onde rolam a home" itens={m.rolagem} />
        <Barras titulo="Visitas que chegaram a cada seção" itens={m.secoes.length ? ordenar(m.secoes, Object.keys(SECOES), SECOES) : []} />
        <Barras titulo="Onde estavam ao sair da home" itens={m.abandono.map((i) => ({ rotulo: SECOES[i.rotulo] ?? i.rotulo, total: i.total }))} />
        <Barras titulo="Páginas" itens={m.paginas} />
      </div>
    </>
  );
}
