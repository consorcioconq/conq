import type { Metadata } from "next";
import Site from "@/components/Site";
import { publicado } from "@/lib/conteudo-servidor";

// Publicar no editor atualiza na hora; o intervalo é só uma garantia.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await publicado();
  return { title: site.titulo, description: site.descricao };
}

export default async function Home() {
  return <Site c={await publicado()} />;
}
