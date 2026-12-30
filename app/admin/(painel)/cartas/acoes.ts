"use server";
import { revalidatePath } from "next/cache";
import { lerCarta, SITUACOES, type Carta, type NovaCarta } from "@/lib/cartas";
import { exigirAdmin } from "@/lib/supabase-sessao";

export type Resposta = { ok?: string; erro?: string };

const atualizar = () => { revalidatePath("/admin/cartas"); revalidatePath("/lp");
  revalidatePath("/contempladas"); };

// Código repetido atualiza a carta que já existe, sem mexer na situação dela.
async function gravar(novas: NovaCarta[]): Promise<Resposta> {
  const { sb } = await exigirAdmin();
  const codigos = novas.map((c) => c.codigo).filter(Boolean);
  if (new Set(codigos).size !== codigos.length) return { erro: "Há códigos repetidos na lista. Nada foi salvo." };
  const { data, error } = await sb.from("cartas").select("id, codigo").in("codigo", codigos);
  if (error) return { erro: "Não foi possível salvar. Tente de novo." };
  const ids = new Map(data.map((c) => [c.codigo, c.id]));
  const inserir = novas.filter((c) => !ids.has(c.codigo));
  const mudar = novas.filter((c) => ids.has(c.codigo)).map((c) => ({ ...c, id: ids.get(c.codigo) }));
  const falha = (inserir.length ? (await sb.from("cartas").insert(inserir)).error : null)
    ?? (mudar.length ? (await sb.from("cartas").upsert(mudar)).error : null);
  if (falha) {
    console.error("Falha ao salvar cartas:", falha.message);
    return { erro: "Não foi possível salvar. Confira os valores e tente de novo." };
  }
  atualizar();
  return { ok: `${inserir.length} cadastrada(s), ${mudar.length} atualizada(s).` };
}

export async function cadastrar(_: Resposta, form: FormData): Promise<Resposta> {
  const carta = lerCarta(["tipo", "credito", "entrada", "parcelas", "parcela", "administradora", "codigo"].map((k) => String(form.get(k) ?? "")));
  return carta ? gravar([carta]) : { erro: "Preencha crédito, número de parcelas e valor da parcela." };
}

export async function importar(_: Resposta, form: FormData): Promise<Resposta> {
  // Colado de uma planilha vem separado por tabulação; digitado, por ponto e vírgula.
  const linhas = String(form.get("linhas") ?? "").split(/\r?\n/).map((l, i) => ({ n: i + 1, l })).filter(({ l }) => l.trim() && !/^\s*tipo\b/i.test(l));
  if (!linhas.length) return { erro: "Cole ao menos uma linha." };
  if (linhas.length > 500) return { erro: "Cole no máximo 500 linhas por vez." };
  const lidas = linhas.map(({ n, l }) => ({ n, carta: lerCarta(l.split(l.includes("\t") ? "\t" : ";")) }));
  const erradas = lidas.filter((x) => !x.carta).map((x) => x.n);
  if (erradas.length) return { erro: `Confira a(s) linha(s) ${erradas.slice(0, 10).join(", ")}. Nada foi salvo.` };
  return gravar(lidas.map((x) => x.carta!));
}

export async function buscarCarta(id: string) {
  const { sb } = await exigirAdmin();
  const { data } = await sb.from("cartas").select("*").eq("id", id).maybeSingle();
  return data as Carta | null;
}

export async function editarCarta(id: string, campos: Record<string, string>): Promise<Resposta> {
  const { sb } = await exigirAdmin();
  const carta = lerCarta(["tipo", "credito", "entrada", "parcelas", "parcela", "administradora", "codigo"].map((k) => String(campos[k] ?? "")));
  if (!carta || !Object.hasOwn(SITUACOES, campos.status)) return { erro: "Preencha crédito, número de parcelas e valor da parcela." };
  const { error } = await sb.from("cartas").update({ ...carta, status: campos.status }).eq("id", id);
  if (error) return { erro: error.code === "23505" ? "Já existe outra carta com esse código." : "Não foi possível salvar. Tente de novo." };
  atualizar();
  return { ok: "Carta salva." };
}

export async function mudarSituacao(form: FormData) {
  const { sb } = await exigirAdmin();
  const status = String(form.get("status"));
  if (!(status in SITUACOES)) return;
  const { error } = await sb.from("cartas").update({ status }).eq("id", String(form.get("id")));
  if (error) throw new Error(error.message);
  atualizar();
}

export async function excluir(form: FormData) {
  const { sb } = await exigirAdmin();
  const { error } = await sb.from("cartas").delete().eq("id", String(form.get("id")));
  if (error) throw new Error(error.message);
  atualizar();
}
