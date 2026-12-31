import Link from "next/link";
import { exigirAdmin } from "@/lib/supabase-sessao";
import { sair } from "../acoes";

export default async function Painel({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return (
    <div className="adm">
      <header className="adm-topo">
        <img src="/brand/conq-logo-red.svg" alt="CONQ" className="logo" />
        <Link href="/admin">Métricas</Link>
        <Link href="/admin/leads">Leads</Link>
        <Link href="/admin/cartas">Cartas</Link>
        <Link href="/admin/mapa">Mapa de calor</Link>
        <Link href="/admin/editor">Editor do site</Link>
        <Link href="/admin/editor?pagina=lp">Editor da landing page</Link>
        <Link href="/admin/editor?pagina=contempladas">Editor da página de cartas</Link>
        <Link href="/admin/configuracoes">Configurações</Link>
        <a href="/" target="_blank" rel="noopener">Ver site</a>
        <a href="/lp" target="_blank" rel="noopener">Ver landing page</a>
        <a href="/contempladas" target="_blank" rel="noopener">Ver contempladas</a>
        <form action={sair}><button>Sair</button></form>
      </header>
      {children}
    </div>
  );
}
