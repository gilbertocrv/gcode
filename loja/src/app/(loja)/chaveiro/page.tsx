import type { Metadata } from "next";
import Editor from "./Editor";
export const metadata: Metadata = {
  title: "Chaveiro abridor pé de galinha de alumínio personalizado · arte grátis · G-Code",
  description: "Monte grátis a arte do seu chaveiro abridor pé de galinha em alumínio anodizado colorido: nome, WhatsApp e Instagram com gravação prateada a laser. Kit 50 a R$ 2,40 cada. Você paga só a produção na G-Code.",
};
export default function Chaveiro() {
  return (
    <main className="band" style={{ paddingTop: 18 }}>
      <div className="wrap">
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Montserrat:wght@700;800&family=Pacifico&display=swap" rel="stylesheet" />
        <p className="sobre-t">Brindes G-Code</p>
        <h1 style={{ margin: "4px 0" }}>Chaveiro abridor pé de galinha de alumínio, com arte grátis</h1>
        <p style={{ color: "#475569", maxWidth: 720 }}>
          É o chaveiro pé de galinha de alumínio anodizado colorido, com a gravação prateada a laser.
          Escreva nome, WhatsApp e Instagram, escolha a fonte e a cor do alumínio e veja a prévia.
          A arte é grátis e você paga só a produção — o arquivo em alta resolução acompanha o pedido pago.
        </p>
        <Editor />
      </div>
    </main>
  );
}
