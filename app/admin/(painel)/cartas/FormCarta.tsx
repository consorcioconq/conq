"use client";
import { useState, useTransition } from "react";
import Sugestoes from "./Sugestoes";
import { SITUACOES, TIPOS, type Carta } from "@/lib/cartas";
import { editarCarta, type Resposta } from "./acoes";

const texto = (v: number | null) => (v === null ? "" : String(v).replace(".", ","));

// Edição completa de uma carta, usada na tela Cartas e no editor da landing page.
export default function FormCarta({ carta, aoSalvar }: { carta: Carta; aoSalvar?: () => void }) {
  const [campos, setCampos] = useState({
    tipo: carta.tipo as string, status: carta.status as string, credito: texto(Number(carta.credito)), entrada: texto(carta.entrada === null ? null : Number(carta.entrada)),
    parcelas: String(carta.parcelas), parcela: texto(Number(carta.parcela)), administradora: carta.administradora, codigo: carta.codigo,
  });
  const [r, setR] = useState<Resposta>({});
  const [salvando, iniciar] = useTransition();
  const campo = (k: keyof typeof campos) => ({ name: k, value: campos[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setCampos({ ...campos, [k]: e.target.value }) });

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    iniciar(async () => {
      const resposta = await editarCarta(carta.id, campos);
      setR(resposta);
      if (resposta.ok) aoSalvar?.();
    });
  }

  return (
    <div className="cartas-forms uma">
      <form onSubmit={enviar} className="cartas-uma">
        <label>Tipo<select {...campo("tipo")}>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Situação<select {...campo("status")}>{Object.entries(SITUACOES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Crédito (R$)<input {...campo("credito")} inputMode="decimal" /></label>
        <label>Entrada (R$)<input {...campo("entrada")} inputMode="decimal" placeholder="Vazio: sob consulta" /></label>
        <label>Nº de parcelas<input {...campo("parcelas")} inputMode="numeric" /></label>
        <label>Valor da parcela (R$)<input {...campo("parcela")} inputMode="decimal" /></label>
        <label>Administradora<input {...campo("administradora")} list="administradoras" /><Sugestoes /></label>
        <label>Código<input {...campo("codigo")} /></label>
        <button disabled={salvando}>{salvando ? "Salvando..." : "Salvar carta"}</button>
      </form>
      <p role="status" className={r.erro ? "cartas-erro" : "cartas-ok"}>{r.erro ?? r.ok}</p>
    </div>
  );
}
