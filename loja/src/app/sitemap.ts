import type { MetadataRoute } from "next";
import { getMenu, getProdutos } from "@/lib/catalogo";

const BASE = "https://gcodecaravelas.com.br";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [menu, produtos] = await Promise.all([getMenu(), getProdutos()]);
  const agora = new Date();
  const fixas = ["", "/c/todos", "/assistencia", "/sobre", "/politicas", "/brindes-igreja", "/empresas", "/foto-copo", "/foto-mdf"].map((p) => ({
    url: BASE + p, lastModified: agora, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6,
  }));
  const deps = menu.departamentos.filter((d) => !d.link).map((d) => ({ url: `${BASE}/c/${d.slug}`, lastModified: agora, priority: 0.7 }));
  const cats = menu.departamentos.flatMap((d) => d.categorias).map((c) => ({ url: `${BASE}/c/${c.slug}`, lastModified: agora, priority: 0.6 }));
  const cols = menu.colecoes.map((c) => ({ url: `${BASE}/colecao/${c.slug}`, lastModified: agora, priority: 0.7 }));
  const prods = produtos.filter((p) => p.codigo).map((p) => ({
    url: `${BASE}/p/${p.codigo}`, lastModified: p.created_at ? new Date(p.created_at) : agora, priority: 0.8,
  }));
  return [...fixas, ...deps, ...cats, ...cols, ...prods];
}
