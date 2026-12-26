"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Props = { logo: string; itens: [string, string][]; botao: string; simular: boolean };

export default function Nav({ logo, itens, botao, simular }: Props) {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  return (
    <header className={aberto ? "nav aberto" : "nav"}>
      <a href="#" aria-label="Voltar ao início" onClick={fechar}><img src={logo} alt="CONQ" className="logo" /></a>
      <button className="nav-botao" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)}>
        <span /><span />
      </button>
      <div className="nav-menu" id="menu">
        <nav>{itens.map(([t, h]) => <a key={h} href={h} onClick={fechar}>{t}</a>)}</nav>
        <div className="nav-acoes">
          {simular && <a href="#simulador" className="nav-simular">Simular</a>}
          <Link href="/diagnostico" className="btn peq">{botao}</Link>
        </div>
      </div>
    </header>
  );
}
