"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Coleta própria de navegação. Não registra o que o visitante digita.
type Evento = { tipo: string; pagina: string; dados: Record<string, unknown> };
let fila: Evento[] = [];

const recusou = () => localStorage.getItem("conq:cookies") === "nao";
const id = (loja: Storage, chave: string) => {
  let v = loja.getItem(chave);
  if (!v) loja.setItem(chave, (v = crypto.randomUUID()));
  return v;
};
const aparelho = () => (innerWidth < 861 ? "celular" : "computador");

export function registrar(tipo: string, dados: Record<string, unknown> = {}, pagina = location.pathname) {
  // Dentro do mapa de calor do admin a página é exibida em um iframe: não conta.
  if (window.top !== window || recusou()) return;
  fila.push({ tipo, pagina, dados: { ...dados, aparelho: aparelho() } });
}

function enviar() {
  if (!fila.length) return;
  const corpo = JSON.stringify({ visitante: id(localStorage, "conq:v"), sessao: id(sessionStorage, "conq:s"), eventos: fila.splice(0, 50) });
  fetch("/api/evento", { method: "POST", body: corpo, keepalive: true }).catch(() => {});
}

export default function Rastreador() {
  const pagina = usePathname();
  const admin = pagina.startsWith("/admin");
  const [aviso, setAviso] = useState(false);

  useEffect(() => {
    setAviso(!admin && window.top === window && !localStorage.getItem("conq:cookies"));
  }, [admin]);

  useEffect(() => {
    if (admin) return;
    const origem = JSON.parse(sessionStorage.getItem("conq:origem") || "null");
    const utm: Record<string, string> = {};
    new URLSearchParams(location.search).forEach((v, k) => k.startsWith("utm_") && (utm[k] = v.slice(0, 200)));
    let referrer = "";
    try {
      const r = new URL(origem?.referrer || document.referrer);
      if (r.host !== location.host) referrer = r.host;
    } catch {}
    registrar("pagina", { referrer, utm_source: origem?.utm_source, ...utm }, pagina);

    let inicio = Date.now();
    let rolagem = 0;
    let secao: string | null = null;
    const vistas = new Set<string>();
    const medir = () => {
      rolagem = Math.max(rolagem, Math.min(100, Math.round(((scrollY + innerHeight) / document.documentElement.scrollHeight) * 100)));
    };
    medir();

    // A seção "atual" é a que cruza o meio da tela.
    const observador = new IntersectionObserver((itens) => {
      for (const i of itens) {
        if (!i.isIntersecting) continue;
        secao = (i.target as HTMLElement).dataset.secao!;
        if (!vistas.has(secao)) { vistas.add(secao); registrar("secao", { secao }, pagina); }
      }
    }, { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("[data-secao]").forEach((e) => observador.observe(e));

    const clique = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest(".aviso")) return;
      const acao = el.closest("a, button, summary, input, label");
      const nome = acao && !acao.matches("input, label") ? (acao.textContent?.trim() || acao.getAttribute("aria-label") || "") : "";
      // Itens do topo fixo contam na posição em que aparecem, não na altura rolada.
      const y = el.closest(".nav") ? e.clientY : e.pageY;
      registrar("clique", {
        x: e.pageX / document.documentElement.clientWidth,
        y: y / document.documentElement.scrollHeight,
        alvo: nome.replace(/\s+/g, " ").slice(0, 80),
        secao: el.closest<HTMLElement>("[data-secao]")?.dataset.secao,
      }, pagina);
    };
    const sair = () => {
      registrar("saida", { rolagem, secao, segundos: Math.min(1800, Math.round((Date.now() - inicio) / 1000)) }, pagina);
      enviar();
    };
    const visibilidade = () => (document.visibilityState === "hidden" ? sair() : (inicio = Date.now()));

    addEventListener("scroll", medir, { passive: true });
    addEventListener("click", clique, true);
    document.addEventListener("visibilitychange", visibilidade);
    const relogio = setInterval(enviar, 4000);
    return () => {
      sair();
      clearInterval(relogio);
      observador.disconnect();
      removeEventListener("scroll", medir);
      removeEventListener("click", clique, true);
      document.removeEventListener("visibilitychange", visibilidade);
    };
  }, [pagina, admin]);

  if (!aviso) return null;
  const escolher = (v: "sim" | "nao") => {
    localStorage.setItem("conq:cookies", v);
    if (v === "nao") fila = [];
    setAviso(false);
  };
  return (
    <div className="aviso card" role="region" aria-label="Aviso de cookies">
      <p>Usamos cookies para entender como o site é usado. <Link href="/privacidade">Saiba mais</Link></p>
      <div><button className="btn claro peq" onClick={() => escolher("nao")}>Recusar</button><button className="btn peq" onClick={() => escolher("sim")}>Aceitar</button></div>
    </div>
  );
}
