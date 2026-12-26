"use client";
import { useEffect, useRef, useState } from "react";

// O que dá para tocar dentro do site. Outros endereços continuam abrindo em outra aba.
function fonte(link: string) {
  const youtube = link.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (youtube) return { quadro: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0` };
  const vimeo = link.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d+)/);
  if (vimeo) return { quadro: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` };
  if (/^(https:\/\/|\/)[^?#]+\.(mp4|webm)($|\?)/i.test(link)) return { arquivo: link };
  return null;
}

export default function Player() {
  const [aberto, setAberto] = useState<ReturnType<typeof fonte>>(null);
  const janela = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const clique = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a.video");
      const alvo = link && fonte(link.getAttribute("href") ?? "");
      if (!alvo) return;
      e.preventDefault();
      setAberto(alvo);
    };
    addEventListener("click", clique);
    return () => removeEventListener("click", clique);
  }, []);

  useEffect(() => { if (aberto) janela.current?.showModal(); }, [aberto]);

  if (!aberto) return null;
  return (
    <dialog ref={janela} className="player" aria-label="Vídeo" onClose={() => setAberto(null)} onClick={(e) => e.target === e.currentTarget && janela.current?.close()}>
      <button type="button" aria-label="Fechar vídeo" onClick={() => janela.current?.close()}>✕</button>
      {aberto.arquivo ? <video src={aberto.arquivo} controls autoPlay playsInline /> : <iframe src={aberto.quadro} title="Vídeo" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
    </dialog>
  );
}
