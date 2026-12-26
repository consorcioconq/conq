"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { registrar } from "./Rastreador";
import { ativas, type Respostas } from "@/lib/perguntas";

type Resultado = { rota: "A" | "D"; carta: number | null };
const mascara = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};

export default function Diagnostico() {
  const [passo, setPasso] = useState(-1); // -1 = abertura
  const [respostas, setRespostas] = useState<Respostas>({});
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const lista = ativas(respostas);
  const pergunta = lista[passo];
  const etapa = resultado ? "resultado" : passo < 0 ? "inicio" : pergunta?.id ?? "contato";

  // Funil: registra cada etapa exibida.
  useEffect(() => registrar("quiz", { etapa }), [etapa]);

  function responder(id: string, k: string) {
    const novas = { ...respostas, [id]: k };
    // Trocar o objetivo invalida as opções que dependem dele.
    if (id === "obj" && respostas.obj !== k) { delete novas.valor; delete novas.lance; }
    setRespostas(novas);
    setPasso(passo + 1);
  }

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
          nome: f.get("nome"), email: f.get("email"), telefone, site: f.get("site"),
          maior: f.get("maior") === "on", consentimento: f.get("consentimento") === "on",
          respostas, origem: JSON.parse(sessionStorage.getItem("conq:origem") || "{}"),
        }),
      });
      const dados = await res.json();
      if (!res.ok) return setErro(dados.erro);
      setResultado(dados);
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  if (resultado)
    return resultado.rota === "A" ? (
      <>
        <h2>Seu perfil é compatível com um consórcio.</h2>
        {resultado.carta && <div className="destaque-carta"><small>Carta estimada de até</small><strong>{resultado.carta.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })}</strong></div>}
        <p>Um consultor vai falar com você pelo WhatsApp para combinar uma conversa. A estimativa depende das condições da administradora.</p>
        <Link href="/" className="btn">Voltar para o site</Link>
      </>
    ) : (
      <>
        <h2>Obrigado por responder com sinceridade.</h2>
        <p>Pelo que você contou, este talvez não seja o melhor momento para assumir uma parcela. Quando isso mudar, vai ser um prazer conversar.</p>
        <Link href="/" className="btn">Voltar para o site</Link>
      </>
    );

  if (passo < 0)
    return (
      <>
        <h2>O consórcio faz sentido para o seu plano?</h2>
        <p>São poucas perguntas de um toque e leva cerca de um minuto.</p>
        <button className="btn" onClick={() => setPasso(0)}>Começar o diagnóstico</button>
      </>
    );

  return (
    <>
      <div className="progresso">
        <button onClick={() => { setErro(""); setPasso(passo - 1); }} aria-label="Voltar">‹</button>
        <progress value={passo} max={lista.length + 1} />
        <span>{pergunta ? `${passo + 1} de ${lista.length}` : "Último passo"}</span>
      </div>
      {pergunta ? (
        <>
          <h3>{pergunta.titulo}</h3>
          <p>{pergunta.ajuda ?? "Escolha uma opção."}</p>
          <div className="opcoes">
            {pergunta.opcoes(respostas).map((o) => (
              <button key={o.k} className={respostas[pergunta.id] === o.k ? "on" : ""} onClick={() => responder(pergunta.id, o.k)}>{o.l}</button>
            ))}
          </div>
        </>
      ) : (
        <form onSubmit={enviar} noValidate>
          <h3>Para quem é o diagnóstico?</h3>
          <label>Nome e sobrenome<input name="nome" autoComplete="name" /></label>
          <label>WhatsApp com DDD<input type="tel" inputMode="tel" autoComplete="tel-national" value={telefone} onChange={(e) => setTelefone(mascara(e.target.value))} /></label>
          <label>E-mail<input name="email" type="email" autoComplete="email" /></label>
          <input name="site" tabIndex={-1} autoComplete="off" className="isca" aria-hidden="true" />
          <label className="marcar"><input type="checkbox" name="maior" defaultChecked /> Tenho 18 anos ou mais</label>
          <label className="marcar"><input type="checkbox" name="consentimento" /><span>Li a <Link href="/privacidade" target="_blank">política de privacidade</Link> e autorizo o contato por WhatsApp e e-mail.</span></label>
          <p className="erro" role="alert">{erro}</p>
          <button className="btn" disabled={enviando}>{enviando ? "Enviando..." : "Ver meu diagnóstico"}</button>
        </form>
      )}
    </>
  );
}
