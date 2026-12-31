import { exigirAdmin } from "@/lib/supabase-sessao";
import { ROTAS, STATUS, data, planilha, type Lead } from "../../../comum";

export async function GET() {
  const { sb } = await exigirAdmin();
  const { data: linhas, error } = await sb.from("leads").select("*").order("criado_em", { ascending: false }).limit(1000);
  if (error) return new Response("Erro ao gerar a planilha.", { status: 500 });
  return planilha("leads-conq.csv", [
    ["Data", "Nome", "WhatsApp", "E-mail", "Tipo", "Nota", "Carta", "Status", "Origem", "Respostas"],
    ...(linhas as Lead[]).map((l) => [
      data(l.criado_em), l.nome, l.telefone, l.email, ROTAS[l.rota], l.nota, l.carta_max, STATUS[l.status],
      l.origem.utm_source || l.origem.referrer || "direto", Object.entries(l.respostas).map(([k, v]) => `${k}: ${v}`).join(" | "),
    ]),
  ]);
}
