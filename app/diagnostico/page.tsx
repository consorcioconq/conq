import Link from "next/link";

export default function Diagnostico() {
  return (
    <main className="wrap centro secao">
      <img src="/brand/conq-logo-red.svg" alt="CONQ" className="logo" />
      <h2>O diagnóstico está em construção.</h2>
      <p>É a próxima etapa do projeto.</p>
      <Link href="/" className="btn">Voltar para o site</Link>
    </main>
  );
}
