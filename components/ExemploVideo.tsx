"use client";
import { useEffect, useRef, useState } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import { calcular } from "@/lib/simulacao";
import Numero from "./Numero";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// O card do exemplo, feito com as mesmas regras do simulador.
export default function ExemploVideo({ lp, dados, estilos, editar, sozinho, onSimular }: {
  lp: Conteudo["lp"]; dados: Conteudo["simulador"]; estilos: Estilos; editar: boolean; sozinho?: boolean; onSimular: (valor: number) => void;
}) {
  const { ed, est } = marcas(estilos, editar);
  const f = dados.imovel;
  const dentro = (v: number) => Math.min(f.bemMax, Math.max(f.bemMin, v));
  // O visitante compara o valor do exemplo com um menor e um maior.
  const valores = [...new Set([300000, lp.exemplo.valor, 800000].map(dentro))].sort((a, b) => a - b);
  const [valor, setValor] = useState(dentro(lp.exemplo.valor));
  // No editor, o valor digitado aparece na hora.
  useEffect(() => setValor(Math.min(f.bemMax, Math.max(f.bemMin, lp.exemplo.valor))), [lp.exemplo.valor, f.bemMin, f.bemMax]);
  const prazo = Math.max(1, f.prazoInicial);
  const r = calcular(dados.taxaAdm, dados.parcelaReduzida, "bem", valor, prazo);
  const reduz = dados.parcelaReduzida < 100;
  const mensal = reduz ? r.reduzida : r.cheia;
  const parcela = brl(mensal);
  const total = r.carta * (1 + dados.taxaAdm / 100);

  // No celular o exemplo fica recolhido numa barra e sobe por cima do vídeo ao tocar.
  const [aberto, setAberto] = useState(false);
  const fechar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!aberto) return;
    fechar.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [aberto]);

  return (
    <aside className={sozinho ? "lpu-exemplo sozinho" : aberto ? "lpu-exemplo aberto" : "lpu-exemplo"}>
      <button type="button" className="exemplo-barra" aria-expanded={aberto} data-track="exemplo-abrir" onClick={() => setAberto(true)}>
        <span><small>{lp.exemplo.titulo}</small><b>{parcela}<em>/mês</em></b></span>
        <i aria-hidden="true">Ver conta</i>
      </button>
      {aberto && <div className="exemplo-fundo" onClick={() => setAberto(false)} />}
      <div className="exemplo-folha">
      {/* Entra de costas, com a marca, e gira para mostrar a conta. */}
      <div className="exemplo-giro">
      <div className="exemplo-conta">
        <button type="button" className="exemplo-fechar" aria-label="Fechar" ref={fechar} onClick={() => setAberto(false)}>×</button>
        <header>
          <h3 {...ed("lp.exemplo.titulo")}>{lp.exemplo.titulo}</h3>
          <div role="group" aria-label="Valor do crédito">
            {valores.map((v) => <button key={v} type="button" aria-pressed={v === valor} data-track="exemplo-valor" onClick={() => setValor(v)}>{v >= 1e6 ? `${(v / 1e6).toLocaleString("pt-BR")} mi` : `${Math.round(v / 1000)} mil`}</button>)}
          </div>
        </header>
        <div className="exemplo-corpo">
          <small>Parcela {reduz ? "até a contemplação" : "do consórcio"}</small>
          <strong><Numero valor={mensal} /><em>/mês</em></strong>
          <dl>
            <div><dt>Prazo</dt><dd>{prazo} meses</dd></div>
            <div><dt>{reduz ? "Depois de contemplar" : "Juros"}</dt><dd>{reduz ? <Numero valor={r.cheia} /> : "Sem juros"}</dd></div>
          </dl>
          {/* Crédito e taxa lado a lado, na proporção de cada um no custo total. */}
          <div className="exemplo-total">
            <span>Custo total estimado <b><Numero valor={total} /></b></span>
            <i aria-hidden="true"><i style={{ flexGrow: 100 }} /><i style={{ flexGrow: dados.taxaAdm }} /></i>
            <span><span>Crédito {brl(r.carta)}</span><span>Taxa {dados.taxaAdm}%</span></span>
          </div>
          <button type="button" className="btn" data-track="exemplo-video" onClick={() => onSimular(valor)} {...est("botao:lp.exemplo")}>{lp.exemplo.botao} <span aria-hidden="true">→</span></button>
          <small className="exemplo-nota" {...ed("lp.exemplo.nota")}>{lp.exemplo.nota}</small>
        </div>
      </div>
      <div className="bilhete-verso" aria-hidden="true"><img src="/brand/conq-logo-white.svg" alt="" /></div>
      </div>
      <ul>
        {lp.video.pontos.map((p, i) => (
          <li key={i} style={{ animationDelay: `${1 + i * 0.35}s` }}><span {...ed(`lp.video.pontos.${i}.texto`)}>{p.texto}</span></li>
        ))}
      </ul>
      </div>
    </aside>
  );
}
