import { randomInt } from "node:crypto";
import { publicado } from "@/lib/conteudo-servidor";
import { detalhar } from "@/lib/simulacao-servidor";
import { banco } from "@/lib/supabase-servidor";

// Sem letras e números que se confundem (O e 0, I e 1), para o código poder ser ditado.
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Guarda a simulação gerada, ainda sem contato, e devolve o código dela.
export async function POST(request: Request) {
  const corpo = await request.json().catch(() => null);
  const s = corpo?.simulacao && detalhar(corpo.simulacao, (await publicado()).simulador);
  if (!s) return Response.json({ erro: "Dados inválidos." }, { status: 400 });
  const origem = Object.fromEntries(
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer", "entrada"]
      .map((k) => [k, String(corpo.origem?.[k] ?? "").slice(0, 300)])
      .filter(([, v]) => v),
  );
  const codigo = "CQ-" + Array.from({ length: 5 }, () => LETRAS[randomInt(LETRAS.length)]).join("");
  const { error } = await banco().from("simulacoes").insert({ codigo, dados: s.itens, origem });
  if (error) {
    console.error("Falha ao salvar simulação:", error.message);
    return Response.json({ erro: "Não salvou." }, { status: 500 });
  }
  return Response.json({ codigo });
}
