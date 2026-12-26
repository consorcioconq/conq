"use client";
import { useState } from "react";
import { CONTROLES, tipoDe, type Controle, type Estilo } from "@/lib/estilos";
import { enviarImagem } from "@/lib/enviar-imagem";

export const NOMES: Record<string, string> = { texto: "Texto", botao: "Botão", cartao: "Card", foto: "Foto", secao: "Seção", pagina: "Página" };
const PAGINA: Controle[] = [["fundo", "Fundo da página"], ["texto", "Cor dos títulos"], ["marca", "Cor da marca"], ["escuro", "Fundo escuro"]].map(([prop, rotulo]) => ({ prop, rotulo, tipo: "cor" }));

type Props = {
  chave: string;
  niveis: string[];
  imagem: string;
  emLinha: boolean;
  valores: Estilo;
  agora: Estilo;
  posicao: React.CSSProperties;
  mudar: (prop: string, valor: string | number | undefined) => void;
  limpar: () => void;
  trocarImagem: (url: string) => void;
  selecionar: (chave: string) => void;
  fechar: () => void;
};

// Menu flutuante do elemento selecionado na prévia.
export default function MenuEstilo({ chave, niveis, imagem, emLinha, valores, agora, posicao, mudar, limpar, trocarImagem, selecionar, fechar }: Props) {
  const [envio, setEnvio] = useState("");
  const tipo = tipoDe(chave);
  const pagina = chave === "pagina";
  const controles = pagina ? PAGINA : CONTROLES[tipo].filter((c) => !(emLinha && c.prop === "alinhar"));
  const acima = [...niveis.filter((n) => n !== chave), ...(pagina ? [] : ["pagina"])];

  return (
    <div className="ed-menu" style={posicao} role="dialog" aria-label={`Estilo: ${NOMES[tipo]}`}>
      <div className="ed-menu-topo">
        <b>{NOMES[tipo]}</b>
        <button type="button" aria-label="Fechar" onClick={fechar}>✕</button>
      </div>
      {acima.length > 0 && (
        <div className="ed-niveis">Editar também: {acima.map((n) => <button type="button" key={n} onClick={() => selecionar(n)}>{NOMES[tipoDe(n)]}</button>)}</div>
      )}
      {imagem && (
        <label className="ed-botao">
          {envio === "enviando" ? "Enviando..." : "Trocar foto"}
          <input type="file" accept="image/*" hidden disabled={envio === "enviando"} onChange={async (e) => {
            const arquivo = e.target.files?.[0];
            e.target.value = "";
            if (!arquivo) return;
            setEnvio("enviando");
            try {
              const { url, resumo } = await enviarImagem(arquivo);
              trocarImagem(url);
              setEnvio("Otimizada: " + resumo);
            } catch (falha) {
              setEnvio(falha instanceof Error ? falha.message : "Não foi possível enviar essa imagem.");
            }
          }} />
        </label>
      )}
      {envio && envio !== "enviando" && <small role="status">{envio}</small>}
      {controles.map((c) => {
        const v = valores[c.prop];
        if (c.tipo === "marca") return <label key={c.prop} className="ed-linha"><span>{c.rotulo}</span><input type="checkbox" checked={v === "sim"} onChange={(e) => mudar(c.prop, e.target.checked ? "sim" : undefined)} /></label>;
        return (
          <label key={c.prop} className="ed-linha">
            <span>{c.rotulo}</span>
            {c.tipo === "cor" ? (
              <span className="ed-cor">
                {v === undefined ? <em>padrão</em> : !pagina && <button type="button" title="Voltar ao padrão" onClick={(e) => { e.preventDefault(); mudar(c.prop, undefined); }}>✕</button>}
                <input type="color" value={String(v ?? (agora[c.prop] || "#ffffff"))} onChange={(e) => mudar(c.prop, e.target.value)} />
              </span>
            ) : c.tipo === "numero" ? (
              <input type="number" min={c.min} max={c.max} placeholder={c.prop === "tamanho" && agora.tamanho ? String(agora.tamanho) : "padrão"} value={v ?? ""} onChange={(e) => mudar(c.prop, e.target.value === "" ? undefined : Number(e.target.value))} />
            ) : (
              <select value={String(v ?? "")} onChange={(e) => mudar(c.prop, e.target.value || undefined)}>
                <option value="">Padrão</option>
                {c.opcoes.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
            )}
          </label>
        );
      })}
      {!pagina && Object.keys(valores).length > 0 && <button type="button" className="ed-botao" onClick={limpar}>Voltar este item ao padrão</button>}
    </div>
  );
}
