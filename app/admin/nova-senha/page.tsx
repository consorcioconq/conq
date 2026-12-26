import { redirect } from "next/navigation";
import { Acesso, CampoSenha, Enviar } from "@/components/Acesso";
import { sessao } from "@/lib/supabase-sessao";
import { definirSenha } from "../acoes";

const AVISOS: Record<string, string> = {
  diferentes: "As senhas não são iguais.",
  curta: "Use pelo menos 8 caracteres.",
  falhou: "Não foi possível salvar. Escolha uma senha diferente da atual.",
};

export default async function NovaSenha({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const sb = await sessao();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login?erro=link");
  return (
    <Acesso titulo="Criar nova senha">
      <form action={definirSenha}>
        <CampoSenha nome="senha" rotulo="Nova senha" autoComplete="new-password" />
        <CampoSenha nome="repetir" rotulo="Repita a nova senha" autoComplete="new-password" />
        {erro && <p className="erro" role="alert">{AVISOS[erro] ?? AVISOS.falhou}</p>}
        <Enviar>Salvar senha</Enviar>
      </form>
    </Acesso>
  );
}
