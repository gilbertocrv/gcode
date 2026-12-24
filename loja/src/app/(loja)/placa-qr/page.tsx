import type { Metadata } from "next";
import Editor from "./Editor";
export const metadata: Metadata = {
  title: "Placa QR de mesa e balcão em MDF · arte grátis · G-Code",
  description: "Monte grátis sua placa QR em MDF 10×15 cm: Pix, Instagram, WhatsApp ou cardápio, com sua logo e cores e prévia ao vivo. R$ 34,90 a unidade, kit com 10 mesas R$ 299,00. Você paga só a produção na G-Code.",
};
export default function PlacaQr() {
  return (
    <main className="band" style={{ paddingTop: 18 }}>
      <div className="wrap">
        <p className="sobre-t">Gráfica G-Code</p>
        <h1 style={{ margin: "4px 0" }}>Placa QR de mesa e balcão, com arte grátis</h1>
        <p style={{ color: "#475569", maxWidth: 720 }}>
          Marque o QR que você quer — Pix, Instagram, WhatsApp ou cardápio —, preencha os dados,
          escolha a cor e veja a prévia na hora. Pode imprimir direto, de graça, ou baixar a arte
          em PNG 10×15 cm. Se quiser a placa pronta em MDF, com arte colorida laminada e corte
          no laser, é R$ 34,90 a unidade ou kit com 10 mesas por R$ 299,00.
        </p>
        <Editor />
      </div>
    </main>
  );
}
