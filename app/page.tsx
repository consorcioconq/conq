import type { Metadata } from "next";
import Abertura from "@/components/Abertura";
import Efeitos from "@/components/Efeitos";
import Site from "@/components/Site";
import { publicado } from "@/lib/conteudo-servidor";

// Publicar no editor atualiza na hora; o intervalo é só uma garantia.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await publicado();
  return { title: site.titulo, description: site.descricao };
}

export default async function Home() {
  const c = await publicado();
  return (
    <>
      {c.site.abertura && <Abertura />}
      <Site c={c} />
      <Efeitos />
    </>
  );
}
