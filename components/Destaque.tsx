// Título com uma palavra em destaque: pílula vermelha e um reflexo que passa só pelas letras.
export default function Destaque({ texto, palavra }: { texto: string; palavra: string }) {
  const i = palavra ? texto.toLowerCase().indexOf(palavra.toLowerCase()) : -1;
  if (i < 0) return texto;
  const fim = i + palavra.length;
  // A pontuação logo depois da palavra não pode cair sozinha na linha de baixo.
  const ponto = texto.slice(fim).match(/^[^\s\p{L}\p{N}]*/u)![0];
  return (
    <>
      {texto.slice(0, i)}
      <span className="junto"><mark><b className="brilho">{texto.slice(i, fim)}</b></mark>{ponto}</span>
      {texto.slice(fim + ponto.length)}
    </>
  );
}
