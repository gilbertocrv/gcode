import { notFound } from "next/navigation";
import { clientePorToken } from "@/lib/kit";
import Formulario from "./Formulario";

export const dynamic = "force-dynamic";
export const metadata = { title: "Seu kit cortesia · G-Code", robots: { index: false } };

export default async function PaginaCliente({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await clientePorToken(token);
  if (!c) notFound();
  const k = c.kit;
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <h1 className="text-3xl font-bold">Seu kit cortesia</h1>
      <p className="mb-5 mt-1">
        Cardápio, QR Code, porta-copos e adesivos com a sua logo, sem compromisso.
        Preenche no seu ritmo, salva e volta neste link quando quiser. A G-Code mostra a
        prévia para você aprovar antes de produzir.
      </p>
      <Formulario token={token} inicial={{
        nome: c.nome ?? "", whatsapp: c.whatsapp ?? "", instagram: c.instagram ?? "",
        pix: k.pix ?? "", cor: k.cor ?? "", cardapio: k.cardapio, tipoNegocio: k.tipoNegocio, pets: k.pets, querLogo: k.querLogo,
        logoDescricao: k.logoDescricao ?? "", status: k.status,
        previaTexto: k.previaTexto, previaUrl: k.previaUrl, fotosSalvas: k.fotos.length,
        promoUsado: !!k.promo?.usadoEm, temPromo: !!k.promo,
      }} />
    </main>
  );
}
