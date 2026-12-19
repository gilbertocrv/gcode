"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, txt, soDigitos } from "@/lib/admin";
import { gravarKit, hashToken, kitVazio, lerKit, novoCodigoPromo, novoToken } from "@/lib/kit";

const SITE = "https://gcodecaravelas.com.br";

export async function criarKit(form: FormData) {
  const sb = await requireAdmin();
  const nome = txt(form, "nome");
  if (!nome) throw new Error("Informe o nome.");
  const token = novoToken();
  const kit = kitVazio(token);
  kit.tipoNegocio = txt(form, "tipoNegocio") === "petshop" ? "petshop" : "lanchonete";
  const { data, error } = await sb.from("clientes").insert({
    nome, whatsapp: soDigitos(txt(form, "whatsapp")) || null, origem: "whatsapp",
    observacoes: gravarKit(null, kit),
  }).select("id").single();
  if (error) throw new Error(error.code === "23505" ? "Já existe cliente com esse WhatsApp. Gera o link na lista abaixo." : error.message);
  revalidatePath("/admin/kit-cortesia");
  redirect(`/admin/kit-cortesia?link=${encodeURIComponent(`${SITE}/cliente/${token}`)}&id=${data.id}`); // código promocional já nasce com o cliente, na lista abaixo
}

export async function regenerarLink(form: FormData) {
  const sb = await requireAdmin();
  const id = txt(form, "id")!;
  const { data: c } = await sb.from("clientes").select("observacoes").eq("id", id).single();
  const kit = lerKit(c?.observacoes);
  if (!kit) throw new Error("Cliente sem kit.");
  const token = novoToken();
  kit.tokenHash = hashToken(token);
  await sb.from("clientes").update({ observacoes: gravarKit(c?.observacoes, kit) }).eq("id", id);
  redirect(`/admin/kit-cortesia?link=${encodeURIComponent(`${SITE}/cliente/${token}`)}&id=${id}`);
}

export async function atualizarKit(form: FormData) {
  const sb = await requireAdmin();
  const id = txt(form, "id")!;
  const { data: c } = await sb.from("clientes").select("observacoes").eq("id", id).single();
  const kit = lerKit(c?.observacoes);
  if (!kit) throw new Error("Cliente sem kit.");
  const acao = txt(form, "acao");
  if (acao === "pix") kit.pixConfirmado = form.get("confirmado") === "on";
  if (acao === "previa") {
    kit.previaTexto = txt(form, "previaTexto");
    kit.previaUrl = txt(form, "previaUrl");
    if (kit.previaTexto || kit.previaUrl) kit.status = "previa";
  }
  if (acao === "status") kit.status = (txt(form, "status") as typeof kit.status) ?? kit.status;
  await sb.from("clientes").update({ observacoes: gravarKit(c?.observacoes, kit) }).eq("id", id);
  revalidatePath("/admin/kit-cortesia");
}

export async function gerarCodigoPromo(form: FormData) {
  const sb = await requireAdmin();
  const id = txt(form, "id")!;
  const { data: c } = await sb.from("clientes").select("observacoes").eq("id", id).single();
  const kit = lerKit(c?.observacoes);
  if (!kit) throw new Error("Cliente sem kit.");
  kit.promo = novoCodigoPromo(); // código novo invalida o anterior
  await sb.from("clientes").update({ observacoes: gravarKit(c?.observacoes, kit) }).eq("id", id);
  revalidatePath("/admin/kit-cortesia");
}
