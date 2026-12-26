"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";

// Moldura das telas de acesso: fundo da marca, logo e cartão.
export function Acesso({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <main className="acesso">
      <img src="/brand/conq-logo-completo-white.svg" alt="Consórcio CONQ, corretora de consórcio" className="acesso-logo" />
      <div className="acesso-caixa card">
        <h1>{titulo}</h1>
        {children}
      </div>
    </main>
  );
}

export function CampoSenha({ nome, rotulo, autoComplete }: { nome: string; rotulo: string; autoComplete: "current-password" | "new-password" }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <div className="campo-acesso">
      <label htmlFor={nome}>{rotulo}</label>
      <div className="com-olho">
        <input id={nome} name={nome} type={visivel ? "text" : "password"} required autoComplete={autoComplete} minLength={autoComplete === "new-password" ? 8 : undefined} />
        <button type="button" onClick={() => setVisivel(!visivel)} aria-label={visivel ? "Ocultar senha" : "Mostrar senha"} aria-pressed={visivel}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visivel && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
    </div>
  );
}

export function Enviar({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button className="btn" disabled={pending}>{pending ? "Aguarde..." : children}</button>;
}
