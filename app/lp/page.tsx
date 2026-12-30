import type { Metadata } from "next";
import Landing from "@/components/Landing";
import { publicado } from "@/lib/conteudo-servidor";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { lp } = await publicado();
  return { title: lp.abaTitulo, description: lp.texto };
}

export default async function PaginaVenda() {
  const c = await publicado();
  return <Landing c={c} />;
}
