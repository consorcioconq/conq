import type { Metadata } from "next";
import Landing from "@/components/Landing";
import { cartasDisponiveis, publicado } from "@/lib/conteudo-servidor";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { lp } = await publicado();
  return { title: lp.abaTitulo, description: lp.texto };
}

export default async function PaginaVenda() {
  const [c, cartas] = await Promise.all([publicado(), cartasDisponiveis()]);
  return <Landing c={c} cartas={cartas} />;
}
