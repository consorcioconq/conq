import type { Metadata } from "next";
import Contempladas from "@/components/Contempladas";
import { cartasDisponiveis, publicado } from "@/lib/conteudo-servidor";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { contempladas } = await publicado();
  return { title: contempladas.abaTitulo, description: contempladas.texto };
}

export default async function PaginaContempladas() {
  const [c, cartas] = await Promise.all([publicado(), cartasDisponiveis()]);
  return <Contempladas c={c} cartas={cartas} />;
}
