"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Conteudo } from "@/lib/content";
import type { Carta } from "@/lib/cartas";
import { marcas, type Estilos } from "@/lib/estilos";
import { mascara } from "@/lib/mascara";
import { calcular } from "@/lib/simulacao";
import { registrar } from "./Rastreador";
import { linkWhatsApp } from "./WhatsApp";
import Icone from "./Icone";
import Numero from "./Numero";
import PedidoCarta from "./PedidoCarta";
import RecursosProprios, { melhorCarta, useAnalise } from "./RecursosProprios";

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

export default function SimuladorRapido({ dados, textos, whatsapp, editar = false, estilos, onTipo, pedido, cartas = [], extras }: {
  dados: Conteudo["simulador"]; textos: Conteudo["lp"]; whatsapp: string; editar?: boolean; estilos: Estilos; onTipo: (tipo: Tipo) => void; pedido: { valor: number } | null;
  cartas?: Carta[]; extras: Conteudo["contempladas"]["administradoras"];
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

  // "Tenho recursos próprios": procura uma carta cadastrada cuja entrada caiba no valor.
  const [proprios, setProprios] = useState(false);
  const [recursos, setRecursos] = useState(0);
  const comRecursos = textos.mostrar.recursos && (editar || cartas.some((c) => c.entrada !== null));
  const ligado = comRecursos && proprios;
  const fase = useAnalise(ligado, recursos, tipo);
  const achada = ligado ? melhorCarta(cartas, tipo, recursos) : null;
  const turbo = fase === "pronto" && !!achada;
  // Carta aberta na janela de pedido.
  const [aberta, setAberta] = useState<Carta | null>(null);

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
    setProprios(false);
    setRecursos(0);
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

  const resumo = `${tipo === "imovel" ? "imóvel" : "carro"}, carta de ${brl(r.carta)} em ${prazo} meses, parcela de ${brl(reduz ? r.reduzida : r.cheia)}${ligado && recursos ? `, com ${brl(recursos)} de recursos próprios` : ""}`;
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
          simulacao: { tipo, modo, valor, prazo, recursos: ligado ? recursos : 0 }, origem: JSON.parse(sessionStorage.getItem("conq:origem") || "{}"),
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
    <>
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
          {comRecursos && (
            <button type="button" role="switch" aria-checked={proprios} className="chave" data-track="recursos-proprios" onClick={() => { setProprios(!proprios); setRecursos(0); setMexeu(true); }}>
              <span {...ed("lp.recursos.rotulo")}>{textos.recursos.rotulo}</span><i aria-hidden="true" />
            </button>
          )}
          <Suave>
          {ligado ? <RecursosProprios extras={extras} lp={textos} recursos={recursos} mudar={setRecursos} fase={fase} carta={achada} estilos={estilos} editar={editar} /> : <div className="troca">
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
          </div>}
          </Suave>
          <button key={turbo ? "carta" : "avancar"} className={turbo ? "btn turbo" : "btn"} onClick={() => (turbo && !editar ? setAberta(achada) : irPara(1))} {...est("botao:lp.avancar")}>{turbo ? textos.recursos.botao : textos.botaoAvancar} <span aria-hidden="true">→</span></button>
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
      <p className="rapido-aviso">{turbo ? "A transferência da cota depende de análise e aprovação da administradora." : "Estimativa. O valor final vem na proposta, conforme a administradora."}</p>
    </div>
    {aberta && <PedidoCarta carta={aberta} extras={extras} recursos={recursos} lp={textos} whatsapp={whatsapp} fechar={() => setAberta(null)} />}
    </>
  );
}
