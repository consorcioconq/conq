import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Cliente com a sessão do usuário: as regras de acesso do banco (RLS) se aplicam.
export async function sessao() {
  const loja = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => loja.getAll(),
      setAll: (lista) => {
        // Em páginas não é possível gravar cookies; o proxy.ts renova a sessão.
        try { lista.forEach(({ name, value, options }) => loja.set(name, value, options)); } catch {}
      },
    },
  });
}

export async function exigirAdmin() {
  const sb = await sessao();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data } = await sb.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!data) redirect("/admin/login?erro=acesso");
  return { sb, user };
}
