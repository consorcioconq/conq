import type { Conteudo } from "./content";
import { calcular } from "./simulacao";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// Refaz a conta com as regras publicadas: do visitante só se aceitam as escolhas.
// Devolve os itens da simulação por extenso, ou null se as escolhas não valem.
export function detalhar(s: Record<string, unknown>, simulador: Conteudo["simulador"]) {
  const tipo = s.tipo === "carro" ? "carro" : "imovel";
  const modo = s.modo === "parcela" ? "parcela" : "bem";
  const faixa = simulador[tipo];
  const dentro = (v: unknown, min: number, max: number) => (typeof v === "number" && v >= min && v <= max ? v : null);
  const valor = modo === "bem" ? dentro(s.valor, faixa.bemMin, faixa.bemMax) : dentro(s.valor, faixa.parcelaMin, faixa.parcelaMax);
  const prazo = dentro(s.prazo, Math.max(1, faixa.prazoMin), Math.max(1, faixa.prazoMax));
  if (valor === null || prazo === null) return null;
  // Recursos próprios servem de entrada: pelo valor do bem, a carta é o que falta.
  const entrada = typeof s.recursos === "number" && s.recursos >= 1000 && s.recursos < 1e8 && (modo === "parcela" || s.recursos < valor) ? s.recursos : 0;
  const r = calcular(simulador.taxaAdm, simulador.parcelaReduzida, modo, modo === "bem" ? valor - entrada : valor, prazo);
  const itens: Record<string, string> = {
    Objetivo: tipo === "carro" ? "Carro" : "Imóvel",
    "Simulou por": modo === "bem" ? "Valor do bem" : "Parcela",
    ...(modo === "bem" ? { "Valor do bem": brl(valor) } : {}),
    ...(entrada ? { Entrada: brl(entrada) } : {}),
    "Carta de crédito": brl(r.carta),
    Prazo: `${prazo} meses`,
    "Parcela até a contemplação": brl(r.reduzida),
    "Parcela depois": brl(r.cheia),
  };
  return { itens, carta: Math.round(r.carta) };
}
