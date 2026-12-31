import { mensagemDaCarta, reais, TIPOS, type Carta } from "@/lib/cartas";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import Administradora from "./Administradora";
import Icone from "./Icone";
import { linkWhatsApp } from "./WhatsApp";

// O cartão de uma carta, igual na landing page e na página de cartas.
// O botão leva direto ao WhatsApp; o resto do cartão abre o pedido (quem o envolve trata o clique).
// As linhas são sempre as mesmas, para os cartões lado a lado ficarem alinhados.
export default function CartaContemplada({ carta: c, botao, extras, estilos, editar, whatsapp }: {
  whatsapp: string;
  carta: Carta; botao: string; extras: Conteudo["contempladas"]["administradoras"]; estilos: Estilos; editar: boolean;
}) {
  const { ed, est } = marcas(estilos, editar);
  const zap = linkWhatsApp(whatsapp, mensagemDaCarta(c));
  const rotulo = <><span {...ed("contempladas.botaoCarta")}>{botao}</span> <span aria-hidden="true">→</span></>;
  return (
    <>
      <span className="carta-tipo"><Icone nome={c.tipo === "imovel" ? "casa" : "carro"} />{TIPOS[c.tipo]}</span>
      <small>Crédito</small>
      <strong>{reais(c.credito)}</strong>
      <dl>
        <div><dt>Entrada</dt><dd>{c.entrada === null ? "Sob consulta" : reais(c.entrada)}</dd></div>
        <div><dt>Parcelas</dt><dd>{c.parcelas}x {reais(c.parcela)}</dd></div>
        <div><dt>Administradora</dt><dd>{c.administradora ? <Administradora nome={c.administradora} extras={extras} /> : "Sob consulta"}</dd></div>
      </dl>
      {zap ? (
        <a className="btn" href={zap} target="_blank" rel="noopener" data-track="whatsapp-carta" onClick={(e) => e.stopPropagation()} {...est("botao:lp.carta")}>{rotulo}</a>
      ) : (
        // Sem número cadastrado, o botão abre o pedido, como o resto do cartão.
        <button type="button" className="btn" {...est("botao:lp.carta")}>{rotulo}</button>
      )}
      {/* Sem código, o espaço fica guardado. */}
      <em>{c.codigo ? `Cód. ${c.codigo}` : " "}</em>
    </>
  );
}
