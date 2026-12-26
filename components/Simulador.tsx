"use client";
import Link from "next/link";
import { useState } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import Icone from "./Icone";

// Quanto da barra deslizante já foi percorrido, para o CSS pintar.
const preenchido = (v: number, min: number, max: number) => ({ "--p": `${max > min ? Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100)) : 0}%` }) as React.CSSProperties;
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

type Config = Conteudo["simulador"];
const faixas = (t: Config["imovel"]) => ({
  bem: [t.bemMin, t.bemMax, t.bemPasso, t.bemInicial],
  parcela: [t.parcelaMin, t.parcelaMax, t.parcelaPasso, t.parcelaInicial],
  prazo: [Math.max(1, t.prazoMin), Math.max(1, t.prazoMax), Math.max(1, t.prazoInicial)],
  atalhos: t.atalhos.split(",").map(Number).filter((n) => n > 0),
});

export default function Simulador({ dados, editar, estilos }: { dados: Config; editar?: boolean; estilos: Estilos }) {
  const { est, ed } = marcas(estilos, !!editar);
  const cfg = {
    taxaAdm: dados.taxaAdm / 100,
    reducao: Math.max(1, dados.parcelaReduzida) / 100,
    imovel: { rotulo: "o imóvel", ...faixas(dados.imovel) },
    carro: { rotulo: "o carro", ...faixas(dados.carro) },
  };
  const [tipo, setTipo] = useState<"imovel" | "carro">("imovel");
  const [modo, setModo] = useState<"bem" | "parcela">("bem");
  const c = cfg[tipo];
  const [valor, setValor] = useState(c.bem[3]);
  const [prazo, setPrazo] = useState(c.prazo[2]);
  const faixa = modo === "bem" ? c.bem : c.parcela;

  function trocar(t: "imovel" | "carro", m: "bem" | "parcela") {
    setTipo(t);
    setModo(m);
    setValor((m === "bem" ? cfg[t].bem : cfg[t].parcela)[3]);
    if (t !== tipo) setPrazo(cfg[t].prazo[2]);
  }

  // Parcela reduzida = fração da parcela cheia até a contemplação.
  const carta = modo === "bem" ? valor : (valor / cfg.reducao) * prazo / (1 + cfg.taxaAdm);
  const cheia = (carta * (1 + cfg.taxaAdm)) / prazo;
  const reduzida = cheia * cfg.reducao;

  return (
    <div className="simul card" id="simulador" data-track="simulador" {...est("cartao:simulador")}>
      <div className="simul-topo">
        <div>
          <span className="rotulo com-icone"><Icone nome="analisar" />Simulador</span>
          <h3 {...ed("simulador.titulo")}>{dados.titulo}</h3>
        </div>
        <div className="abas">
          {(["imovel", "carro"] as const).map((t) => (
            <button key={t} className={t === tipo ? "on" : ""} aria-pressed={t === tipo} onClick={() => trocar(t, modo)}>
              <Icone nome={t === "imovel" ? "casa" : "carro"} />{t === "imovel" ? "Imóvel" : "Carro"}
            </button>
          ))}
        </div>
      </div>
      <div className="modos">
        <button className={modo === "bem" ? "on" : ""} aria-pressed={modo === "bem"} onClick={() => trocar(tipo, "bem")}>
          <Icone nome="alvo" /><span><b>Sei quanto custa {c.rotulo}</b><small>quero ver a parcela</small></span>
        </button>
        <button className={modo === "parcela" ? "on" : ""} aria-pressed={modo === "parcela"} onClick={() => trocar(tipo, "parcela")}>
          <Icone nome="carteira" /><span><b>Sei quanto posso pagar</b><small>quero ver a carta</small></span>
        </button>
      </div>
      <div className="simul-corpo">
        <div>
          <label htmlFor="valor">{modo === "bem" ? `Quanto custa ${c.rotulo} que você quer?` : "Qual parcela cabe no seu mês?"}</label>
          <output className="campo"><i>R$</i>{valor.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</output>
          <input id="valor" type="range" min={faixa[0]} max={faixa[1]} step={faixa[2]} value={valor} style={preenchido(valor, faixa[0], faixa[1])} onChange={(e) => setValor(+e.target.value)} />
          <div className="limites"><span>{brl(faixa[0])}</span><span>{brl(faixa[1])}</span></div>
          <label htmlFor="prazo">Em quantos meses você quer pagar?</label>
          <output className="campo">{prazo}<i className="fim">meses</i></output>
          <input id="prazo" type="range" min={c.prazo[0]} max={c.prazo[1]} value={prazo} style={preenchido(prazo, c.prazo[0], c.prazo[1])} onChange={(e) => setPrazo(+e.target.value)} />
          <div className="limites"><span>{c.prazo[0]} meses</span><span>{c.prazo[1]} meses</span></div>
          <div className="atalhos">
            {c.atalhos.map((m) => (
              <button key={m} className={m === prazo ? "on" : ""} onClick={() => setPrazo(m)}>{m}x</button>
            ))}
          </div>
        </div>
        <aside className="resultado" aria-live="polite">
          <small>{modo === "bem" ? "Parcela reduzida, até a contemplação" : "Carta de crédito estimada"}</small>
          <strong>{brl(modo === "bem" ? reduzida : carta)}</strong>
          <dl>
            <div><dt>Carta de crédito</dt><dd>{brl(carta)}</dd></div>
            <div><dt>Prazo</dt><dd>{prazo} meses</dd></div>
            <div><dt>Parcela pós-contemplação</dt><dd>{brl(cheia)}</dd></div>
            <div><dt>Taxa de administração</dt><dd>{Math.round(cfg.taxaAdm * 100)}%</dd></div>
          </dl>
          {cfg.reducao < 1 && (
            <div className="explica">
              <Icone nome="queda" />
              <p>Você começa pagando <b>{Math.round(cfg.reducao * 100)}% da parcela</b> e segue assim até a contemplação. Com o crédito liberado, ela passa para <b>{brl(cheia)}</b> até o fim do plano.</p>
            </div>
          )}
          <p>Uma estimativa para você se planejar, com a taxa de administração dividida pelo prazo. O valor final vem na proposta do consultor.</p>
          <Link className="btn" href="/diagnostico" {...est("botao:simulador")}>Falar com um consultor</Link>
        </aside>
      </div>
    </div>
  );
}
