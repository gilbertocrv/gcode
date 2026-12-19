import { NextResponse } from "next/server";
import { clientePorToken, normalizarCodigo, promoExpirada, salvarKitCliente, type FotoKit } from "@/lib/kit";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const txt = (v: unknown, max = 300) => {
  const s = typeof v === "string" ? v.trim().slice(0, max) : "";
  return s || null;
};

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await clientePorToken(token);
  if (!c) return NextResponse.json({ erro: "Link inválido ou vencido. Pede um novo para a G-Code." }, { status: 404 });
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });

  const kit = { ...c.kit };
  if (b.acao === "resgatar") {
    const codigo = normalizarCodigo(typeof b.codigo === "string" ? b.codigo : "");
    if (!kit.promo || codigo !== kit.promo.codigo)
      return NextResponse.json({ erro: "Código não confere. Confere as letras e tenta de novo, ou chama a G-Code no WhatsApp (73) 98806-2663." }, { status: 400 });
    if (kit.promo.usadoEm)
      return NextResponse.json({ erro: "Esse código já foi usado. Chama a G-Code no WhatsApp (73) 98806-2663." }, { status: 400 });
    if (promoExpirada(kit.promo))
      return NextResponse.json({ erro: "Esse código não está mais ativo. Chama a G-Code no WhatsApp (73) 98806-2663 que a gente resolve." }, { status: 400 });
    kit.promo = { ...kit.promo, usadoEm: new Date().toISOString() };
    await salvarKitCliente(c.id, c.observacoes, kit);
    return NextResponse.json({ ok: true });
  }
  if (b.acao === "enviar" && kit.promo && !kit.promo.usadoEm)
    return NextResponse.json({ erro: "Ativa seu código promocional aqui na página antes de enviar." }, { status: 400 });
  if (b.acao === "aprovar") {
    if (!kit.previaTexto && !kit.previaUrl)
      return NextResponse.json({ erro: "Ainda não tem prévia para aprovar." }, { status: 400 });
    kit.status = "aprovado_cliente";
    await salvarKitCliente(c.id, c.observacoes, kit);
    return NextResponse.json({ ok: true });
  }

  const nome = txt(b.nome, 120);
  if (!nome) return NextResponse.json({ erro: "Informe o nome da lanchonete." }, { status: 400 });
  const pixNovo = txt(b.pix, 200);
  if (pixNovo !== kit.pix) kit.pixConfirmado = false; // Pix mudou: Gilberto confere de novo antes do QR
  kit.pix = pixNovo;
  kit.cor = txt(b.cor, 120);
  kit.querLogo = !!b.querLogo;
  kit.logoDescricao = txt(b.logoDescricao, 600);
  kit.tipoNegocio = b.tipoNegocio === "petshop" ? "petshop" : "lanchonete";
  kit.pets = (Array.isArray(b.pets) ? b.pets : []).slice(0, 30)
    .map((p: Record<string, unknown>) => ({ nome: txt(p.nome, 80) ?? "", especie: txt(p.especie, 40) ?? undefined,
      raca: txt(p.raca, 60) ?? undefined, idade: txt(p.idade, 30) ?? undefined,
      vacina: txt(p.vacina, 300) ?? undefined, coleira: txt(p.coleira, 200) ?? undefined }))
    .filter((p: { nome: string }) => p.nome);
  kit.cardapio = (Array.isArray(b.cardapio) ? b.cardapio : []).slice(0, 80)
    .map((i: Record<string, unknown>) => ({
      nome: txt(i.nome, 120) ?? "", preco: txt(i.preco, 30) ?? "", descricao: txt(i.descricao, 200) ?? undefined,
    })).filter((i: { nome: string }) => i.nome);

  // Fotos já comprimidas no celular (JPEG base64). Vão para o bucket privado "pedidos".
  const fotos = Array.isArray(b.fotos) ? b.fotos.slice(0, 12) : [];
  if (fotos.length) {
    const sb = createAdminClient();
    if (!sb) return NextResponse.json({ erro: "Servidor sem chave do Supabase." }, { status: 500 });
    for (const f of fotos) {
      const m = typeof f?.dataUrl === "string" && f.dataUrl.match(/^data:image\/jpeg;base64,(.+)$/);
      if (!m || m[1].length > 1_500_000) continue;
      const tipo = f.tipo === "logo" || f.tipo === "pet" ? f.tipo : "produto";
      const path = `kit/${c.id}/${tipo}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const up = await sb.storage.from("pedidos").upload(path, Buffer.from(m[1], "base64"),
        { contentType: "image/jpeg", upsert: false });
      if (!up.error) kit.fotos = [...kit.fotos, { path, tipo, nome: txt(f.nome, 120) ?? undefined } as FotoKit].slice(-40);
    }
  }

  if (b.acao === "enviar") { kit.status = "enviado"; kit.enviadoEm = new Date().toISOString(); }
  else if (kit.status === "enviado") kit.status = "cadastrando";

  await salvarKitCliente(c.id, c.observacoes, kit, {
    nome,
    whatsapp: (txt(b.whatsapp, 30) ?? "").replace(/\D/g, "") || null,
    instagram: txt(b.instagram, 80)?.replace(/^@/, "") ?? null,
    aceite_lgpd_em: new Date().toISOString(),
  });
  return NextResponse.json({ ok: true, fotos: kit.fotos.length });
}
