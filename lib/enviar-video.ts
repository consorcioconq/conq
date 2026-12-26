// Comprime o vídeo, envia direto ao Storage e tira dele uma foto para servir de capa.
import { createClient } from "@supabase/supabase-js";
import { autorizarEnvio } from "@/app/admin/editor-acoes";
import { tamanho } from "./comprimir";
import { comprimirVideo } from "./comprimir-video";
import { enviarImagem } from "./enviar-imagem";

const MAXIMO = 50 * 1024 * 1024;
const ENTRADA = 600 * 1024 * 1024;

function fotoDoVideo(arquivo: File) {
  return new Promise<File | null>((resolver) => {
    const video = document.createElement("video");
    const endereco = URL.createObjectURL(arquivo);
    const fim = (foto: File | null) => { clearTimeout(limite); URL.revokeObjectURL(endereco); resolver(foto); };
    const limite = setTimeout(() => fim(null), 8000);
    video.muted = true;
    video.preload = "auto";
    video.onloadeddata = () => (video.currentTime = Math.min(1, (video.duration || 2) / 2));
    video.onseeked = () => {
      const tela = document.createElement("canvas");
      tela.width = video.videoWidth;
      tela.height = video.videoHeight;
      tela.getContext("2d")!.drawImage(video, 0, 0);
      tela.toBlob((b) => fim(b ? new File([b], "capa.jpg", { type: "image/jpeg" }) : null), "image/jpeg", 0.85);
    };
    video.onerror = () => fim(null);
    video.src = endereco;
  });
}

export async function enviarVideo(original: File, avisar: (etapa: string) => void) {
  if (!original.type.startsWith("video/")) throw new Error("Escolha um arquivo de vídeo.");
  if (original.size > ENTRADA) throw new Error(`O vídeo tem ${tamanho(original.size)}. O máximo para comprimir aqui é 600 MB.`);
  avisar("Comprimindo...");
  const arquivo = await comprimirVideo(original, MAXIMO, (f) => avisar(`Comprimindo ${Math.round(f * 100)}%`));
  if (!["video/mp4", "video/webm"].includes(arquivo.type)) throw new Error("Este navegador não conseguiu converter o vídeo. Tente no Chrome ou Edge, ou envie um MP4.");
  if (arquivo.size > MAXIMO) throw new Error(`Mesmo comprimido, o vídeo tem ${tamanho(arquivo.size)}. O limite é 50 MB: corte um trecho ou envie ao YouTube e cole o link.`);
  avisar("Enviando...");
  const permissao = await autorizarEnvio(arquivo.type);
  if (!permissao) throw new Error("Não foi possível autorizar o envio.");
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { error } = await sb.storage.from(permissao.balde).uploadToSignedUrl(permissao.caminho, permissao.token, arquivo, { contentType: arquivo.type });
  if (error) throw new Error("O envio falhou. Tente de novo.");
  // A capa é um extra: se não der para gerar, o vídeo continua valendo.
  const foto = await fotoDoVideo(arquivo);
  const capa = foto ? await enviarImagem(foto).then((r) => r.url).catch(() => "") : "";
  return { url: permissao.url, capa, resumo: arquivo === original ? `${tamanho(arquivo.size)}, sem compressão` : `${tamanho(original.size)} → ${tamanho(arquivo.size)}` };
}
