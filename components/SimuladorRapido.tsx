"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import { mascara } from "@/lib/mascara";
import { calcular } from "@/lib/simulacao";
import { registrar } from "./Rastreador";
import { linkWhatsApp } from "./WhatsApp";
import Icone from "./Icone";
import Numero from "./Numero";
import { Bilhete, Entrada, MINIMO_RECURSOS } from "./RecursosProprios";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const preenchido = (v: number, min: number, max: number) => ({ "--p": `${max > min ? Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100)) : 0}%` }) as React.CSSProperties;
type Tipo = "imovel" | "carro";
type Modo = "bem" | "parcela";

// A altura acompanha o conteúdo aos poucos, para o cartão não pular quando ele muda.
function Suave({ children }: { children: React.ReactNode }) {
  const dentro = useRef<HTMLDivElement>(null);
  const [altura, setAltura] = useState<number>();
  useEffect(() => {
    const el = dentro.current;
    if (!el) return;
    // Escondido (outra aba aberta) mede zero: mantém a última altura.
    const obs = new ResizeObserver(() => el.offsetHeight && setAltura(el.offsetHeight));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return <div className="suave" style={{ height: altura && altura + 24 }}><div ref={dentro}>{children}</div></div>;
}

export default function SimuladorRapido({ dados, textos, whatsapp, editar = false, estilos, onTipo, pedido }: {
  dados: Conteudo["simulador"]; textos: Conteudo["lp"]; whatsapp: string; editar?: boolean; estilos: Estilos; onTipo: (tipo: Tipo) => void; pedido: { valor: number } | null;
}) {
  const { est, ed } = marcas(estilos, editar);
  const [passo, setPasso] = useState(0); // 0 simulação · 1 bilhete · 2 contato · 3 enviado
  const [mexeu, setMexeu] = useState(false);
  const [tipo, setTipo] = useState<Tipo>("imovel");
  const [modo, setModo] = useState<Modo>("bem");
  const [valor, setValor] = useState(dados.imovel.bemInicial);
  const [prazo, setPrazo] = useState(dados.imovel.prazoInicial);
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // "Tenho recursos próprios": o valor serve de entrada e é descontado da carta.
  const [proprios, setProprios] = useState(false);
  const [recursos, setRecursos] = useState(0);
  const [avisoEntrada, setAvisoEntrada] = useState("");
  const ligado = textos.mostrar.recursos && proprios;
  const entrada = ligado && recursos >= MINIMO_RECURSOS && (modo === "parcela" || recursos < valor) ? recursos : 0;
  // O bilhete chega depois de uma breve análise.
  const [analisado, setAnalisado] = useState(false);
  useEffect(() => {
    if (passo !== 1) return;
    const espera = setTimeout(() => setAnalisado(true), 2700);
    return () => clearTimeout(espera);
  }, [passo]);

  const t = dados[tipo];
  const faixa = modo === "bem" ? [t.bemMin, t.bemMax, t.bemPasso] : [t.parcelaMin, t.parcelaMax, t.parcelaPasso];
  const prazoMin = Math.max(1, t.prazoMin);
  const prazoMax = Math.max(1, t.prazoMax);
  // Pelo valor do bem, a carta é o que falta depois da entrada.
  const r = calcular(dados.taxaAdm, dados.parcelaReduzida, modo, modo === "bem" ? valor - entrada : valor, prazo);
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
    setProprios(false);
    setRecursos(0);
    setAvisoEntrada("");
  }, [pedido, dados]);

  // Na página com rolagem, o alto do formulário poderia ficar fora da tela.
  const cartao = useRef<HTMLDivElement>(null);
  useEffect(() => { if (passo > 0) cartao.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [passo]);

  // Funil da landing page nas métricas.
  useEffect(() => registrar("quiz", { etapa: ["lp-inicio", "lp-resultado", "lp-contato", "lp-enviado"][passo] }), [passo]);
  useEffect(() => { if (mexeu) registrar("quiz", { etapa: "lp-valores" }); }, [mexeu]);

  function irPara(n: number) {
    setErro("");
    setPasso(n);
    if (n === 0) setAnalisado(false);
  }
  // Código da simulação gravada: vai na mensagem e no contato.
  const [codigo, setCodigo] = useState("");
  const origem = () => JSON.parse(sessionStorage.getItem("conq:origem") || "{}");
  // Ao ligar, o cursor já fica no campo da entrada. O foco precisa acontecer no próprio toque,
  // para o teclado do celular abrir; por isso a tela é atualizada antes.
  function alternarProprios() {
    flushSync(() => { setProprios(!proprios); setRecursos(0); setAvisoEntrada(""); setMexeu(true); });
    if (!proprios && !editar) document.getElementById("lp-recursos")?.focus({ preventScroll: true });
  }
  function verResultado() {
    if (ligado && !entrada) return setAvisoEntrada(recursos < MINIMO_RECURSOS ? `Informe uma entrada a partir de ${brl(MINIMO_RECURSOS)}.` : "A entrada precisa ser menor que o valor do bem.");
    irPara(1);
    setCodigo("");
    if (editar) return;
    // Sem esperar: se a gravação falhar, o visitante segue do mesmo jeito.
    fetch("/api/simulacao", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ simulacao: { tipo, modo, valor, prazo, recursos: entrada }, origem: origem() }),
    }).then((res) => res.json()).then((d) => setCodigo(d.codigo ?? "")).catch(() => {});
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

  const resumo = `${tipo === "imovel" ? "imóvel" : "carro"}, carta de ${brl(r.carta)} em ${prazo} meses, parcela de ${brl(reduz ? r.reduzida : r.cheia)}${entrada ? `, com entrada de ${brl(entrada)}` : ""}`;
  const zap = linkWhatsApp(whatsapp, [
    "Olá! Fiz uma simulação no site da CONQ:",
    `• Objetivo: ${tipo === "imovel" ? "Imóvel" : "Carro"}`,
    `• Carta de crédito: ${brl(r.carta)}`,
    entrada ? `• Entrada: ${brl(entrada)}` : "",
    `• Prazo: ${prazo} meses`,
    `• Parcela: ${brl(reduz ? r.reduzida : r.cheia)}${reduz ? " até a contemplação" : ""}`,
    codigo && `Código: ${codigo}`,
    "Quero saber qual carta se encaixa no meu perfil.",
  ].filter(Boolean).join("\n"));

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
          simulacao: { tipo, modo, valor, prazo, recursos: entrada, codigo }, origem: origem(),
        }),
      });
      const resposta = await res.json().catch(() => ({}));
      if (res.ok) irPara(3);
      else setErro(resposta.erro || "Não conseguimos enviar. Tente de novo.");
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="rapido" ref={cartao} data-track="simulador-lp" {...est("cartao:lp.simulador")}>
      {passo > 0 && <ol className="rapido-passos" aria-label={`Passo ${passo + 1} de 4`}>
        {["Simulação", "Resultado", "Contato", "Pronto"].map((n, i) => <li key={n} className={i <= passo ? "on" : ""}>{n}</li>)}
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
          {textos.mostrar.recursos && (
            <div className={ligado ? "linha-entrada ligada" : "linha-entrada"}>
              <button type="button" role="switch" aria-checked={proprios} className="chave" data-track="recursos-proprios" onClick={alternarProprios}>
                <span {...ed("lp.recursos.rotulo")}>{textos.recursos.rotulo}</span><i aria-hidden="true" />
              </button>
              <Entrada lp={textos} ligada={ligado} valor={recursos} mudar={(v) => { setRecursos(v); setAvisoEntrada(""); setMexeu(true); }} erro={avisoEntrada} />
            </div>
          )}
          <Suave>
          <div className="troca">
          {ligado && <small id="lp-recursos-aviso" role="status" className={avisoEntrada ? "entrada-aviso erro" : "entrada-aviso"}>{avisoEntrada || `Valor mínimo da entrada: ${brl(MINIMO_RECURSOS)}`}</small>}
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
          </div>
          </Suave>
          <button type="button" className="btn" data-track="simular-resultado" onClick={verResultado} {...est("botao:lp.avancar")}>{textos.botaoAvancar} <span aria-hidden="true">→</span></button>
        </div>
      )}

      {passo === 1 && (
        <div className="rapido-tela">
          <Bilhete lp={textos} pronto={analisado} estilos={estilos} editar={editar} />
          {analisado && (
            <div className="recursos-acoes">
              {zap && <a className="btn zap" href={editar ? undefined : zap} target="_blank" rel="noopener" data-track="whatsapp"><span {...ed("lp.recursos.botao")}>{textos.recursos.botao}</span></a>}
              <button type="button" className="btn turbo" data-track="carta-interesse" onClick={() => irPara(2)}><span {...ed("lp.recursos.contato")}>{textos.recursos.contato}</span></button>
            </div>
          )}
          <button type="button" className="voltar" onClick={() => irPara(0)}>‹ Refazer a simulação</button>
        </div>
      )}

      {passo === 2 && (
        <form className="rapido-tela" onSubmit={enviar} noValidate>
          <h2>{textos.tituloContato}</h2>
          <p className="rapido-resumo">Sua simulação: {resumo}.</p>
          <label>Nome e sobrenome<input name="nome" autoComplete="name" /></label>
          <label>WhatsApp com DDD<input type="tel" inputMode="tel" autoComplete="tel-national" value={telefone} onChange={(e) => setTelefone(mascara(e.target.value))} /></label>
          <input name="site" tabIndex={-1} autoComplete="off" className="isca" aria-hidden="true" />
          <label className="marcar"><input type="checkbox" name="consentimento" /><span>Li a <Link href="/privacidade" target="_blank">política de privacidade</Link> e autorizo o contato por WhatsApp.</span></label>
          <p className="erro" role="alert">{erro}</p>
          <button className="btn" disabled={enviando}>{enviando ? "Enviando..." : textos.botaoEnviar} <span aria-hidden="true">→</span></button>
          <button type="button" className="voltar" onClick={() => irPara(1)}>‹ Voltar</button>
        </form>
      )}

      {passo === 3 && (
        <div className="rapido-tela rapido-pronto">
          <span className="rapido-ok"><Icone nome="check" /></span>
          <h2>{textos.tituloPronto}</h2>
          <p>{textos.textoPronto}</p>
          <p className="rapido-resumo">{resumo}</p>
          {zap && <a className="btn zap" href={zap} target="_blank" rel="noopener">Chamar no WhatsApp agora</a>}
          <Link className="link" href="/diagnostico">Ver se o meu perfil é compatível <span>→</span></Link>
        </div>
      )}
      <p className="rapido-aviso">{passo > 0 ? "Sujeito à análise da administradora. Contemplação por sorteio ou lance, sem data garantida." : "Estimativa. O valor final vem na proposta, conforme a administradora."}</p>
    </div>
  );
}
