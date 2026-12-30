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
