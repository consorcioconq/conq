import Editor from "@/components/Editor";
import { conteudoPadrao, normalizar } from "@/lib/content";
import { exigirAdmin } from "@/lib/supabase-sessao";
import { data } from "../../comum";

export default async function PaginaEditor({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  const { pagina } = await searchParams;
  const qual = pagina === "lp" || pagina === "contempladas" ? pagina : "site";
  const { sb } = await exigirAdmin();
  const [atual, versoes] = await Promise.all([
    sb.from("conteudo").select("rascunho, publicado").eq("id", "site").maybeSingle(),
    sb.from("conteudo_versoes").select("id, criado_em").order("criado_em", { ascending: false }).limit(10),
  ]);
  if (atual.error) throw new Error(atual.error.message);
  const rascunho = atual.data ? normalizar(atual.data.rascunho) : conteudoPadrao;
  const publicado = atual.data?.publicado ? normalizar(atual.data.publicado) : conteudoPadrao;
  return (
    <Editor
      key={qual}
      paginaInicial={qual}
      inicial={rascunho}
      temRascunho={JSON.stringify(rascunho) !== JSON.stringify(publicado)}
      versoes={(versoes.data ?? []).map((v) => ({ id: v.id, data: data(v.criado_em) }))}
    />
  );
}
