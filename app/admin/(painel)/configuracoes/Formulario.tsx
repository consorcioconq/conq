"use client";
import { useActionState, useState } from "react";
import { linkWhatsApp } from "@/components/WhatsApp";
import { salvarWhatsApp } from "./acoes";

export default function Formulario({ numero, mensagem }: { numero: string; mensagem: string }) {
  const [r, enviar, salvando] = useActionState(salvarWhatsApp, {});
  const [whatsapp, setWhatsapp] = useState(numero);
  const [texto, setTexto] = useState(mensagem);
  const teste = linkWhatsApp(whatsapp, texto);

  return (
    <section className="card painel config">
      <h2>WhatsApp</h2>
      <p>É para esse número que o cliente vai ao clicar em qualquer botão de WhatsApp do site e da landing page.</p>
      <form action={enviar}>
        <label>Número com DDD<input name="whatsapp" type="tel" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="(41) 99999-9999" /></label>
        <label>Mensagem que o cliente já encontra escrita<textarea name="mensagem" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
        <div>
          <button disabled={salvando}>{salvando ? "Salvando..." : "Salvar"}</button>
          {teste && <a href={teste} target="_blank" rel="noopener">Testar esse número</a>}
        </div>
      </form>
      <p role="status" className={r.erro ? "cartas-erro" : "cartas-ok"}>{r.erro ?? r.ok}</p>
    </section>
  );
}
