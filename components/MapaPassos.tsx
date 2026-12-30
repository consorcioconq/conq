"use client";
import { useEffect, useRef, useState } from "react";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import Icone from "./Icone";

const DURACAO = 4.5; // segundos para a linha ir do começo ao destino

const Traco = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const CALCULADORA = "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0";
const TACA = "M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8 20h8M10 17h4";

// Caminho que se desenha e acende uma parada de cada vez, até a casa ou o carro.
export default function MapaPassos({ lp, tipo, estilos, editar }: { lp: Conteudo["lp"]; tipo: "imovel" | "carro" | null; estilos: Estilos; editar: boolean }) {
  const { ed } = marcas(estilos, editar);
  const area = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState({ l: 0, a: 0 });
  const [tocadas, setTocadas] = useState<number[]>([]);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const obs = new ResizeObserver(() => setTam({ l: el.clientWidth, a: el.clientHeight }));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const paradas = [
    ...lp.passos.map((p, i) => ({ ...p, caminho: `lp.passos.${i}` })),
    { ...lp.destino, caminho: "lp.destino" },
  ];
  const n = paradas.length;
  const pe = tam.l < 700; // tela estreita: o caminho desce

  const pontos = paradas.map((_, i) => {
    const t = n > 1 ? i / (n - 1) : 0;
    if (pe) return { x: i % 2 ? 58 : 30, y: 36 + t * (tam.a - 72) };
    const margem = tam.l / (n * 2);
    // Sobe em direção ao destino, ondulando: os pontos baixos têm o texto embaixo, os altos em cima.
    return { x: margem + t * (tam.l - margem * 2), y: tam.a * (0.62 - t * 0.24 + (i % 2 ? -0.1 : 0.1)) };
  });
  const d = pontos.map((p, i) => {
    if (!i) return `M ${p.x} ${p.y}`;
    const a = pontos[i - 1];
    return pe ? `C ${a.x} ${(a.y + p.y) / 2}, ${p.x} ${(a.y + p.y) / 2}, ${p.x} ${p.y}` : `C ${(a.x + p.x) / 2} ${a.y}, ${(a.x + p.x) / 2} ${p.y}, ${p.x} ${p.y}`;
  }).join(" ");

  // Cada parada acende quando a ponta da linha chega nela.
  const trechos = pontos.map((p, i) => (i ? Math.hypot(p.x - pontos[i - 1].x, p.y - pontos[i - 1].y) : 0));
  const total = trechos.reduce((s, v) => s + v, 0) || 1;
  const chegada = trechos.map((_, i) => (trechos.slice(0, i + 1).reduce((s, v) => s + v, 0) / total) * DURACAO);

  const icone = (i: number) => {
    if (i === n - 1) return <Icone nome={tipo === "carro" ? "carro" : "casa"} />;
    if (i === 0) return <Traco d={CALCULADORA} />;
    if (i === 1) return <Icone nome="conversar" />;
    if (i === 2) return <Icone nome="carteira" />;
    return <Traco d={TACA} />;
  };

  return (
    <div className={`mapa${pe ? " pe" : ""}${editar ? " parado" : ""}`} ref={area}>
      {tam.l > 0 && <>
        <svg className="mapa-linha" width={tam.l} height={tam.a} aria-hidden="true">
          <path className="mapa-guia" d={d} />
          <path className="mapa-trilha" d={d} pathLength={1} style={{ animationDuration: `${DURACAO}s` }} />
        </svg>
        {!editar && <i className="mapa-ponto" aria-hidden="true" style={{ offsetPath: `path("${d}")`, animationDuration: `${DURACAO}s` }} />}
        <ol>
          {paradas.map((p, i) => (
            <li key={p.caminho} className={`${i === n - 1 ? "destino " : ""}${!pe && i % 2 ? "cima" : "baixo"}${tocadas.includes(i) ? " ja" : ""}`}
              style={{ left: pontos[i].x, top: pontos[i].y, animationDelay: `${chegada[i]}s`, width: pe ? tam.l - pontos[i].x - 4 : Math.min(230, tam.l / n + 24) }}
              onClick={() => setTocadas((t) => [...t, i])}>
              <span className="mapa-marco">{icone(i)}{i < n - 1 && <em>{i + 1}</em>}</span>
              <span className="mapa-texto"><b {...ed(`${p.caminho}.titulo`)}>{p.titulo}</b><small {...ed(`${p.caminho}.texto`)}>{p.texto}</small></span>
            </li>
          ))}
        </ol>
      </>}
    </div>
  );
}
