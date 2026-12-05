import { requireAdmin } from "@/lib/admin";
import { Topo } from "@/components/admin/ui";
import { fotoUrl, precoTexto } from "@/lib/format";
import Gerador, { type ProdPost } from "./Gerador";

export const dynamic = "force-dynamic";

export default async function Posts() {
  const sb = await requireAdmin();
  const { data } = await sb
    .from("produtos")
    .select("id, codigo, titulo, descricao, preco, preco_a_partir_de, dimensoes, prazo_producao_dias, status, tipo, foto_real, categoria, produto_imagens(url, storage_path, ordem)")
    .neq("status", "inativo")
    .order("titulo");
  const produtos: ProdPost[] = (data ?? []).map((p) => ({
    id: p.id,
    codigo: p.codigo,
    titulo: p.titulo,
    descricao: p.descricao,
    preco: p.preco != null ? precoTexto({ preco: Number(p.preco), preco_a_partir_de: p.preco_a_partir_de }) : null,
    dimensoes: p.dimensoes,
    prazo: p.prazo_producao_dias,
    pronta: p.tipo === "tiragem" && p.status === "disponivel",
    fotoReal: p.foto_real,
    categoria: p.categoria,
    fotos: [...(p.produto_imagens ?? [])]
      .sort((a, b) => a.ordem - b.ordem)
      .map((i) => fotoUrl(i as never))
      .filter((u): u is string => !!u),
  }));
  return (
    <>
      <Topo titulo="Gerador de posts" />
      <p className="mb-5 text-sm" style={{ color: "var(--soft)" }}>
        Escolha o produto, o modelo e o canal. O texto sai pronto para editar; depois copie, abra no WhatsApp ou compartilhe com as fotos direto do celular.
      </p>
      <Gerador produtos={produtos} />
    </>
  );
}
