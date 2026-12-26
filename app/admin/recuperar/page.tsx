import Link from "next/link";
import { Acesso, Enviar } from "@/components/Acesso";
import { recuperar } from "../acoes";

export default async function Recuperar({ searchParams }: { searchParams: Promise<{ enviado?: string }> }) {
  const { enviado } = await searchParams;
  return (
    <Acesso titulo="Recuperar senha">
      {enviado ? (
        <p role="status">Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha. Abra-o neste mesmo navegador e confira também o spam.</p>
      ) : (
        <form action={recuperar}>
          <p>Informe o e-mail da sua conta para receber o link.</p>
          <div className="campo-acesso"><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" required autoComplete="username" /></div>
          <Enviar>Enviar link</Enviar>
        </form>
      )}
      <Link href="/admin/login" className="voltar-login">Voltar para o login</Link>
    </Acesso>
  );
}
