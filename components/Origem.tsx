"use client";
import { useEffect } from "react";

// Guarda de onde o visitante chegou, para anexar ao lead.
export default function Origem() {
  useEffect(() => {
    if (sessionStorage.getItem("conq:origem")) return;
    const dados: Record<string, string> = { referrer: document.referrer, entrada: location.pathname };
    new URLSearchParams(location.search).forEach((v, k) => k.startsWith("utm_") && (dados[k] = v));
    sessionStorage.setItem("conq:origem", JSON.stringify(dados));
  }, []);
  return null;
}
