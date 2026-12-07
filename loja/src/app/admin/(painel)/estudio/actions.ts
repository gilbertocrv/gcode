"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { MARCA_COLS, type Marca } from "@/lib/estudio";

const txt = (v: unknown) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};
const cor = (v: unknown, padrao: string) => (/^#[0-9a-fA-F]{6}$/.test(String(v ?? "")) ? String(v) : padrao);

export async function salvarMarca(m: Partial<Marca>): Promise<Marca> {
  const sb = await requireAdmin();
  const dados = {
    nome: txt(m.nome) ?? "Sem nome",
    fonte_titulo: txt(m.fonte_titulo),
    fonte_texto: txt(m.fonte_texto),
    cor1: cor(m.cor1, "#0E3A4F"),
    cor2: cor(m.cor2, "#E2C9A0"),
    cor3: cor(m.cor3, "#D9502F"),
    logo_url: txt(m.logo_url),
    instagram: txt(m.instagram),
    whatsapp: txt(m.whatsapp),
    site: txt(m.site),
    obs: txt(m.obs),
    updated_at: new Date().toISOString(),
  };
  const q = m.id ? sb.from("marcas").update(dados).eq("id", m.id) : sb.from("marcas").insert(dados);
  const { data, error } = await q.select(MARCA_COLS).single();
  if (error) throw new Error(error.message);
  revalidatePath("/admin/estudio");
  return data as Marca;
}

export async function excluirMarca(id: string) {
  const sb = await requireAdmin();
  const { error } = await sb.from("marcas").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/estudio");
}
