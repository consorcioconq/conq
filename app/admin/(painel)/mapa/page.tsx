import Link from "next/link";
import MapaCalor from "@/components/MapaCalor";
import { exigirAdmin } from "@/lib/supabase-sessao";
import { PERIODOS, periodo } from "../../comum";

const PAGINAS: Record<string, string> = { "/": "Home", "/lp": "Landing page", "/diagnostico": "Diagnóstico" };

export default async function Mapa({ searchParams }: { searchParams: Promise<{ pagina?: string; aparelho?: string; dias?: string }> }) {
  const q = await searchParams;
  const pagina = q.pagina && q.pagina in PAGINAS ? q.pagina : "/";
  const aparelho = q.aparelho === "celular" ? "celular" : "computador";
  const dias = periodo(q.dias);
  const { sb } = await exigirAdmin();
  const { data, error } = await sb.rpc("mapa_calor", { p_pagina: pagina, p_aparelho: aparelho, dias });
  if (error) throw new Error(error.message);
  const pontos = data as [number, number, number][];
  const para = (m: Record<string, string | number>) => `/admin/mapa?${new URLSearchParams({ pagina, aparelho, dias: String(dias), ...m } as Record<string, string>)}`;

  return (
    <>
      <h1>Mapa de calor</h1>
      <nav className="filtros">
        {Object.entries(PAGINAS).map(([k, l]) => <Link key={k} href={para({ pagina: k })} className={k === pagina ? "on" : ""}>{l}</Link>)}
        <span>·</span>
        {["computador", "celular"].map((a) => <Link key={a} href={para({ aparelho: a })} className={a === aparelho ? "on" : ""}>{a}</Link>)}
        <span>·</span>
        {PERIODOS.map((d) => <Link key={d} href={para({ dias: String(d) })} className={d === dias ? "on" : ""}>{d === 1 ? "24 horas" : `${d} dias`}</Link>)}
      </nav>
      <p>{pontos.reduce((s, p) => s + p[2], 0)} cliques no período.</p>
      <MapaCalor key={`${pagina}-${aparelho}`} pagina={pagina} largura={aparelho === "celular" ? 390 : 1280} pontos={pontos} />
    </>
  );
}
