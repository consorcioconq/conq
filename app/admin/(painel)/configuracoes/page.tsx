import { conteudoPadrao, normalizar } from "@/lib/content";
import { exigirAdmin } from "@/lib/supabase-sessao";
import Formulario from "./Formulario";

export default async function Configuracoes() {
  const { sb } = await exigirAdmin();
  const { data, error } = await sb.from("conteudo").select("publicado").eq("id", "site").maybeSingle();
  if (error) throw new Error(error.message);
  const { site } = data?.publicado ? normalizar(data.publicado) : conteudoPadrao;
  return (
    <>
      <h1>Configurações</h1>
      <Formulario numero={site.whatsapp} mensagem={site.whatsappMensagem} />
    </>
  );
}
