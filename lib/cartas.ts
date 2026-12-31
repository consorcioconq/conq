export type Carta = {
  id: string; tipo: "imovel" | "carro"; codigo: string; credito: number; entrada: number | null;
  parcelas: number; parcela: number; administradora: string; status: keyof typeof SITUACOES;
};
export type NovaCarta = Omit<Carta, "id" | "status">;
export const SITUACOES = { disponivel: "Disponível", reservada: "Reservada", vendida: "Vendida" };
export const TIPOS = { imovel: "Imóvel", carro: "Veículo" };

export const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: Number.isInteger(v) ? 0 : 2 });

// Aceita "R$ 1.549.938,50", "555000" ou "2.319".
export function numero(texto: string) {
  let t = texto.replace(/[^\d.,]/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

// Uma carta a partir de: tipo, crédito, entrada, parcelas, valor da parcela, administradora, código.
export function lerCarta(campos: string[]): NovaCarta | null {
  const [tipo = "", credito = "", entrada = "", parcelas = "", parcela = "", administradora = "", codigo = ""] = campos.map((c) => c.trim());
  const t = /^im/i.test(tipo) ? "imovel" : /^(car|ve|ve[ií]|aut)/i.test(tipo) ? "carro" : null;
  const c = numero(credito);
  const n = numero(parcelas.replace(/x.*$/i, ""));
  const p = numero(parcela);
  if (!t || !c || !n || !Number.isInteger(n) || !p) return null;
  return { tipo: t, credito: c, entrada: numero(entrada), parcelas: n, parcela: p, administradora: administradora.slice(0, 60), codigo: codigo.slice(0, 40) };
}

// Mensagem que o interessado numa carta já encontra escrita no WhatsApp.
export const mensagemDaCarta = (c: Carta) =>
  `Olá! Tenho interesse na carta contemplada: ${TIPOS[c.tipo].toLowerCase()}, crédito de ${reais(c.credito)}, ${c.entrada === null ? "entrada sob consulta" : `entrada de ${reais(c.entrada)}`}, ${c.parcelas}x de ${reais(c.parcela)}${c.codigo ? `, cód. ${c.codigo}` : ""}.`;
