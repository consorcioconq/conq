import Link from "next/link";
import Tema from "@/components/Tema";
import { publicado } from "@/lib/conteudo-servidor";

export const revalidate = 60;

export default async function Privacidade() {
  const c = await publicado();
  return (
    <main className="wrap texto">
      <Tema tema={c.tema} />
      <Link href="/"><img src={c.site.logo} alt="CONQ" className="logo" /></Link>
      <h2>Política de privacidade</h2>
      {c.privacidade.map((s, i) => <section key={i}><h3>{s.titulo}</h3><p>{s.texto}</p></section>)}
    </main>
  );
}
