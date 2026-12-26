import { ativas, type Respostas } from "@/lib/perguntas";
import { publicado } from "@/lib/conteudo-servidor";
import { pontuar } from "@/lib/pontuacao";
import { banco } from "@/lib/supabase-servidor";

const erro = (mensagem: string, status = 400) => Response.json({ erro: mensagem }, { status });
const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const corpo = await request.json().catch(() => null);
  if (!corpo || typeof corpo !== "object") return erro("Dados inválidos.");
  if (corpo.site) return Response.json({ rota: "D" }); // campo-isca preenchido por robô

  const nome = texto(corpo.nome, 120).replace(/\s+/g, " ");
  const email = texto(corpo.email, 160).toLowerCase();
  const telefone = texto(corpo.telefone, 30).replace(/\D/g, "");
  if (nome.split(" ").length < 2) return erro("Escreva o seu nome e sobrenome.");
  if (telefone.length !== 11) return erro("Confira o WhatsApp: DDD e os 9 dígitos.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return erro("Confira o seu e-mail.");
  if (corpo.consentimento !== true) return erro("Para continuar, aceite a política de privacidade.");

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
  const origem = Object.fromEntries(
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer", "entrada"]
      .map((k) => [k, texto(corpo.origem?.[k], 300)])
      .filter(([, v]) => v),
  );

  const { error } = await banco().from("leads").insert({
    nome, email, telefone: "55" + telefone,
    rota: r.rota, nota: r.nota, motivo: r.motivo, alertas: r.alertas, carta_max: r.carta,
    respostas: legiveis, origem, consentimento_em: new Date().toISOString(),
  });
  if (error) {
    console.error("Falha ao salvar lead:", error.message);
    return erro("Não conseguimos salvar agora. Tente de novo em instantes.", 500);
  }
  return Response.json({ rota: r.rota, carta: r.rota === "A" ? r.carta : null });
}
