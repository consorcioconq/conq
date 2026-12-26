import "server-only";
import { createClient } from "@supabase/supabase-js";

// Usa a chave secreta: só pode ser importado no servidor.
export const banco = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
