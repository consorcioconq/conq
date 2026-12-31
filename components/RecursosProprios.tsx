"use client";
import { reais } from "@/lib/cartas";
import type { Conteudo } from "@/lib/content";
import { marcas, type Estilos } from "@/lib/estilos";
import Icone from "./Icone";

// Menor entrada aceita, para imóvel e veículo.
export const MINIMO_RECURSOS = 1000;

// Campo da entrada: surge ao lado de "tenho recursos próprios", na mesma linha.
export function Entrada({ lp, valor, mudar, erro, ligada }: {
  lp: Conteudo["lp"]; valor: number; mudar: (v: number) => void; erro: string; ligada: boolean;
}) {
  return (
    <div className="entrada">
      <input id="lp-recursos" inputMode="numeric" autoComplete="off" placeholder={lp.recursos.campo} aria-label={lp.recursos.campo} aria-invalid={!!erro} aria-describedby="lp-recursos-aviso"
        disabled={!ligada} value={valor ? reais(valor) : ""} onChange={(e) => mudar(Number(e.target.value.replace(/\D/g, "").slice(0, 8)))} />
    </div>
  );
}

// Resultado da simulação: a análise e depois o bilhete, só com o aviso. Os valores ficam para a conversa.
export function Bilhete({ lp, pronto, estilos, editar }: { lp: Conteudo["lp"]; pronto: boolean; estilos: Estilos; editar: boolean }) {
  const { ed } = marcas(estilos, editar);
  const t = lp.recursos;
  return (
    <div aria-live="polite">
      {!pronto ? (
        <div className="recursos-analise">
          <i aria-hidden="true" />
          <b {...ed("lp.recursos.analisando")}>{t.analisando}</b>
          <ul>{["Conferindo os valores", "Procurando o melhor plano", "Comparando as condições"].map((p, i) => <li key={p} style={{ animationDelay: `${i * 0.7}s` }}>{p}</li>)}</ul>
          <span aria-hidden="true" />
        </div>
      ) : (
        <div className="bilhete-giro">
          <div className="bilhete">
            {/* A carta aparece lacrada: existe, mas os dados ficam para a conversa. */}
            <div className="lacrada" aria-hidden="true">
              <div>
                <img src="/brand/conq-logo-white.svg" alt="" />
                <i />
                <span>R$ •••.•••</span>
                <small {...ed("lp.recursos.selo")}>{t.selo}</small>
              </div>
              <em><Icone nome="check" /></em>
              {Array.from({ length: 12 }, (_, i) => <u key={i} style={{ "--a": `${i * 30}deg` } as React.CSSProperties} />)}
            </div>
            <b {...ed("lp.recursos.achou")}>{t.achou}</b>
            <small {...ed("lp.recursos.achouTexto")}>{t.achouTexto}</small>
          </div>
          {/* Verso: aparece só enquanto o bilhete vira. */}
          <div className="bilhete-verso" aria-hidden="true"><img src="/brand/conq-logo-white.svg" alt="" /></div>
        </div>
      )}
    </div>
  );
}
