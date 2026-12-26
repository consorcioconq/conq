import Link from "next/link";
import Faq from "@/components/Faq";
import Nav from "@/components/Nav";
import Simulador from "@/components/Simulador";
import * as c from "@/lib/content";

const Selo = ({ children }: { children: React.ReactNode }) => <span className="selo">{children}</span>;
// Espaço de foto: trocado pelas imagens do cliente.
const Foto = ({ className = "" }: { className?: string }) => (
  <div className={`foto ${className}`} role="img" aria-label="Espaço reservado para foto"><img src="/brand/conq-simbolo-white.svg" alt="" /></div>
);

export default function Home() {
  return (
    <>
      <Nav />

      <main>
        <section className="hero wrap" data-secao="topo">
          <div>
            <h1>{c.hero.titulo}</h1>
            <p className="destaque">{c.hero.destaque}</p>
            <p>{c.hero.texto}</p>
            <div className="acoes">
              <Link href="/diagnostico" className="btn">{c.hero.cta}</Link>
              <a href="#simulador" className="btn claro">{c.hero.ctaSimular}</a>
            </div>
            <small>{c.hero.nota}</small>
          </div>
          <div className="hero-foto">
            <img
              src="/imagens%20modelo%20site/hero-mulher.webp"
              alt="Mulher de camiseta vermelha olhando para cima, sorrindo"
              width={1200}
              height={1311}
              fetchPriority="high"
              className="hero-pessoa"
            />
            <div className="flutuante card"><small>{c.hero.selo.rotulo}</small><b>{c.hero.selo.valor}</b><small>{c.hero.selo.detalhe}</small></div>
          </div>
        </section>

        <section className="manifesto" id="consorcio" data-secao="consorcio">
          <div className="wrap duas">
            <div>{c.manifesto.linhas.map((l) => <p key={l.antes}>{l.antes}<em>{l.forte}</em>{l.depois}</p>)}</div>
            <Foto className="alta" />
          </div>
        </section>

        <section className="wrap blocos">
          {c.blocos.map((b, i) => (
            <article className="bloco card" key={b.selo} data-secao={b.selo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ /g, "-")} style={{ "--i": i, "--resto": c.blocos.length - 1 - i } as React.CSSProperties}>
              <div className="bloco-texto">
                <Selo>{b.selo}</Selo>
                <h2>{b.titulo}</h2>
                <p>{b.texto}</p>
                <span className="rotulo cinza">{b.subtitulo}</span>
                <ul className="linhas">{b.itens.map(([t, d]) => <li key={t}><b>{t}</b><small>{d}</small></li>)}</ul>
                <p className="fecho">✓ {b.fecho}</p>
              </div>
              <Foto />
            </article>
          ))}
        </section>

        <section className="escura" id="atendimento" data-secao="atendimento">
          <div className="wrap centro">
            <Selo>{c.consultiva.selo}</Selo>
            <h2>{c.consultiva.titulo}</h2>
            <p>{c.consultiva.texto}</p>
            <div className="trio">
              <article className="card tinta">
                <h3>{c.consultiva.analisar.titulo}</h3>
                <p>{c.consultiva.analisar.texto}</p>
                <div className="tags">{c.consultiva.analisar.tags.map((t) => <span key={t}>{t}</span>)}</div>
              </article>
              <article className="card">
                <h3>{c.consultiva.conversar.titulo}</h3>
                <p className="balao eu">{c.consultiva.conversar.pergunta}</p>
                <p className="balao">{c.consultiva.conversar.resposta}</p>
                <Link href="/diagnostico" className="btn peq">Conversar agora</Link>
              </article>
              <article className="card">
                <h3>{c.consultiva.proteger.titulo}</h3>
                <ul className="checks">{c.consultiva.proteger.itens.map((i) => <li key={i}>{i}</li>)}</ul>
              </article>
            </div>
          </div>
        </section>

        <section className="wrap centro secao" id="depoimentos" data-secao="depoimentos">
          <Selo>{c.depoimentos.selo}</Selo>
          <h2>{c.depoimentos.titulo}</h2>
          <p>{c.depoimentos.texto}</p>
          <div className="videos">{[1, 2, 3, 4].map((n) => <div className="video" key={n}><span>▶</span><small>Vídeo de cliente</small></div>)}</div>
        </section>

        <section className="wrap centro secao" id="objetivos" data-secao="objetivos">
          <Selo>Objetivos</Selo>
          <h2>Para onde você quer ir, <mark>sem juros</mark> no caminho.</h2>
          <p>Todo consórcio começa com uma conquista em mente. Qual é a sua?</p>
          <Simulador />
          <div className="produtos">
            {c.produtos.map((p) => (
              <article className="card" key={p.nome}>
                <h3>{p.nome}</h3>
                <p>{p.texto}</p>
                <Foto className="faixa" />
                <ul className="checks">{p.itens.map((i) => <li key={i}>{i}</li>)}</ul>
                <Link href="/diagnostico" className="link">Falar sobre {p.nome.toLowerCase()} →</Link>
              </article>
            ))}
          </div>
          <div className="outro card"><p><b>Tem um objetivo diferente?</b> Um consultor monta o plano sob medida.</p><Link href="/diagnostico" className="link">Falar com um consultor →</Link></div>
        </section>

        <section className="wrap centro secao" id="a-conq" data-secao="a-conq">
          <Selo>A CONQ</Selo>
          <h2>{c.sobre.titulo}</h2>
          <p>{c.sobre.texto}</p>
          <div className="contato card"><span className="rotulo">Falar com a gente</span><h3>Contato direto</h3><p>{c.site.instagram}</p><Link href="/diagnostico" className="btn">Falar com um consultor</Link></div>
        </section>

        <section className="wrap centro secao" id="faq" data-secao="faq">
          <Selo>FAQ</Selo>
          <h2>Nós temos as <mark>respostas</mark>.</h2>
          <Faq />
        </section>

        <section className="wrap">
          <div className="chamada centro" data-secao="chamada">
            <h2>{c.chamada.titulo}</h2>
            <p>{c.chamada.texto}</p>
            <Link href="/diagnostico" className="btn">Falar com um consultor</Link>
          </div>
        </section>
      </main>

      <footer className="wrap">
        <div>
          <img src="/brand/conq-logo-red.svg" alt="CONQ" className="logo" />
          <p>Planejamento hoje, conquistas para sempre.</p>
          <small>{c.site.avisoLegal}</small>
        </div>
        <div><b>Índice</b>{c.menu.slice(0, 4).map(([t, h]) => <a key={h} href={h}>{t}</a>)}</div>
        <div><b>CONQ</b><a href="#a-conq">A CONQ</a><Link href="/privacidade">Privacidade</Link><a href="#faq">Perguntas frequentes</a><Link href="/diagnostico">Falar com um consultor</Link></div>
      </footer>
    </>
  );
}
