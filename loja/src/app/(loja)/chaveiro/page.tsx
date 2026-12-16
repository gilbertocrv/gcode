import type { Metadata } from "next";
import Editor from "./Editor";
export const metadata: Metadata = {
  title: "Chaveiro abridor personalizado · arte grátis · G-Code",
  description: "Monte grátis a arte do seu chaveiro abridor pé de galinha: nome, WhatsApp e Instagram gravados a laser. Kit 50 a R$ 2,40 cada. Você paga só a produção na G-Code.",
};
export default function Chaveiro() {
  return (
    <main className="band" style={{ paddingTop: 18 }}>
      <div className="wrap">
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Montserrat:wght@700;800&family=Pacifico&display=swap" rel="stylesheet" />
        <p className="sobre-t">Brindes G-Code</p>
        <h1 style={{ margin: "4px 0" }}>Chaveiro abridor com arte grátis</h1>
        <p style={{ color: "#475569", maxWidth: 720 }}>
          Escolha a categoria, escreva nome, WhatsApp e Instagram e veja a prévia gravada no chaveiro.
          A arte é grátis e você paga só a produção — o arquivo em alta resolução acompanha o pedido pago.
        </p>
        <Editor />
      </div>
    </main>
  );
}
