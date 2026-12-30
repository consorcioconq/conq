import type { Carta } from "./cartas";

// Cartas de exemplo com nomes de bancos, só na memória, para apresentar o projeto ao cliente.
const BANCOS = ["Caixa", "Banco do Brasil", "Bradesco", "Itaú", "Santander", "Sicoob"];
export const cartasDeDemonstracao = (lista: Carta[]) => lista.map((c, i) => ({ ...c, administradora: BANCOS[i % BANCOS.length], codigo: "" }));

// Fica sempre visível: quem receber o link sabe que não são ofertas.
export const AvisoDemonstracao = () => (
  <p style={{ position: "fixed", zIndex: 30, left: 12, bottom: 12, padding: "6px 14px", borderRadius: 99, font: "700 .76rem var(--font)", background: "#ffd000", color: "#3d0208", pointerEvents: "none" }}>Demonstração: cartas fictícias</p>
);
