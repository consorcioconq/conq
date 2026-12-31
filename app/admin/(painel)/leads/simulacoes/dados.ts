import { exigirAdmin } from "@/lib/supabase-sessao";
import type { Lead } from "../../../comum";

export type Simulacao = { id: string; criado_em: string; codigo: string; dados: Record<string, string>; origem: Record<string, string> };

// As simulações geradas, cada uma com o contato de quem a enviou pelo código (quando houve).
export async function simulacoes(limite: number, codigo = "") {
  const { sb } = await exigirAdmin();
  let consulta = sb.from("simulacoes").select("*").order("criado_em", { ascending: false }).limit(limite);
  if (codigo) consulta = consulta.ilike("codigo", `%${codigo.replace(/[^a-z0-9-]/gi, "")}%`);
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);
  const linhas = data as Simulacao[];
  const codigos = linhas.map((s) => s.codigo);
  const { data: leads } = codigos.length ? await sb.from("leads").select("*").in("respostas->>Código", codigos) : { data: [] };
  const porCodigo = new Map((leads as Lead[] ?? []).map((l) => [l.respostas["Código"], l]));
  return linhas.map((s) => ({ ...s, lead: porCodigo.get(s.codigo) }));
}
