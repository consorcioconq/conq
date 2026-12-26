// Redimensiona, converte e comprime a imagem no navegador, antes do envio.
const LADO_MAXIMO = 1600;
const ALVO = 350 * 1024; // tamanho desejado
const ENTRADA_MAXIMA = 30 * 1024 * 1024;

const gerar = (tela: HTMLCanvasElement, tipo: string, qualidade: number) =>
  new Promise<Blob>((ok, falha) => tela.toBlob((b) => (b ? ok(b) : falha(new Error("Falha na conversão."))), tipo, qualidade));

export async function comprimir(arquivo: File) {
  if (arquivo.size > ENTRADA_MAXIMA) throw new Error("A imagem passa de 30 MB.");
  const imagem = await createImageBitmap(arquivo).catch(() => {
    throw new Error("Formato não reconhecido. Use JPG, PNG ou WebP.");
  });
  let lado = LADO_MAXIMO;
  for (;;) {
    const escala = Math.min(1, lado / Math.max(imagem.width, imagem.height));
    const tela = document.createElement("canvas");
    tela.width = Math.max(1, Math.round(imagem.width * escala));
    tela.height = Math.max(1, Math.round(imagem.height * escala));
    const ctx = tela.getContext("2d")!;
    ctx.drawImage(imagem, 0, 0, tela.width, tela.height);

    let tipo = "image/webp";
    let blob = await gerar(tela, tipo, 0.84);
    // Navegador sem WebP devolve PNG: usa JPEG, ou PNG se houver transparência.
    if (blob.type !== tipo) {
      const pixels = ctx.getImageData(0, 0, tela.width, tela.height).data;
      let transparente = false;
      for (let i = 3; i < pixels.length && !transparente; i += 4) transparente = pixels[i] < 255;
      tipo = transparente ? "image/png" : "image/jpeg";
      blob = await gerar(tela, tipo, 0.84);
    }
    // Ainda pesada: baixa a qualidade e, se preciso, o tamanho.
    for (let q = 0.76; blob.size > ALVO && tipo !== "image/png" && q >= 0.6; q -= 0.08) blob = await gerar(tela, tipo, q);
    if (blob.size <= ALVO || lado <= 1000) return blob;
    lado -= 300;
  }
}

export const tamanho = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
