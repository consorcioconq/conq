"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Formularios from "@/app/admin/(painel)/cartas/Formularios";
import FormCarta from "@/app/admin/(painel)/cartas/FormCarta";
import { buscarCarta } from "@/app/admin/(painel)/cartas/acoes";
import type { Carta } from "@/lib/cartas";
import { buscarVersao, publicar, salvarRascunho } from "@/app/admin/editor-acoes";
import { PAINEIS, type Campo } from "@/lib/campos";
import { enviarImagem } from "@/lib/enviar-imagem";
import { enviarVideo } from "@/lib/enviar-video";
import { gerarCSS, temaCSS } from "@/lib/estilos";
import MenuEstilo from "./MenuEstilo";
import { linkWhatsApp } from "./WhatsApp";
import { conteudoPadrao, SECOES_SITE, type Conteudo, type SecaoId } from "@/lib/content";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Mudar = (valor: any) => void;
// O valor novo pode ser uma função do atual, para envios demorados não apagarem o que mudou no meio.
const aplicar = (novo: any, antes: any) => (typeof novo === "function" ? novo(antes) : novo);

// Item novo de uma lista: mesmo formato do primeiro, com os textos em branco.
const vazio = (campos: Campo[]): any =>
  Object.fromEntries(campos.map((c) => [c.chave, c.tipo === "lista" ? [vazio(c.campos)] : c.tipo === "grupo" ? vazio(c.campos) : ""]));

// Grava um valor no caminho "secao.campo.0.texto"; "#n" indica o item de uma lista separada por vírgula.
function gravar(alvo: any, caminho: string, valor: string): any {
  const [rota, item] = caminho.split("#");
  const [chave, ...resto] = rota.split(".");
  if (!(chave in alvo)) return alvo;
  const copia = Array.isArray(alvo) ? [...alvo] : { ...alvo };
  if (resto.length) (copia as any)[chave] = gravar(alvo[chave], resto.join(".") + (item ? `#${item}` : ""), valor);
  else if (item) {
    const itens = String(alvo[chave]).split(",").map((x) => x.trim()).filter(Boolean);
    itens[Number(item)] = valor.replace(/,/g, "");
    (copia as any)[chave] = itens.join(", ");
  } else (copia as any)[chave] = valor;
  return copia;
}

function Imagem({ rotulo, valor, mudar }: { rotulo: string; valor: string; mudar: Mudar }) {
  const [estado, setEstado] = useState("");
  const [nota, setNota] = useState({ texto: "", erro: false });
  return (
    <div className="ed-campo">
      <span>{rotulo}</span>
      <div className="ed-imagem">
        {valor ? <img src={valor} alt="" /> : <i>sem imagem</i>}
        <label className="ed-botao">
          {estado === "enviando" ? "Enviando..." : "Trocar"}
          <input type="file" accept="image/*" hidden disabled={estado === "enviando"} onChange={async (e) => {
            const arquivo = e.target.files?.[0];
            e.target.value = "";
            if (!arquivo) return;
            setEstado("enviando");
            setNota({ texto: "", erro: false });
            try {
              const { url, resumo } = await enviarImagem(arquivo);
              mudar(url);
              setNota({ texto: "Otimizada: " + resumo, erro: false });
            } catch (falha) {
              setNota({ texto: falha instanceof Error ? falha.message : "Não foi possível enviar essa imagem.", erro: true });
            }
            setEstado("");
          }} />
        </label>
        {valor && <button type="button" className="ed-botao" onClick={() => mudar("")}>Remover</button>}
      </div>
      {nota.texto && <small className={nota.erro ? "erro" : "certo"} role="status">{nota.texto}</small>}
    </div>
  );
}

// Link colado ou arquivo enviado. A capa gerada só entra se ainda não houver uma.
function Video({ rotulo, valor, mudar }: { rotulo: string; valor: string; mudar: (link: string, capa?: string) => void }) {
  const [etapa, setEtapa] = useState("");
  const enviando = etapa !== "";
  const [nota, setNota] = useState({ texto: "", erro: false });
  return (
    <div className="ed-campo">
      <span>{rotulo}</span>
      <input value={valor} placeholder="https://" onChange={(e) => mudar(e.target.value)} />
      <div className="ed-imagem">
        <label className="ed-botao">
          {etapa || "Enviar vídeo"}
          <input type="file" accept="video/*" hidden disabled={enviando} onChange={async (e) => {
            const arquivo = e.target.files?.[0];
            e.target.value = "";
            if (!arquivo) return;
            setEtapa("Preparando...");
            setNota({ texto: "", erro: false });
            try {
              const { url, capa, resumo } = await enviarVideo(arquivo, setEtapa);
              mudar(url, capa);
              setNota({ texto: `Vídeo enviado (${resumo})`, erro: false });
            } catch (falha) {
              setNota({ texto: falha instanceof Error ? falha.message : "Não foi possível enviar esse vídeo.", erro: true });
            }
            setEtapa("");
          }} />
        </label>
        {valor && <button type="button" className="ed-botao" onClick={() => mudar("")}>Remover</button>}
      </div>
      {nota.texto && <small className={nota.erro ? "erro" : "certo"} role="status">{nota.texto}</small>}
    </div>
  );
}

function Campos({ campos, valor, mudar, base }: { campos: Campo[]; valor: any; mudar: Mudar; base: string }) {
  return <>{campos.map((c) => {
    // Chave vazia: a lista é o próprio valor.
    const v = c.chave ? valor[c.chave] : valor;
    const set: Mudar = (novo) => mudar(c.chave ? (antes: any) => ({ ...antes, [c.chave]: aplicar(novo, antes[c.chave]) }) : novo);
    const end = c.chave ? `${base}.${c.chave}` : base;
    if (c.tipo === "grupo") return <details key={c.chave} className="ed-grupo" data-campo={end}><summary>{c.rotulo}</summary><Campos campos={c.campos} valor={v} mudar={set} base={end} /></details>;
    if (c.tipo === "lista") return <Lista key={c.chave} campo={c} itens={v} mudar={set} base={end} />;
    if (c.tipo === "simnao") return <label key={c.chave} data-campo={end} className="ed-campo ed-marcar"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} /> {c.rotulo}</label>;
    if (c.tipo === "opcao") return <label key={c.chave} data-campo={end} className="ed-campo"><span>{c.rotulo}</span><select value={v} onChange={(e) => set(e.target.value)}>{c.opcoes.map(([valor, nome]) => <option key={valor} value={valor}>{nome}</option>)}</select></label>;
    // O envio demora: grava sobre o item como estiver quando terminar.
    if (c.tipo === "video") return <div key={c.chave} data-campo={end}><Video rotulo={c.rotulo} valor={v} mudar={(link, capa) => mudar((antes: any) => ({ ...antes, [c.chave]: link, capa: antes.capa || capa || "" }))} /></div>;
    if (c.tipo === "imagem") return <div key={c.chave} data-campo={end}><Imagem rotulo={c.rotulo} valor={v} mudar={set} /></div>;
    return (
      <label key={c.chave} data-campo={end} className="ed-campo">
        <span>{c.rotulo}</span>
        {c.tipo === "longo" ? <textarea rows={3} value={v} onChange={(e) => set(e.target.value)} />
          : c.tipo === "cor" ? <input type="color" value={v} onChange={(e) => set(e.target.value)} />
          : c.tipo === "numero" ? <input type="number" min={0} value={v} onChange={(e) => set(Number(e.target.value))} />
          : <input value={v} onChange={(e) => set(e.target.value)} />}
      </label>
    );
  })}</>;
}

function Lista({ campo, itens, mudar, base }: { campo: Extract<Campo, { tipo: "lista" }>; itens: any[]; mudar: Mudar; base: string }) {
  const mover = (i: number, passo: number) => {
    const nova = [...itens];
    [nova[i], nova[i + passo]] = [nova[i + passo], nova[i]];
    mudar(nova);
  };
  return (
    <div className="ed-lista" data-campo={base}>
      <span className="rotulo cinza">{campo.rotulo}</span>
      {itens.map((item, i) => (
        <details key={i} className="ed-grupo" data-campo={`${base}.${i}`}>
          <summary>{campo.item} {i + 1}{item.titulo || item.nome || item.pergunta ? `: ${item.titulo || item.nome || item.pergunta}` : ""}</summary>
          <div className="ed-acoes">
            <button type="button" className="ed-botao" disabled={i === 0} onClick={() => mover(i, -1)}>↑ Subir</button>
            <button type="button" className="ed-botao" disabled={i === itens.length - 1} onClick={() => mover(i, 1)}>↓ Descer</button>
            {!campo.fixo && itens.length > 1 && <button type="button" className="ed-botao" onClick={() => confirm("Excluir este item?") && mudar(itens.filter((_, n) => n !== i))}>Excluir</button>}
          </div>
          <Campos campos={campo.campos} valor={item} base={`${base}.${i}`} mudar={(novo) => mudar((atuais: any[]) => atuais.map((x, n) => (n === i ? aplicar(novo, x) : x)))} />
        </details>
      ))}
      {!campo.fixo && <button type="button" className="ed-botao" onClick={() => mudar([...itens, vazio(campo.campos)])}>+ Adicionar {campo.item.toLowerCase()}</button>}
    </div>
  );
}

type Pagina = "site" | "lp" | "contempladas";
const PAGINAS: [Pagina, string][] = [["site", "Site"], ["lp", "Landing page"], ["contempladas", "Página de cartas"]];
// Painel que já vem aberto ao entrar no editor de cada página.
const PRINCIPAL: Record<Pagina, string> = { site: "", lp: "lp", contempladas: "contempladas" };

type Selecao = { chave: string; caminho: string; imagem: string; emLinha: boolean; niveis: string[]; agora: Record<string, string | number>; caixa: { x: number; y: number; w: number; h: number } | null };

export default function Editor({ inicial, temRascunho, versoes, paginaInicial = "site" }: { paginaInicial?: Pagina; inicial: Conteudo; temRascunho: boolean; versoes: { id: number; data: string }[] }) {
  const [c, setC] = useState(inicial);
  const [estado, setEstado] = useState(temRascunho ? "Há um rascunho ainda não publicado" : "Tudo publicado");
  const [celular, setCelular] = useState(false);
  const [pagina, setPagina] = useState(paginaInicial);
  const naLp = pagina === "lp", nasCartas = pagina === "contempladas";
  const [escala, setEscala] = useState(0.5);
  const moldura = useRef<HTMLDivElement>(null);
  const quadro = useRef<HTMLIFrameElement>(null);
  const rolagem = useRef(0);
  const salvo = useRef(inicial);
  const fila = useRef<Promise<unknown>>(Promise.resolve());
  // Texto digitado na própria prévia já está na tela: salvar sem recarregar.
  const digitadoNaPrevia = useRef(new WeakSet<Conteudo>());
  const precisaRecarregar = useRef(false);
  const largura = celular ? 390 : 1280;
  const [sel, setSel] = useState<Selecao | null>(null);
  const [carta, setCarta] = useState<Carta | null>(null);
  const areaCartas = useRef<HTMLDivElement>(null);
  // A carta clicada na prévia aparece no alto do painel, já aberta.
  useEffect(() => { if (carta) areaCartas.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [carta?.id]);
  const formulario = useRef<HTMLDivElement>(null);
  const atual = useRef(inicial);
  atual.current = c;
  const escolhido = useRef("");
  escolhido.current = sel?.chave ?? "";
  const enviar = (dados: object) => quadro.current?.contentWindow?.postMessage(dados, location.origin);
  const enviarCSS = () => enviar({ tipo: "conq:css", css: temaCSS(atual.current.tema) + gerarCSS(atual.current.estilos) });

  // Estilos aparecem na hora, sem recarregar a prévia.
  useEffect(() => { enviarCSS(); }, [c.estilos, c.tema]);

  // Abre e destaca no painel o campo do que foi clicado.
  useEffect(() => {
    const form = formulario.current;
    if (!form) return;
    form.querySelectorAll(".marcado").forEach((el) => el.classList.remove("marcado"));
    if (!sel || sel.chave === "pagina") return;
    const [tipo, rota = ""] = sel.chave.split(":");
    // Na landing page, clicar num botão abre o grupo dele, com texto, destino e imagem.
    const botao = sel.chave === "botao:whatsapp" ? (naLp ? "lp.whatsapp" : "site.whatsapp") : sel.chave === "botao:lp.instagram" ? "lp.instagram" : "";
    let partes = (botao || sel.caminho || sel.imagem || rota).split("#")[0].split(".");
    let alvo: HTMLElement | null = null;
    if (tipo === "secao" && !sel.caminho) alvo = form.querySelector(`[data-painel="${rota === "rodape" ? "geral" : rota}"]`);
    for (; !alvo && partes.length > 1; partes = partes.slice(0, -1)) alvo = form.querySelector(`[data-campo="${partes.join(".")}"]`);
    alvo ??= form.querySelector(`[data-chave="${partes[0]}"]`);
    if (!alvo) return;
    for (let el: HTMLElement | null = alvo; el && el !== form; el = el.parentElement) if (el instanceof HTMLDetailsElement) el.open = true;
    alvo.classList.add("marcado");
    alvo.closest(".ed-secao")?.classList.add("marcado");
    form.scrollTo({ top: form.scrollTop + alvo.getBoundingClientRect().top - form.getBoundingClientRect().top - 90, behavior: "smooth" });
  }, [sel?.chave, sel?.caminho, sel?.imagem]);

  // Quem entra pelo editor de uma página já encontra os textos dela abertos.
  const abrirPrincipal = (qual: Pagina) => {
    const painel = formulario.current?.querySelector<HTMLDetailsElement>(`[data-painel="${PRINCIPAL[qual]}"]`);
    if (painel) painel.open = true;
  };
  useEffect(() => abrirPrincipal(pagina), [pagina]);

  // Leva direto ao campo do número.
  const abrirWhatsApp = () => {
    const painel = formulario.current?.querySelector<HTMLDetailsElement>('[data-painel="whatsapp"]');
    if (!painel) return;
    painel.open = true;
    painel.scrollIntoView({ block: "nearest", behavior: "smooth" });
    painel.querySelector("input")?.focus({ preventScroll: true });
  };

  const trocarPagina = (qual: Pagina) => {
    setSel(null);
    setCarta(null);
    rolagem.current = 0;
    setPagina(qual);
    formulario.current?.scrollTo({ top: 0 });
  };

  const semRecarregar = (mudanca: (c: Conteudo) => Conteudo) => setC((antes) => {
    const novo = mudanca(antes);
    digitadoNaPrevia.current.add(novo);
    return novo;
  });
  const fecharMenu = () => { setSel(null); enviar({ tipo: "conq:fechar" }); };
  const mudarEstilo = (prop: string, valor: string | number | undefined) => {
    const chave = sel!.chave;
    if (chave === "pagina") return semRecarregar((antes) => ({ ...antes, tema: { ...antes.tema, [prop]: valor } }));
    semRecarregar((antes) => {
      const estilo = { ...antes.estilos[chave] };
      if (valor === undefined) delete estilo[prop];
      else estilo[prop] = valor;
      const estilos = { ...antes.estilos, [chave]: estilo };
      if (!Object.keys(estilo).length) delete estilos[chave];
      return { ...antes, estilos };
    });
    if (prop === "entrada") enviar({ tipo: "conq:animar", entrada: valor });
  };
  const limparEstilo = () => semRecarregar((antes) => {
    const estilos = { ...antes.estilos };
    delete estilos[sel!.chave];
    return { ...antes, estilos };
  });

  // O menu encosta no lado oposto ao do item, para não cobrir o que está sendo editado.
  const posicaoMenu = (): React.CSSProperties => {
    const meio = sel?.caixa ? sel.caixa.x + sel.caixa.w / 2 : 0;
    return { top: 8, maxHeight: "calc(100% - 16px)", [meio <= largura / 2 ? "right" : "left"]: 8 };
  };

  const recarregar = () => {
    const janela = quadro.current?.contentWindow;
    if (!janela) return;
    rolagem.current = janela.scrollY;
    janela.location.reload();
  };

  // Salva o rascunho pouco depois da última alteração e atualiza a prévia.
  useEffect(() => {
    if (c === salvo.current) return;
    if (!digitadoNaPrevia.current.has(c)) precisaRecarregar.current = true;
    setEstado("Salvando...");
    const espera = setTimeout(() => {
      fila.current = fila.current.then(async () => {
        const erro = await salvarRascunho(c);
        if (erro) return setEstado("Erro ao salvar: " + erro);
        salvo.current = c;
        setEstado("Rascunho salvo, ainda não publicado");
        if (precisaRecarregar.current) { precisaRecarregar.current = false; recarregar(); }
      }).catch(() => setEstado("Erro ao salvar. Confira a conexão."));
    }, 900);
    return () => clearTimeout(espera);
  }, [c]);

  useEffect(() => {
    const receber = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== quadro.current?.contentWindow) return;
      const d = e.data;
      if (d?.tipo === "conq:selecao") setSel(d);
      if (d?.tipo === "conq:pronta") {
        enviarCSS();
        if (escolhido.current) enviar({ tipo: "conq:selecionar", chave: escolhido.current });
      }
      if (d?.tipo === "conq:carta") buscarCarta(String(d.id)).then(setCarta);
      if (d?.tipo === "conq:editar") semRecarregar((antes) => gravar(antes, String(d.caminho), String(d.valor)));
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setSel(null);
    addEventListener("message", receber);
    addEventListener("keydown", tecla);
    return () => {
      removeEventListener("message", receber);
      removeEventListener("keydown", tecla);
    };
  }, []);

  useEffect(() => {
    const ajustar = () => setEscala(Math.min(1, (moldura.current?.clientWidth ?? largura) / largura));
    ajustar();
    addEventListener("resize", ajustar);
    return () => removeEventListener("resize", ajustar);
  }, [largura]);

  async function aoPublicar() {
    if (!confirm("Publicar as alterações no site?")) return;
    setEstado("Publicando...");
    await fila.current;
    const erro = await publicar(c);
    if (erro) return setEstado("Erro ao publicar: " + erro);
    salvo.current = c;
    setEstado("Publicado no site");
    recarregar();
  }

  const secao = (id: string, mudanca: object) => setC({ ...c, secoes: c.secoes.map((s) => (s.id === id ? { ...s, ...mudanca } : s)) });
  const moverSecao = (i: number, passo: number) => {
    const secoes = [...c.secoes];
    [secoes[i], secoes[i + passo]] = [secoes[i + passo], secoes[i]];
    setC({ ...c, secoes });
  };
  const painel = (p: (typeof PAINEIS)[number]) => (
    <Campos campos={p.campos} base={p.chave} valor={(c as any)[p.chave]} mudar={(v) => setC((atual) => ({ ...atual, [p.chave]: aplicar(v, (atual as any)[p.chave]) }))} />
  );
  const idsSecoes = new Set<string>(c.secoes.map((s) => s.id));

  return (
    <div className="ed">
      <div className="ed-barra">
        <span role="status">{estado} · Na prévia, clique em qualquer item para editar.</span>
        <div className="ed-paginas" role="group" aria-label="Página que está sendo editada">
          {PAGINAS.map(([k, nome]) => <button key={k} type="button" className="ed-botao ed-opcao" aria-pressed={pagina === k} onClick={() => trocarPagina(k)}>{nome}</button>)}
        </div>
        <button type="button" className="ed-botao" onClick={() => enviar({ tipo: "conq:selecionar", chave: "pagina" })}>Estilo da página</button>
        <button type="button" className="ed-botao" onClick={abrirWhatsApp}>WhatsApp</button>
        <button type="button" className="ed-botao" onClick={() => setCelular(!celular)}>{celular ? "Ver no computador" : "Ver no celular"}</button>
        <button type="button" className="ed-botao" onClick={() => confirm("Restaurar o padrão do site? Textos, cores, ordem, layouts e imagens voltam ao original no rascunho. O site só muda quando você publicar.") && setC(structuredClone(conteudoPadrao))}>Restaurar padrão</button>
        <button type="button" className="btn peq" onClick={aoPublicar}>Publicar</button>
      </div>
      <div className="ed-corpo">
        <div className="ed-form" ref={formulario}>
          {naLp && <>
            <h2>Forma de exibição</h2>
            <div className="ed-secao card">
              <div className="ed-acoes">
                {([[false, "Tela fixa com abas"], [true, "Página com rolagem"]] as const).map(([v, nome]) => (
                  <button key={nome} type="button" className="ed-botao ed-opcao" aria-pressed={c.lp.rolagem === v} onClick={() => setC((antes) => (antes.lp.rolagem === v ? antes : { ...antes, lp: { ...antes.lp, rolagem: v } }))}>{nome}</button>
                ))}
              </div>
              <p className="ed-dica"><a href="/admin/previa?pagina=lp&ver=1" target="_blank" rel="noopener">Testar o rascunho como visitante</a>. No site, a troca vale depois de Publicar.</p>
            </div>
          </>}
          {(naLp || nasCartas) && <>
            <h2>{nasCartas ? "Cartas" : "Cartas contempladas"}</h2>
            {nasCartas
              ? <p className="ed-dica">Clique numa carta na prévia para editar os dados dela. <a href="/admin/previa?pagina=contempladas&ver=1" target="_blank" rel="noopener">Testar o rascunho como visitante</a> ou <a href="/admin/previa?pagina=contempladas&demo=1" target="_blank" rel="noopener">ver demonstração com logos de bancos</a>.</p>
              : <p className="ed-dica">A página completa fica em <a href="/contempladas" target="_blank" rel="noopener">/contempladas</a> e tem editor próprio: use "Página de cartas", no alto.</p>}
            <div ref={areaCartas}>
              {carta && (
                <div className="ed-secao card marcado">
                  <div className="ed-acoes"><b>Carta clicada</b><button type="button" className="ed-botao" onClick={() => setCarta(null)}>Fechar</button></div>
                  <FormCarta key={carta.id} carta={carta} aoSalvar={recarregar} />
                  <p className="ed-dica"><a href={`/admin/cartas#c-${carta.id}`} target="_blank" rel="noopener">Abrir na tela Cartas</a></p>
                </div>
              )}
            </div>
            <details className="ed-secao card">
              <summary><b>Adicionar cartas</b></summary>
              <p className="ed-dica">Cartas entram no ar na hora, sem precisar de Publicar.</p>
              <Formularios aoSalvar={recarregar} />
              <p className="ed-dica"><Link href="/admin/cartas">Ver todas, marcar como vendida ou excluir</Link></p>
            </details>
          </>}
          {pagina === "site" && <h2>Página: ordem, visibilidade e layout</h2>}
          {pagina === "site" && c.secoes.map((s, i) => {
            const info = SECOES_SITE[s.id as SecaoId];
            const p = PAINEIS.find((x) => x.id === s.id);
            return (
              <details key={s.id} className="ed-secao card" data-painel={s.id} data-chave={p?.chave}>
                <summary><b>{info.nome}</b>{!s.visivel && <em>oculta</em>}</summary>
                <div className="ed-acoes">
                  <button type="button" className="ed-botao" disabled={i === 0} onClick={() => moverSecao(i, -1)}>↑ Subir</button>
                  <button type="button" className="ed-botao" disabled={i === c.secoes.length - 1} onClick={() => moverSecao(i, 1)}>↓ Descer</button>
                  <label className="ed-marcar"><input type="checkbox" checked={s.visivel} onChange={(e) => secao(s.id, { visivel: e.target.checked })} /> Mostrar</label>
                </div>
                <label className="ed-campo"><span>Layout</span>
                  <select value={s.layout} onChange={(e) => secao(s.id, { layout: e.target.value })}>{info.layouts.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
                </label>
                {p && painel(p)}
              </details>
            );
          })}
          <h2>{pagina === "site" ? "Ajustes gerais" : "Textos e opções"}</h2>
          {PAINEIS.filter((p) => !idsSecoes.has(p.id) && (pagina === "site" ? p.id !== "contempladas" : (naLp ? ["lp", "whatsapp", "privacidade"] : ["contempladas", "whatsapp"]).includes(p.id))).map((p) => (
            <details key={p.id} className="ed-secao card" data-painel={p.id} data-chave={p.chave}><summary><b>{p.nome}</b></summary>
              {p.id === "whatsapp" && (
                <p className="ed-dica" role="status">
                  {linkWhatsApp(c.site.whatsapp, "") ? "Botão ativo no site. Depois de mudar, clique em Publicar." : "Digite o número com DDD para o botão aparecer no site. Depois, clique em Publicar."}
                </p>
              )}
              {painel(p)}
            </details>
          ))}
          <h2>Histórico</h2>
          <div className="ed-secao card">
            {!versoes.length && <p>Nada publicado ainda.</p>}
            {versoes.map((v) => (
              <div key={v.id} className="ed-versao"><span>Publicado em {v.data}</span>
                <button type="button" className="ed-botao" onClick={async () => {
                  if (!confirm("Trazer essa versão para o rascunho?")) return;
                  const antiga = await buscarVersao(v.id);
                  if (antiga) setC(antiga);
                }}>Restaurar</button>
              </div>
            ))}
          </div>
        </div>
        <div className="ed-previa" ref={moldura}>
          <div style={{ width: largura * escala, margin: "0 auto", height: "100%", overflow: "hidden" }}>
            <iframe ref={quadro} src={pagina === "site" ? "/admin/previa" : `/admin/previa?pagina=${pagina}`} title="Pré-visualização" style={{ width: largura, height: `${100 / escala}%`, transform: `scale(${escala})` }}
              onLoad={() => quadro.current?.contentWindow?.scrollTo({ top: rolagem.current, behavior: "instant" })} />
          </div>
          {sel && (
            <MenuEstilo key={sel.chave} chave={sel.chave} niveis={sel.niveis} imagem={sel.imagem} emLinha={sel.emLinha}
              valores={sel.chave === "pagina" ? c.tema : c.estilos[sel.chave] ?? {}} agora={sel.agora} posicao={posicaoMenu()}
              mudar={mudarEstilo} limpar={limparEstilo} fechar={fecharMenu}
              trocarImagem={(url) => setC((antes) => gravar(antes, sel.imagem, url))}
              selecionar={(chave) => enviar({ tipo: "conq:selecionar", chave })} />
          )}
        </div>
      </div>
    </div>
  );
}
