import type { Metadata } from "next";
import Editor from "./Editor";
export const metadata: Metadata = {
  title: "Cardápio grátis · monte e pague só a produção · G-Code",
  description: "Monte o cardápio da lanchonete, restaurante, barraca de caipifruta ou adega grátis, com foto automática dos itens. Você paga só a impressão na G-Code.",
};
export default function Cardapio() {
  return (
    <main className="band" style={{ paddingTop: 18 }}>
      <div className="wrap">
        <p className="sobre-t">Gráfica G-Code</p>
        <h1 style={{ margin: "4px 0" }}>Cardápio com arte grátis</h1>
        <p style={{ color: "#475569", maxWidth: 720 }}>
          Cole os itens e preços escritos, escolha o tipo do seu negócio e veja a prévia com foto automática.
          A montagem é grátis: você paga só a impressão, plastificado ou na prancheta.
        </p>
        <Editor />
      </div>
    </main>
  );
}
