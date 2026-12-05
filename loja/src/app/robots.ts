import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/finalizar", "/pedido", "/api", "/auth"] }],
    sitemap: "https://gcodecaravelas.com.br/sitemap.xml",
    host: "https://gcodecaravelas.com.br",
  };
}
