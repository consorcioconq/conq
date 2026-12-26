"use server";
import { revalidatePath } from "next/cache";
import { normalizar, type Conteudo } from "@/lib/content";
import { banco } from "@/lib/supabase-servidor";
import { exigirAdmin } from "@/lib/supabase-sessao";

export async function salvarRascunho(dados: Conteudo) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("conteudo").upsert({ id: "site", rascunho: normalizar(dados), atualizado_em: new Date().toISOString() });
  return error ? error.message : null;
}

export async function publicar(dados: Conteudo) {
  const { sb } = await exigirAdmin();
  const limpo = normalizar(dados);
  const { error } = await sb.from("conteudo").upsert({ id: "site", rascunho: limpo, publicado: limpo, atualizado_em: new Date().toISOString() });
  if (error) return error.message;
  const versao = await sb.from("conteudo_versoes").insert({ conteudo_id: "site", dados: limpo });
  if (versao.error) console.error("Falha ao guardar versão:", versao.error.message);
  revalidatePath("/", "layout");
  return null;
}

export async function buscarVersao(id: number) {
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("conteudo_versoes").select("dados").eq("id", id).maybeSingle();
  return data ? normalizar(data.dados) : null;
}

// Autorização de envio de uma única imagem; o arquivo vai direto do navegador para o Storage.
export async function autorizarEnvio(tipo: string) {
  await exigirAdmin();
  const extensao = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" }[tipo];
  if (!extensao) return null;
  const { data, error } = await banco().storage.from("midia").createSignedUploadUrl(`${crypto.randomUUID()}.${extensao}`);
  if (error) return null;
  return { caminho: data.path, token: data.token, url: banco().storage.from("midia").getPublicUrl(data.path).data.publicUrl };
}
