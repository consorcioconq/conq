// Conta única do simulador, usada no site, na landing page e ao gravar o lead.
// Parcela reduzida = fração da parcela cheia até a contemplação.
export function calcular(taxaAdm: number, parcelaReduzida: number, modo: "bem" | "parcela", valor: number, prazo: number) {
  const taxa = taxaAdm / 100;
  const reducao = Math.max(1, parcelaReduzida) / 100;
  const carta = modo === "bem" ? valor : (valor / reducao) * prazo / (1 + taxa);
  const cheia = (carta * (1 + taxa)) / prazo;
  return { carta, cheia, reduzida: cheia * reducao };
}
