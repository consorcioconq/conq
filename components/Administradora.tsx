import type { Conteudo } from "@/lib/content";

// Logos que acompanham o sistema; outras administradoras são cadastradas no editor.
const LOGOS: [string, string][] = [["caixa", "caixa"], ["banco do brasil", "bb"], ["bb", "bb"], ["bradesco", "bradesco"], ["itau", "itau"], ["santander", "santander"], ["sicoob", "sicoob"], ["sicredi", "sicredi"]];
const simples = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function logoDe(nome: string, extras: Conteudo["contempladas"]["administradoras"]) {
  const n = ` ${simples(nome)} `;
  const proprio = extras.find((e) => e.imagem && e.nome && n.includes(` ${simples(e.nome)} `));
  if (proprio) return proprio.imagem;
  const achado = LOGOS.find(([chave]) => n.includes(` ${chave} `));
  return achado ? `/administradoras/${achado[1]}.svg` : "";
}

// Mostra o logo da administradora da carta; sem logo, o nome.
export default function Administradora({ nome, extras }: { nome: string; extras: Conteudo["contempladas"]["administradoras"] }) {
  const logo = logoDe(nome, extras);
  return logo ? <img className="adm-logo" src={logo} alt={nome} title={nome} /> : <>{nome || "-"}</>;
}
