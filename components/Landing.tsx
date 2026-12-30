"use client";
import Link from "next/link";
import { createElement, useLayoutEffect, useRef, useState } from "react";
import type { Carta } from "@/lib/cartas";
import type { Conteudo } from "@/lib/content";
import { gerarCSS, marcas } from "@/lib/estilos";
import Cartas from "./Cartas";
import Comparacao from "./Comparacao";
import Conversa from "./Conversa";
import Destaque from "./Destaque";
import ExemploVideo from "./ExemploVideo";
import MapaPassos from "./MapaPassos";
import SimuladorRapido from "./SimuladorRapido";
import Tema from "./Tema";
import WhatsApp, { linkWhatsApp } from "./WhatsApp";

type Aba = "simular" | "como" | "cartas" | "video" | "duvidas";
const ICONES: Record<Aba, string> = {
  simular: "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0",
  como: "M5 6h14M5 12h14M5 18h9",
  cartas: "M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18M7 15h4",
  video: "M8 5v14l11-7Z",
  duvidas: "M9 9a3 3 0 1 1 4 3c-.700.300-1 .900-1 1.700v.300M12 18v.200M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
};
const Traco = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} pathLength={1} /></svg>;

type Props = { c: Conteudo; cartas?: Carta[]; editar?: boolean };

const Estilo = ({ c }: { c: Conteudo }) => <><Tema tema={c.tema} /><style id="conq-estilos" dangerouslySetInnerHTML={{ __html: gerarCSS(c.estilos) }} /></>;

function abasDe({ c: { lp }, cartas = [], editar }: Props) {
  const video = /instagram\.com\/(?:[\w.]+\/)?(reel|p|tv)\/[\w-]+|\.(mp4|webm)($|\?)/i.test(lp.video.link);
  return (["simular", "como", "cartas", "video", "duvidas"] as const).filter((a) =>
    a === "como" ? lp.mostrar.passos || lp.mostrar.comparacao : a === "cartas" ? lp.mostrar.cartas && (editar || cartas.length > 0) : a === "video" ? video : a === "duvidas" ? lp.duvidas.length > 0 : true,
  );
}

export default function Landing(props: Props) {
  if (!props.editar) return <Tela {...props} />;
  // Na prévia do editor cada aba vira uma tela inteira, uma embaixo da outra, como o visitante a vê.
  return (
    <>
      <Estilo c={props.c} />
      {abasDe(props).map((a, i) => <Tela key={a} {...props} fixa={a} rotulo={`Página ${i + 1} · ${props.c.lp.abas[a]}`} />)}
    </>
  );
}

// Página de venda em uma tela só: o simulador na frente e o resto em abas.
function Tela({ c, cartas = [], editar = false, fixa, rotulo }: Props & { fixa?: Aba; rotulo?: string }) {
  const { est, ed } = marcas(c.estilos, editar);
  const lp = c.lp;
  const T = (caminho: string, valor: string) => (editar || c.estilos[`texto:${caminho}`] ? createElement("ed-t", ed(caminho), valor) : valor);
  const [abaAtual, setAba] = useState<Aba>("simular");
  const aba = fixa ?? abaAtual;
  const [tipo, setTipo] = useState<"imovel" | "carro" | null>(null);

  const [pedido, setPedido] = useState<{ valor: number } | null>(null);
  const [comparando, setComparando] = useState(false);
  // Depois da entrada o cartão não vira de novo, mesmo quando some e volta.
  const [entrou, setEntrou] = useState(!!fixa);
  // As cartas só viram na primeira visita à aba; quem sai e volta já as encontra abertas.
  const [viuCartas, setViuCartas] = useState(false);
  const abrir = (a: Aba) => {
    // Na prévia, escolher uma aba leva até a tela dela.
    if (fixa) return document.getElementById(`tela-${a}`)?.scrollIntoView({ behavior: "smooth" });
    if (aba === "cartas" && a !== "cartas") setViuCartas(true); setAba(a); setEntrou(true); setComparando(false);
  };

  const tela = useRef<HTMLDivElement>(null);

  // A pílula do menu acompanha o tamanho e a posição da aba escolhida.
  const menu = useRef<HTMLElement>(null);
  const [pilula, setPilula] = useState<{ width: number; height: number; translate: string } | null>(null);
  useLayoutEffect(() => {
    const nav = menu.current;
    if (!nav) return;
    const medir = () => {
      const b = nav.querySelector<HTMLElement>('[aria-selected="true"]');
      if (b) setPilula({ width: b.offsetWidth, height: b.offsetHeight, translate: `${b.offsetLeft}px ${b.offsetTop}px` });
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(nav);
    nav.querySelectorAll("button").forEach((b) => obs.observe(b));
    return () => obs.disconnect();
  }, [aba]);

  // O vídeo chega pela direita, um pouco inclinado, e se endireita.
  useLayoutEffect(() => {
    if (aba !== "video" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    tela.current?.animate(
      [{ transform: "translateX(70vw) rotate(14deg)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }],
      { duration: 1000, easing: "cubic-bezier(.2, .9, .25, 1.08)", fill: "backwards" },
    );
  }, [aba]);

  // O player do Instagram quebra se ficar estreito: abaixo de 270px ele é montado nessa largura e encolhido inteiro.
  useLayoutEffect(() => {
    const el = tela.current;
    if (!el) return;
    const obs = new ResizeObserver(() => {
      if (!el.clientWidth) return;
      const largura = Math.max(el.clientWidth, 270);
      el.style.setProperty("--l", `${largura}px`);
      el.style.setProperty("--e", String(el.clientWidth / largura));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [aba]);

  // Reel do Instagram vira o player oficial incorporado; arquivo enviado toca direto.
  const reel = lp.video.link.match(/instagram\.com\/(?:[\w.]+\/)?(reel|p|tv)\/([\w-]+)/);
  // Aceita "@pagina", "pagina" ou o endereço do perfil.
  const perfil = lp.instagram.usuario.trim().replace(/^.*instagram\.com\//i, "").split(/[/?#]/)[0].replace(/[^\w.]/g, "");
  const insta = lp.mostrar.instagram ? lp.instagram.link || (perfil && `https://www.instagram.com/${perfil}/`) : "";
  const zap = linkWhatsApp(c.site.whatsapp, c.site.whatsappMensagem);
  const abas = abasDe({ c, cartas, editar });
  // Cada aba pode ter a sua foto da modelo.
  const foto = aba === "video" && lp.fotoVideo.imagem ? "video" : aba === "duvidas" && lp.fotoDuvidas.imagem ? "duvidas" : "principal";
  // A foto do bem só vale na aba do simulador; nas outras abas volta o fundo padrão.
  const escolhido = aba === "simular" ? tipo : null;
  const fundos = [["imovel", lp.fundoImovel.imagem], ["carro", lp.fundoCarro.imagem]] as const;
  const antes = tipo === "imovel" ? "lp.antesImovel" : tipo === "carro" ? "lp.antesCarro" : "lp.tituloAntes";
  const inicio = tipo === "imovel" ? lp.antesImovel : tipo === "carro" ? lp.antesCarro : lp.tituloAntes;

  const painel = (a: Aba) => ({ id: `aba-${a}`, role: "tabpanel", "data-secao": `lp-${a}`, className: "lpu-painel", hidden: aba !== a });
  const voltar = <button type="button" className="btn" onClick={() => abrir("simular")} {...est("botao:lp.topo")}>{T("lp.botaoTopo", lp.botaoTopo)} <span aria-hidden="true">→</span></button>;

  return (
    <div id={fixa && `tela-${fixa}`} data-rotulo={rotulo} className={`lpu${fixa ? ` na-previa previa-${fixa}` : ""}${aba === "como" ? " no-mapa" : aba === "cartas" ? " no-cartas" : aba === "video" ? " no-video" : aba === "duvidas" ? " no-duvidas" : ""}${entrou ? " entrou" : ""}`} {...est("secao:lp.topo")} onAnimationEnd={(e) => e.animationName === "lpu-vira" && setEntrou(true)}>
      {!fixa && <Estilo c={c} />}
      {lp.fundoPadrao.imagem && <img className="lpu-fundo" src={lp.fundoPadrao.imagem} alt="" />}
      {fundos.map(([k, src]) => src && <img key={k} className={escolhido === k ? "lpu-fundo" : "lpu-fundo some"} src={src} alt="" />)}

      <header className="lpu-topo">
        <Link href="/lp" aria-label="CONQ, voltar ao início" onClick={(e) => { e.preventDefault(); abrir("simular"); scrollTo({ top: 0, behavior: "smooth" }); }}><img src="/brand/conq-logo-white.svg" alt="CONQ" className="logo" /></Link>
        <nav className="lpu-abas" role="tablist" aria-label="Conteúdo da página" ref={menu}>
          {/* A chave reinicia o reflexo a cada troca; o deslizamento fica no elemento de fora. */}
          {pilula && <i className="lpu-pilula" style={pilula} aria-hidden="true"><b key={aba} /></i>}
          {abas.map((a) => (
            <button key={a} type="button" role="tab" aria-selected={aba === a} aria-controls={`aba-${a}`} data-track={`aba-${a}`} onClick={() => abrir(a)}>
              <Traco d={ICONES[a]} />{T(`lp.abas.${a}`, lp.abas[a])}
            </button>
          ))}
        </nav>
        <div className="lpu-contatos">
          {insta && (
            <a className="lpu-insta" href={insta} target="_blank" rel="noopener noreferrer" aria-label={lp.instagram.botao || "Instagram"} {...est("botao:lp.instagram")}>
              {lp.instagram.imagem ? <img src={lp.instagram.imagem} alt="" /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" /></svg>}
              <span>{T("lp.instagram.botao", lp.instagram.botao)}</span>
            </a>
          )}
        </div>
      </header>

      <main className="lpu-meio">
        <div className="lpu-chamada">
          {/* Os dois textos ocupam o mesmo lugar: a altura não muda e a foto não muda de tamanho. */}
          <div className="lpu-textos">
            <div className={aba === "video" || aba === "duvidas" ? "fora" : undefined}>
              <span className="selo">{T("lp.selo", lp.selo)}</span>
              <h1 key={antes}>{T(antes, inicio)}<mark {...ed("lp.tituloDestaque")}><b className="brilho">{lp.tituloDestaque}</b></mark>{T("lp.tituloDepois", lp.tituloDepois)}</h1>
              <p {...ed("lp.texto")}>{lp.texto}</p>
            </div>
            {abas.includes("video") && (
              <div className={aba === "video" ? "do-video" : "do-video fora"}>
                <h2 {...ed("lp.video.titulo")}><Destaque texto={lp.video.titulo} palavra={lp.video.destaque} /></h2>
                <p {...ed("lp.video.texto")}>{lp.video.texto}</p>
                {voltar}
              </div>
            )}
            {abas.includes("duvidas") && (
              <div className={aba === "duvidas" ? "das-duvidas" : "das-duvidas fora"}>
                <h2 {...ed("lp.duvidasTitulo")}><Destaque texto={lp.duvidasTitulo} palavra={lp.duvidasDestaque} /></h2>
                <p {...ed("lp.duvidasTexto")}>{lp.duvidasTexto}</p>
              </div>
            )}
          </div>
          {lp.imagem && (
            <div className="lpu-pessoas">
              <img className={foto === "principal" ? undefined : "fora"} src={lp.imagem} alt="" data-ed-img={editar && foto === "principal" ? "lp.imagem" : undefined} />
              {lp.fotoVideo.imagem && <img className={foto === "video" ? undefined : "fora"} src={lp.fotoVideo.imagem} alt="" data-ed-img={editar && foto === "video" ? "lp.fotoVideo.imagem" : undefined} />}
              {lp.fotoDuvidas.imagem && <img className={foto === "duvidas" ? "larga" : "larga fora"} src={lp.fotoDuvidas.imagem} alt="" data-ed-img={editar && foto === "duvidas" ? "lp.fotoDuvidas.imagem" : undefined} />}
            </div>
          )}
        </div>

        {abas.includes("como") && (
          <section {...painel("como")} className="lpu-mapa">
            {aba === "como" && <>
              {lp.mostrar.passos && <>
                <h2 {...ed("lp.passosTitulo")}><Destaque texto={lp.passosTitulo} palavra={lp.passosDestaque} /></h2>
                <MapaPassos lp={lp} tipo={tipo} estilos={c.estilos} editar={editar} />
              </>}
              <div className="mapa-botoes">
                {lp.mostrar.passos && lp.mostrar.comparacao && !editar && <button type="button" className="mapa-comparar" aria-expanded={comparando} onClick={() => setComparando(true)}>{lp.botaoComparar}</button>}
                {voltar}
              </div>
              {lp.mostrar.comparacao && (editar || comparando || !lp.mostrar.passos) && (
                <Comparacao lp={lp} estilos={c.estilos} editar={editar} janela={comparando && !editar} aoFechar={() => setComparando(false)}>
                  {comparando && voltar}
                </Comparacao>
              )}
            </>}
          </section>
        )}

        {abas.includes("cartas") && (
          <section {...painel("cartas")} className="lpu-cartas">
            {aba === "cartas" && <Cartas virar={!viuCartas && !editar} cartas={cartas} lp={lp} whatsapp={c.site.whatsapp} estilos={c.estilos} editar={editar} />}
          </section>
        )}

        <div className="lpu-lado">
        {abas.includes("duvidas") && (
          <section {...painel("duvidas")} className="lpu-duvidas">
            {aba === "duvidas" && (
              <Conversa lp={lp} estilos={c.estilos} editar={editar}>
                {zap && <a className="btn zap" href={zap} target="_blank" rel="noopener" data-track="whatsapp">Falar no WhatsApp</a>}
                {voltar}
              </Conversa>
            )}
          </section>
        )}
        {abas.includes("video") && (
          <section {...painel("video")} className="lpu-video">
            {/* O vídeo só existe com a aba aberta: sair dela interrompe o som. */}
            {aba === "video" && (
              <div className="lp-tela" ref={tela}>
                {reel
                  // O player do Instagram é maior que a tela: cabeçalho, laterais e rodapé ficam de fora.
                  ? <iframe src={`https://www.instagram.com/${reel[1]}/${reel[2]}/embed/`} title={lp.video.titulo} scrolling="no" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
                  : <video src={lp.video.link} poster={lp.video.capa || undefined} controls playsInline preload="metadata" />}
              </div>
            )}
          </section>
        )}
        {abas.includes("video") && aba === "video" && (
          <ExemploVideo lp={lp} dados={c.simulador} estilos={c.estilos} editar={editar}
            onSimular={(valor) => { setPedido({ valor }); setTipo("imovel"); abrir("simular"); }} />
        )}
        <div className="lpu-vira">
        <div className="lpu-cartao">
          <section {...painel("simular")}>
            <SimuladorRapido dados={c.simulador} textos={lp} whatsapp={c.site.whatsapp} editar={editar} estilos={c.estilos} onTipo={setTipo} pedido={pedido} />
          </section>

        </div>
        {/* Verso do cartão: aparece só na entrada, antes de virar. */}
        {!editar && <div className="lpu-verso" aria-hidden="true"><img src="/brand/conq-logo-white.svg" alt="" /></div>}
        </div>
          <footer className="lpu-rodape">
            <small>{c.site.avisoLegal}</small>
            <span><Link href="/">Conhecer o site</Link><Link href="/privacidade">Privacidade</Link></span>
          </footer>
        </div>
      </main>
      <WhatsApp numero={c.site.whatsapp} mensagem={c.site.whatsappMensagem} marca={est("botao:whatsapp")} destino={lp.whatsapp.link} imagem={lp.whatsapp.imagem} />
    </div>
  );
}
