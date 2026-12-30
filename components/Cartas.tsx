"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Conteudo } from "@/lib/content";
import { reais, TIPOS, type Carta } from "@/lib/cartas";
import { marcas, type Estilos } from "@/lib/estilos";
import Destaque from "./Destaque";
import Icone from "./Icone";
import { mascara } from "./SimuladorRapido";
import { linkWhatsApp } from "./WhatsApp";

// Vitrine de cartas contempladas: filtro em cima e cartões que passam para o lado.
export default function Cartas({ virar, cartas, lp, whatsapp, estilos, editar }: {
  virar: boolean; cartas: Carta[]; lp: Conteudo["lp"]; whatsapp: string; estilos: Estilos; editar: boolean;
}) {
  const { ed, est } = marcas(estilos, editar);
  const tipos = (["imovel", "carro"] as const).filter((t) => cartas.some((c) => c.tipo === t));
  const [tipo, setTipo] = useState(tipos[0] ?? "imovel");
  const [ate, setAte] = useState<number | null>(null);
  const [escolhida, setEscolhida] = useState<Carta | null>(null);
  const trilho = useRef<HTMLUListElement>(null);
  // Mexeu no filtro: as cartas que entrarem depois já aparecem abertas.
  const [filtrou, setFiltrou] = useState(false);
  const girar = virar && !filtrou;

  const doTipo = cartas.filter((c) => c.tipo === tipo);
  const menor = Math.min(...doTipo.map((c) => c.credito));
  const maior = Math.max(...doTipo.map((c) => c.credito));
  const teto = ate ?? maior;
  const vistas = doTipo.filter((c) => c.credito <= teto);

  // No celular a borda esfuma só do lado em que há mais cartas para ver.
  const esfumar = () => {
    const el = trilho.current;
    if (!el) return;
    el.style.setProperty("--esq", el.scrollLeft > 8 ? "34px" : "0px");
    el.style.setProperty("--dir", el.scrollLeft + el.clientWidth < el.scrollWidth - 8 ? "44px" : "0px");
  };
  useEffect(() => { trilho.current?.scrollTo({ left: 0 }); esfumar(); }, [tipo, ate]);
  const passar = (lado: number) => trilho.current?.scrollBy({ left: lado * trilho.current.clientWidth, behavior: "smooth" });
  const zap = linkWhatsApp(whatsapp, "Olá! Quero saber sobre cartas contempladas.");

  return (
    <>
      <h2 {...ed("lp.cartasTitulo")}><Destaque texto={lp.cartasTitulo} palavra={lp.cartasDestaque} /></h2>
      {!cartas.length && <p className="cartas-vazio">Nenhuma carta disponível. Cadastre em Cartas, no menu do painel.</p>}
      <div className="cartas-filtro">
        {tipos.length > 1 && (
          <div className="cartas-tipos">
            {tipos.map((t) => <button key={t} type="button" className={t === tipo ? "on" : ""} aria-pressed={t === tipo} onClick={() => { setTipo(t); setAte(null); setFiltrou(true); }}>{TIPOS[t]}</button>)}
          </div>
        )}
        {maior > menor && (
          <label>
            <span>Crédito até <b>{reais(teto)}</b></span>
            <input type="range" min={menor} max={maior} step="any" value={teto} onChange={(e) => { setFiltrou(true); setAte(+e.target.value >= maior ? null : Math.ceil(+e.target.value / 1000) * 1000); }} />
          </label>
        )}
      </div>

      <div className="cartas-faixa">
        <button type="button" className="cartas-seta" style={{ visibility: vistas.length > 3 ? undefined : "hidden" }} aria-label="Cartas anteriores" onClick={() => passar(-1)}>‹</button>
        <ul ref={trilho} className={girar ? "virando" : undefined} data-track="cartas-lp" onScroll={esfumar}>
          {vistas.map((c, i) => (
            <li key={c.id} style={{ "--d": `${Math.min(i, 5) * (girar ? 0.18 : 0.08)}s` } as React.CSSProperties}>
              <div className="carta-frente" data-carta={editar ? c.id : undefined} {...est("cartao:lp.carta")}>
              <span className="carta-tipo"><Icone nome={c.tipo === "imovel" ? "casa" : "carro"} />{TIPOS[c.tipo]}</span>
              <small>Crédito</small>
              <strong>{reais(c.credito)}</strong>
              <dl>
                <div><dt>Entrada</dt><dd>{c.entrada === null ? "Sob consulta" : reais(c.entrada)}</dd></div>
                <div><dt>Parcelas</dt><dd>{c.parcelas}x {reais(c.parcela)}</dd></div>
                {c.administradora && <div><dt>Administradora</dt><dd>{c.administradora}</dd></div>}
              </dl>
              <button type="button" className="btn" data-track="carta-interesse" onClick={() => !editar && setEscolhida(c)} {...est("botao:lp.carta")}>{lp.cartasBotao} <span aria-hidden="true">→</span></button>
              {c.codigo && <em>Cód. {c.codigo}</em>}
              </div>
              {girar && <div className="carta-verso" aria-hidden="true"><img src="/brand/conq-logo-white.svg" alt="" /></div>}
            </li>
          ))}
        </ul>
        <button type="button" className="cartas-seta" style={{ visibility: vistas.length > 3 ? undefined : "hidden" }} aria-label="Próximas cartas" onClick={() => passar(1)}>›</button>
      </div>

      <p className="cartas-nota" {...ed("lp.cartasNota")}>{lp.cartasNota}</p>
      {zap && <a className="btn zap" href={zap} target="_blank" rel="noopener" data-track="whatsapp">Falar no WhatsApp</a>}
      {escolhida && <Pedido carta={escolhida} lp={lp} whatsapp={whatsapp} fechar={() => setEscolhida(null)} />}
    </>
  );
}

function Pedido({ carta, lp, whatsapp, fechar }: { carta: Carta; lp: Conteudo["lp"]; whatsapp: string; fechar: () => void }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pronto, setPronto] = useState(false);
  useEffect(() => { if (!janela.current?.open) janela.current?.showModal(); }, []);

  const resumo = `${TIPOS[carta.tipo].toLowerCase()}, crédito de ${reais(carta.credito)}, ${carta.parcelas}x de ${reais(carta.parcela)}${carta.codigo ? `, cód. ${carta.codigo}` : ""}`;
  const zap = linkWhatsApp(whatsapp, `Olá! Tenho interesse na carta contemplada: ${resumo}.`);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErro("");
    setEnviando(true);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nome: f.get("nome"), telefone, site: f.get("site"), consentimento: f.get("consentimento") === "on",
          carta: carta.id, origem: JSON.parse(sessionStorage.getItem("conq:origem") || "{}"),
        }),
      });
      const resposta = await res.json().catch(() => ({}));
      if (res.ok) setPronto(true);
      else setErro(resposta.erro || "Não conseguimos enviar. Tente de novo.");
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <dialog ref={janela} className="carta-janela" onClose={fechar} onClick={(e) => e.target === e.currentTarget && fechar()}>
      <div className="rapido">
        <button type="button" className="mapa-fechar" aria-label="Fechar" onClick={fechar}>×</button>
        {pronto ? (
          <div className="rapido-tela rapido-pronto">
            <span className="rapido-ok"><Icone nome="check" /></span>
            <h2>Recebemos o seu interesse.</h2>
            <p>{lp.textoPronto}</p>
            <p className="rapido-resumo">Carta: {resumo}.</p>
            {zap && <a className="btn zap" href={zap} target="_blank" rel="noopener">Chamar no WhatsApp agora</a>}
          </div>
        ) : (
          <form className="rapido-tela" onSubmit={enviar} noValidate>
            <h2>{lp.tituloContato}</h2>
            <p className="rapido-resumo">Carta: {resumo}.</p>
            <label>Nome e sobrenome<input name="nome" autoComplete="name" /></label>
            <label>WhatsApp com DDD<input type="tel" inputMode="tel" autoComplete="tel-national" value={telefone} onChange={(e) => setTelefone(mascara(e.target.value))} /></label>
            <input name="site" tabIndex={-1} autoComplete="off" className="isca" aria-hidden="true" />
            <label className="marcar"><input type="checkbox" name="consentimento" /><span>Li a <Link href="/privacidade" target="_blank">política de privacidade</Link> e autorizo o contato por WhatsApp.</span></label>
            <p className="erro" role="alert">{erro}</p>
            <button className="btn" disabled={enviando}>{enviando ? "Enviando..." : lp.botaoEnviar} <span aria-hidden="true">→</span></button>
          </form>
        )}
      </div>
    </dialog>
  );
}
