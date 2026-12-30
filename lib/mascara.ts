// WhatsApp com DDD enquanto se digita: (11) 99999-9999.
export const mascara = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};
