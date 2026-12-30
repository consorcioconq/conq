"use client";
import { useEffect, useState } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import { calcular } from "@/lib/simulacao";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const TEMPO = 5000; // cada cena

const Casa = () => (
  <svg className="anim-casa" viewBox="0 0 120 100" aria-hidden="true">
    <path className="telhado" d="M8 46 60 8l52 38Z" />
    <path className="parede" d="M20 44h80v50H20Z" />
    <path className="porta" d="M51 62h18v32H51Z" />
    <path className="janela" d="M28 54h16v16H28ZM76 54h16v16H76Z" />
  </svg>
);

// Animação "duas formas de comprar a mesma casa", em quatro cenas, com as contas do simulador.
export default function AnimacaoCompara({ lp, dados, estilos, editar, onSimular }: {
  lp: Conteudo["lp"]; dados: Conteudo["simulador"]; estilos: Estilos; editar: boolean; onSimular: (valor: number) => void;
}) {
  const { ed, est } = marcas(estilos, editar);
  const a = lp.animacao;
  const f = dados.imovel;
  const dentro = (v: number) => Math.min(f.bemMax, Math.max(f.bemMin, v));
  const valores = [...new Set([300000, lp.exemplo.valor, 800000].map(dentro))].sort((x, y) => x - y);
  const [valor, setValor] = useState(dentro(lp.exemplo.valor));
  const [cena, setCena] = useState(0);
  const [tocando, setTocando] = useState(!editar);

  const prazo = Math.max(1, f.prazoInicial);
  const r = calcular(dados.taxaAdm, dados.parcelaReduzida, "bem", valor, prazo);
  const reduz = dados.parcelaReduzida < 100;
  const parcela = reduz ? r.reduzida : r.cheia;
  const total = r.cheia * prazo;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setTocando(false);
  }, []);
  useEffect(() => {
    if (!tocando) return;
    const espera = setTimeout(() => setCena((c) => (c + 1) % a.cenas.length), TEMPO);
    return () => clearTimeout(espera);
  }, [tocando, cena, a.cenas.length]);

  const texto = a.cenas[cena];

  return (
    <div className={tocando ? "anim" : "anim parada"} data-track="animacao-video">
      {/* A chave reinicia os movimentos da cena. */}
      <div className={`anim-palco cena-${cena}`} key={`${cena}-${valor}`}>
        {cena === 0 && (
          <div className="anim-centro">
            <Casa />
            <span className="anim-preco">{brl(valor)}</span>
          </div>
        )}
        {(cena === 1 || cena === 2) && (
          <div className="anim-troca">
            <div className="anim-conta">
              <small>Sua reserva</small>
              <b>{cena === 1 ? brl(0) : brl(valor - parcela)}</b>
              <span><i /></span>
              <em>{cena === 1 ? `saíram ${brl(valor)} de uma vez` : `saíram ${brl(parcela)} neste mês`}</em>
            </div>
            <div className="anim-moedas" aria-hidden="true">{Array.from({ length: cena === 1 ? 9 : 1 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.12}s` }}>R$</i>)}</div>
            <div className="anim-destino">
              <Casa />
              <em>{cena === 1 ? "Casa comprada" : "Vem na contemplação"}</em>
            </div>
          </div>
        )}
        {cena === 3 && (
          <div className="anim-total">
            <div className="anim-barras">
              <div><b>{brl(valor)}</b><i style={{ height: `${(valor / total) * 100}%` }} /><small>À vista</small></div>
              <div className="consorcio"><b>{brl(total)}</b><i style={{ height: "100%" }} /><small>Consórcio, com {dados.taxaAdm}% de taxa</small></div>
            </div>
            <p>{prazo} meses{reduz && <>: {brl(r.reduzida)} até a contemplação, depois {brl(r.cheia)}</>}. Contemplação por sorteio ou lance, sem data garantida.</p>
          </div>
        )}
      </div>

      <div className="anim-texto" aria-live="polite">
        <b {...ed(`lp.animacao.cenas.${cena}.titulo`)}>{texto.titulo}</b>
        <p {...ed(`lp.animacao.cenas.${cena}.texto`)}>{texto.texto}</p>
      </div>

      <div className="anim-controles">
        <button type="button" className="anim-tocar" aria-label={tocando ? "Pausar" : "Continuar"} onClick={() => setTocando(!tocando)}>{tocando ? "❚❚" : "▶"}</button>
        <div className="anim-passos">
          {a.cenas.map((c, i) => (
            <button key={i} type="button" className={i === cena ? "on" : i < cena ? "foi" : ""} aria-label={`Cena ${i + 1}: ${c.titulo}`} aria-current={i === cena} onClick={() => setCena(i)}><i style={{ animationDuration: `${TEMPO}ms` }} /></button>
          ))}
        </div>
      </div>

      <div className="anim-rodape">
        <div className="anim-valores" role="group" aria-label="Valor da casa">
          {valores.map((v) => <button key={v} type="button" aria-pressed={v === valor} onClick={() => setValor(v)}>{v >= 1e6 ? `${(v / 1e6).toLocaleString("pt-BR")} mi` : `${Math.round(v / 1000)} mil`}</button>)}
        </div>
        <button type="button" className="btn" onClick={() => !editar && onSimular(valor)} {...est("botao:lp.exemplo")}>{lp.exemplo.botao} <span aria-hidden="true">→</span></button>
      </div>
    </div>
  );
}
