"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { exigirAdmin, sessao } from "@/lib/supabase-sessao";
import { STATUS } from "./comum";

export async function entrar(form: FormData) {
  const sb = await sessao();
  const { error } = await sb.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("senha")) });
  redirect(error ? "/admin/login?erro=senha" : "/admin");
}

export async function sair() {
  const sb = await sessao();
  await sb.auth.signOut();
  redirect("/admin/login");
}

export async function mudarStatus(form: FormData) {
  const { sb } = await exigirAdmin();
  const status = String(form.get("status"));
  if (!(status in STATUS)) return;
  const { error } = await sb.from("leads").update({ status }).eq("id", String(form.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/leads");
}

export async function recuperar(form: FormData) {
  const sb = await sessao();
  const h = await headers();
  const host = h.get("host") ?? "";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  // O Supabase só redireciona para endereços liberados em Authentication > URL Configuration.
  const { error } = await sb.auth.resetPasswordForEmail(String(form.get("email")), { redirectTo: `${protocolo}://${host}/admin/auth/retorno` });
  if (error) console.error("Falha ao enviar recuperação:", error.message);
  // Mesma resposta sempre, para não revelar quais e-mails têm conta.
  redirect("/admin/recuperar?enviado=1");
}

export async function definirSenha(form: FormData) {
  const senha = String(form.get("senha"));
  if (senha.length < 8) redirect("/admin/nova-senha?erro=curta");
  if (senha !== String(form.get("repetir"))) redirect("/admin/nova-senha?erro=diferentes");
  const sb = await sessao();
  const { error } = await sb.auth.updateUser({ password: senha });
  if (error) redirect("/admin/nova-senha?erro=falhou");
  await sb.auth.signOut();
  redirect("/admin/login?ok=1");
}
