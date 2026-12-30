// Nomes que já têm logo no sistema; qualquer outro também pode ser digitado.
export default function Sugestoes() {
  return (
    <datalist id="administradoras">
      {["Caixa", "Banco do Brasil", "Bradesco", "Itaú", "Santander", "Porto Seguro", "Sicoob", "Sicredi"].map((n) => <option key={n} value={n} />)}
    </datalist>
  );
}
