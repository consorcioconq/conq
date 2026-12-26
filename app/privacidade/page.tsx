import Link from "next/link";

// RASCUNHO: completar com os dados da empresa e revisar com um advogado antes de publicar.
export default function Privacidade() {
  return (
    <main className="wrap texto">
      <Link href="/"><img src="/brand/conq-logo-red.svg" alt="CONQ" className="logo" /></Link>
      <h2>Política de privacidade</h2>
      <p><b>Versão provisória.</b> Razão social, CNPJ, endereço e canal de privacidade: a definir.</p>
      <h3>O que coletamos</h3>
      <p>Nome, e-mail, WhatsApp, as respostas do diagnóstico (incluindo faixa de renda e situação do CPF) e a origem da sua visita.</p>
      <p>Se você não recusar os cookies, registramos também como o site é usado (páginas, cliques, rolagem e tempo), com um identificador aleatório. O que você digita nos campos não entra nesse registro.</p>
      <h3>Para que usamos</h3>
      <p>Para avaliar o perfil, entrar em contato sobre consórcio e medir o desempenho do site e dos anúncios.</p>
      <h3>Com quem compartilhamos</h3>
      <p>Com a administradora de consórcio, quando você decidir seguir, e com fornecedores de hospedagem e banco de dados, que podem estar fora do Brasil.</p>
      <h3>Seus direitos</h3>
      <p>Você pode pedir acesso, correção ou exclusão dos seus dados, conforme a LGPD.</p>
    </main>
  );
}
