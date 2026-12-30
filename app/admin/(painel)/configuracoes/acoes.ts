"use server";
import { revalidatePath } from "next/cache";
import { conteudoPadrao, normalizar, type Conteudo } from "@/lib/content";
import { exigirAdmin } from "@/lib/supabase-sessao";

export type Resposta = { ok?: string; erro?: string };

// Grava só o WhatsApp, no que está no ar e no rascunho: o resto do rascunho não é publicado junto.
export async function salvarWhatsApp(_: Resposta, form: FormData): Promise<Resposta> {
  const { sb } = await exigirAdmin();
  const whatsapp = String(form.get("whatsapp") ?? "").trim().slice(0, 30);
  const whatsappMensagem = String(form.get("mensagem") ?? "").trim().slice(0, 300);
  const digitos = whatsapp.replace(/\D/g, "").length;
  if (whatsapp && (digitos < 10 || digitos > 13)) return { erro: "Confira o número: DDD e telefone." };

  const { data, error } = await sb.from("conteudo").select("rascunho, publicado").eq("id", "site").maybeSingle();
  if (error) return { erro: "Não foi possível salvar. Tente de novo." };
  const com = (c: Conteudo) => ({ ...c, site: { ...c.site, whatsapp, whatsappMensagem } });
  const falha = (await sb.from("conteudo").upsert({
    id: "site",
    rascunho: com(data ? normalizar(data.rascunho) : conteudoPadrao),
    publicado: com(data?.publicado ? normalizar(data.publicado) : conteudoPadrao),
    atualizado_em: new Date().toISOString(),
  })).error;
  if (falha) return { erro: "Não foi possível salvar. Tente de novo." };
  revalidatePath("/", "layout");
  return { ok: whatsapp ? "Salvo. Os botões de WhatsApp já usam esse número." : "Salvo. Sem número, os botões de WhatsApp ficam escondidos." };
}
