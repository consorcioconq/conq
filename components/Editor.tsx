"use client";
import { useEffect, useRef, useState } from "react";
import { buscarVersao, publicar, salvarRascunho } from "@/app/admin/editor-acoes";
import { PAINEIS, type Campo } from "@/lib/campos";
import { enviarImagem } from "@/lib/enviar-imagem";
import { conteudoPadrao, SECOES_SITE, type Conteudo, type SecaoId } from "@/lib/content";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Mudar = (valor: any) => void;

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

function Campos({ campos, valor, mudar }: { campos: Campo[]; valor: any; mudar: Mudar }) {
  return <>{campos.map((c) => {
    // Chave vazia: a lista é o próprio valor.
    const v = c.chave ? valor[c.chave] : valor;
    const set: Mudar = (novo) => mudar(c.chave ? { ...valor, [c.chave]: novo } : novo);
    if (c.tipo === "grupo") return <details key={c.chave} className="ed-grupo"><summary>{c.rotulo}</summary><Campos campos={c.campos} valor={v} mudar={set} /></details>;
    if (c.tipo === "lista") return <Lista key={c.chave} campo={c} itens={v} mudar={set} />;
    if (c.tipo === "simnao") return <label key={c.chave} className="ed-campo ed-marcar"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} /> {c.rotulo}</label>;
    if (c.tipo === "imagem") return <Imagem key={c.chave} rotulo={c.rotulo} valor={v} mudar={set} />;
    return (
      <label key={c.chave} className="ed-campo">
        <span>{c.rotulo}</span>
        {c.tipo === "longo" ? <textarea rows={3} value={v} onChange={(e) => set(e.target.value)} />
          : c.tipo === "cor" ? <input type="color" value={v} onChange={(e) => set(e.target.value)} />
          : c.tipo === "numero" ? <input type="number" min={0} value={v} onChange={(e) => set(Number(e.target.value))} />
          : <input value={v} onChange={(e) => set(e.target.value)} />}
      </label>
    );
  })}</>;
}

function Lista({ campo, itens, mudar }: { campo: Extract<Campo, { tipo: "lista" }>; itens: any[]; mudar: Mudar }) {
  const mover = (i: number, passo: number) => {
    const nova = [...itens];
    [nova[i], nova[i + passo]] = [nova[i + passo], nova[i]];
    mudar(nova);
  };
  return (
    <div className="ed-lista">
      <span className="rotulo cinza">{campo.rotulo}</span>
      {itens.map((item, i) => (
        <details key={i} className="ed-grupo">
          <summary>{campo.item} {i + 1}{item.titulo || item.nome || item.pergunta ? `: ${item.titulo || item.nome || item.pergunta}` : ""}</summary>
          <div className="ed-acoes">
            <button type="button" className="ed-botao" disabled={i === 0} onClick={() => mover(i, -1)}>↑ Subir</button>
            <button type="button" className="ed-botao" disabled={i === itens.length - 1} onClick={() => mover(i, 1)}>↓ Descer</button>
            {!campo.fixo && itens.length > 1 && <button type="button" className="ed-botao" onClick={() => confirm("Excluir este item?") && mudar(itens.filter((_, n) => n !== i))}>Excluir</button>}
          </div>
          <Campos campos={campo.campos} valor={item} mudar={(novo) => mudar(itens.map((x, n) => (n === i ? novo : x)))} />
        </details>
      ))}
      {!campo.fixo && <button type="button" className="ed-botao" onClick={() => mudar([...itens, vazio(campo.campos)])}>+ Adicionar {campo.item.toLowerCase()}</button>}
    </div>
  );
}

export default function Editor({ inicial, temRascunho, versoes }: { inicial: Conteudo; temRascunho: boolean; versoes: { id: number; data: string }[] }) {
  const [c, setC] = useState(inicial);
  const [estado, setEstado] = useState(temRascunho ? "Há um rascunho ainda não publicado" : "Tudo publicado");
  const [celular, setCelular] = useState(false);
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
      if (e.origin !== location.origin || e.source !== quadro.current?.contentWindow || e.data?.tipo !== "conq:editar") return;
      const { caminho, valor } = e.data;
      // Imagem precisa recarregar a prévia; texto, não.
      setC((atual) => {
        const novo: Conteudo = gravar(atual, String(caminho), String(valor));
        if (!String(valor).startsWith("http")) digitadoNaPrevia.current.add(novo);
        return novo;
      });
    };
    addEventListener("message", receber);
    return () => removeEventListener("message", receber);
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
    <Campos campos={p.campos} valor={(c as any)[p.chave]} mudar={(v) => setC((atual) => ({ ...atual, [p.chave]: v }))} />
  );
  const idsSecoes = new Set<string>(c.secoes.map((s) => s.id));

  return (
    <div className="ed">
      <div className="ed-barra">
        <span role="status">{estado} · Na prévia, clique num texto ou numa foto para editar.</span>
        <button type="button" className="ed-botao" onClick={() => setCelular(!celular)}>{celular ? "Ver no computador" : "Ver no celular"}</button>
        <button type="button" className="ed-botao" onClick={() => confirm("Restaurar o padrão do site? Textos, cores, ordem, layouts e imagens voltam ao original no rascunho. O site só muda quando você publicar.") && setC(structuredClone(conteudoPadrao))}>Restaurar padrão</button>
        <button type="button" className="btn peq" onClick={aoPublicar}>Publicar</button>
      </div>
      <div className="ed-corpo">
        <div className="ed-form">
          <h2>Página: ordem, visibilidade e layout</h2>
          {c.secoes.map((s, i) => {
            const info = SECOES_SITE[s.id as SecaoId];
            const p = PAINEIS.find((x) => x.id === s.id);
            return (
              <details key={s.id} className="ed-secao card">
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
          <h2>Ajustes gerais</h2>
          {PAINEIS.filter((p) => !idsSecoes.has(p.id)).map((p) => (
            <details key={p.id} className="ed-secao card"><summary><b>{p.nome}</b></summary>{painel(p)}</details>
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
            <iframe ref={quadro} src="/admin/previa" title="Pré-visualização" style={{ width: largura, height: `${100 / escala}%`, transform: `scale(${escala})` }}
              onLoad={() => quadro.current?.contentWindow?.scrollTo({ top: rolagem.current, behavior: "instant" })} />
          </div>
        </div>
      </div>
    </div>
  );
}
