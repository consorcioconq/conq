const DESENHOS = {
  analisar: "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M11 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM16 16l-2.9-2.9",
  conversar: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z",
  proteger: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M9 15l2 2 4-4",
  check: "M20 6 9 17l-5-5",
};

export default function Icone({ nome }: { nome: keyof typeof DESENHOS }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={DESENHOS[nome]} />
    </svg>
  );
}
