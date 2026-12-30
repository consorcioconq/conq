import Link from "next/link";
import { createElement, Fragment } from "react";
import type { Conteudo, SecaoId } from "@/lib/content";
import Mural from "./Mural";
import Faq from "./Faq";
import Icone from "./Icone";
import Nav from "./Nav";
import Player from "./Player";
import Simulador from "./Simulador";
import Tema from "./Tema";
import WhatsApp, { linkWhatsApp } from "./WhatsApp";
import { gerarCSS, marcas } from "@/lib/estilos";

const Selo = ({ children }: { children: React.ReactNode }) => <span className="selo">{children}</span>;
// Sem imagem, mostra um espaço reservado com o símbolo da marca.
type Marcas = { "data-est"?: string };
const Foto = ({ src, alt = "", className = "", edImg, marca }: { src: string; alt?: string; className?: string; edImg?: string; marca?: Marcas }) =>
  src ? <img src={src} alt={alt} loading="lazy" className="foto-img" data-ed-img={edImg} {...marca} /> : (
    <div className={`foto ${className}`} role="img" aria-label="Espaço reservado para foto" data-ed-img={edImg} {...marca}><img src="/brand/conq-simbolo-white.svg" alt="" /></div>
  );
// Uma marcação por palavra, para acenderem na rolagem.
const palavras = (texto: string) => texto.split(/(\s+)/).map((t, i) => (t.trim() ? <span className="palavra" key={i}>{t}</span> : t));
const lista = (texto: string) => texto.split(",").map((t) => t.trim()).filter(Boolean);
type Marca = (caminho: string) => { "data-ed"?: string; "data-est"?: string };
const Checks = ({ itens, caminho, ed }: { itens: string; caminho: string; ed: Marca }) => <ul className="checks">{lista(itens).map((i, n) => <li key={i}><span {...ed(`${caminho}#${n}`)}>{i}</span></li>)}</ul>;

// `editar` marca textos e fotos para a edição direta na prévia.
export default function Site({ c, editar = false }: { c: Conteudo; editar?: boolean }) {
  const { est, ed } = marcas(c.estilos, editar);
  const img = (caminho: string) => (editar ? caminho : undefined);
  // Elemento próprio, só na prévia, para não herdar estilos de <span>.
  const T = (caminho: string, valor: string) => (editar || c.estilos[`texto:${caminho}`] ? createElement("ed-t", ed(caminho), valor) : valor);
  const visivel = (id: SecaoId) => c.secoes.some((s) => s.id === id && s.visivel);
  const chaves: Partial<Record<SecaoId, keyof Conteudo["menu"]>> = { consorcio: "consorcio", atendimento: "atendimento", objetivos: "objetivos", depoimentos: "depoimentos", "a-conq": "sobre", faq: "faq" };
  const menu = c.secoes.flatMap((s): [string, string, string][] => {
    const chave = chaves[s.id as SecaoId];
    return s.visivel && chave && c.menu[chave] ? [[c.menu[chave], `#${s.id}`, `menu.${chave}`]] : [];
  });
  const temSimulador = visivel("objetivos");
  const zap = linkWhatsApp(c.site.whatsapp, c.site.whatsappMensagem);
  const videos = c.depoimentos.videos.filter((v) => v.nome || v.link || v.capa);
  const falas = c.depoimentos.textos.filter((t) => t.texto);

  const secao: Record<SecaoId, (layout: string) => React.ReactNode> = {
    topo: (l) => (
      <section className={`hero wrap topo-${l}`} data-secao="topo" {...est("secao:topo")}>
        <div>
          <h1 {...ed("topo.titulo")}>{c.topo.titulo}</h1>
          <p className="destaque" {...ed("topo.destaque")}>{c.topo.destaque}</p>
          <p {...ed("topo.texto")}>{c.topo.texto}</p>
          <div className="acoes">
            <Link href="/diagnostico" className="btn" {...est("botao:topo.principal")}>{T("topo.botao", c.topo.botao)}</Link>
            {temSimulador && <a href="#simulador" className="btn claro" {...est("botao:topo.simular")}>{T("topo.botaoSimular", c.topo.botaoSimular)}</a>}
          </div>
          <small {...ed("topo.nota")}>{c.topo.nota}</small>
        </div>
        <div className="hero-foto">
          {c.topo.imagem ? <img src={c.topo.imagem} alt={c.topo.descricaoImagem} fetchPriority="high" className="hero-pessoa" data-ed-img={img("topo.imagem")} {...est("foto:topo.imagem")} /> : <Foto src="" edImg={img("topo.imagem")} marca={est("foto:topo.imagem")} />}
          {c.topo.seloValor && <div className="flutuante card" {...est("cartao:topo.selo")}><small {...ed("topo.seloRotulo")}>{c.topo.seloRotulo}</small><b {...ed("topo.seloValor")}>{c.topo.seloValor}</b><small {...ed("topo.seloDetalhe")}>{c.topo.seloDetalhe}</small></div>}
        </div>
      </section>
    ),
    consorcio: (l) => (
      <section className={`manifesto manifesto-${l}`} id="consorcio" data-secao="consorcio" {...est("secao:consorcio")}>
        <div className="wrap duas">
          <div>{c.manifesto.linhas.map((x, i) => <p key={i}><span {...ed(`manifesto.linhas.${i}.antes`)}>{palavras(x.antes)}</span><em {...ed(`manifesto.linhas.${i}.forte`)}>{palavras(x.forte)}</em><span {...ed(`manifesto.linhas.${i}.depois`)}>{palavras(x.depois)}</span></p>)}</div>
          {l !== "so-texto" && <Foto src={c.manifesto.imagem} className="alta" edImg={img("manifesto.imagem")} marca={est("foto:manifesto.imagem")} />}
        </div>
      </section>
    ),
    blocos: (l) => (
      <section className={`wrap blocos blocos-${l}`} {...est("secao:blocos")}>
        {c.blocos.map((b, i) => (
          <article className="bloco card" key={i} data-secao={b.id} {...est(`cartao:blocos.${i}`)} style={{ "--i": i, "--resto": c.blocos.length - 1 - i } as React.CSSProperties}>
            <div className="bloco-texto">
              <Selo>{T(`blocos.${i}.selo`, b.selo)}</Selo>
              <h2 {...ed(`blocos.${i}.titulo`)}>{b.titulo}</h2>
              <p {...ed(`blocos.${i}.texto`)}>{b.texto}</p>
              <span className="rotulo cinza" {...ed(`blocos.${i}.subtitulo`)}>{b.subtitulo}</span>
              <ul className="linhas">{b.itens.map((x, n) => <li key={n}><b {...ed(`blocos.${i}.itens.${n}.titulo`)}>{x.titulo}</b><small {...ed(`blocos.${i}.itens.${n}.texto`)}>{x.texto}</small></li>)}</ul>
              {b.fecho && <p className="fecho">✓ {T(`blocos.${i}.fecho`, b.fecho)}</p>}
            </div>
            <Foto src={b.imagem} edImg={img(`blocos.${i}.imagem`)} marca={est(`foto:blocos.${i}.imagem`)} />
          </article>
        ))}
      </section>
    ),
    atendimento: (l) => (
      <section className={`escura atendimento-${l}`} id="atendimento" data-secao="atendimento" {...est("secao:atendimento")}>
        <div className="wrap centro">
          <Selo>{T("consultiva.selo", c.consultiva.selo)}</Selo>
          <h2 {...ed("consultiva.titulo")}>{c.consultiva.titulo}</h2>
          <p {...ed("consultiva.texto")}>{c.consultiva.texto}</p>
          <div className="trio">
            <article className="card tinta" {...est("cartao:consultiva.1")}>
              <span className="pilula"><Icone nome="analisar" />{T("consultiva.analisePilula", c.consultiva.analisePilula)}</span>
              <h3 {...ed("consultiva.analiseTitulo")}>{c.consultiva.analiseTitulo}</h3>
              <p {...ed("consultiva.analiseTexto")}>{c.consultiva.analiseTexto}</p>
              <div className="tags nuvem">{lista(c.consultiva.etiquetas).map((t, n) => <span key={t}><Icone nome="check" />{T(`consultiva.etiquetas#${n}`, t)}</span>)}</div>
            </article>
            <article className="card" {...est("cartao:consultiva.2")}>
              <span className="pilula"><Icone nome="conversar" />{T("consultiva.conversaPilula", c.consultiva.conversaPilula)}</span>
              <h3 {...ed("consultiva.conversaTitulo")}>{c.consultiva.conversaTitulo}</h3>
              <p {...ed("consultiva.conversaTexto")}>{c.consultiva.conversaTexto}</p>
              <p className="balao eu" {...ed("consultiva.pergunta")}>{c.consultiva.pergunta}</p>
              <p className="balao" {...ed("consultiva.resposta")}>{c.consultiva.resposta}</p>
              <Link href="/diagnostico" className="btn peq" {...est("botao:consultiva.conversa")}>{T("consultiva.conversaBotao", c.consultiva.conversaBotao)}</Link>
            </article>
            <article className="card" {...est("cartao:consultiva.3")}>
              <span className="pilula"><Icone nome="proteger" />{T("consultiva.documentosPilula", c.consultiva.documentosPilula)}</span>
              <h3 {...ed("consultiva.documentosTitulo")}>{c.consultiva.documentosTitulo}</h3>
              <p {...ed("consultiva.documentosTexto")}>{c.consultiva.documentosTexto}</p>
              <div className="contrato" aria-hidden="true">
                <div className="folha">
                  <div className="folha-topo"><i><Icone nome="proteger" /></i><span>{T("consultiva.contratoNome", c.consultiva.contratoNome)}<small {...ed("consultiva.contratoDetalhe")}>{c.consultiva.contratoDetalhe}</small></span></div>
                  <div className="folha-linhas"><span /><span /><span /><span /><span /></div>
                  <svg className="risco" viewBox="0 0 120 40" preserveAspectRatio="xMinYMid meet" fill="none">
                    <path pathLength={1} d="M3 31C10 9 19 7 23 21c4 13 10 12 14-1 4-12 10-10 12 4 2 11 8 8 14-2 6-11 15-9 19 4 4 12 15 5 34-15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </div>
                {c.consultiva.contratoSelo && <b className="carimbo"><Icone nome="check" />{T("consultiva.contratoSelo", c.consultiva.contratoSelo)}</b>}
              </div>
              <Checks itens={c.consultiva.documentos} caminho="consultiva.documentos" ed={ed} />
            </article>
          </div>
        </div>
      </section>
    ),
    depoimentos: (l) => {
      // Índice real no conteúdo, pois itens vazios não aparecem.
      const posicao = <X,>(itens: X[], item: X) => itens.indexOf(item);
      // Sem vídeo cadastrado, os espaços reservados só aparecem na prévia.
      const grade = (videos.length > 0 || editar) && (
        <div className="videos">
          {videos.length
            ? videos.map((v, i) => {
                const n = posicao(c.depoimentos.videos, v);
                const marca = est("cartao:depoimentos.videos");
                const corpo = <>{v.link && <span>▶</span>}<b {...ed(`depoimentos.videos.${n}.nome`)}>{v.nome}</b><small {...ed(`depoimentos.videos.${n}.detalhe`)}>{v.detalhe}</small></>;
                const fundo = v.capa ? { backgroundImage: `linear-gradient(transparent 40%, rgb(0 0 0 / .7)), url("${encodeURI(decodeURI(v.capa))}")` } : undefined;
                return v.link
                  ? <a key={i} className="video" {...marca} data-ed-img={img(`depoimentos.videos.${n}.capa`)} style={fundo} href={v.link} target="_blank" rel="noopener">{corpo}</a>
                  : <div key={i} className="video" {...marca} data-ed-img={img(`depoimentos.videos.${n}.capa`)} style={fundo}>{corpo}</div>;
              })
            : [1, 2, 3, 4].map((n) => <div key={n} className="video" {...est("cartao:depoimentos.videos")} data-ed-img={n === 1 ? img("depoimentos.videos.0.capa") : undefined}><span>▶</span><small>Vídeo de cliente</small></div>)}
        </div>
      );
      const textos = falas.length > 0 && (
        <Mural falas={falas.map((f) => ({ ...f, n: posicao(c.depoimentos.textos, f) }))} editar={editar} ed={ed} est={est} />
      );
      return (
        <section className="wrap centro secao" id="depoimentos" data-secao="depoimentos" {...est("secao:depoimentos")}>
          <Selo>{T("depoimentos.selo", c.depoimentos.selo)}</Selo>
          <h2 {...ed("depoimentos.titulo")}>{c.depoimentos.titulo}</h2>
          <p {...ed("depoimentos.texto")}>{c.depoimentos.texto}</p>
          {l === "textos-primeiro" ? <>{textos}{grade}</> : <>{grade}{textos}</>}
        </section>
      );
    },
    objetivos: (l) => {
      const o = c.objetivos;
      const produtos = (
        <div className="produtos">
          {o.produtos.map((p, i) => (
            <article className="card" key={i} {...est(`cartao:objetivos.produtos.${i}`)}>
              <h3 {...ed(`objetivos.produtos.${i}.nome`)}>{p.nome}</h3>
              <p {...ed(`objetivos.produtos.${i}.texto`)}>{p.texto}</p>
              <div className="zoom"><Foto src={p.imagem} className="faixa" edImg={img(`objetivos.produtos.${i}.imagem`)} marca={est(`foto:objetivos.produtos.${i}.imagem`)} /></div>
              <Checks itens={p.itens} caminho={`objetivos.produtos.${i}.itens`} ed={ed} />
              <Link href="/diagnostico" className="link">Falar sobre {p.nome.toLowerCase()} <span>→</span></Link>
            </article>
          ))}
        </div>
      );
      const simulador = <Simulador dados={c.simulador} editar={editar} estilos={c.estilos} />;
      return (
        <section className="wrap centro secao" id="objetivos" data-secao="objetivos" {...est("secao:objetivos")}>
          <Selo>{T("objetivos.selo", o.selo)}</Selo>
          <h2>{T("objetivos.tituloAntes", o.tituloAntes)}<mark {...ed("objetivos.tituloDestaque")}>{o.tituloDestaque}</mark>{T("objetivos.tituloDepois", o.tituloDepois)}</h2>
          <p {...ed("objetivos.texto")}>{o.texto}</p>
          {l === "produtos-primeiro" ? <>{produtos}{simulador}</> : <>{simulador}{produtos}</>}
          <div className="outro card" {...est("cartao:objetivos.outro")}><p><b {...ed("objetivos.outroTitulo")}>{o.outroTitulo}</b> {T("objetivos.outroTexto", o.outroTexto)}</p><Link href="/diagnostico" className="link" {...est("botao:objetivos.outro")}>{T("menu.botao", c.menu.botao)} <span>→</span></Link></div>
        </section>
      );
    },
    "a-conq": (l) => {
      const contato = <div className="contato card" {...est("cartao:a-conq.contato")}><span className="rotulo">Falar com a gente</span><h3>Contato direto</h3><p {...ed("site.instagram")}>{c.site.instagram}</p><Link href="/diagnostico" className="btn" {...est("botao:a-conq.contato")}>{T("menu.botao", c.menu.botao)}</Link></div>;
      const texto = <div><Selo>{T("sobre.selo", c.sobre.selo)}</Selo><h2 {...ed("sobre.titulo")}>{c.sobre.titulo}</h2><p {...ed("sobre.texto")}>{c.sobre.texto}</p></div>;
      return (
        <section className="wrap centro secao" id="a-conq" data-secao="a-conq" {...est("secao:a-conq")}>
          {l === "com-foto" ? <><div className="com-foto">{texto}<Foto src={c.sobre.imagem} edImg={img("sobre.imagem")} marca={est("foto:sobre.imagem")} /></div>{contato}</> : <>{texto}{contato}</>}
        </section>
      );
    },
    faq: (l) => (
      <section className="wrap centro secao" id="faq" data-secao="faq" {...est("secao:faq")}>
        <div className={l === "lado-a-lado" ? "faq-lado-a-lado" : ""}>
          <div><Selo>FAQ</Selo><h2>{T("faq.tituloAntes", c.faq.tituloAntes)}<mark {...ed("faq.tituloDestaque")}>{c.faq.tituloDestaque}</mark>.</h2></div>
          <Faq grupos={c.faq.grupos} editar={editar} estilos={c.estilos} />
        </div>
      </section>
    ),
    chamada: (l) => (
      <section className="wrap">
        <div className={`chamada centro chamada-${l}`} data-secao="chamada" {...est("secao:chamada")}>
          <h2 {...ed("chamada.titulo")}>{c.chamada.titulo}</h2>
          <p {...ed("chamada.texto")}>{c.chamada.texto}</p>
          <Link href="/diagnostico" className={l === "marca" ? "btn claro" : "btn"} {...est("botao:chamada")}>{T("chamada.botao", c.chamada.botao)}</Link>
        </div>
      </section>
    ),
  };

  return (
    <>
      <Tema tema={c.tema} />
      <style id="conq-estilos" dangerouslySetInnerHTML={{ __html: gerarCSS(c.estilos) }} />
      <Nav logo={c.site.logo} itens={menu} botao={c.menu.botao} simular={temSimulador} editar={editar} estilos={c.estilos} />
      <main>
        {c.secoes.filter((s) => s.visivel).map((s) => <Fragment key={s.id}>{secao[s.id as SecaoId](s.layout)}</Fragment>)}
      </main>
      <footer className="wrap" {...est("secao:rodape")}>
        <div>
          <img src={c.site.logo} alt="CONQ" className="logo" data-ed-img={img("site.logo")} {...est("foto:site.logo")} />
          <p {...ed("site.slogan")}>{c.site.slogan}</p>
          <small {...ed("site.avisoLegal")}>{c.site.avisoLegal}</small>
        </div>
        <div><b>Índice</b>{menu.slice(0, 4).map(([t, h, caminho]) => <a key={h} href={h}>{T(caminho, t)}</a>)}</div>
        <div><b>CONQ</b>{visivel("a-conq") && <a href="#a-conq">{c.menu.sobre}</a>}{visivel("faq") && <a href="#faq">Perguntas frequentes</a>}<Link href="/diagnostico">{c.menu.botao}</Link>{zap && <a href={zap} target="_blank" rel="noopener">WhatsApp</a>}<Link href="/lp">Simulação rápida</Link><Link href="/privacidade">Privacidade</Link></div>
      </footer>
      {!editar && <Player />}
      <WhatsApp numero={c.site.whatsapp} mensagem={c.site.whatsappMensagem} marca={est("botao:whatsapp")} />
    </>
  );
}
