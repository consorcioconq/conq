"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Conteudo } from "@/lib/content";
import { reais, TIPOS, type Carta } from "@/lib/cartas";
import { marcas, type Estilos } from "@/lib/estilos";
import Administradora from "./Administradora";
import Destaque from "./Destaque";
import Icone from "./Icone";
import PedidoCarta from "./PedidoCarta";
import { linkWhatsApp } from "./WhatsApp";

// Vitrine de cartas contempladas: filtro em cima e cartões que passam para o lado.
export default function Cartas({ virar, cartas, lp, whatsapp, estilos, editar, extras }: {
  extras: Conteudo["contempladas"]["administradoras"]; virar: boolean; cartas: Carta[]; lp: Conteudo["lp"]; whatsapp: string; estilos: Estilos; editar: boolean;
}) {
  const { ed, est } = marcas(estilos, editar);
  const tipos = (["imovel", "carro"] as const).filter((t) => cartas.some((c) => c.tipo === t));
  const [tipo, setTipo] = useState(tipos[0] ?? "imovel");
  const [escolhida, setEscolhida] = useState<Carta | null>(null);
  const trilho = useRef<HTMLUListElement>(null);
  // Mexeu no filtro: as cartas que entrarem depois já aparecem abertas.
  const [filtrou, setFiltrou] = useState(false);
  const girar = virar && !filtrou;

  // Aqui vão só três, as de menor entrada; as outras ficam na página completa.
  const vistas = cartas.filter((c) => c.tipo === tipo).sort((a, b) => Number(a.entrada ?? 1e12) - Number(b.entrada ?? 1e12)).slice(0, 3);

  // No celular a borda esfuma só do lado em que há mais cartas para ver.
  const esfumar = () => {
    const el = trilho.current;
    if (!el) return;
    el.style.setProperty("--esq", el.scrollLeft > 8 ? "34px" : "0px");
    el.style.setProperty("--dir", el.scrollLeft + el.clientWidth < el.scrollWidth - 8 ? "44px" : "0px");
  };
  useEffect(() => { trilho.current?.scrollTo({ left: 0 }); esfumar(); }, [tipo]);
  const zap = linkWhatsApp(whatsapp, "Olá! Quero saber sobre cartas contempladas.");

  return (
    <>
      <h2 {...ed("lp.cartasTitulo")}><Destaque texto={lp.cartasTitulo} palavra={lp.cartasDestaque} /></h2>
      {!cartas.length && <p className="cartas-vazio">Nenhuma carta disponível. Cadastre em Cartas, no menu do painel.</p>}
      {tipos.length > 1 && (
        <div className="cartas-filtro">
          <div className="cartas-tipos">
            {tipos.map((t) => <button key={t} type="button" className={t === tipo ? "on" : ""} aria-pressed={t === tipo} onClick={() => { setTipo(t); setFiltrou(true); }}>{TIPOS[t]}</button>)}
          </div>
        </div>
      )}

      <div className="cartas-faixa">
        <ul ref={trilho} className={girar ? "virando" : undefined} data-track="cartas-lp" onScroll={esfumar}>
          {vistas.map((c, i) => (
            <li key={c.id} style={{ "--d": `${Math.min(i, 5) * (girar ? 0.18 : 0.08)}s` } as React.CSSProperties}>
              <div className="carta-frente" data-carta={editar ? c.id : undefined} {...est("cartao:lp.carta")}>
              <span className="carta-tipo"><Icone nome={c.tipo === "imovel" ? "casa" : "carro"} />{TIPOS[c.tipo]}</span>
              <small>Crédito</small>
              <strong>{reais(c.credito)}</strong>
              <dl>
                <div><dt>Entrada</dt><dd>{c.entrada === null ? "Sob consulta" : reais(c.entrada)}</dd></div>
                <div><dt>Parcelas</dt><dd>{c.parcelas}x {reais(c.parcela)}</dd></div>
                {c.administradora && <div><dt>Administradora</dt><dd><Administradora nome={c.administradora} extras={extras} /></dd></div>}
              </dl>
              <button type="button" className="btn" data-track="carta-interesse" onClick={() => !editar && setEscolhida(c)} {...est("botao:lp.carta")}>{lp.cartasBotao} <span aria-hidden="true">→</span></button>
              {c.codigo && <em>Cód. {c.codigo}</em>}
              </div>
              {girar && <div className="carta-verso" aria-hidden="true"><img src="/brand/conq-logo-white.svg" alt="" /></div>}
            </li>
          ))}
        </ul>
      </div>

      <p className="cartas-nota" {...ed("lp.cartasNota")}>{lp.cartasNota}</p>
      <div className="cartas-acoes">
        <Link className="btn" href="/contempladas" data-track="mais-cartas" {...est("botao:lp.maisCartas")}>{lp.cartasMais} <span aria-hidden="true">→</span></Link>
        {zap && <a className="btn zap" href={zap} target="_blank" rel="noopener" data-track="whatsapp">Falar no WhatsApp</a>}
      </div>
      {escolhida && <PedidoCarta carta={escolhida} extras={extras} lp={lp} whatsapp={whatsapp} fechar={() => setEscolhida(null)} />}
    </>
  );
}
