import type { Metadata } from "next";
import Link from "next/link";
import Diagnostico from "@/components/Diagnostico";

export const metadata: Metadata = { title: "Diagnóstico de consórcio · CONQ", robots: { index: false } };

export default function Page() {
  return (
    <main className="quiz">
      <Link href="/" aria-label="Voltar ao site"><img src="/brand/conq-logo-red.svg" alt="CONQ" className="logo" /></Link>
      <div className="quiz-caixa card"><Diagnostico /></div>
      <small><Link href="/privacidade">Privacidade</Link></small>
    </main>
  );
}
