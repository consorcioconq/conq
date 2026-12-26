import "server-only";
import type { Conteudo } from "./content";
import type { Respostas } from "./perguntas";

// PROVISÓRIO: confirmar pontos, corte e regras com o cliente.
const CORTE = 65;
const PONTOS: Record<string, number> = {
  i1: 5, i2: 12, i3: 20, i4: 20, i5: 18, v1: 4, v2: 10, v3: 16, v4: 20,
  p0: 0, p1: 12, p2: 15, p3: 6, s1: 10, s2: 7, s3: 4, s4: 2,
  c1: 8, c2: 15, c3: 20, c4: 26, c5: 28, c6: 30, l0: 0, l1: 6, l2: 12, l3: 15, l4: 8, d1: 10, d2: 10, d3: 4,
};
const VALOR: Record<string, number> = { i1: 150000, i2: 225000, i3: 450000, i4: 800000, i5: 1000000, v1: 80000, v2: 115000, v3: 225000, v4: 300000 };
const PARCELA: Record<string, number> = { c1: 600, c2: 1150, c3: 1750, c4: 2500, c5: 4500, c6: 6000 };
// Parcela máxima que a renda sustenta.
const TETO: Record<string, number> = { r1: 900, r2: 1200, r3: 1800, r4: 2550, r5: 3750, r6: 6000, r7: Infinity };

export function pontuar(r: Respostas, maiorDeIdade: boolean, simulador: Conteudo["simulador"]) {
  const alertas: string[] = [];
  let nota = ["valor", "prazo", "sim", "parcela", "lance", "decisor"].reduce((s, id) => s + (PONTOS[r[id]] ?? 0), 0);

  let carta: number | null = null;
  const teto = TETO[r.renda];
  let parcela = PARCELA[r.parcela];
  if (parcela && teto) {
    if (parcela > teto) {
      alertas.push("Parcela acima da renda");
      parcela = teto;
      nota -= (PONTOS[r.parcela] ?? 0) - (PONTOS[Object.keys(PARCELA).find((k) => PARCELA[k] >= teto) ?? r.parcela] ?? 0);
    }
    const bem = r.obj === "veiculo" ? simulador.carro : simulador.imovel;
    // parcela informada = parcela reduzida; a renda precisa suportar a parcela cheia.
    const fator = bem.prazoInicial / (1 + simulador.taxaAdm / 100);
    carta = Math.floor(Math.min((parcela / (Math.max(1, simulador.parcelaReduzida) / 100)) * fator, teto * fator) / 10000) * 10000;
    if (VALOR[r.valor] > carta) {
      nota -= 10;
      alertas.push("Carta desejada acima da capacidade");
    }
  }

  const eliminado = !maiorDeIdade ? "Menor de 18 anos" : r.parcela === "c0" ? "Parcela de até R$ 400" : r.urgencia === "agora" ? "Precisa do dinheiro agora" : null;
  const bloqueio =
    r.obj === "naosei" ? "Sem objetivo definido"
    : r.cpf === "f3" ? "CPF com restrição"
    : r.renda === "r1" ? "Renda de até R$ 3 mil"
    : r.prazo === "p0" && r.lance !== "l3" ? "Urgência sem lance de 30%"
    : null;
  if (r.cpf === "f2") alertas.push("CPF em regularização");

  nota = Math.max(0, nota);
  const rota: "A" | "D" = !eliminado && !bloqueio && nota >= CORTE ? "A" : "D";
  return { rota, nota, carta, alertas, motivo: rota === "A" ? null : eliminado ?? bloqueio ?? `Nota abaixo de ${CORTE}` };
}
