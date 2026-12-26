"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { menu } from "@/lib/content";

export default function Nav() {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  return (
    <header className={aberto ? "nav aberto" : "nav"}>
      <a href="#" aria-label="Voltar ao início" onClick={fechar}><img src="/brand/conq-logo-red.svg" alt="CONQ" className="logo" /></a>
      <button className="nav-botao" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)}>
        <span /><span />
      </button>
      <div className="nav-menu" id="menu">
        <nav>{menu.map(([t, h]) => <a key={h} href={h} onClick={fechar}>{t}</a>)}</nav>
        <div className="nav-acoes">
          <a href="#simulador" className="nav-simular">Simular</a>
          <Link href="/diagnostico" className="btn peq">Falar com um consultor</Link>
        </div>
      </div>
    </header>
  );
}
