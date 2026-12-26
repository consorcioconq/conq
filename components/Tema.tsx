import type { Conteudo } from "@/lib/content";

// As cores já chegam validadas como #rrggbb.
export default function Tema({ tema }: { tema: Conteudo["tema"] }) {
  return <style>{`:root{--red:${tema.marca};--ink:${tema.texto};--bg:${tema.fundo};--night:${tema.escuro}}`}</style>;
}
