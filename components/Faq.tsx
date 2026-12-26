"use client";
import { useState } from "react";
import type { Conteudo } from "@/lib/content";

export default function Faq({ grupos, editar }: { grupos: Conteudo["faq"]["grupos"]; editar?: boolean }) {
  const [aba, setAba] = useState(0);
  const grupo = grupos[aba] ?? grupos[0];
  if (!grupo) return null;
  return (
    <div>
      {grupos.length > 1 && (
        <div className="abas centro">
          {grupos.map((g, i) => <button key={i} className={g === grupo ? "on" : ""} aria-pressed={g === grupo} onClick={() => setAba(i)}><span data-ed={editar ? `faq.grupos.${i}.nome` : undefined}>{g.nome}</span></button>)}
        </div>
      )}
      <div className="perguntas">
        {grupo.perguntas.map((p, i) => <details key={aba + "-" + i} name="faq" className="card"><summary><span data-ed={editar ? `faq.grupos.${grupos.indexOf(grupo)}.perguntas.${i}.pergunta` : undefined}>{p.pergunta}</span></summary><p data-ed={editar ? `faq.grupos.${grupos.indexOf(grupo)}.perguntas.${i}.resposta` : undefined}>{p.resposta}</p></details>)}
      </div>
    </div>
  );
}
