import { PDF_B64 as JANEIRO } from "@/lib/calendario-assets/janeiro";
import { PDF_B64 as JULHO } from "@/lib/calendario-assets/julho";
import { PDF_B64 as DEZEMBRO } from "@/lib/calendario-assets/dezembro";

export const dynamic = "force-static";

const ARQUIVOS: Record<string, { b64: string; nome: string }> = {
  janeiro: { b64: JANEIRO, nome: "calendario-colorir-2027-janeiro-jubarte.pdf" },
  julho: { b64: JULHO, nome: "calendario-colorir-2027-julho-golfinhos.pdf" },
  dezembro: { b64: DEZEMBRO, nome: "calendario-colorir-2027-dezembro-barco-festa.pdf" },
};

export function generateStaticParams() {
  return Object.keys(ARQUIVOS).map((mes) => ({ mes }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ mes: string }> }) {
  const { mes } = await params;
  const arq = ARQUIVOS[mes];
  if (!arq) return new Response("Mês não encontrado", { status: 404 });
  return new Response(Buffer.from(arq.b64, "base64"), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${arq.nome}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
