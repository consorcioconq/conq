import Link from "next/link";
import { Fragment } from "react";
import type { Conteudo, SecaoId } from "@/lib/content";
import Faq from "./Faq";
import Icone from "./Icone";
import Nav from "./Nav";
import Simulador from "./Simulador";
import Tema from "./Tema";

const Selo = ({ children }: { children: React.ReactNode }) => <span className="selo">{children}</span>;
// Sem imagem, mostra um espaço reservado com o símbolo da marca.
const Foto = ({ src, alt = "", className = "" }: { src: string; alt?: string; className?: string }) =>
  src ? <img src={src} alt={alt} loading="lazy" className="foto-img" /> : (
    <div className={`foto ${className}`} role="img" aria-label="Espaço reservado para foto"><img src="/brand/conq-simbolo-white.svg" alt="" /></div>
  );
// Uma marcação por palavra, para acenderem na rolagem.
const palavras = (texto: string) => texto.split(/(\s+)/).map((t, i) => (t.trim() ? <span className="palavra" key={i}>{t}</span> : t));
const lista = (texto: string) => texto.split(",").map((t) => t.trim()).filter(Boolean);
const Checks = ({ itens }: { itens: string }) => <ul className="checks">{lista(itens).map((i) => <li key={i}>{i}</li>)}</ul>;

export default function Site({ c }: { c: Conteudo }) {
  const visivel = (id: SecaoId) => c.secoes.some((s) => s.id === id && s.visivel);
  const menu = c.secoes.flatMap((s): [string, string][] => {
    const rotulo = { consorcio: c.menu.consorcio, atendimento: c.menu.atendimento, objetivos: c.menu.objetivos, depoimentos: c.menu.depoimentos, "a-conq": c.menu.sobre, faq: c.menu.faq }[s.id as "faq"];
    return s.visivel && rotulo ? [[rotulo, `#${s.id}`]] : [];
  });
  const temSimulador = visivel("objetivos");
  const videos = c.depoimentos.videos.filter((v) => v.nome || v.link || v.capa);
  const falas = c.depoimentos.textos.filter((t) => t.texto);

  const secao: Record<SecaoId, (layout: string) => React.ReactNode> = {
    topo: (l) => (
      <section className={`hero wrap topo-${l}`} data-secao="topo">
        <div>
          <h1>{c.topo.titulo}</h1>
          <p className="destaque">{c.topo.destaque}</p>
          <p>{c.topo.texto}</p>
          <div className="acoes">
            <Link href="/diagnostico" className="btn">{c.topo.botao}</Link>
            {temSimulador && <a href="#simulador" className="btn claro">{c.topo.botaoSimular}</a>}
          </div>
          <small>{c.topo.nota}</small>
        </div>
        <div className="hero-foto">
          {c.topo.imagem ? <img src={c.topo.imagem} alt={c.topo.descricaoImagem} fetchPriority="high" className="hero-pessoa" /> : <Foto src="" />}
          {c.topo.seloValor && <div className="flutuante card"><small>{c.topo.seloRotulo}</small><b>{c.topo.seloValor}</b><small>{c.topo.seloDetalhe}</small></div>}
        </div>
      </section>
    ),
    consorcio: (l) => (
      <section className={`manifesto manifesto-${l}`} id="consorcio" data-secao="consorcio">
        <div className="wrap duas">
          <div>{c.manifesto.linhas.map((x, i) => <p key={i}>{palavras(x.antes)}<em>{palavras(x.forte)}</em>{palavras(x.depois)}</p>)}</div>
          {l !== "so-texto" && <Foto src={c.manifesto.imagem} className="alta" />}
        </div>
      </section>
    ),
    blocos: (l) => (
      <section className={`wrap blocos blocos-${l}`}>
        {c.blocos.map((b, i) => (
          <article className="bloco card" key={i} data-secao={b.id} style={{ "--i": i, "--resto": c.blocos.length - 1 - i } as React.CSSProperties}>
            <div className="bloco-texto">
              <Selo>{b.selo}</Selo>
              <h2>{b.titulo}</h2>
              <p>{b.texto}</p>
              <span className="rotulo cinza">{b.subtitulo}</span>
              <ul className="linhas">{b.itens.map((x, n) => <li key={n}><b>{x.titulo}</b><small>{x.texto}</small></li>)}</ul>
              {b.fecho && <p className="fecho">✓ {b.fecho}</p>}
            </div>
            <Foto src={b.imagem} />
          </article>
        ))}
      </section>
    ),
    atendimento: (l) => (
      <section className={`escura atendimento-${l}`} id="atendimento" data-secao="atendimento">
        <div className="wrap centro">
          <Selo>{c.consultiva.selo}</Selo>
          <h2>{c.consultiva.titulo}</h2>
          <p>{c.consultiva.texto}</p>
          <div className="trio">
            <article className="card tinta">
              <span className="pilula"><Icone nome="analisar" />{c.consultiva.analisePilula}</span>
              <h3>{c.consultiva.analiseTitulo}</h3>
              <p>{c.consultiva.analiseTexto}</p>
              <div className="tags nuvem">{lista(c.consultiva.etiquetas).map((t) => <span key={t}><Icone nome="check" />{t}</span>)}</div>
            </article>
            <article className="card">
              <span className="pilula"><Icone nome="conversar" />{c.consultiva.conversaPilula}</span>
              <h3>{c.consultiva.conversaTitulo}</h3>
              <p>{c.consultiva.conversaTexto}</p>
              <p className="balao eu">{c.consultiva.pergunta}</p>
              <p className="balao">{c.consultiva.resposta}</p>
              <Link href="/diagnostico" className="btn peq">{c.consultiva.conversaBotao}</Link>
            </article>
            <article className="card">
              <span className="pilula"><Icone nome="proteger" />{c.consultiva.documentosPilula}</span>
              <h3>{c.consultiva.documentosTitulo}</h3>
              <p>{c.consultiva.documentosTexto}</p>
              <div className="contrato" aria-hidden="true">
                <div className="folha">
                  <div className="folha-topo"><i><Icone nome="proteger" /></i><span>{c.consultiva.contratoNome}<small>{c.consultiva.contratoDetalhe}</small></span></div>
                  <div className="folha-linhas"><span /><span /><span /><span /><span /></div>
                  <svg className="risco" viewBox="0 0 120 40" preserveAspectRatio="xMinYMid meet" fill="none">
                    <path pathLength={1} d="M3 31C10 9 19 7 23 21c4 13 10 12 14-1 4-12 10-10 12 4 2 11 8 8 14-2 6-11 15-9 19 4 4 12 15 5 34-15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </div>
                {c.consultiva.contratoSelo && <b className="carimbo"><Icone nome="check" />{c.consultiva.contratoSelo}</b>}
              </div>
              <Checks itens={c.consultiva.documentos} />
            </article>
          </div>
        </div>
      </section>
    ),
    depoimentos: (l) => {
      const grade = (
        <div className="videos">
          {videos.length
            ? videos.map((v, i) => {
                const corpo = <>{v.link && <span>▶</span>}<b>{v.nome}</b><small>{v.detalhe}</small></>;
                const fundo = v.capa ? { backgroundImage: `linear-gradient(transparent 40%, rgb(0 0 0 / .7)), url("${encodeURI(decodeURI(v.capa))}")` } : undefined;
                return v.link
                  ? <a className="video" key={i} style={fundo} href={v.link} target="_blank" rel="noopener">{corpo}</a>
                  : <div className="video" key={i} style={fundo}>{corpo}</div>;
              })
            : [1, 2, 3, 4].map((n) => <div className="video" key={n}><span>▶</span><small>Vídeo de cliente</small></div>)}
        </div>
      );
      const textos = falas.length > 0 && (
        <div className="falas">{falas.map((f, i) => <article className="card" key={i}><p>{f.texto}</p><b>{f.nome}</b><small>{f.detalhe}</small></article>)}</div>
      );
      return (
        <section className="wrap centro secao" id="depoimentos" data-secao="depoimentos">
          <Selo>{c.depoimentos.selo}</Selo>
          <h2>{c.depoimentos.titulo}</h2>
          <p>{c.depoimentos.texto}</p>
          {l === "textos-primeiro" ? <>{textos}{grade}</> : <>{grade}{textos}</>}
        </section>
      );
    },
    objetivos: (l) => {
      const o = c.objetivos;
      const produtos = (
        <div className="produtos">
          {o.produtos.map((p, i) => (
            <article className="card" key={i}>
              <h3>{p.nome}</h3>
              <p>{p.texto}</p>
              <div className="zoom"><Foto src={p.imagem} className="faixa" /></div>
              <Checks itens={p.itens} />
              <Link href="/diagnostico" className="link">Falar sobre {p.nome.toLowerCase()} <span>→</span></Link>
            </article>
          ))}
        </div>
      );
      const simulador = <Simulador dados={c.simulador} />;
      return (
        <section className="wrap centro secao" id="objetivos" data-secao="objetivos">
          <Selo>{o.selo}</Selo>
          <h2>{o.tituloAntes}<mark>{o.tituloDestaque}</mark>{o.tituloDepois}</h2>
          <p>{o.texto}</p>
          {l === "produtos-primeiro" ? <>{produtos}{simulador}</> : <>{simulador}{produtos}</>}
          <div className="outro card"><p><b>{o.outroTitulo}</b> {o.outroTexto}</p><Link href="/diagnostico" className="link">{c.menu.botao} <span>→</span></Link></div>
        </section>
      );
    },
    "a-conq": (l) => {
      const contato = <div className="contato card"><span className="rotulo">Falar com a gente</span><h3>Contato direto</h3><p>{c.site.instagram}</p><Link href="/diagnostico" className="btn">{c.menu.botao}</Link></div>;
      const texto = <div><Selo>{c.sobre.selo}</Selo><h2>{c.sobre.titulo}</h2><p>{c.sobre.texto}</p></div>;
      return (
        <section className="wrap centro secao" id="a-conq" data-secao="a-conq">
          {l === "com-foto" ? <><div className="com-foto">{texto}<Foto src={c.sobre.imagem} /></div>{contato}</> : <>{texto}{contato}</>}
        </section>
      );
    },
    faq: (l) => (
      <section className="wrap centro secao" id="faq" data-secao="faq">
        <div className={l === "lado-a-lado" ? "faq-lado-a-lado" : ""}>
          <div><Selo>FAQ</Selo><h2>{c.faq.tituloAntes}<mark>{c.faq.tituloDestaque}</mark>.</h2></div>
          <Faq grupos={c.faq.grupos} />
        </div>
      </section>
    ),
    chamada: (l) => (
      <section className="wrap">
        <div className={`chamada centro chamada-${l}`} data-secao="chamada">
          <h2>{c.chamada.titulo}</h2>
          <p>{c.chamada.texto}</p>
          <Link href="/diagnostico" className={l === "marca" ? "btn claro" : "btn"}>{c.chamada.botao}</Link>
        </div>
      </section>
    ),
  };

  return (
    <>
      <Tema tema={c.tema} />
      <Nav logo={c.site.logo} itens={menu} botao={c.menu.botao} simular={temSimulador} />
      <main>
        {c.secoes.filter((s) => s.visivel).map((s) => <Fragment key={s.id}>{secao[s.id as SecaoId](s.layout)}</Fragment>)}
      </main>
      <footer className="wrap">
        <div>
          <img src={c.site.logo} alt="CONQ" className="logo" />
          <p>{c.site.slogan}</p>
          <small>{c.site.avisoLegal}</small>
        </div>
        <div><b>Índice</b>{menu.slice(0, 4).map(([t, h]) => <a key={h} href={h}>{t}</a>)}</div>
        <div><b>CONQ</b>{visivel("a-conq") && <a href="#a-conq">{c.menu.sobre}</a>}{visivel("faq") && <a href="#faq">Perguntas frequentes</a>}<Link href="/diagnostico">{c.menu.botao}</Link><Link href="/privacidade">Privacidade</Link></div>
      </footer>
    </>
  );
}
