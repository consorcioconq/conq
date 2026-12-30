"use client";
import Sugestoes from "./Sugestoes";
import { useActionState, useEffect, useState } from "react";
import { cadastrar, importar } from "./acoes";

const Aviso = ({ r }: { r: { ok?: string; erro?: string } }) => <p role="status" className={r.erro ? "cartas-erro" : "cartas-ok"}>{r.erro ?? r.ok}</p>;

export default function Formularios({ aoSalvar }: { aoSalvar?: () => void }) {
  const [uma, enviarUma, salvando] = useActionState(cadastrar, {});
  const [varias, enviarVarias, importando] = useActionState(importar, {});
  // O texto colado fica na tela quando há erro, para corrigir sem colar de novo.
  const [linhas, setLinhas] = useState("");
  useEffect(() => { if (uma.ok) aoSalvar?.(); }, [uma]);
  useEffect(() => { if (varias.ok) aoSalvar?.(); }, [varias]);

  return (
    <div className="cartas-forms">
      <section className="card painel">
        <h2>Cadastrar uma carta</h2>
        <form action={enviarUma} className="cartas-uma">
          <label>Tipo<select name="tipo"><option value="imovel">Imóvel</option><option value="carro">Veículo</option></select></label>
          <label>Crédito (R$)<input name="credito" inputMode="decimal" required /></label>
          <label>Entrada (R$)<input name="entrada" inputMode="decimal" placeholder="Vazio: sob consulta" /></label>
          <label>Nº de parcelas<input name="parcelas" inputMode="numeric" required /></label>
          <label>Valor da parcela (R$)<input name="parcela" inputMode="decimal" required /></label>
          <label>Administradora<input name="administradora" list="administradoras" /></label><Sugestoes />
          <label>Código<input name="codigo" /></label>
          <button disabled={salvando}>{salvando ? "Salvando..." : "Cadastrar"}</button>
        </form>
        <Aviso r={uma} />
      </section>
      <section className="card painel">
        <h2>Colar várias de uma planilha</h2>
        <p>Uma carta por linha, com as colunas nesta ordem: <b>tipo, crédito, entrada, parcelas, valor da parcela, administradora, código</b>. Um código já cadastrado atualiza a carta.</p>
        <form action={enviarVarias}>
          <textarea name="linhas" rows={8} value={linhas} onChange={(e) => setLinhas(e.target.value)} aria-label="Cartas, uma por linha" placeholder="Imóvel;555000;120000;222;2319;Porto Seguro;A-101" />
          <button disabled={importando}>{importando ? "Importando..." : "Importar"}</button>
        </form>
        <Aviso r={varias} />
      </section>
    </div>
  );
}
