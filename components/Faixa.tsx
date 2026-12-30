"use client";
import { useEffect, useRef } from "react";

// Uma linha só, que se arrasta para o lado (com o dedo ou o mouse). A borda esfuma onde há mais para ver.
export default function Faixa({ rotulo, className, children }: { rotulo: string; className: string; children: React.ReactNode }) {
  const linha = useRef<HTMLDivElement>(null);

  const esfumar = () => {
    const el = linha.current;
    if (!el) return;
    el.style.setProperty("--esq", el.scrollLeft > 4 ? "48px" : "0px");
    el.style.setProperty("--dir", el.scrollLeft + el.clientWidth < el.scrollWidth - 4 ? "48px" : "0px");
  };
  useEffect(() => {
    const obs = new ResizeObserver(esfumar);
    if (linha.current) obs.observe(linha.current);
    return () => obs.disconnect();
  }, []);

  // O toque já rola sozinho; o mouse precisa arrastar.
  function arrastar(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = e.currentTarget;
    const x = e.clientX;
    const inicio = el.scrollLeft;
    let moveu = false;
    const mover = (ev: PointerEvent) => {
      if (Math.abs(ev.clientX - x) > 5) moveu = true;
      if (moveu) el.scrollLeft = inicio - (ev.clientX - x);
    };
    const soltar = () => {
      removeEventListener("pointermove", mover);
      removeEventListener("pointerup", soltar);
      if (!moveu) return;
      // Quem arrastou não queria escolher o item em que soltou.
      const calar = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
      el.addEventListener("click", calar, true);
      setTimeout(() => el.removeEventListener("click", calar, true));
    };
    addEventListener("pointermove", mover);
    addEventListener("pointerup", soltar);
  }

  return (
    <div ref={linha} className={`faixa ${className}`} role="group" aria-label={rotulo} onScroll={esfumar} onPointerDown={arrastar}>
      {children}
    </div>
  );
}
