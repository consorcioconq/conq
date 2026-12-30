"use client";
import { useEffect, useRef, useState } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";

// Dúvidas em forma de conversa: a pergunta tocada vira balão e a resposta cadastrada aparece.
export default function Conversa({ lp, estilos, editar, children }: { lp: Conteudo["lp"]; estilos: Estilos; editar: boolean; children: React.ReactNode }) {
  const { ed } = marcas(estilos, editar);
  const [feitas, setFeitas] = useState<number[]>([]);
  const [prontas, setProntas] = useState<number[]>([]);
  const relogios = useRef<ReturnType<typeof setTimeout>[]>([]);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => () => relogios.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (feitas.length) fim.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [feitas, prontas]);

  function perguntar(i: number) {
    if (feitas.includes(i)) return;
    setFeitas((f) => [...f, i]);
    const espera = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    relogios.current.push(setTimeout(() => setProntas((p) => [...p, i]), espera));
  }

  // Na prévia do editor a conversa vem inteira, para clicar em qualquer texto.
  const mensagens = editar ? lp.duvidas.map((_, i) => i) : feitas;

  return (
    <div className="conversa">
      {!editar && (
        <ul className="conversa-perguntas">
          {lp.duvidas.map((d, i) => (
            <li key={i} hidden={feitas.includes(i)} style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
              <button type="button" data-track={`duvida-${i + 1}`} onClick={() => perguntar(i)}>{d.pergunta}</button>
            </li>
          ))}
        </ul>
      )}
      <div className="conversa-mensagens" aria-live="polite">
        {mensagens.map((i) => {
          const d = lp.duvidas[i];
          return (
            <div key={i} className="conversa-par">
              <p className="balao pergunta" {...ed(`lp.duvidas.${i}.pergunta`)}>{d.pergunta}</p>
              <div className="conversa-resposta">
                <img src="/brand/conq-simbolo-red.svg" alt="CONQ" />
                {editar || prontas.includes(i)
                  ? <p className="balao resposta" {...ed(`lp.duvidas.${i}.resposta`)}>{d.resposta}</p>
                  : <p className="balao resposta digitando" aria-label="Digitando"><i /><i /><i /></p>}
              </div>
            </div>
          );
        })}
        <div ref={fim} className="conversa-fim">{(editar || prontas.length > 0) && <div className="conversa-botoes">{children}</div>}</div>
      </div>
    </div>
  );
}
