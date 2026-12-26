"use client";
import { useEffect } from "react";
import { enviarImagem } from "@/lib/enviar-imagem";

// Só na prévia do editor: clicar num texto edita ali; clicar numa foto envia outra.
export default function EdicaoNaPrevia() {
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.add("editando");
    const avisar = (caminho: string, valor: string) => window.parent.postMessage({ tipo: "conq:editar", caminho, valor }, location.origin);

    // Respostas do FAQ abertas, para poderem ser editadas.
    const abrirRespostas = () => document.querySelectorAll<HTMLDetailsElement>(".perguntas details").forEach((d) => { d.removeAttribute("name"); d.open = true; });
    abrirRespostas();
    const vigia = new MutationObserver(abrirRespostas);
    const perguntas = document.querySelector("#faq");
    if (perguntas) vigia.observe(perguntas, { childList: true, subtree: true });

    const aviso = document.createElement("div");
    aviso.className = "ed-aviso";
    aviso.setAttribute("role", "status");
    document.body.appendChild(aviso);
    let relogio: ReturnType<typeof setTimeout>;
    const informar = (texto: string, some = true) => {
      clearTimeout(relogio);
      aviso.textContent = texto;
      aviso.style.display = "block";
      if (some) relogio = setTimeout(() => (aviso.style.display = "none"), 3500);
    };

    const escolherImagem = (caminho: string) => {
      const campo = document.createElement("input");
      campo.type = "file";
      campo.accept = "image/*";
      campo.onchange = async () => {
        const arquivo = campo.files?.[0];
        if (!arquivo) return;
        informar("Enviando imagem...", false);
        try {
          const { url, resumo } = await enviarImagem(arquivo);
          informar("Otimizada: " + resumo);
          avisar(caminho, url);
        } catch (falha) {
          informar(falha instanceof Error ? falha.message : "Não foi possível enviar essa imagem.");
        }
      };
      campo.click();
    };

    const editar = (el: HTMLElement) => {
      if (el.isContentEditable) return;
      const original = el.textContent ?? "";
      el.contentEditable = "plaintext-only";
      el.focus();
      const selecao = getSelection()!;
      selecao.selectAllChildren(el);
      selecao.collapseToEnd();
      const digitar = () => avisar(el.dataset.ed!, (el.textContent ?? "").replace(/[\r\n]+/g, " "));
      const tecla = (e: KeyboardEvent) => {
        if (e.key === "Escape") { el.textContent = original; digitar(); el.blur(); }
        if (e.key === "Enter") { e.preventDefault(); el.blur(); }
        // Espaço num botão não deve "clicar" nele.
        if (e.key === " " && el.closest("button, summary")) { e.preventDefault(); document.execCommand("insertText", false, " "); }
      };
      const terminar = () => {
        el.removeAttribute("contenteditable");
        el.removeEventListener("input", digitar);
        el.removeEventListener("keydown", tecla);
        el.removeEventListener("blur", terminar);
        // O mesmo texto pode aparecer em outros pontos da página.
        document.querySelectorAll<HTMLElement>(`[data-ed="${el.dataset.ed}"]`).forEach((o) => o !== el && (o.textContent = el.textContent));
      };
      el.addEventListener("input", digitar);
      el.addEventListener("keydown", tecla);
      el.addEventListener("blur", terminar);
    };

    const clique = (e: MouseEvent) => {
      const alvo = e.target as HTMLElement;
      // Nada navega para fora da prévia.
      if (alvo.closest("a")) e.preventDefault();
      const texto = alvo.closest<HTMLElement>("[data-ed]");
      // Abas e menu: um clique funciona como no site, dois cliques editam.
      if (texto?.closest("button")) { if (e.type === "dblclick") editar(texto); return; }
      const imagem = alvo.closest<HTMLElement>("[data-ed-img]");
      if (!texto && !imagem) { if (alvo.closest("summary")) e.preventDefault(); return; }
      e.preventDefault();
      e.stopPropagation();
      if (texto) editar(texto);
      else if (e.type === "click") escolherImagem(imagem!.dataset.edImg!);
    };
    addEventListener("click", clique, true);
    addEventListener("dblclick", clique, true);
    return () => {
      removeEventListener("click", clique, true);
      removeEventListener("dblclick", clique, true);
      vigia.disconnect();
      clearTimeout(relogio);
      aviso.remove();
      raiz.classList.remove("editando");
    };
  }, []);
  return null;
}
