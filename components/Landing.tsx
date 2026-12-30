"use client";
import Link from "next/link";
import { createElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Carta } from "@/lib/cartas";
import type { Conteudo } from "@/lib/content";
import { gerarCSS, marcas } from "@/lib/estilos";
import AnimacaoCompara from "./AnimacaoCompara";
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
  video: "M3 11.5 12 4l9 7.5M6 10v10h12V10M10 20v-5h4v5",
  duvidas: "M9 9a3 3 0 1 1 4 3c-.700.300-1 .900-1 1.700v.300M12 18v.200M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
};
const Traco = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} pathLength={1} /></svg>;

type Props = { c: Conteudo; cartas?: Carta[]; editar?: boolean };
type Tipo = "imovel" | "carro" | null;
type Comum = { tipo: Tipo; setTipo: (t: Tipo) => void; pedido: { valor: number } | null; setPedido: (p: { valor: number }) => void };
const topoDaPagina = () => scrollTo({ top: 0, behavior: "smooth" });
const irPara = (a: Aba) => document.getElementById(`tela-${a}`)?.scrollIntoView({ behavior: "smooth" });

const INSTAGRAM = /instagram\.com\/(?:[\w.]+\/)?(reel|p|tv)\/([\w-]+)/i;
const YOUTUBE = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i;
const temVideo = (link: string) => INSTAGRAM.test(link) || YOUTUBE.test(link) || /\.(mp4|webm)($|\?)/i.test(link);

const Estilo = ({ c }: { c: Conteudo }) => <><Tema tema={c.tema} /><style id="conq-estilos" dangerouslySetInnerHTML={{ __html: gerarCSS(c.estilos) }} /></>;

function abasDe({ c: { lp }, cartas = [], editar }: Props) {
  // A aba "video" (nome interno, usado nas métricas) pode ter só o card do exemplo.
  const video = lp.video.exibir !== "video" || temVideo(lp.video.link);
  return (["simular", "como", "cartas", "video", "duvidas"] as const).filter((a) =>
    a === "como" ? lp.mostrar.passos || lp.mostrar.comparacao : a === "cartas" ? lp.mostrar.cartas && (editar || cartas.length > 0) : a === "video" ? video : a === "duvidas" ? lp.duvidas.length > 0 : true,
  );
}

export default function Landing(props: Props) {
  if (!props.editar) return props.c.lp.rolagem ? <Rolagem {...props} /> : <Tela {...props} />;
  // Na prévia do editor cada aba vira uma tela inteira, uma embaixo da outra, como o visitante a vê.
  return (
    <>
      <Estilo c={props.c} />
      {abasDe(props).map((a, i) => <Tela key={a} {...props} fixa={a} semTopo={props.c.lp.rolagem && i > 0} rotulo={`Página ${i + 1} · ${props.c.lp.abas[a]}`} />)}
    </>
  );
}

// Menu do topo: logo, abas e Instagram.
function Topo({ c, abas, aba, abrir, editar = false }: { c: Conteudo; abas: Aba[]; aba: Aba; abrir: (a: Aba) => void; editar?: boolean }) {
  const { est, ed } = marcas(c.estilos, editar);
  const lp = c.lp;
  const T = (caminho: string, valor: string) => (editar || c.estilos[`texto:${caminho}`] ? createElement("ed-t", ed(caminho), valor) : valor);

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

  // Aceita "@pagina", "pagina" ou o endereço do perfil.
  const perfil = lp.instagram.usuario.trim().replace(/^.*instagram\.com\//i, "").split(/[/?#]/)[0].replace(/[^\w.]/g, "");
  const insta = lp.mostrar.instagram ? lp.instagram.link || (perfil && `https://www.instagram.com/${perfil}/`) : "";
  return (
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
  );
}

// Versão com rolagem: as mesmas telas, uma embaixo da outra, cada uma se montando quando o visitante chega nela.
function Rolagem(props: Props) {
  const { c, cartas = [] } = props;
  const lp = c.lp;
  const abas = abasDe(props);
  const [aba, setAba] = useState<Aba>("simular");
  const [tipo, setTipo] = useState<Tipo>(null);
  const [pedido, setPedido] = useState<{ valor: number } | null>(null);
  const lista = abas.join();

  // O menu acompanha a tela que está no meio da janela.
  useEffect(() => {
    const obs = new IntersectionObserver((itens) => {
      for (const i of itens) if (i.isIntersecting) setAba(i.target.id.slice(5) as Aba);
    }, { rootMargin: "-50% 0px -50% 0px" });
    lista.split(",").forEach((a) => { const el = document.getElementById(`tela-${a}`); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [lista]);

  const fundos = [["imovel", lp.fundoImovel.imagem], ["carro", lp.fundoCarro.imagem]] as const;
  return (
    <div className="lpu-rolagem">
      <Estilo c={c} />
      <div className="lpu-fundos" aria-hidden="true">
        {lp.fundoPadrao.imagem && <img className="lpu-fundo" src={lp.fundoPadrao.imagem} alt="" />}
        {fundos.map(([k, src]) => src && <img key={k} className={aba === "simular" && tipo === k ? "lpu-fundo" : "lpu-fundo some"} src={src} alt="" />)}
      </div>
      <div className="lpu-barra"><Topo c={c} abas={abas} aba={aba} abrir={(a) => (a === "simular" ? topoDaPagina() : irPara(a))} /></div>
      {abas.map((a, i) => <Tela key={a} {...props} cartas={cartas} fixa={a} rolando ultima={i === abas.length - 1} comum={{ tipo, setTipo, pedido, setPedido }} />)}
      <WhatsApp numero={c.site.whatsapp} mensagem={c.site.whatsappMensagem} marca={{}} destino={lp.whatsapp.link} imagem={lp.whatsapp.imagem} />
    </div>
  );
}

// Página de venda em uma tela só: o simulador na frente e o resto em abas.
function Tela({ c, cartas = [], editar = false, fixa, rotulo, semTopo, rolando, ultima, comum }: Props & { fixa?: Aba; rotulo?: string; semTopo?: boolean; rolando?: boolean; ultima?: boolean; comum?: Comum }) {
  const { est, ed } = marcas(c.estilos, editar);
  const lp = c.lp;
  const T = (caminho: string, valor: string) => (editar || c.estilos[`texto:${caminho}`] ? createElement("ed-t", ed(caminho), valor) : valor);
  const [abaAtual, setAba] = useState<Aba>("simular");
  const aba = fixa ?? abaAtual;
  const [tipoDaTela, setTipoDaTela] = useState<Tipo>(null);
  const [pedidoDaTela, setPedidoDaTela] = useState<{ valor: number } | null>(null);
  // Na rolagem, a escolha e o valor vindo do exemplo valem para a página inteira.
  const { tipo, setTipo, pedido, setPedido } = comum ?? { tipo: tipoDaTela, setTipo: setTipoDaTela, pedido: pedidoDaTela, setPedido: setPedidoDaTela };
  const [comparando, setComparando] = useState(false);
  // Depois da entrada o cartão não vira de novo, mesmo quando some e volta.
  const [entrou, setEntrou] = useState(!!fixa && !(rolando && fixa === "simular"));
  // As cartas só viram na primeira visita à aba; quem sai e volta já as encontra abertas.
  const [viuCartas, setViuCartas] = useState(false);
  const abrir = (a: Aba) => {
    // Com as telas empilhadas, escolher uma aba leva até a tela dela.
    if (fixa) return rolando && a === "simular" ? topoDaPagina() : irPara(a);
    if (aba === "cartas" && a !== "cartas") setViuCartas(true); setAba(a); setEntrou(true); setComparando(false);
  };

  const tela = useRef<HTMLDivElement>(null);

  // Na rolagem, o conteúdo só é montado quando a tela chega: as animações acontecem na hora certa.
  const raiz = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(!rolando || fixa === "simular");
  const [naTela, setNaTela] = useState(!rolando);
  useEffect(() => {
    if (!rolando || !raiz.current) return;
    const obs = new IntersectionObserver(([i]) => {
      setNaTela(i.isIntersecting);
      if (i.isIntersecting) setVisto(true);
    }, { rootMargin: "0px 0px -35% 0px" });
    obs.observe(raiz.current);
    return () => obs.disconnect();
  }, [rolando]);

  // Reel do Instagram e YouTube viram player incorporado; arquivo enviado toca direto.
  const reel = lp.video.link.match(INSTAGRAM);
  const youtube = lp.video.link.match(YOUTUBE);
  // A aba pode ter só o card do exemplo, a animação, o vídeo, ou animação e vídeo alternados pelo visitante.
  const [escolha, setEscolha] = useState<"animacao" | "video">("animacao");
  const comVideo = temVideo(lp.video.link);
  const modo = lp.video.exibir === "card" ? "card" : !comVideo ? "animacao" : lp.video.exibir === "video" ? "video" : lp.video.exibir === "animacao" ? "animacao" : escolha;
  const alterna = modo !== "card" && comVideo && lp.video.exibir !== "video" && lp.video.exibir !== "animacao";
  const deitado = lp.video.formato === "horizontal" && !reel;
  // Animação e vídeo horizontal precisam de mais largura: a coluna cresce e o exemplo ao lado sai.
  const largo = modo === "animacao" || deitado;

  const exemplo = (
    <ExemploVideo sozinho={modo === "card"} lp={lp} dados={c.simulador} estilos={c.estilos} editar={editar}
      onSimular={(valor) => { setPedido({ valor }); setTipo("imovel"); abrir("simular"); }} />
  );

  // O vídeo chega pela direita, um pouco inclinado, e se endireita.
  useLayoutEffect(() => {
    if (aba !== "video" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    tela.current?.animate(
      [{ transform: "translateX(70vw) rotate(14deg)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }],
      { duration: 1000, easing: "cubic-bezier(.2, .9, .25, 1.08)", fill: "backwards" },
    );
  }, [aba, visto, modo]);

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
  }, [aba, visto, modo, deitado]);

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
    <div ref={raiz} id={fixa && `tela-${fixa}`} data-rotulo={rotulo} data-secao={rolando ? `lp-${fixa}` : undefined} className={`lpu${rolando ? ` em-rolagem${ultima ? " ultima" : ""}` : fixa ? ` na-previa previa-${fixa}` : ""}${aba === "como" ? " no-mapa" : aba === "cartas" ? " no-cartas" : aba === "video" ? (largo ? " no-video palco-largo" : modo === "card" ? " no-video so-card" : " no-video") : aba === "duvidas" ? " no-duvidas" : ""}${entrou ? " entrou" : ""}`} {...est("secao:lp.topo")} onAnimationEnd={(e) => e.animationName === "lpu-vira" && setEntrou(true)}>
      {!fixa && <Estilo c={c} />}
      {!rolando && lp.fundoPadrao.imagem && <img className="lpu-fundo" src={lp.fundoPadrao.imagem} alt="" />}
      {!rolando && fundos.map(([k, src]) => src && <img key={k} className={escolhido === k ? "lpu-fundo" : "lpu-fundo some"} src={src} alt="" />)}

      {!rolando && !semTopo && <Topo c={c} abas={abas} aba={aba} abrir={abrir} editar={editar} />}

      {visto && <main className="lpu-meio">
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
            {aba === "cartas" && <Cartas extras={c.contempladas.administradoras} virar={!viuCartas && !editar} cartas={cartas} lp={lp} whatsapp={c.site.whatsapp} estilos={c.estilos} editar={editar} />}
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
            {aba === "video" && modo === "card" && exemplo}
            {aba === "video" && alterna && (
              <div className="video-modos" role="group" aria-label="O que mostrar">
                {([["animacao", "Animação"], ["video", "Vídeo"]] as const).map(([k, nome]) => <button key={k} type="button" aria-pressed={modo === k} data-track={`ver-${k}`} onClick={() => setEscolha(k)}>{nome}</button>)}
              </div>
            )}
            {aba === "video" && modo === "animacao" && (
              <AnimacaoCompara lp={lp} dados={c.simulador} estilos={c.estilos} editar={editar}
                onSimular={(valor) => { setPedido({ valor }); setTipo("imovel"); abrir("simular"); }} />
            )}
            {/* O vídeo só existe com a aba aberta: sair dela interrompe o som. */}
            {aba === "video" && modo === "video" && (
              <div className={deitado ? "lp-tela deitada" : "lp-tela"} ref={tela}>
                {!naTela ? null : reel
                  // O player do Instagram é maior que a tela: cabeçalho, laterais e rodapé ficam de fora.
                  ? <iframe src={`https://www.instagram.com/${reel[1]}/${reel[2]}/embed/`} title={lp.video.titulo} scrolling="no" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
                  : youtube
                  ? <iframe className="yt" src={`https://www.youtube-nocookie.com/embed/${youtube[1]}?rel=0&playsinline=1`} title={lp.video.titulo} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
                  : <video src={lp.video.link} poster={lp.video.capa || undefined} controls playsInline preload="metadata" />}
              </div>
            )}
          </section>
        )}
        {abas.includes("video") && aba === "video" && !largo && modo !== "card" && exemplo}
        <div className="lpu-vira">
        <div className="lpu-cartao">
          <section {...painel("simular")}>
            {(!rolando || fixa === "simular") && <SimuladorRapido dados={c.simulador} textos={lp} whatsapp={c.site.whatsapp} editar={editar} estilos={c.estilos} onTipo={setTipo} pedido={pedido}
              cartas={abas.includes("cartas") ? cartas : []} extras={c.contempladas.administradoras} />}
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
      </main>}
      {!rolando && <WhatsApp numero={c.site.whatsapp} mensagem={c.site.whatsappMensagem} marca={est("botao:whatsapp")} destino={lp.whatsapp.link} imagem={lp.whatsapp.imagem} />}
    </div>
  );
}
