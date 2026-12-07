// Estúdio do painel: fontes hospedadas no próprio site e kits de marca dos clientes.

export type TipoFonte = "título" | "texto" | "manuscrita";
export type Fonte = { id: string; nome: string; arquivo: string; tipo: TipoFonte };

/** Fontes em /public/fonts (TTF/WOFF, com acentos). As mesmas servem para a tela e para gerar curvas do laser. */
export const FONTES: Fonte[] = [
  { id: "space-grotesk", nome: "Space Grotesk", arquivo: "space-grotesk-medium.ttf", tipo: "texto" },
  { id: "inter", nome: "Inter", arquivo: "inter.woff", tipo: "texto" },
  { id: "poppins", nome: "Poppins", arquivo: "poppins.ttf", tipo: "texto" },
  { id: "poppins-bold", nome: "Poppins Bold", arquivo: "poppins-bold.ttf", tipo: "título" },
  { id: "montserrat-bold", nome: "Montserrat Bold", arquivo: "montserrat-bold.woff", tipo: "título" },
  { id: "oswald", nome: "Oswald", arquivo: "oswald.woff", tipo: "título" },
  { id: "bebas-neue", nome: "Bebas Neue", arquivo: "bebas-neue.ttf", tipo: "título" },
  { id: "anton", nome: "Anton", arquivo: "anton.ttf", tipo: "título" },
  { id: "bungee", nome: "Bungee", arquivo: "bungee.ttf", tipo: "título" },
  { id: "righteous", nome: "Righteous", arquivo: "righteous.ttf", tipo: "título" },
  { id: "alfa-slab", nome: "Alfa Slab One", arquivo: "alfa-slab.ttf", tipo: "título" },
  { id: "roboto-slab", nome: "Roboto Slab Bold", arquivo: "roboto-slab.woff", tipo: "título" },
  { id: "playfair", nome: "Playfair Display", arquivo: "playfair.woff", tipo: "título" },
  { id: "abril", nome: "Abril Fatface", arquivo: "abril.ttf", tipo: "título" },
  { id: "cinzel", nome: "Cinzel", arquivo: "cinzel.woff", tipo: "título" },
  { id: "lobster", nome: "Lobster", arquivo: "lobster.ttf", tipo: "manuscrita" },
  { id: "pacifico", nome: "Pacifico", arquivo: "pacifico.ttf", tipo: "manuscrita" },
  { id: "dancing-script", nome: "Dancing Script", arquivo: "dancing-script.ttf", tipo: "manuscrita" },
  { id: "great-vibes", nome: "Great Vibes", arquivo: "great-vibes.ttf", tipo: "manuscrita" },
  { id: "satisfy", nome: "Satisfy", arquivo: "satisfy.ttf", tipo: "manuscrita" },
  { id: "kalam", nome: "Kalam", arquivo: "kalam.ttf", tipo: "manuscrita" },
  { id: "permanent-marker", nome: "Permanent Marker", arquivo: "permanent-marker.ttf", tipo: "manuscrita" },
];

export const fonte = (id?: string | null) => FONTES.find((f) => f.id === id) ?? FONTES[0];
export const familia = (id?: string | null) => `"F-${fonte(id).id}"`;
export const fonteCss = FONTES.map(
  (f) => `@font-face{font-family:"F-${f.id}";src:url(/fonts/${f.arquivo});font-display:block}`,
).join("\n");

export type Marca = {
  id: string;
  nome: string;
  fonte_titulo: string | null;
  fonte_texto: string | null;
  cor1: string;
  cor2: string;
  cor3: string;
  logo_url: string | null;
  instagram: string | null;
  whatsapp: string | null;
  site: string | null;
  obs: string | null;
};

export const MARCA_COLS = "id, nome, fonte_titulo, fonte_texto, cor1, cor2, cor3, logo_url, instagram, whatsapp, site, obs";

export const MARCA_PADRAO: Marca = {
  id: "",
  nome: "G-Code",
  fonte_titulo: "space-grotesk",
  fonte_texto: "inter",
  cor1: "#0E3A4F",
  cor2: "#E2C9A0",
  cor3: "#D9502F",
  logo_url: "/marca/gcode-empilhado.png",
  instagram: "@gcodecaravelas",
  whatsapp: "5573988062663",
  site: "gcodecaravelas.com.br",
  obs: null,
};

/** "(73) 98806-2663" a partir de 5573988062663 */
export function foneBonito(w?: string | null) {
  const d = (w ?? "").replace(/\D/g, "").replace(/^55/, "");
  if (d.length < 10) return w ?? "";
  return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
}
export const linkWhats = (w?: string | null) => {
  const d = (w ?? "").replace(/\D/g, "");
  return d ? `https://wa.me/${d.startsWith("55") ? d : "55" + d}` : "";
};

/** Largura (na mesma unidade de s) do texto t na fonte f, medida no navegador. */
let ctx: CanvasRenderingContext2D | null = null;
export function largura(t: string, f: string | null | undefined, s: number) {
  if (typeof document === "undefined") return 0;
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return 0;
  ctx.font = `100px ${familia(f)}`;
  return (ctx.measureText(t).width / 100) * s;
}
