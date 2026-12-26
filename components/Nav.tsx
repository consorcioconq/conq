"use client";
import Link from "next/link";
import { createElement, useEffect, useState } from "react";
import { marcas, type Estilos } from "@/lib/estilos";

type Props = { logo: string; itens: [string, string, string][]; botao: string; simular: boolean; editar?: boolean; estilos: Estilos };

export default function Nav({ logo, itens, botao, simular, editar, estilos }: Props) {
  const { est, ed } = marcas(estilos, !!editar);
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  return (
    <header className={aberto ? "nav aberto" : "nav"} {...est("secao:menu")}>
      <a href="#" aria-label="Voltar ao início" onClick={fechar}><img src={logo} alt="CONQ" className="logo" data-ed-img={editar ? "site.logo" : undefined} {...est("foto:site.logo")} /></a>
      <button className="nav-botao" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)}>
        <span /><span />
      </button>
      <div className="nav-menu" id="menu">
        <nav>{itens.map(([t, h, caminho]) => <a key={h} href={h} onClick={fechar} {...ed(caminho)}>{t}</a>)}</nav>
        <div className="nav-acoes">
          <Link href="/admin" prefetch={false} className="nav-admin">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0" /></svg>
            Admin
          </Link>
          {simular && <a href="#simulador" className="nav-simular">Simular</a>}
          <Link href="/diagnostico" className="btn peq" {...est("botao:menu")}>{editar || estilos["texto:menu.botao"] ? createElement("ed-t", ed("menu.botao"), botao) : botao}</Link>
        </div>
      </div>
    </header>
  );
}
