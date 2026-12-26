import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import { conteudoPadrao } from "@/lib/content";
import Origem from "@/components/Origem";
import Rastreador from "@/components/Rastreador";
import "./globals.css";

const rubik = Rubik({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = {
  title: "CONQ · Corretora de consórcio",
  description: conteudoPadrao.site.descricao,
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#c00008" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={rubik.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "if(window.top!==window)document.documentElement.classList.add('em-quadro')" }} />
      </head>
      <body>{children}<Origem /><Rastreador /></body>
    </html>
  );
}
