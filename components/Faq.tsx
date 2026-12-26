"use client";
import { useState } from "react";
import { faq } from "@/lib/content";

type Aba = keyof typeof faq;

export default function Faq() {
  const [aba, setAba] = useState<Aba>("Geral");
  return (
    <>
      <div className="abas centro">
        {(Object.keys(faq) as Aba[]).map((a) => (
          <button key={a} className={a === aba ? "on" : ""} aria-pressed={a === aba} onClick={() => setAba(a)}>{a}</button>
        ))}
      </div>
      <div className="perguntas">
        {faq[aba].map(([p, r]) => (
          <details key={p} className="card"><summary>{p}</summary><p>{r}</p></details>
        ))}
      </div>
    </>
  );
}
