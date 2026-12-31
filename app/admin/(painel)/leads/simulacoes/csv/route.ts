import { data, planilha } from "../../../../comum";
import { simulacoes } from "../dados";

const COLUNAS = ["Objetivo", "Simulou por", "Valor do bem", "Entrada", "Carta de crédito", "Prazo", "Parcela até a contemplação", "Parcela depois"];

export async function GET() {
  const linhas = await simulacoes(1000);
  return planilha("simulacoes-conq.csv", [
    ["Data", "Código", "Nome", "WhatsApp", ...COLUNAS, "Página", "Origem"],
    ...linhas.map((s) => [
      data(s.criado_em), s.codigo, s.lead?.nome, s.lead?.telefone, ...COLUNAS.map((c) => s.dados[c]),
      s.origem.entrada, s.origem.utm_source || s.origem.referrer || "direto",
    ]),
  ]);
}
