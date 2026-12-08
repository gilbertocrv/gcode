"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, txt, num } from "@/lib/admin";

const GRUPOS = ["laser", "3d", "laminacao", "impressao", "acabamento", "informatica", "loja", "outro"];
const STATUS = ["em_uso", "a_caminho", "parado", "vendido"];

export async function salvarEquipamento(form: FormData) {
  const sb = await requireAdmin();
  const id = txt(form, "id");
  const nome = txt(form, "nome");
  if (!nome) throw new Error("Informe o nome.");
  const grupo = txt(form, "grupo") ?? "outro";
  const status = txt(form, "status") ?? "em_uso";
  const dados = {
    nome,
    grupo: GRUPOS.includes(grupo) ? grupo : "outro",
    status: STATUS.includes(status) ? status : "em_uso",
    valor_pago: num(form, "valor_pago"),
    data_compra: txt(form, "data_compra"),
    vida_util_h: num(form, "vida_util_h"),
    potencia_w: num(form, "potencia_w"),
    manutencao_h: num(form, "manutencao_h") ?? 0,
    origem: txt(form, "origem"),
    obs: txt(form, "obs"),
  };
  const { error } = id ? await sb.from("equipamentos").update(dados).eq("id", id) : await sb.from("equipamentos").insert(dados);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/equipamentos");
  revalidatePath("/admin/precificacao");
}

export async function excluirEquipamento(form: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb.from("equipamentos").delete().eq("id", txt(form, "id")!);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/equipamentos");
  revalidatePath("/admin/precificacao");
}
