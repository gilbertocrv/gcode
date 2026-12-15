import type { Metadata } from "next";
import Editor from "./Editor";
export const metadata: Metadata = {
  title: "Cartaz avulso grátis · placa de serviços · G-Code",
  description: "Monte grátis o cartaz/placa do seu negócio: nome em destaque, serviços, WhatsApp grande e slogan. Você paga só a produção na G-Code.",
};
export default function Cartaz() {
  return (
    <main className="band" style={{ paddingTop: 18 }}>
      <div className="wrap">
        <p className="sobre-t">Gráfica G-Code</p>
        <h1 style={{ margin: "4px 0" }}>Cartaz avulso com arte grátis</h1>
        <p style={{ color: "#475569", maxWidth: 720 }}>
          A placa colorida do seu negócio: nome gigante, serviços em destaque e WhatsApp bem grande.
          Monte grátis, aprove a prévia e pague só a produção — impressão A4/A3, plastificada ou placa.
        </p>
        <Editor />
      </div>
    </main>
  );
}
