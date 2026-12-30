"use client";
import { useEffect } from "react";

// Só na prévia do editor: clicar seleciona o elemento (e edita o texto ali mesmo).
export default function EdicaoNaPrevia() {
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.add("editando");
    const enviar = (dados: object) => window.parent.postMessage(dados, location.origin);
    const avisar = (caminho: string, valor: string) => enviar({ tipo: "conq:editar", caminho, valor });

    // Respostas do FAQ abertas, para poderem ser editadas.
    const abrirRespostas = () => document.querySelectorAll<HTMLDetailsElement>(".perguntas details").forEach((d) => { d.removeAttribute("name"); d.open = true; });
    abrirRespostas();
    const vigia = new MutationObserver(abrirRespostas);
    const perguntas = document.querySelector("#faq");
    if (perguntas) vigia.observe(perguntas, { childList: true, subtree: true });

    // Cores e tamanho que o item tem agora, para o menu não mostrar campo em branco.
    const tela = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const hex = (cor: string) => {
      tela.clearRect(0, 0, 1, 1);
      tela.fillStyle = cor;
      tela.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = tela.getImageData(0, 0, 1, 1).data;
      return a > 20 ? "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("") : "";
    };
    // Valor que a regra de :hover do site daria, sem precisar estar com o mouse em cima.
    const noMouse = (el: HTMLElement, prop: "color" | "background-color") => {
      let valor = "";
      const ler = (regras: CSSRuleList) => {
        for (const r of Array.from(regras)) {
          if (r instanceof CSSMediaRule) { ler(r.cssRules); continue; }
          if (!(r instanceof CSSStyleRule) || !r.selectorText.includes(":hover") || !r.style.getPropertyValue(prop) && !(prop === "background-color" && r.style.background)) continue;
          try { if (el.matches(r.selectorText.replaceAll(":hover", ""))) valor = r.style.getPropertyValue(prop) || r.style.background; } catch {}
        }
      };
      for (const folha of Array.from(document.styleSheets)) { try { ler(folha.cssRules); } catch {} }
      return valor;
    };
    const aparencia = (el: HTMLElement) => {
      // Uma cópia escondida não está sob o mouse: mostra as cores do item parado.
      const copia = el === document.body ? el : (el.cloneNode(false) as HTMLElement);
      if (copia !== el) {
        copia.removeAttribute("data-sel");
        copia.removeAttribute("contenteditable");
        copia.style.cssText += ";position:absolute;visibility:hidden;transition:none";
        el.after(copia);
      }
      const estilo = getComputedStyle(copia);
      // Sem fundo próprio, vale o do que está atrás.
      let fundo = hex(estilo.backgroundColor);
      for (let n = el.parentElement; n && !fundo; n = n.parentElement) fundo = hex(getComputedStyle(n).backgroundColor);
      const cor = hex(estilo.color);
      const resolver = (valor: string, padrao: string) => {
        if (!valor) return padrao;
        copia.style.color = valor;
        return hex(getComputedStyle(copia).color) || padrao;
      };
      const borda = hex(estilo.borderTopColor);
      const tamanho = Math.round(parseFloat(estilo.fontSize));
      const corHover = resolver(noMouse(el, "color"), cor);
      const fundoHover = resolver(noMouse(el, "background-color"), fundo);
      if (copia !== el) copia.remove();
      return { cor, corHover, fundo, fundoHover, borda, tamanho };
    };

    let selecionado: HTMLElement | null = null;
    let chave = "";
    let caminho = "";
    let imagem = "";

    // Do mais interno ao mais externo, para o menu permitir subir de nível.
    const cadeia = (el: HTMLElement) => {
      const itens: HTMLElement[] = [];
      for (let atual = el.closest<HTMLElement>("[data-est]"); atual; atual = atual.parentElement?.closest<HTMLElement>("[data-est]") ?? null) itens.push(atual);
      return itens;
    };
    const informar = () => {
      if (!chave) return;
      const el = selecionado?.isConnected ? selecionado : null;
      const r = el?.getBoundingClientRect();
      enviar({
        tipo: "conq:selecao", chave, caminho, imagem,
        emLinha: el ? getComputedStyle(el).display === "inline" : false,
        caixa: r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null,
        niveis: el ? cadeia(el).map((n) => n.dataset.est) : [],
        agora: aparencia(el ?? document.body),
      });
    };
    const selecionar = (el: HTMLElement | null, texto = "", foto = "") => {
      selecionado?.removeAttribute("data-sel");
      selecionado = el;
      el?.setAttribute("data-sel", "");
      chave = el?.dataset.est ?? "pagina";
      caminho = texto || el?.dataset.ed || "";
      imagem = foto || el?.dataset.edImg || "";
      informar();
    };

    const editar = (el: HTMLElement) => {
      if (el.isContentEditable) return;
      const original = el.textContent ?? "";
      el.contentEditable = "plaintext-only";
      el.spellcheck = false;
      el.focus();
      const selecao = getSelection()!;
      selecao.selectAllChildren(el);
      selecao.collapseToEnd();
      const digitar = () => { avisar(el.dataset.ed!, (el.textContent ?? "").replace(/[\r\n]+/g, " ")); informar(); };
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
      // Clicar numa carta abre a edição dela no painel ao lado.
      const carta = alvo.closest<HTMLElement>("[data-carta]");
      if (carta && e.type === "click") enviar({ tipo: "conq:carta", id: carta.dataset.carta });
      const texto = alvo.closest<HTMLElement>("[data-ed]");
      // Abas e menu: um clique funciona como no site, dois cliques editam.
      if (alvo.closest("button, input")) {
        if (e.type === "dblclick" && texto) { editar(texto); selecionar(texto, texto.dataset.ed); }
        return;
      }
      if (alvo.closest("summary")) e.preventDefault();
      e.stopPropagation();
      const niveis = cadeia(alvo);
      // Dentro de um botão, o menu é o do botão.
      const el = niveis.find((n) => n.dataset.est!.startsWith("botao:")) ?? niveis[0] ?? null;
      if (texto) { e.preventDefault(); editar(texto); }
      selecionar(el, texto?.dataset.ed, alvo.closest<HTMLElement>("[data-ed-img]")?.dataset.edImg);
    };

    const receber = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== window.parent) return;
      const { tipo } = e.data ?? {};
      if (tipo === "conq:css") {
        const folha = document.getElementById("conq-estilos");
        if (folha) folha.textContent = e.data.css;
        informar();
      }
      if (tipo === "conq:selecionar") {
        // O mesmo item existe em várias telas da prévia: vale o primeiro que está à vista.
        const iguais = [...document.querySelectorAll<HTMLElement>(`[data-est="${CSS.escape(e.data.chave)}"]`)];
        const el = iguais.find((i) => i.checkVisibility({ visibilityProperty: true })) ?? iguais[0];
        if (e.data.chave === "pagina") selecionar(null);
        else if (el) selecionar(el);
      }
      if (tipo === "conq:fechar") { selecionado?.removeAttribute("data-sel"); selecionado = null; chave = ""; }
      if (tipo === "conq:animar" && selecionado) {
        const de: Record<string, Keyframe> = { subir: { opacity: 0, translate: "0 48px" }, aparecer: { opacity: 0 }, esquerda: { opacity: 0, translate: "-80px 0" }, direita: { opacity: 0, translate: "80px 0" }, zoom: { opacity: 0, scale: ".82" } };
        if (de[e.data.entrada]) selecionado.animate([de[e.data.entrada], { opacity: 1, translate: "0 0", scale: "1" }], { duration: 900, easing: "cubic-bezier(.22, 1, .36, 1)" });
      }
    };

    let quadro = 0;
    const mover = () => (quadro ||= requestAnimationFrame(() => { quadro = 0; informar(); }));
    addEventListener("click", clique, true);
    addEventListener("dblclick", clique, true);
    addEventListener("message", receber);
    addEventListener("scroll", mover, { passive: true });
    addEventListener("resize", mover);
    enviar({ tipo: "conq:pronta" });
    return () => {
      removeEventListener("click", clique, true);
      removeEventListener("dblclick", clique, true);
      removeEventListener("message", receber);
      removeEventListener("scroll", mover);
      removeEventListener("resize", mover);
      cancelAnimationFrame(quadro);
      vigia.disconnect();
      raiz.classList.remove("editando");
    };
  }, []);
  return null;
}
