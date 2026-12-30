"use client";
import { useEffect, useRef } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";

// Um ícone por linha, na ordem: juros, custo, entrada, prazo para receber. Linhas extras repetem.
const ICONES = [
  "M19 5 5 19M7.500 9a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3ZM16.500 18a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3Z",
  "M12 2v20M17 6.500C17 5 15 4 12 4S7 5 7 7.500 9 11 12 12s5 2 5 4.500S15 20 12 20s-5-1-5-2.500",
  "M3 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 0 12-3v3M16 13.500h.100",
  "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
];

// Quadro "consórcio ou financiamento". Na página é uma janela; na prévia do editor fica no corpo.
export default function Comparacao({ lp, estilos, editar, janela, aoFechar, children }: {
  lp: Conteudo["lp"]; estilos: Estilos; editar: boolean; janela: boolean; aoFechar: () => void; children: React.ReactNode;
}) {
  const { ed } = marcas(estilos, editar);
  const caixa = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (janela && !caixa.current?.open) caixa.current?.showModal();
  }, [janela]);

  const corpo = (
    <>
      <header>
        <h3 {...ed("lp.comparaTitulo")}>{lp.comparaTitulo}</h3>
        <p {...ed("lp.comparaTexto")}>{lp.comparaTexto}</p>
      </header>
      <div className="compara" role="table">
        <div role="row" className="cabeca"><span role="columnheader" /><b role="columnheader">Consórcio</b><b role="columnheader">Financiamento</b></div>
        {lp.compara.map((x, i) => (
          <div role="row" key={i} style={{ animationDelay: `${0.18 + i * 0.09}s` }}>
            <span role="rowheader">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONES[i % ICONES.length]} /></svg>
              <span {...ed(`lp.compara.${i}.item`)}>{x.item}</span>
            </span>
            <span role="cell" {...ed(`lp.compara.${i}.consorcio`)}>{x.consorcio}</span>
            <span role="cell" {...ed(`lp.compara.${i}.financiamento`)}>{x.financiamento}</span>
          </div>
        ))}
      </div>
      {children}
    </>
  );

  if (!janela) return <div className="mapa-tabela">{corpo}</div>;
  return (
    // Fecha com Esc, no botão ou tocando fora do quadro.
    <dialog ref={caixa} className="mapa-tabela janela" aria-label={lp.comparaTitulo} onClose={aoFechar} onClick={(e) => e.target === e.currentTarget && aoFechar()}>
      <div>
        <button type="button" className="mapa-fechar" aria-label="Fechar comparação" onClick={aoFechar}>×</button>
        {corpo}
      </div>
    </dialog>
  );
}
