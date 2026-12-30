"use client";
import { useEffect, useRef, useState } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import { calcular } from "@/lib/simulacao";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// A conta do exemplo do vídeo, feita com as mesmas regras do simulador.
export default function ExemploVideo({ lp, dados, estilos, editar, onSimular }: {
  lp: Conteudo["lp"]; dados: Conteudo["simulador"]; estilos: Estilos; editar: boolean; onSimular: (valor: number) => void;
}) {
  const { ed, est } = marcas(estilos, editar);
  const f = dados.imovel;
  const valor = Math.min(f.bemMax, Math.max(f.bemMin, lp.exemplo.valor));
  const prazo = Math.max(1, f.prazoInicial);
  const r = calcular(dados.taxaAdm, dados.parcelaReduzida, "bem", valor, prazo);
  const reduz = dados.parcelaReduzida < 100;
  const parcela = brl(reduz ? r.reduzida : r.cheia);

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
    <aside className={aberto ? "lpu-exemplo aberto" : "lpu-exemplo"}>
      <button type="button" className="exemplo-barra" aria-expanded={aberto} data-track="exemplo-abrir" onClick={() => setAberto(true)}>
        <span><small>{lp.exemplo.titulo}</small><b>{parcela}<em>/mês</em></b></span>
        <i aria-hidden="true">Ver conta</i>
      </button>
      {aberto && <div className="exemplo-fundo" onClick={() => setAberto(false)} />}
      <div className="exemplo-folha">
      <div className="exemplo-conta">
        <button type="button" className="exemplo-fechar" aria-label="Fechar" ref={fechar} onClick={() => setAberto(false)}>×</button>
        <h3 {...ed("lp.exemplo.titulo")}>{lp.exemplo.titulo}</h3>
        <small>Crédito de {brl(r.carta)} em {prazo} meses</small>
        <strong>{parcela}<em>/mês</em></strong>
        {reduz && <small>até a contemplação, depois {brl(r.cheia)}</small>}
        <p>Custo total estimado: <b>{brl(r.carta * (1 + dados.taxaAdm / 100))}</b>, com {dados.taxaAdm}% de taxa de administração.</p>
        <button type="button" className="btn" data-track="exemplo-video" onClick={() => onSimular(valor)} {...est("botao:lp.exemplo")}>{lp.exemplo.botao} <span aria-hidden="true">→</span></button>
        <small className="exemplo-nota" {...ed("lp.exemplo.nota")}>{lp.exemplo.nota}</small>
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
