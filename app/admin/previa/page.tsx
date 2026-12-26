import EdicaoNaPrevia from "@/components/EdicaoNaPrevia";
import Site from "@/components/Site";
import { conteudoPadrao, normalizar } from "@/lib/content";
import { exigirAdmin } from "@/lib/supabase-sessao";

export default async function Previa() {
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("conteudo").select("rascunho").eq("id", "site").maybeSingle();
  return (
    <>
      <Site c={data ? normalizar(data.rascunho) : conteudoPadrao} editar />
      <EdicaoNaPrevia />
    </>
  );
}
