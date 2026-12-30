"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import { calcular } from "@/lib/simulacao";
import { registrar } from "./Rastreador";
import { linkWhatsApp } from "./WhatsApp";
import Icone from "./Icone";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const preenchido = (v: number, min: number, max: number) => ({ "--p": `${max > min ? Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100)) : 0}%` }) as React.CSSProperties;
export const mascara = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};
type Tipo = "imovel" | "carro";
type Modo = "bem" | "parcela";

// O número "corre" até o novo valor, para a mudança ser percebida.
function Numero({ valor }: { valor: number }) {
  const [visto, setVisto] = useState(valor);
  const atual = useRef(valor);
  useEffect(() => {
    const de = atual.current;
    if (de === valor || matchMedia("(prefers-reduced-motion: reduce)").matches) { atual.current = valor; setVisto(valor); return; }
    const inicio = performance.now();
    let quadro = requestAnimationFrame(function passo(agora) {
      const t = Math.min(1, (agora - inicio) / 350);
      atual.current = de + (valor - de) * (1 - (1 - t) ** 3);
      setVisto(atual.current);
      if (t < 1) quadro = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(quadro);
  }, [valor]);
  return <>{brl(visto)}</>;
}

export default function SimuladorRapido({ dados, textos, whatsapp, editar = false, estilos, onTipo, pedido }: {
  dados: Conteudo["simulador"]; textos: Conteudo["lp"]; whatsapp: string; editar?: boolean; estilos: Estilos; onTipo: (tipo: Tipo) => void; pedido: { valor: number } | null;
}) {
  const { est, ed } = marcas(estilos, editar);
  const [passo, setPasso] = useState(0); // 0 simulação · 1 contato · 2 pronto
  const [mexeu, setMexeu] = useState(false);
  const [tipo, setTipo] = useState<Tipo>("imovel");
  const [modo, setModo] = useState<Modo>("bem");
  const [valor, setValor] = useState(dados.imovel.bemInicial);
  const [prazo, setPrazo] = useState(dados.imovel.prazoInicial);
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const t = dados[tipo];
  const faixa = modo === "bem" ? [t.bemMin, t.bemMax, t.bemPasso] : [t.parcelaMin, t.parcelaMax, t.parcelaPasso];
  const prazoMin = Math.max(1, t.prazoMin);
  const prazoMax = Math.max(1, t.prazoMax);
  const r = calcular(dados.taxaAdm, dados.parcelaReduzida, modo, valor, prazo);
  const reduz = dados.parcelaReduzida < 100;

  // O exemplo ao lado do vídeo abre o simulador já com o imóvel naquele valor.
  useEffect(() => {
    if (!pedido) return;
    setTipo("imovel");
    setModo("bem");
    setValor(pedido.valor);
    setPrazo(dados.imovel.prazoInicial);
    setPasso(0);
    setMexeu(true);
  }, [pedido, dados]);

  // Funil da landing page nas métricas.
  useEffect(() => registrar("quiz", { etapa: ["lp-inicio", "lp-contato", "lp-enviado"][passo] }), [passo]);
  useEffect(() => { if (mexeu) registrar("quiz", { etapa: "lp-valores" }); }, [mexeu]);

  function irPara(n: number) {
    setErro("");
    setPasso(n);
  }
  function escolher(novoTipo: Tipo) {
    setTipo(novoTipo);
    onTipo(novoTipo);
    setMexeu(true);
    setValor(modo === "bem" ? dados[novoTipo].bemInicial : dados[novoTipo].parcelaInicial);
    setPrazo(dados[novoTipo].prazoInicial);
  }
  function trocarModo(m: Modo) {
    setMexeu(true);
    setModo(m);
    setValor(m === "bem" ? t.bemInicial : t.parcelaInicial);
  }

  const resumo = `${tipo === "imovel" ? "imóvel" : "carro"}, carta de ${brl(r.carta)} em ${prazo} meses, parcela de ${brl(reduz ? r.reduzida : r.cheia)}`;
  const zap = linkWhatsApp(whatsapp, `Olá! Fiz uma simulação no site: ${resumo}.`);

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
          simulacao: { tipo, modo, valor, prazo }, origem: JSON.parse(sessionStorage.getItem("conq:origem") || "{}"),
        }),
      });
      const resposta = await res.json().catch(() => ({}));
      if (res.ok) irPara(2);
      else setErro(resposta.erro || "Não conseguimos enviar. Tente de novo.");
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="rapido" data-track="simulador-lp" {...est("cartao:lp.simulador")}>
      {passo > 0 && <ol className="rapido-passos" aria-label={`Passo ${passo + 1} de 3`}>
        {["Simulação", "Contato", "Pronto"].map((n, i) => <li key={n} className={i <= passo ? "on" : ""}>{n}</li>)}
      </ol>}

      {passo === 0 && (
        <div className="rapido-tela">
          <h2 {...ed("lp.pergunta")}>{textos.pergunta}</h2>
          <div className="escolhas">
            {(["imovel", "carro"] as const).map((k) => {
              const foto = textos[k === "imovel" ? "escolhaImovel" : "escolhaCarro"].imagem;
              return (
                <button key={k} className={tipo === k ? "on" : ""} aria-pressed={tipo === k} onClick={() => escolher(k)}>
                  {foto && <img src={foto} alt="" />}
                  <span><Icone nome={k === "imovel" ? "casa" : "carro"} /><b>{k === "imovel" ? "Imóvel" : "Carro"}</b></span>
                  {tipo === k && <i aria-hidden="true"><Icone nome="check" /></i>}
                </button>
              );
            })}
          </div>
          <div className="abas">
            <button className={modo === "bem" ? "on" : ""} aria-pressed={modo === "bem"} onClick={() => trocarModo("bem")}>Pelo valor do bem</button>
            <button className={modo === "parcela" ? "on" : ""} aria-pressed={modo === "parcela"} onClick={() => trocarModo("parcela")}>Pela parcela</button>
          </div>
          <div className="rapido-resultado" aria-live="polite">
            <small>{modo === "bem" ? (reduz ? "Parcela reduzida, até a contemplação" : "Parcela estimada") : "Carta de crédito estimada"}</small>
            <strong><Numero valor={modo === "bem" ? (reduz ? r.reduzida : r.cheia) : r.carta} /></strong>
            <small>{reduz ? `depois de contemplado: ${brl(r.cheia)}` : `taxa de administração de ${dados.taxaAdm}%`}</small>
          </div>
          <label htmlFor="lp-valor"><span>{modo === "bem" ? "Valor do bem" : "Parcela por mês"}</span><b>{brl(valor)}</b></label>
          <input id="lp-valor" type="range" min={faixa[0]} max={faixa[1]} step={faixa[2]} value={valor} style={preenchido(valor, faixa[0], faixa[1])} onChange={(e) => { setMexeu(true); setValor(+e.target.value); }} />
          <label htmlFor="lp-prazo"><span>Prazo</span><b>{prazo} meses</b></label>
          <input id="lp-prazo" type="range" min={prazoMin} max={prazoMax} value={prazo} style={preenchido(prazo, prazoMin, prazoMax)} onChange={(e) => { setMexeu(true); setPrazo(+e.target.value); }} />
          <button className="btn" onClick={() => irPara(1)} {...est("botao:lp.avancar")}>{textos.botaoAvancar} <span aria-hidden="true">→</span></button>
        </div>
      )}

      {passo === 1 && (
        <form className="rapido-tela" onSubmit={enviar} noValidate>
          <h2>{textos.tituloContato}</h2>
          <p className="rapido-resumo">Sua simulação: {resumo}.</p>
          <label>Nome e sobrenome<input name="nome" autoComplete="name" /></label>
          <label>WhatsApp com DDD<input type="tel" inputMode="tel" autoComplete="tel-national" value={telefone} onChange={(e) => setTelefone(mascara(e.target.value))} /></label>
          <input name="site" tabIndex={-1} autoComplete="off" className="isca" aria-hidden="true" />
          <label className="marcar"><input type="checkbox" name="consentimento" /><span>Li a <Link href="/privacidade" target="_blank">política de privacidade</Link> e autorizo o contato por WhatsApp.</span></label>
          <p className="erro" role="alert">{erro}</p>
          <button className="btn" disabled={enviando}>{enviando ? "Enviando..." : textos.botaoEnviar} <span aria-hidden="true">→</span></button>
          <button type="button" className="voltar" onClick={() => irPara(0)}>‹ Voltar</button>
        </form>
      )}

      {passo === 2 && (
        <div className="rapido-tela rapido-pronto">
          <span className="rapido-ok"><Icone nome="check" /></span>
          <h2>{textos.tituloPronto}</h2>
          <p>{textos.textoPronto}</p>
          <p className="rapido-resumo">{resumo}</p>
          {zap && <a className="btn zap" href={zap} target="_blank" rel="noopener">Chamar no WhatsApp agora</a>}
          <Link className="link" href="/diagnostico">Ver se o meu perfil é compatível <span>→</span></Link>
        </div>
      )}
      <p className="rapido-aviso">Estimativa. O valor final vem na proposta, conforme a administradora.</p>
    </div>
  );
}
