"use client";
import { useEffect, useRef, useState } from "react";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// O número "corre" até o novo valor, para a mudança ser percebida.
export default function Numero({ valor, de: partida = valor }: { valor: number; de?: number }) {
  const [visto, setVisto] = useState(partida);
  const atual = useRef(partida);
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
