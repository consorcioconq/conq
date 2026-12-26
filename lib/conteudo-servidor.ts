import "server-only";
import { conteudoPadrao, normalizar } from "./content";
import { banco } from "./supabase-servidor";

// Conteúdo publicado. Sem publicação (ou sem banco) vale o original.
export async function publicado() {
  try {
    const { data } = await banco().from("conteudo").select("publicado").eq("id", "site").maybeSingle();
    return data?.publicado ? normalizar(data.publicado) : conteudoPadrao;
  } catch {
    return conteudoPadrao;
  }
}
