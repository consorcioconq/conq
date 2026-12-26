// Comprime a imagem e envia direto ao Storage. Usado pelo formulário e pela prévia.
import { createClient } from "@supabase/supabase-js";
import { autorizarEnvio } from "@/app/admin/editor-acoes";
import { comprimir, tamanho } from "./comprimir";

export async function enviarImagem(arquivo: File) {
  const blob = await comprimir(arquivo);
  const permissao = await autorizarEnvio(blob.type);
  if (!permissao) throw new Error("Não foi possível autorizar o envio.");
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { error } = await sb.storage.from("midia").uploadToSignedUrl(permissao.caminho, permissao.token, blob, { contentType: blob.type });
  if (error) throw new Error("O envio falhou. Tente de novo.");
  return { url: permissao.url, resumo: `${tamanho(arquivo.size)} → ${tamanho(blob.size)} (${blob.type.split("/")[1].toUpperCase()})` };
}
