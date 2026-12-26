"use client";
import { useEffect } from "react";

const SURGEM = ".secao > .selo, .secao > h2, .secao > p, .secao > div:not(.videos, .falas, .produtos, .faq-lado-a-lado) > :is(.selo, h2, p), .escura .centro > :is(.selo, h2, p), .bloco, .trio > .card, .videos > *, .falas > *, .mural, .simul, .produtos > .card, .outro, .contato, .perguntas, .com-foto, .manifesto .duas > :is(.foto, .foto-img), .chamada";

// Animações de rolagem da home. Sem JavaScript, tudo continua visível.
export default function Efeitos() {
  useEffect(() => {
    if (window.top !== window || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const relogios: ReturnType<typeof setTimeout>[] = [];

    // Só esconde o que ainda está abaixo da tela, para nada piscar.
    const observador = new IntersectionObserver((itens) => {
      for (const { isIntersecting, target } of itens) {
        if (!isIntersecting) continue;
        observador.unobserve(target);
        target.classList.add("visto");
        // Depois da entrada, devolve o elemento ao estado normal (hover incluído).
        relogios.push(setTimeout(() => target.classList.remove("surge", "visto"), 1700));
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    // O editor pode trocar ou desligar a animação de um elemento (variável --entrada).
    const alvos = new Set([...document.querySelectorAll<HTMLElement>(SURGEM), ...document.querySelectorAll<HTMLElement>('[data-est^="cartao:"], [data-est^="foto:"]')]);
    alvos.forEach((el) => {
      const entrada = getComputedStyle(el).getPropertyValue("--entrada").trim();
      if (entrada === "nenhuma" || (!entrada && !el.matches(SURGEM))) return;
      if (entrada) el.dataset.entrada = entrada;
      if (el.getBoundingClientRect().top < innerHeight) return;
      const posicao = Array.from(el.parentElement!.children).indexOf(el);
      if (el.matches(".trio > *, .videos > *, .falas > *, .produtos > *")) el.style.setProperty("--atraso", `${posicao * 110}ms`);
      el.classList.add("surge");
      observador.observe(el);
    });

    // Frase de impacto: as palavras acendem conforme a rolagem.
    const frase = document.querySelector<HTMLElement>(".manifesto .duas > div:first-child");
    const palavras = Array.from(frase?.querySelectorAll<HTMLElement>(".palavra") ?? []);
    const escuras = Array.from(document.querySelectorAll<HTMLElement>(".escura:not(.atendimento-claro)"));
    const topo = document.querySelector<HTMLElement>(".nav");
    const limitar = (v: number) => Math.min(1, Math.max(0, v));
    let quadro = 0;
    const rolar = () => {
      quadro = 0;
      if (frase) {
        const r = frase.getBoundingClientRect();
        const progresso = (innerHeight * 0.78 - r.top) / (r.height + innerHeight * 0.16);
        const ate = limitar((progresso - 0.06) / 0.62) * palavras.length;
        palavras.forEach((p, i) => (p.style.opacity = String(0.24 + 0.76 * limitar(ate - i))));
      }
      if (topo) {
        const base = topo.getBoundingClientRect().bottom;
        topo.classList.toggle("no-escuro", escuras.some((s) => { const r = s.getBoundingClientRect(); return r.top < base && r.bottom > 0; }));
      }
    };
    const aoRolar = () => (quadro ||= requestAnimationFrame(rolar));
    rolar();
    addEventListener("scroll", aoRolar, { passive: true });
    addEventListener("resize", aoRolar);

    return () => {
      observador.disconnect();
      relogios.forEach(clearTimeout);
      cancelAnimationFrame(quadro);
      removeEventListener("scroll", aoRolar);
      removeEventListener("resize", aoRolar);
      document.querySelectorAll(".surge").forEach((el) => el.classList.remove("surge", "visto"));
      palavras.forEach((p) => (p.style.opacity = ""));
    };
  }, []);
  return null;
}
