import { NextRequest, NextResponse } from "next/server";

/** Busca foto da embalagem pela marca (prévia ilustrativa; produção usa imagem oficial). */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim().slice(0, 120);
  if (q.length < 3) return NextResponse.json({ fotos: [] });
  try {
    const r = await fetch(`https://www.bing.com/images/search?q=${encodeURIComponent(q + " embalagem produto")}&form=HDRSC2`, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept-Language": "pt-BR,pt;q=0.9" },
      next: { revalidate: 86400 },
    });
    const html = await r.text();
    const urls = [...html.matchAll(/murl&quot;:&quot;(https?:\/\/[^&]+?)&quot;/g)]
      .map((m) => m[1].replace(/\\u002f/g, "/"))
      .filter((u) => /\.(jpe?g|png|webp)(\?|$)/i.test(u) && !/vecteezy|shutterstock|dreamstime|alamy/i.test(u));
    return NextResponse.json({ fotos: [...new Set(urls)].slice(0, 6) });
  } catch {
    return NextResponse.json({ fotos: [] });
  }
}
