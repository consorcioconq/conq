"use client";
import { useEffect, useRef, useState } from "react";

export default function MapaCalor({ pagina, largura, pontos }: { pagina: string; largura: number; pontos: [number, number, number][] }) {
  const moldura = useRef<HTMLDivElement>(null);
  const quadro = useRef<HTMLIFrameElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [altura, setAltura] = useState(900);
  const [escala, setEscala] = useState(1);

  useEffect(() => {
    const ajustar = () => setEscala(Math.min(1, (moldura.current?.clientWidth ?? largura) / largura));
    ajustar();
    addEventListener("resize", ajustar);
    // A página do iframe termina de carregar imagens e fontes aos poucos.
    const relogio = setInterval(() => {
      const h = quadro.current?.contentDocument?.body?.scrollHeight;
      if (h) setAltura(h);
    }, 1000);
    return () => { removeEventListener("resize", ajustar); clearInterval(relogio); };
  }, [largura, pagina]);

  useEffect(() => {
    const c = tela.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    c.width = largura * escala;
    c.height = altura * escala;
    const maior = Math.max(1, ...pontos.map((p) => p[2]));
    for (const [x, y, n] of pontos) {
      const px = x * c.width, py = y * c.height, raio = 30 * escala + 6;
      const g = ctx.createRadialGradient(px, py, 0, px, py, raio);
      // Amarelo, para se destacar do vermelho do site.
      g.addColorStop(0, `rgba(255, 222, 0, ${0.45 + 0.5 * (n / maior)})`);
      g.addColorStop(0.55, "rgba(255, 140, 0, .35)");
      g.addColorStop(1, "rgba(255, 140, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(px - raio, py - raio, raio * 2, raio * 2);
    }
  }, [pontos, altura, escala, largura]);

  return (
    <div className="mapa-moldura" ref={moldura}>
      <div className="mapa-area" style={{ width: largura * escala, height: altura * escala, overflow: "hidden" }}>
        <iframe ref={quadro} src={pagina} title="Prévia da página" style={{ width: largura, height: altura, transform: `scale(${escala})` }} />
        <canvas ref={tela} />
      </div>
    </div>
  );
}
