"use client";
import { useState } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";

export default function Faq({ grupos, editar, estilos }: { grupos: Conteudo["faq"]["grupos"]; editar?: boolean; estilos: Estilos }) {
  const { est, ed } = marcas(estilos, !!editar);
  const [aba, setAba] = useState(0);
  const grupo = grupos[aba] ?? grupos[0];
  if (!grupo) return null;
  return (
    <div>
      {grupos.length > 1 && (
        <div className="abas centro">
          {grupos.map((g, i) => <button key={i} className={g === grupo ? "on" : ""} aria-pressed={g === grupo} onClick={() => setAba(i)}><span {...ed(`faq.grupos.${i}.nome`)}>{g.nome}</span></button>)}
        </div>
      )}
      <div className="perguntas">
        {grupo.perguntas.map((p, i) => <details key={aba + "-" + i} name="faq" className="card" {...est("cartao:faq")}><summary><span {...ed(`faq.grupos.${grupos.indexOf(grupo)}.perguntas.${i}.pergunta`)}>{p.pergunta}</span></summary><p {...ed(`faq.grupos.${grupos.indexOf(grupo)}.perguntas.${i}.resposta`)}>{p.resposta}</p></details>)}
      </div>
    </div>
  );
}
