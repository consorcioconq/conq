import { redirect } from "next/navigation";
import { sessao } from "@/lib/supabase-sessao";

// Destino do link de recuperação: troca o código por uma sessão.
export async function GET(request: Request) {
  const codigo = new URL(request.url).searchParams.get("code");
  const sb = await sessao();
  const ok = codigo ? !(await sb.auth.exchangeCodeForSession(codigo)).error : false;
  redirect(ok ? "/admin/nova-senha" : "/admin/login?erro=link");
}
