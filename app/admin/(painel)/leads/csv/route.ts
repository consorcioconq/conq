import { exigirAdmin } from "@/lib/supabase-sessao";
import { STATUS, data, type Lead } from "../../../comum";

// Aspas e prefixo contra fórmulas: o conteúdo vem de visitantes e abre no Excel.
const celula = (v: unknown) => {
  const t = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`;
};

export async function GET() {
  const { sb } = await exigirAdmin();
  const { data: linhas, error } = await sb.from("leads").select("*").order("criado_em", { ascending: false }).limit(1000);
  if (error) return new Response("Erro ao gerar a planilha.", { status: 500 });
  const tabela = [
    ["Data", "Nome", "WhatsApp", "E-mail", "Qualificado", "Nota", "Carta", "Status", "Origem", "Respostas"],
    ...(linhas as Lead[]).map((l) => [
      data(l.criado_em), l.nome, l.telefone, l.email, l.rota === "A" ? "Sim" : "Não", l.nota, l.carta_max, STATUS[l.status],
      l.origem.utm_source || l.origem.referrer || "direto", Object.entries(l.respostas).map(([k, v]) => `${k}: ${v}`).join(" | "),
    ]),
  ];
  return new Response("﻿" + tabela.map((l) => l.map(celula).join(";")).join("\r\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="leads-conq.csv"' },
  });
}
