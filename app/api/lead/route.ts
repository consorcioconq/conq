import { reais, TIPOS, type Carta } from "@/lib/cartas";
import { ativas, type Respostas } from "@/lib/perguntas";
import { publicado } from "@/lib/conteudo-servidor";
import { pontuar } from "@/lib/pontuacao";
import { calcular } from "@/lib/simulacao";
import { banco } from "@/lib/supabase-servidor";

const erro = (mensagem: string, status = 400) => Response.json({ erro: mensagem }, { status });
const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const corpo = await request.json().catch(() => null);
  if (!corpo || typeof corpo !== "object") return erro("Dados inválidos.");
  if (corpo.site) return Response.json({ rota: "D" }); // campo-isca preenchido por robô

  // A landing page envia uma simulação em vez do diagnóstico, só com nome e WhatsApp.
  const simulacao = corpo.simulacao;
  const nome = texto(corpo.nome, 120).replace(/\s+/g, " ");
  const email = texto(corpo.email, 160).toLowerCase();
  const telefone = texto(corpo.telefone, 30).replace(/\D/g, "");
  if (nome.split(" ").length < 2) return erro("Escreva o seu nome e sobrenome.");
  if (telefone.length !== 11) return erro("Confira o WhatsApp: DDD e os 9 dígitos.");
  if (!simulacao && !corpo.carta && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return erro("Confira o seu e-mail.");
  if (corpo.consentimento !== true) return erro("Para continuar, aceite a política de privacidade.");

  const origem = Object.fromEntries(
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer", "entrada"]
      .map((k) => [k, texto(corpo.origem?.[k], 300)])
      .filter(([, v]) => v),
  );
  const contato = { nome, telefone: "55" + telefone, origem, consentimento_em: new Date().toISOString() };
  if (simulacao) return gravarSimulacao(simulacao, contato);
  if (corpo.carta) return gravarPedidoDeCarta(texto(corpo.carta, 40), corpo.recursos, contato);

  // Só aceita opções que existem, para as perguntas que valem neste caminho.
  const recebidas: Respostas = corpo.respostas ?? {};
  const respostas: Respostas = {};
  const legiveis: Record<string, string> = {};
  for (const p of ativas(recebidas)) {
    const opcao = p.opcoes(recebidas).find((o) => o.k === recebidas[p.id]);
    if (!opcao) return erro("Responda todas as perguntas.");
    respostas[p.id] = opcao.k;
    legiveis[p.rotulo] = opcao.l;
  }

  const r = pontuar(respostas, corpo.maior === true, (await publicado()).simulador);
  const falha = await gravar({
    ...contato, email,
    rota: r.rota, nota: r.nota, motivo: r.motivo, alertas: r.alertas, carta_max: r.carta, respostas: legiveis,
  });
  if (falha) return falha;
  return Response.json({ rota: r.rota, carta: r.rota === "A" ? r.carta : null });
}

async function gravar(lead: Record<string, unknown>) {
  const { error } = await banco().from("leads").insert(lead);
  if (!error) return null;
  console.error("Falha ao salvar lead:", error.message);
  return erro("Não conseguimos salvar agora. Tente de novo em instantes.", 500);
}

// Os dados da carta vêm do banco: do visitante só se aceita qual foi escolhida.
// Informado pelo visitante: entra no lead só quando é um número plausível.
const proprios = (v: unknown): Record<string, string> =>
  typeof v === "number" && v > 0 && v < 1e8 ? { "Recursos próprios": v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }) } : {};

async function gravarPedidoDeCarta(id: string, recursos: unknown, contato: Record<string, unknown>) {
  const { data } = await banco().from("cartas").select("*").eq("id", id).eq("status", "disponivel").maybeSingle();
  if (!data) return erro("Essa carta não está mais disponível. Escolha outra.");
  const c = data as Carta;
  const falha = await gravar({
    ...contato, email: "", rota: "C", nota: 0, motivo: null, alertas: [], carta_max: c.credito,
    respostas: {
      Carta: c.codigo || c.id,
      Objetivo: TIPOS[c.tipo],
      "Crédito": reais(Number(c.credito)),
      Entrada: c.entrada === null ? "Sob consulta" : reais(Number(c.entrada)),
      Parcelas: `${c.parcelas}x ${reais(Number(c.parcela))}`,
      Administradora: c.administradora || "-",
      ...proprios(recursos),
    },
  });
  return falha ?? Response.json({ ok: true });
}

// Os valores da carta e da parcela são refeitos aqui, com as regras publicadas.
async function gravarSimulacao(s: Record<string, unknown>, contato: Record<string, unknown>) {
  const { simulador } = await publicado();
  const tipo = s.tipo === "carro" ? "carro" : "imovel";
  const modo = s.modo === "parcela" ? "parcela" : "bem";
  const faixa = simulador[tipo];
  const dentro = (v: unknown, min: number, max: number) => (typeof v === "number" && v >= min && v <= max ? v : null);
  const valor = modo === "bem" ? dentro(s.valor, faixa.bemMin, faixa.bemMax) : dentro(s.valor, faixa.parcelaMin, faixa.parcelaMax);
  const prazo = dentro(s.prazo, Math.max(1, faixa.prazoMin), Math.max(1, faixa.prazoMax));
  if (valor === null || prazo === null) return erro("Refaça a simulação.");
  const r = calcular(simulador.taxaAdm, simulador.parcelaReduzida, modo, valor, prazo);
  const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const falha = await gravar({
    ...contato, email: "", rota: "S", nota: 0, motivo: null, alertas: [], carta_max: Math.round(r.carta),
    respostas: {
      Objetivo: tipo === "carro" ? "Carro" : "Imóvel",
      "Simulou por": modo === "bem" ? "Valor do bem" : "Parcela",
      "Carta de crédito": brl(r.carta),
      Prazo: `${prazo} meses`,
      "Parcela até a contemplação": brl(r.reduzida),
      "Parcela depois": brl(r.cheia),
      ...proprios(s.recursos),
    },
  });
  return falha ?? Response.json({ ok: true });
}
