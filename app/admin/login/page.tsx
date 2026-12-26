import Link from "next/link";
import { Acesso, CampoSenha, Enviar } from "@/components/Acesso";
import { entrar } from "../acoes";

const AVISOS: Record<string, string> = {
  senha: "E-mail ou senha incorretos.",
  acesso: "Esta conta não tem acesso ao painel.",
  link: "O link expirou ou foi aberto em outro navegador. Peça um novo.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const { erro, ok } = await searchParams;
  return (
    <Acesso titulo="Painel administrativo">
      <form action={entrar}>
        <div className="campo-acesso"><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" required autoComplete="username" /></div>
        <CampoSenha nome="senha" rotulo="Senha" autoComplete="current-password" />
        <Link href="/admin/recuperar" className="esqueci">Esqueci minha senha</Link>
        {erro && <p className="erro" role="alert">{AVISOS[erro] ?? AVISOS.senha}</p>}
        {ok && <p className="certo" role="status">Senha alterada. Entre com a nova.</p>}
        <Enviar>Entrar</Enviar>
      </form>
    </Acesso>
  );
}
