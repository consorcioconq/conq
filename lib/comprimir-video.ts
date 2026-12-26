// Reduz o vídeo no próprio navegador: até 720p em MP4. Se o aparelho não der conta, devolve o original.
const LADO = 1280;
const BITRATE = 2_000_000;
const AUDIO = 128_000;

export async function comprimirVideo(arquivo: File, maximo: number, progresso: (fracao: number) => void): Promise<File> {
  try {
    // Só é baixado quando alguém envia um vídeo.
    const { Input, Output, Conversion, BlobSource, BufferTarget, Mp4OutputFormat, ALL_FORMATS } = await import("mediabunny");
    const entrada = new Input({ source: new BlobSource(arquivo), formats: ALL_FORMATS });
    const duracao = await entrada.computeDuration();
    // Vídeos longos recebem menos qualidade para caber no limite.
    const bitrate = Math.round(Math.min(BITRATE, (maximo * 0.92 * 8) / Math.max(1, duracao) - AUDIO));
    if (bitrate < 350_000) return arquivo;

    const destino = new BufferTarget();
    const conversao = await Conversion.init({
      input: entrada,
      output: new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: destino }),
      video: async (faixa) => {
        const [largura, altura] = [await faixa.getDisplayWidth(), await faixa.getDisplayHeight()];
        const medida = largura >= altura ? { width: Math.min(LADO, largura) } : { height: Math.min(LADO, altura) };
        return { ...medida, codec: "avc", bitrate, forceTranscode: true };
      },
      audio: { codec: "aac", bitrate: AUDIO },
      showWarnings: false,
    });
    // Perder o som ou a imagem seria pior que não comprimir.
    if (!conversao.isValid || conversao.discardedTracks.some((d) => d.reason !== "discarded_by_user")) return arquivo;
    conversao.onProgress = (fracao) => progresso(fracao);
    await conversao.execute();
    if (!destino.buffer) return arquivo;

    const menor = new File([destino.buffer], "video.mp4", { type: "video/mp4" });
    const aceito = arquivo.type === "video/mp4" || arquivo.type === "video/webm";
    return aceito && arquivo.size <= menor.size ? arquivo : menor;
  } catch (falha) {
    console.warn("Compressão do vídeo indisponível:", falha);
    return arquivo;
  }
}
