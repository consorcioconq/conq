import EdicaoNaPrevia from "@/components/EdicaoNaPrevia";
import Contempladas from "@/components/Contempladas";
import Landing from "@/components/Landing";
import Site from "@/components/Site";
import { conteudoPadrao, normalizar } from "@/lib/content";
import { AvisoDemonstracao, cartasDeDemonstracao } from "@/lib/demonstracao";
import { cartasDisponiveis } from "@/lib/conteudo-servidor";
import { exigirAdmin } from "@/lib/supabase-sessao";

export default async function Previa({ searchParams }: { searchParams: Promise<{ pagina?: string; ver?: string; demo?: string }> }) {
  const { pagina, ver, demo } = await searchParams;
  const lp = pagina === "lp";
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("conteudo").select("rascunho").eq("id", "site").maybeSingle();
  const c = data ? normalizar(data.rascunho) : conteudoPadrao;
  // "demo" mostra o rascunho com as cartas de demonstração.
  const publicas = () => cartasDisponiveis(c.contempladas.entrada === "valor");
  const cartas = async () => (demo ? cartasDeDemonstracao(await publicas()) : publicas());
  const aviso = demo && <AvisoDemonstracao />;
  if (pagina === "contempladas") {
    if (ver || demo) return <><Contempladas c={c} cartas={await cartas()} />{aviso}</>;
    return <><Contempladas c={c} cartas={await publicas()} editar /><EdicaoNaPrevia /></>;
  }
  // "ver" mostra o rascunho como o visitante veria, sem as marcas de edição.
  if (lp && ver) return <><Landing c={c} cartas={await cartas()} />{aviso}</>;
  return (
    <>
      {lp ? <Landing c={c} cartas={await publicas()} editar /> : <Site c={c} editar />}
      <EdicaoNaPrevia />
    </>
  );
}
