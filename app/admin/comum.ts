export const STATUS: Record<string, string> = { novo: "Novo", em_contato: "Em contato", agendado: "Agendado", ganho: "Venda", perdido: "Perdido" };
export const SECOES: Record<string, string> = {
  topo: "Topo", consorcio: "Frase de impacto", consultoria: "Consultoria", lances: "Lances", "sem-papel": "Sem papel", patrimonio: "Patrimônio",
  atendimento: "Consultoria digital", depoimentos: "Depoimentos", objetivos: "Objetivos e simulador", "a-conq": "A CONQ", faq: "FAQ", chamada: "Chamada final",
};
export const ROTAS = { A: "Qualificado", D: "Não qualificado", S: "Simulação (LP)", C: "Carta contemplada" };
export const PERIODOS = [1, 7, 30, 90];
export const periodo = (v?: string) => (PERIODOS.includes(Number(v)) ? Number(v) : 30);
export const data = (iso: string) => new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });

export type Lead = {
  id: string; criado_em: string; nome: string; email: string; telefone: string; rota: "A" | "D" | "S" | "C"; nota: number; motivo: string | null;
  alertas: string[]; carta_max: number | null; respostas: Record<string, string>; origem: Record<string, string>; status: string;
};

// O banco não guarda a ordem dos itens: esta é a de leitura.
const ORDEM = ["Código", "Carta", "Objetivo", "Simulou por", "Valor do bem", "Entrada", "Recursos próprios", "Crédito", "Carta de crédito", "Administradora", "Parcelas", "Prazo", "Parcela até a contemplação", "Parcela depois"];
const posicao = (k: string) => (ORDEM.indexOf(k) + 1 || ORDEM.length + 1);
export const emOrdem = (itens: Record<string, string>) => Object.entries(itens).sort(([a], [b]) => posicao(a) - posicao(b));

// Conversa já escrita para chamar o lead, com o que ele informou no site.
export function mensagemPara(l: Lead) {
  const itens = l.rota === "S" || l.rota === "C" ? emOrdem(l.respostas).map(([k, v]) => `• ${k}: ${v}`) : [];
  const texto = [
    `Olá, ${l.nome.split(" ")[0]}! Aqui é da CONQ.`,
    ...(itens.length ? [l.rota === "C" ? "Recebemos o seu interesse nesta carta:" : "Recebemos a sua simulação:", ...itens] : ["Recebemos o seu contato pelo site."]),
    "Posso te ajudar?",
  ].join("\n");
  return `https://wa.me/${l.telefone}?text=${encodeURIComponent(texto)}`;
}

// Aspas e prefixo contra fórmulas: o conteúdo vem de visitantes e abre no Excel.
const celula = (v: unknown) => {
  const t = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`;
};
export const planilha = (nome: string, tabela: unknown[][]) =>
  new Response("\uFEFF" + tabela.map((l) => l.map(celula).join(";")).join("\r\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${nome}"` },
  });
