"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

export async function lancarHoras(form: FormData) {
  const sb = await requireAdmin();
  const horas = Number(String(form.get("horas") ?? "").replace(",", "."));
  if (!(horas > 0 && horas <= 24)) throw new Error("Horas inválidas");
  const data = String(form.get("data") || "") || undefined;
  const tipo = form.get("tipo") === "outras" ? "outras" : "producao";
  const descricao = String(form.get("descricao") ?? "").trim() || null;
  const { error } = await sb.from("banco_horas").insert({ data, horas, tipo, descricao });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/horas");
}

export async function apagarHoras(form: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb.from("banco_horas").delete().eq("id", String(form.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/horas");
}
