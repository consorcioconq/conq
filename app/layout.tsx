import type { Metadata, Viewport } from "next";
import { Dancing_Script, Lora, Montserrat, Oswald, Playfair_Display, Poppins, Rubik } from "next/font/google";
import { conteudoPadrao } from "@/lib/content";
import Origem from "@/components/Origem";
import Rastreador from "@/components/Rastreador";
import "./globals.css";

const rubik = Rubik({ subsets: ["latin"], variable: "--font" });
// Fontes opcionais do editor: o arquivo só é baixado quando algum elemento usa.
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], variable: "--f-poppins", preload: false });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--f-montserrat", preload: false });
const oswald = Oswald({ subsets: ["latin"], variable: "--f-oswald", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--f-playfair", preload: false });
const lora = Lora({ subsets: ["latin"], variable: "--f-lora", preload: false });
const dancing = Dancing_Script({ subsets: ["latin"], variable: "--f-dancing", preload: false });
const fontes = [rubik, poppins, montserrat, oswald, playfair, lora, dancing].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "CONQ · Corretora de consórcio",
  description: conteudoPadrao.site.descricao,
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#c00008" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={fontes} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "if(window.top!==window)document.documentElement.classList.add('em-quadro')" }} />
      </head>
      <body>{children}<Origem /><Rastreador /></body>
    </html>
  );
}
