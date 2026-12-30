"use client";
import { useEffect, useState } from "react";
import { reais, type Carta } from "@/lib/cartas";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import Administradora, { logoDe } from "./Administradora";
import Icone from "./Icone";
import Numero from "./Numero";

// Entre as cartas cuja entrada cabe no valor do visitante, vale a de maior crédito.
export const melhorCarta = (cartas: Carta[], tipo: Carta["tipo"], recursos: number) =>
  cartas.filter((c) => c.tipo === tipo && c.entrada !== null && Number(c.entrada) <= recursos).sort((a, b) => Number(b.credito) - Number(a.credito))[0] ?? null;

export type Fase = "vazio" | "analisando" | "pronto";

// Espera o visitante parar de digitar e mostra a análise antes do resultado.
export function useAnalise(ligado: boolean, recursos: number, tipo: string) {
  const [fase, setFase] = useState<Fase>("vazio");
  useEffect(() => {
    setFase("vazio");
    if (!ligado || recursos < 1000) return;
    const inicio = setTimeout(() => setFase("analisando"), 900);
    const fim = setTimeout(() => setFase("pronto"), 3600);
    return () => { clearTimeout(inicio); clearTimeout(fim); };
  }, [ligado, recursos, tipo]);
  return fase;
}

// O número só começa a subir quando o bilhete termina de virar.
function Credito({ valor }: { valor: number }) {
  const [alvo, setAlvo] = useState(0);
  useEffect(() => {
    const espera = setTimeout(() => setAlvo(valor), 900);
    return () => clearTimeout(espera);
  }, [valor]);
  return <Numero valor={alvo} de={0} />;
}

export default function RecursosProprios({ lp, recursos, mudar, fase, carta, extras, estilos, editar }: {
  extras: Conteudo["contempladas"]["administradoras"]; lp: Conteudo["lp"]; recursos: number; mudar: (v: number) => void; fase: Fase; carta: Carta | null; estilos: Estilos; editar: boolean;
}) {
  const { ed } = marcas(estilos, editar);
  const t = lp.recursos;
  return (
    <div className="recursos">
      <label htmlFor="lp-recursos" {...ed("lp.recursos.campo")}>{t.campo}</label>
      <input id="lp-recursos" inputMode="numeric" autoComplete="off" placeholder="R$ 0" value={recursos ? reais(recursos) : ""} onChange={(e) => mudar(Number(e.target.value.replace(/\D/g, "").slice(0, 8)))} />
      <div aria-live="polite">
        {fase === "analisando" && (
          <div className="recursos-analise">
            <i aria-hidden="true" />
            <b>{t.analisando}</b>
            <ul>{["Conferindo o valor disponível", "Procurando cotas contempladas", "Comparando as condições"].map((p, i) => <li key={p} style={{ animationDelay: `${i * 0.7}s` }}>{p}</li>)}</ul>
            <span aria-hidden="true" />
          </div>
        )}
        {fase === "pronto" && carta && (
          <div className="bilhete-giro" key={carta.id}>
          <div className="bilhete">
            <div className="bilhete-topo">
              <span className="bilhete-selo" aria-hidden="true"><Icone nome="check" /></span>
              <span><b>{t.achou}</b><small>{t.achouTexto}</small></span>
            </div>
            <div className="bilhete-credito">
              <small>Crédito contemplado</small>
              <strong><Credito valor={Number(carta.credito)} /></strong>
              {logoDe(carta.administradora, extras) && <span className="adm-chapa"><Administradora nome={carta.administradora} extras={extras} /></span>}
            </div>
            <dl>
              <div><dt>Entrada</dt><dd>{reais(Number(carta.entrada))}</dd></div>
              <div><dt>Parcelas</dt><dd>{carta.parcelas}x {reais(Number(carta.parcela))}</dd></div>
            </dl>
            <div className="bilhete-cobre">
              <p><span>Seu valor</span><b>{reais(recursos)}</b></p>
              <span className="bilhete-barra" aria-hidden="true"><i style={{ width: `${Math.min(100, (Number(carta.entrada) / recursos) * 100)}%` }} /></span>
              <p>
                <span className="certo">✓ Cobre a entrada</span>
                {recursos > Number(carta.entrada) && <span>Sobram <b>{reais(recursos - Number(carta.entrada))}</b></span>}
              </p>
            </div>
          </div>
          {/* Verso: aparece só enquanto o bilhete vira. */}
          <div className="bilhete-verso" aria-hidden="true"><img src="/brand/conq-logo-white.svg" alt="" /></div>
          </div>
        )}
        {fase === "pronto" && !carta && <p className="recursos-nada">{t.nada}</p>}
      </div>
    </div>
  );
}
