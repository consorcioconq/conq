import "server-only";
import type { Carta } from "./cartas";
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

// Só as disponíveis aparecem para o visitante. Sem banco ou sem tabela, a aba não aparece.
// Sem `comEntrada`, o valor da entrada nem sai do servidor: o visitante vê "Sob consulta".
export async function cartasDisponiveis(comEntrada = false): Promise<Carta[]> {
  try {
    const { data } = await banco().from("cartas").select("id, tipo, codigo, credito, entrada, parcelas, parcela, administradora, status").eq("status", "disponivel").order("credito").limit(500);
    return ((data ?? []) as Carta[]).map((c) => (comEntrada ? c : { ...c, entrada: null }));
  } catch {
    return [];
  }
}
