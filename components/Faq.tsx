"use client";
import { useState } from "react";
import type { Conteudo } from "@/lib/content";

export default function Faq({ grupos }: { grupos: Conteudo["faq"]["grupos"] }) {
  const [aba, setAba] = useState(0);
  const grupo = grupos[aba] ?? grupos[0];
  if (!grupo) return null;
  return (
    <div>
      {grupos.length > 1 && (
        <div className="abas centro">
          {grupos.map((g, i) => <button key={i} className={g === grupo ? "on" : ""} aria-pressed={g === grupo} onClick={() => setAba(i)}>{g.nome}</button>)}
        </div>
      )}
      <div className="perguntas">
        {grupo.perguntas.map((p, i) => <details key={aba + "-" + i} name="faq" className="card"><summary>{p.pergunta}</summary><p>{p.resposta}</p></details>)}
      </div>
    </div>
  );
}
