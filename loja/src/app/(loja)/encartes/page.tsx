import type { Metadata } from "next";
import Editor from "./Editor";

export const metadata: Metadata = {
  title: "Monte seu encarte de ofertas grátis · impressão na G-Code",
  description:
    "Monte grátis o jornal de ofertas da sua loja: escolha o tema, coloque logo, produtos e preços, veja a prévia e peça a impressão na G-Code.",
};

export default function Encartes() {
  return (
    <main className="band" style={{ paddingTop: 18 }}>
      <div className="wrap">
        <p className="sobre-t">Encarte de ofertas · montagem grátis</p>
        <h1 style={{ margin: "6px 0" }}>Monte o jornal de ofertas da sua loja</h1>
        <p style={{ maxWidth: 720 }}>
          Escolha o tema e escreva só o produto, a marca, o peso e o preço — as fotos dos produtos a G-Code coloca,
          em alta qualidade. Veja a prévia na hora, sem pagar nada pela montagem. Você só paga se quiser imprimir com a G-Code. O arquivo final em alta resolução acompanha o
          pedido de impressão.
        </p>
        <Editor />
      </div>
    </main>
  );
}
