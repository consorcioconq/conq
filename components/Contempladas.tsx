"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { reais, TIPOS, type Carta } from "@/lib/cartas";
import { gerarCSS, marcas } from "@/lib/estilos";
import type { Conteudo } from "@/lib/content";
import Administradora from "./Administradora";
import CartaContemplada from "./CartaContemplada";
import Destaque from "./Destaque";
import Faixa from "./Faixa";
import Icone from "./Icone";
import PedidoCarta from "./PedidoCarta";
import Tema from "./Tema";
import WhatsApp, { linkWhatsApp } from "./WhatsApp";

const PAGINA = 24;
const ORDENS = {
  entrada: ["Menor entrada", (a: Carta, b: Carta) => Number(a.entrada ?? 1e12) - Number(b.entrada ?? 1e12)],
  parcela: ["Menor parcela", (a: Carta, b: Carta) => Number(a.parcela) - Number(b.parcela)],
  maior: ["Maior crédito", (a: Carta, b: Carta) => Number(b.credito) - Number(a.credito)],
  menor: ["Menor crédito", (a: Carta, b: Carta) => Number(a.credito) - Number(b.credito)],
} as const;
type Tipo = "todos" | Carta["tipo"];
const VAZIO = { credito: 0, parcela: 0, entrada: 0, administradora: "" };

function Dinheiro({ rotulo, valor, mudar, exemplo }: { rotulo: string; valor: number; mudar: (v: number) => void; exemplo: string }) {
  return (
    <label>{rotulo}<input inputMode="numeric" autoComplete="off" placeholder={exemplo} value={valor ? reais(valor) : ""} onChange={(e) => mudar(Number(e.target.value.replace(/\D/g, "").slice(0, 8)))} /></label>
  );
}

// Cada peça marcada com data-rev fica guardada até chegar na tela, e então entra.
function useRevelar(mudou: string, parado: boolean) {
  const raiz = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (parado || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obs = new IntersectionObserver((itens) => {
      // As que chegam juntas entram em fila.
      itens.filter((i) => i.isIntersecting).forEach((i, n) => {
        const el = i.target as HTMLElement;
        el.style.setProperty("--d", `${(n % 4) * 0.08}s`);
        el.dataset.ve = "1";
        obs.unobserve(el);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    raiz.current?.querySelectorAll<HTMLElement>('[data-rev]:not([data-ve="1"])').forEach((el) => { el.dataset.ve = "0"; obs.observe(el); });
    return () => obs.disconnect();
  }, [mudou]);
  return raiz;
}

// Página própria das cartas contempladas, para anunciar separada do site e da landing page.
export default function Contempladas({ c, cartas, editar = false }: { c: Conteudo; cartas: Carta[]; editar?: boolean }) {
  const p = c.contempladas;
  // Na prévia do editor, cada texto, foto e seção leva a marca do campo correspondente.
  const { ed, est } = marcas(c.estilos, editar);
  const campo = (caminho: string) => ed(`contempladas.${caminho}`);
  const [tipo, setTipo] = useState<Tipo>("todos");
  const [f, setF] = useState(VAZIO);
  const [ordem, setOrdem] = useState<keyof typeof ORDENS>(() => (cartas.some((x) => x.entrada !== null) ? "entrada" : "menor"));
  const [limite, setLimite] = useState(PAGINA);
  const [escolhida, setEscolhida] = useState<Carta | null>(null);
  const [busca, setBusca] = useState<{ tipo: Carta["tipo"]; credito: number }>({ tipo: "imovel", credito: 0 });

  // No celular os filtros menos usados ficam recolhidos.
  const [maisFiltros, setMaisFiltros] = useState(false);
  const escondidos = [f.parcela, f.entrada, f.administradora].filter(Boolean).length;
  const filtrar = (novo: Partial<typeof VAZIO>) => { setF((a) => ({ ...a, ...novo })); setLimite(PAGINA); };
  // Com a entrada sob consulta, não há o que filtrar nem ordenar por ela.
  const temEntrada = cartas.some((x) => x.entrada !== null);
  const administradoras = [...new Set(cartas.map((x) => x.administradora).filter(Boolean))].sort();
  // "Crédito desejado" aceita cartas até 20% acima: raramente existe uma no valor exato.
  const vistas = cartas.filter((x) =>
    (tipo === "todos" || x.tipo === tipo) &&
    (!f.credito || (Number(x.credito) >= f.credito * 0.8 && Number(x.credito) <= f.credito * 1.2)) &&
    (!f.parcela || Number(x.parcela) <= f.parcela) &&
    (!f.entrada || (x.entrada !== null && Number(x.entrada) <= f.entrada)) &&
    (!f.administradora || x.administradora === f.administradora),
  ).sort(ORDENS[ordem][1]);
  const zap = linkWhatsApp(c.site.whatsapp, "Olá! Quero saber sobre cartas contempladas.");

  const raiz = useRevelar(vistas.slice(0, limite).map((x) => x.id).join() + tipo + ordem + f.administradora, editar);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    setTipo(busca.tipo);
    filtrar({ ...VAZIO, credito: busca.credito });
    document.getElementById("cartas")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="ct" ref={raiz}>
      <Tema tema={c.tema} />
      <style id="conq-estilos" dangerouslySetInnerHTML={{ __html: gerarCSS(c.estilos) }} />
      <header className="ct-topo">
        <div className="ct-largura">
          <Link href="/contempladas" aria-label="CONQ, cartas contempladas"><img src="/brand/conq-logo-white.svg" alt="CONQ" /></Link>
          <nav aria-label="Seções da página">
            <a href="#o-que-e">O que é</a><a href="#cartas">Cartas</a><a href="#transferencia">Transferência</a><a href="#duvidas">Dúvidas</a>
          </nav>
          <a className="btn" href="#cartas">Ver cartas</a>
        </div>
      </header>

      <section className="ct-capa" data-secao="ct-topo" {...est("secao:contempladas.topo")}>
        {p.fundo.imagem && <img src={p.fundo.imagem} alt="" data-ed-img={editar ? "contempladas.fundo.imagem" : undefined} />}
        <div className="ct-largura">
          <div>
            <span className="ct-selo" {...campo("selo")}>{p.selo}</span>
            <h1 {...campo("titulo")}><Destaque texto={p.titulo} palavra={p.destaque} /></h1>
            <p {...campo("texto")}>{p.texto}</p>
          </div>
          <div className="ct-giro">
          <form className="ct-busca" onSubmit={buscar}>
            <h2 {...campo("buscaTitulo")}>{p.buscaTitulo}</h2>
            <div className="ct-tipos">
              {(["imovel", "carro"] as const).map((k) => (
                <button key={k} type="button" aria-pressed={busca.tipo === k} onClick={() => setBusca({ ...busca, tipo: k })}><Icone nome={k === "imovel" ? "casa" : "carro"} />{TIPOS[k]}</button>
              ))}
            </div>
            <Dinheiro rotulo="Crédito que você procura" valor={busca.credito} mudar={(credito) => setBusca({ ...busca, credito })} exemplo="R$ 300.000" />
            <button className="btn" data-track="contempladas-busca"><span {...campo("buscaBotao")}>{p.buscaBotao}</span> <span aria-hidden="true">→</span></button>
          </form>
          {/* Verso com a marca: aparece só na chegada, enquanto o cartão vira. */}
          <div className="bilhete-verso" aria-hidden="true"><img src="/brand/conq-logo-white.svg" alt="" /></div>
          </div>
        </div>
      </section>

      <ul className="ct-faixa ct-largura">{p.vantagens.map((v, i) => <li key={i} data-rev="sobe"><b {...campo(`vantagens.${i}.titulo`)}>{v.titulo}</b><small {...campo(`vantagens.${i}.texto`)}>{v.texto}</small></li>)}</ul>

      <section className="ct-secao ct-largura" id="o-que-e" data-secao="ct-o-que-e" {...est("secao:contempladas.sobre")}>
        <h2 data-rev="esquerda" {...campo("sobreTitulo")}><Destaque texto={p.sobreTitulo} palavra={p.sobreDestaque} /></h2>
        <p className="ct-intro" data-rev="sobe" {...campo("sobreTexto")}>{p.sobreTexto}</p>
        <div className="ct-trio">{p.sobre.map((s, i) => <article key={i} data-rev="vira"><em>{i + 1}</em><h3 {...campo(`sobre.${i}.titulo`)}>{s.titulo}</h3><p {...campo(`sobre.${i}.texto`)}>{s.texto}</p></article>)}</div>
      </section>

      <section className="ct-vitrine" id="cartas" data-secao="ct-cartas" {...est("secao:contempladas.cartas")}>
        <div className="ct-largura">
          <h2 data-rev="esquerda" {...campo("cartasTitulo")}><Destaque texto={p.cartasTitulo} palavra={p.cartasDestaque} /></h2>
          <p className="ct-intro" data-rev="sobe" {...campo("cartasTexto")}>{p.cartasTexto}</p>

          <div className={maisFiltros ? "ct-filtros aberto" : "ct-filtros"} data-rev="sobe">
            <div className="ct-tipos">
              {(["todos", "imovel", "carro"] as const).map((k) => <button key={k} type="button" aria-pressed={tipo === k} onClick={() => { setTipo(k); setLimite(PAGINA); }}>{k === "todos" ? "Todas" : TIPOS[k]}</button>)}
            </div>
            <div className="ct-campos">
              <Dinheiro rotulo="Crédito desejado" valor={f.credito} mudar={(credito) => filtrar({ credito })} exemplo="R$ 300.000" />
              <Dinheiro rotulo="Parcela até" valor={f.parcela} mudar={(parcela) => filtrar({ parcela })} exemplo="R$ 2.000" />
              {temEntrada && <Dinheiro rotulo="Entrada até" valor={f.entrada} mudar={(entrada) => filtrar({ entrada })} exemplo="O que você tem" />}
              <label>Ordenar por<select value={ordem} onChange={(e) => setOrdem(e.target.value as keyof typeof ORDENS)}>{Object.entries(ORDENS).filter(([k]) => temEntrada || k !== "entrada").map(([k, [nome]]) => <option key={k} value={k}>{nome}</option>)}</select></label>
            </div>
            <button type="button" className="ct-abrir" aria-expanded={maisFiltros} onClick={() => setMaisFiltros(!maisFiltros)}>
              {maisFiltros ? "Menos filtros" : `Mais filtros (parcela, ${temEntrada ? "entrada, " : ""}administradora)${escondidos ? ` · ${escondidos} em uso` : ""}`}
            </button>
            {administradoras.length > 0 && (
              <div className="ct-adm">
                <span>Administradora</span>
                <Faixa className="ct-adms" rotulo="Filtrar por administradora">
                <button type="button" aria-pressed={!f.administradora} onClick={() => filtrar({ administradora: "" })}>Todas</button>
                {administradoras.map((a) => (
                  <button key={a} type="button" aria-pressed={f.administradora === a} onClick={() => filtrar({ administradora: f.administradora === a ? "" : a })}>
                    <Administradora nome={a} extras={p.administradoras} /><small>{cartas.filter((x) => x.administradora === a).length}</small>
                  </button>
                ))}
                </Faixa>
              </div>
            )}
            <p className="ct-conta" aria-live="polite">
              {vistas.length ? `Mostrando ${Math.min(limite, vistas.length)} de ${vistas.length} ${vistas.length === 1 ? "carta" : "cartas"}` : "Nenhuma carta com esses filtros."}
              <button type="button" onClick={() => { setTipo("todos"); filtrar(VAZIO); }}>Limpar filtros</button>
            </p>
          </div>

          <ul className="ct-grade" key={`${tipo}-${ordem}-${f.administradora}`}>
            {vistas.slice(0, limite).map((x) => (
              <li key={x.id} className="carta-base" data-rev="vira" data-carta={editar ? x.id : undefined} data-track="carta-interesse" onClick={() => !editar && setEscolhida(x)} {...est("cartao:lp.carta")}>
                <CartaContemplada carta={x} botao={p.botaoCarta} extras={p.administradoras} estilos={c.estilos} editar={editar} whatsapp={c.site.whatsapp} />
              </li>
            ))}
          </ul>
          {vistas.length > limite && <button type="button" className="ct-mais" onClick={() => setLimite(limite + PAGINA)}>Ver mais cartas</button>}
          {!vistas.length && zap && <a className="btn zap ct-pedir" href={zap} target="_blank" rel="noopener" data-track="whatsapp">Pedir uma carta no WhatsApp</a>}
          <p className="ct-nota" {...campo("nota")}>{p.nota}</p>
        </div>
      </section>

      <section className="ct-secao ct-largura" data-secao="ct-comparacao" {...est("secao:contempladas.comparacao")}>
        <h2 data-rev="esquerda" {...campo("comparaTitulo")}><Destaque texto={p.comparaTitulo} palavra={p.comparaDestaque} /></h2>
        <table className="ct-tabela">
          <thead><tr><th><span className="ct-oculto">Assunto</span></th><th>Carta contemplada</th><th>Financiamento</th></tr></thead>
          <tbody>{p.compara.map((l, i) => <tr key={i} data-rev="sobe"><th scope="row" {...campo(`compara.${i}.item`)}>{l.item}</th><td {...campo(`compara.${i}.carta`)}>{l.carta}</td><td {...campo(`compara.${i}.financiamento`)}>{l.financiamento}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="ct-transfere" id="transferencia" data-secao="ct-transferencia" {...est("secao:contempladas.transferencia")}>
        <div className="ct-largura">
          <div>
            <h2 data-rev="esquerda" {...campo("passosTitulo")}><Destaque texto={p.passosTitulo} palavra={p.passosDestaque} /></h2>
            <p {...campo("passosTexto")}>{p.passosTexto}</p>
          </div>
          <ol data-rev="linha">{p.passos.map((s, i) => <li key={i} data-rev="direita"><em>{i + 1}</em><div><b {...campo(`passos.${i}.titulo`)}>{s.titulo}</b><p {...campo(`passos.${i}.texto`)}>{s.texto}</p></div></li>)}</ol>
        </div>
      </section>

      <section className="ct-secao ct-largura ct-duvidas" id="duvidas" data-secao="ct-duvidas" {...est("secao:contempladas.duvidas")}>
        <h2 data-rev="sobe" {...campo("duvidasTitulo")}><Destaque texto={p.duvidasTitulo} palavra={p.duvidasDestaque} /></h2>
        {p.duvidas.map((d, i) => <details key={i} data-rev="sobe" open={editar || undefined}><summary {...campo(`duvidas.${i}.pergunta`)}>{d.pergunta}</summary><p {...campo(`duvidas.${i}.resposta`)}>{d.resposta}</p></details>)}
        {zap && <a className="btn zap" href={zap} target="_blank" rel="noopener" data-track="whatsapp">Falar no WhatsApp</a>}
      </section>

      <footer className="ct-rodape">
        <div className="ct-largura">
          <img src="/brand/conq-logo-white.svg" alt="CONQ" />
          <p>{c.site.avisoLegal}</p>
          <span><Link href="/">Conhecer o site</Link><Link href="/lp">Simular um consórcio</Link><Link href="/privacidade">Privacidade</Link></span>
        </div>
      </footer>

      {escolhida && <PedidoCarta carta={escolhida} extras={p.administradoras} recursos={f.entrada} lp={c.lp} whatsapp={c.site.whatsapp} fechar={() => setEscolhida(null)} />}
      <WhatsApp numero={c.site.whatsapp} mensagem={c.site.whatsappMensagem} marca={{}} destino={c.lp.whatsapp.link} imagem={c.lp.whatsapp.imagem} />
    </div>
  );
}
