"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { reais, TIPOS, type Carta } from "@/lib/cartas";
import type { Conteudo } from "@/lib/content";
import Administradora from "./Administradora";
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
function useRevelar(mudou: string) {
  const raiz = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
export default function Contempladas({ c, cartas }: { c: Conteudo; cartas: Carta[] }) {
  const p = c.contempladas;
  const [tipo, setTipo] = useState<Tipo>("todos");
  const [f, setF] = useState(VAZIO);
  const [ordem, setOrdem] = useState<keyof typeof ORDENS>("entrada");
  const [limite, setLimite] = useState(PAGINA);
  const [escolhida, setEscolhida] = useState<Carta | null>(null);
  const [busca, setBusca] = useState<{ tipo: Carta["tipo"]; credito: number }>({ tipo: "imovel", credito: 0 });

  const filtrar = (novo: Partial<typeof VAZIO>) => { setF((a) => ({ ...a, ...novo })); setLimite(PAGINA); };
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

  const raiz = useRevelar(vistas.slice(0, limite).map((x) => x.id).join() + tipo + ordem + f.administradora);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    setTipo(busca.tipo);
    filtrar({ ...VAZIO, credito: busca.credito });
    document.getElementById("cartas")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="ct" ref={raiz}>
      <Tema tema={c.tema} />
      <header className="ct-topo">
        <div className="ct-largura">
          <Link href="/contempladas" aria-label="CONQ, cartas contempladas"><img src="/brand/conq-logo-white.svg" alt="CONQ" /></Link>
          <nav aria-label="Seções da página">
            <a href="#o-que-e">O que é</a><a href="#cartas">Cartas</a><a href="#transferencia">Transferência</a><a href="#duvidas">Dúvidas</a>
          </nav>
          <a className="btn" href="#cartas">Ver cartas</a>
        </div>
      </header>

      <section className="ct-capa" data-secao="ct-topo">
        {p.fundo.imagem && <img src={p.fundo.imagem} alt="" />}
        <div className="ct-largura">
          <div>
            <span className="ct-selo">{p.selo}</span>
            <h1><Destaque texto={p.titulo} palavra={p.destaque} /></h1>
            <p>{p.texto}</p>
          </div>
          <div className="ct-giro">
          <form className="ct-busca" onSubmit={buscar}>
            <h2>{p.buscaTitulo}</h2>
            <div className="ct-tipos">
              {(["imovel", "carro"] as const).map((k) => (
                <button key={k} type="button" aria-pressed={busca.tipo === k} onClick={() => setBusca({ ...busca, tipo: k })}><Icone nome={k === "imovel" ? "casa" : "carro"} />{TIPOS[k]}</button>
              ))}
            </div>
            <Dinheiro rotulo="Crédito que você procura" valor={busca.credito} mudar={(credito) => setBusca({ ...busca, credito })} exemplo="R$ 300.000" />
            <button className="btn" data-track="contempladas-busca">{p.buscaBotao} <span aria-hidden="true">→</span></button>
          </form>
          {/* Verso com a marca: aparece só na chegada, enquanto o cartão vira. */}
          <div className="bilhete-verso" aria-hidden="true"><img src="/brand/conq-logo-white.svg" alt="" /></div>
          </div>
        </div>
      </section>

      <ul className="ct-faixa ct-largura">{p.vantagens.map((v, i) => <li key={i} data-rev="sobe"><b>{v.titulo}</b><small>{v.texto}</small></li>)}</ul>

      <section className="ct-secao ct-largura" id="o-que-e" data-secao="ct-o-que-e">
        <h2 data-rev="esquerda"><Destaque texto={p.sobreTitulo} palavra={p.sobreDestaque} /></h2>
        <p className="ct-intro" data-rev="sobe">{p.sobreTexto}</p>
        <div className="ct-trio">{p.sobre.map((s, i) => <article key={i} data-rev="vira"><em>{i + 1}</em><h3>{s.titulo}</h3><p>{s.texto}</p></article>)}</div>
      </section>

      <section className="ct-vitrine" id="cartas" data-secao="ct-cartas">
        <div className="ct-largura">
          <h2 data-rev="esquerda"><Destaque texto={p.cartasTitulo} palavra={p.cartasDestaque} /></h2>
          <p className="ct-intro" data-rev="sobe">{p.cartasTexto}</p>

          <div className="ct-filtros" data-rev="sobe">
            <div className="ct-tipos">
              {(["todos", "imovel", "carro"] as const).map((k) => <button key={k} type="button" aria-pressed={tipo === k} onClick={() => { setTipo(k); setLimite(PAGINA); }}>{k === "todos" ? "Todas" : TIPOS[k]}</button>)}
            </div>
            <div className="ct-campos">
              <Dinheiro rotulo="Crédito desejado" valor={f.credito} mudar={(credito) => filtrar({ credito })} exemplo="R$ 300.000" />
              <Dinheiro rotulo="Parcela até" valor={f.parcela} mudar={(parcela) => filtrar({ parcela })} exemplo="R$ 2.000" />
              <Dinheiro rotulo="Entrada até" valor={f.entrada} mudar={(entrada) => filtrar({ entrada })} exemplo="O que você tem" />
              <label>Ordenar por<select value={ordem} onChange={(e) => setOrdem(e.target.value as keyof typeof ORDENS)}>{Object.entries(ORDENS).map(([k, [nome]]) => <option key={k} value={k}>{nome}</option>)}</select></label>
            </div>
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
              <li key={x.id} data-rev="vira">
                <span className="ct-tipo"><Icone nome={x.tipo === "imovel" ? "casa" : "carro"} />{TIPOS[x.tipo]}</span>
                <small>Crédito</small>
                <strong>{reais(x.credito)}</strong>
                <dl>
                  <div><dt>Entrada</dt><dd>{x.entrada === null ? "Sob consulta" : reais(x.entrada)}</dd></div>
                  <div><dt>Parcelas</dt><dd>{x.parcelas}x {reais(x.parcela)}</dd></div>
                  <div><dt>Prazo restante</dt><dd>{x.parcelas} meses</dd></div>
                  <div><dt>Administradora</dt><dd><Administradora nome={x.administradora} extras={p.administradoras} /></dd></div>
                </dl>
                {x.codigo && <em>Cód. {x.codigo}</em>}
                <button type="button" className="btn" data-track="carta-interesse" onClick={() => setEscolhida(x)}>{p.botaoCarta} <span aria-hidden="true">→</span></button>
              </li>
            ))}
          </ul>
          {vistas.length > limite && <button type="button" className="ct-mais" onClick={() => setLimite(limite + PAGINA)}>Ver mais cartas</button>}
          {!vistas.length && zap && <a className="btn zap ct-pedir" href={zap} target="_blank" rel="noopener" data-track="whatsapp">Pedir uma carta no WhatsApp</a>}
          <p className="ct-nota">{p.nota}</p>
        </div>
      </section>

      <section className="ct-secao ct-largura" data-secao="ct-comparacao">
        <h2 data-rev="esquerda"><Destaque texto={p.comparaTitulo} palavra={p.comparaDestaque} /></h2>
        <table className="ct-tabela">
          <thead><tr><th><span className="ct-oculto">Assunto</span></th><th>Carta contemplada</th><th>Financiamento</th></tr></thead>
          <tbody>{p.compara.map((l, i) => <tr key={i} data-rev="sobe"><th scope="row">{l.item}</th><td>{l.carta}</td><td>{l.financiamento}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="ct-transfere" id="transferencia" data-secao="ct-transferencia">
        <div className="ct-largura">
          <div>
            <h2 data-rev="esquerda"><Destaque texto={p.passosTitulo} palavra={p.passosDestaque} /></h2>
            <p>{p.passosTexto}</p>
          </div>
          <ol data-rev="linha">{p.passos.map((s, i) => <li key={i} data-rev="direita"><em>{i + 1}</em><div><b>{s.titulo}</b><p>{s.texto}</p></div></li>)}</ol>
        </div>
      </section>

      <section className="ct-secao ct-largura ct-duvidas" id="duvidas" data-secao="ct-duvidas">
        <h2 data-rev="sobe"><Destaque texto={p.duvidasTitulo} palavra={p.duvidasDestaque} /></h2>
        {p.duvidas.map((d, i) => <details key={i} data-rev="sobe"><summary>{d.pergunta}</summary><p>{d.resposta}</p></details>)}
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
