import { banco } from "@/lib/supabase-servidor";

const TIPOS = new Set(["pagina", "clique", "secao", "saida", "quiz"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROBO = /bot|crawl|spider|slurp|facebookexternalhit|preview|lighthouse/i;

export async function POST(request: Request) {
  const vazio = new Response(null, { status: 204 });
  if (ROBO.test(request.headers.get("user-agent") ?? "")) return vazio;
  const bruto = await request.text();
  if (bruto.length > 30000) return new Response(null, { status: 413 });
  let corpo;
  try { corpo = JSON.parse(bruto); } catch { return new Response(null, { status: 400 }); }
  const { visitante, sessao, eventos } = corpo ?? {};
  if (!UUID.test(visitante) || !UUID.test(sessao) || !Array.isArray(eventos)) return new Response(null, { status: 400 });

  const linhas = eventos.slice(0, 50)
    .filter((e) => TIPOS.has(e?.tipo) && typeof e.pagina === "string" && !e.pagina.startsWith("/admin"))
    .map((e) => ({
      visitante_id: visitante, sessao_id: sessao, tipo: e.tipo, pagina: e.pagina.slice(0, 200),
      dados: JSON.stringify(e.dados ?? {}).length < 2000 ? e.dados ?? {} : {},
    }));
  if (linhas.length) {
    const { error } = await banco().from("eventos").insert(linhas);
    if (error) console.error("Falha ao salvar eventos:", error.message);
  }
  return vazio;
}
