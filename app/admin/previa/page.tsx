import EdicaoNaPrevia from "@/components/EdicaoNaPrevia";
import Landing from "@/components/Landing";
import Site from "@/components/Site";
import { conteudoPadrao, normalizar } from "@/lib/content";
import { cartasDisponiveis } from "@/lib/conteudo-servidor";
import { exigirAdmin } from "@/lib/supabase-sessao";

export default async function Previa({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  const lp = (await searchParams).pagina === "lp";
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("conteudo").select("rascunho").eq("id", "site").maybeSingle();
  const c = data ? normalizar(data.rascunho) : conteudoPadrao;
  return (
    <>
      {lp ? <Landing c={c} cartas={await cartasDisponiveis()} editar /> : <Site c={c} editar />}
      <EdicaoNaPrevia />
    </>
  );
}
