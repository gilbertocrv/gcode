import { PREVIA_B64 as JANEIRO } from "@/lib/calendario-assets/janeiro";
import { PREVIA_B64 as JULHO } from "@/lib/calendario-assets/julho";
import { PREVIA_B64 as DEZEMBRO } from "@/lib/calendario-assets/dezembro";

export const dynamic = "force-static";

const PREVIAS: Record<string, string> = {
  janeiro: JANEIRO,
  julho: JULHO,
  dezembro: DEZEMBRO,
};

export function generateStaticParams() {
  return Object.keys(PREVIAS).map((mes) => ({ mes }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ mes: string }> }) {
  const { mes } = await params;
  const b64 = PREVIAS[mes];
  if (!b64) return new Response("Mês não encontrado", { status: 404 });
  return new Response(Buffer.from(b64, "base64"), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
