"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { reais, TIPOS, type Carta } from "@/lib/cartas";
import type { Conteudo } from "@/lib/content";
import { mascara } from "@/lib/mascara";
import Administradora, { logoDe } from "./Administradora";
import Icone from "./Icone";
import { linkWhatsApp } from "./WhatsApp";

// Janela do pedido de uma carta: a carta escolhida no alto e os dados de contato embaixo.
export default function PedidoCarta({ carta, recursos = 0, extras, lp, whatsapp, fechar }: { extras: Conteudo["contempladas"]["administradoras"]; carta: Carta; recursos?: number; lp: Conteudo["lp"]; whatsapp: string; fechar: () => void }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pronto, setPronto] = useState(false);
  useEffect(() => { if (!janela.current?.open) janela.current?.showModal(); }, []);

  const resumo = `${TIPOS[carta.tipo].toLowerCase()}, crédito de ${reais(carta.credito)}, ${carta.parcelas}x de ${reais(carta.parcela)}${carta.codigo ? `, cód. ${carta.codigo}` : ""}`;
  const zap = linkWhatsApp(whatsapp, `Olá! Tenho interesse na carta contemplada: ${resumo}.`);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErro("");
    setEnviando(true);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nome: f.get("nome"), telefone, site: f.get("site"), consentimento: f.get("consentimento") === "on",
          carta: carta.id, recursos, origem: JSON.parse(sessionStorage.getItem("conq:origem") || "{}"),
        }),
      });
      const resposta = await res.json().catch(() => ({}));
      if (res.ok) setPronto(true);
      else setErro(resposta.erro || "Não conseguimos enviar. Tente de novo.");
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <dialog ref={janela} className="carta-janela pedido" aria-label="Pedido da carta contemplada" onClose={fechar} onClick={(e) => e.target === e.currentTarget && fechar()}>
      <div className="pedido-carta">
        <button type="button" className="pedido-fechar" aria-label="Fechar" onClick={fechar}>×</button>
        <span className="pedido-tipo"><Icone nome={carta.tipo === "imovel" ? "casa" : "carro"} />{TIPOS[carta.tipo]} contemplado</span>
        <strong>{reais(carta.credito)}</strong>
        {logoDe(carta.administradora, extras) && <span className="adm-chapa"><Administradora nome={carta.administradora} extras={extras} /></span>}
        <dl>
          <div><dt>Entrada</dt><dd>{carta.entrada === null ? "Sob consulta" : reais(carta.entrada)}</dd></div>
          <div><dt>Parcelas</dt><dd>{carta.parcelas}x {reais(carta.parcela)}</dd></div>
          {carta.codigo && <div><dt>Código</dt><dd>{carta.codigo}</dd></div>}
        </dl>
        {recursos > 0 && carta.entrada !== null && recursos >= Number(carta.entrada) && <p>✓ Seu valor cobre a entrada</p>}
      </div>
      <div className="rapido">
        {pronto ? (
          <div className="rapido-tela rapido-pronto">
            <span className="rapido-ok"><Icone nome="check" /></span>
            <h2>Recebemos o seu interesse.</h2>
            <p>{lp.textoPronto}</p>
            {zap && <a className="btn zap" href={zap} target="_blank" rel="noopener">Chamar no WhatsApp agora</a>}
          </div>
        ) : (
          <form className="rapido-tela" onSubmit={enviar} noValidate>
            <h2>{lp.tituloContato}</h2>
            <label>Nome e sobrenome<input name="nome" autoComplete="name" placeholder="Como podemos te chamar?" /></label>
            <label>WhatsApp com DDD<input type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(00) 00000-0000" value={telefone} onChange={(e) => setTelefone(mascara(e.target.value))} /></label>
            <input name="site" tabIndex={-1} autoComplete="off" className="isca" aria-hidden="true" />
            <label className="marcar"><input type="checkbox" name="consentimento" /><span>Li a <Link href="/privacidade" target="_blank">política de privacidade</Link> e autorizo o contato por WhatsApp.</span></label>
            <p className="erro" role="alert">{erro}</p>
            <button className="btn" disabled={enviando}>{enviando ? "Enviando..." : lp.botaoEnviar} <span aria-hidden="true">→</span></button>
          </form>
        )}
      </div>
    </dialog>
  );
}
