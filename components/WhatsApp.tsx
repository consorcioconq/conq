// Endereço da conversa, ou vazio se o número estiver incompleto. Sem o código do país, assume Brasil.
export function linkWhatsApp(numero: string, mensagem: string) {
  const digitos = numero.replace(/\D/g, "");
  if (digitos.length < 10) return "";
  return `https://wa.me/${digitos.length <= 11 ? "55" : ""}${digitos}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
}

// Botão flutuante. Só aparece quando há um número cadastrado no editor.
export default function WhatsApp({ numero, mensagem, marca, destino = "", imagem = "" }: { numero: string; mensagem: string; marca: { "data-est"?: string }; destino?: string; imagem?: string }) {
  const link = destino || linkWhatsApp(numero, mensagem);
  if (!link) return null;
  return (
    <a className="whats" href={link} target="_blank" rel="noopener" aria-label="Falar pelo WhatsApp" data-track="whatsapp" {...marca}>
      {imagem ? <img src={imagem} alt="" /> : <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 3a9 9 0 0 0-7.8 13.500L3 21l4.600-1.200A9 9 0 1 0 12 3Z" />
        <path fill="currentColor" stroke="none" d="M8.600 7.500c.300 0 .600 0 .800.500l.900 2c.100.300 0 .500-.200.700l-.600.700c.700 1.400 1.900 2.500 3.300 3.100l.700-.800c.200-.300.400-.300.700-.200l1.900.900c.300.100.400.300.400.500-.100 1.100-1 1.900-2 2-1.200.100-3.100-.400-4.900-2.100-1.500-1.500-2.500-3.200-2.500-4.500 0-1.400.800-2.800 1.500-2.800Z" />
      </svg>}
    </a>
  );
}
