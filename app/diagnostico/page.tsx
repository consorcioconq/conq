import type { Metadata } from "next";
import Link from "next/link";
import Diagnostico from "@/components/Diagnostico";
import Tema from "@/components/Tema";
import { publicado } from "@/lib/conteudo-servidor";

export const metadata: Metadata = { title: "Diagnóstico de consórcio · CONQ", robots: { index: false } };

export const revalidate = 60;

export default async function Page() {
  const c = await publicado();
  return (
    <main className="quiz">
      <Tema tema={c.tema} />
      <Link href="/" aria-label="Voltar ao site"><img src={c.site.logo} alt="CONQ" className="logo" /></Link>
      <div className="quiz-caixa card"><Diagnostico /></div>
      <small><Link href="/privacidade">Privacidade</Link></small>
    </main>
  );
}
