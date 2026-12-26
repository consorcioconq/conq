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

// Autorização de envio de um único arquivo, que vai direto do navegador para o Storage.
const TIPOS: Record<string, [string, string]> = { "image/webp": ["midia", "webp"], "image/jpeg": ["midia", "jpg"], "image/png": ["midia", "png"], "video/mp4": ["videos", "mp4"], "video/webm": ["videos", "webm"] };

export async function autorizarEnvio(tipo: string) {
  await exigirAdmin();
  if (!Object.hasOwn(TIPOS, tipo)) return null;
  const [balde, extensao] = TIPOS[tipo];
  const arquivos = banco().storage.from(balde);
  const { data, error } = await arquivos.createSignedUploadUrl(`${crypto.randomUUID()}.${extensao}`);
  if (error) return null;
  return { balde, caminho: data.path, token: data.token, url: arquivos.getPublicUrl(data.path).data.publicUrl };
}
