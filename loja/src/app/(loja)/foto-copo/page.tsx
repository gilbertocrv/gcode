import type { Metadata } from "next";
import Link from "next/link";
import Editor from "./Editor";
export const metadata: Metadata = {
  title: "Foto gravada no copo térmico · prévia grátis · G-Code",
  description: "Envie uma foto do celular, tire o fundo e veja como ela fica gravada a laser no copo térmico branco, preto ou colorido. Prévia grátis e pedido pelo WhatsApp.",
};
export default function FotoCopo() {
  return <main className="band" style={{ paddingTop: 18 }}><div className="wrap">
    <p className="sobre-t">Personalizados G-Code</p>
    <h1 style={{ margin: "4px 0" }}>Sua foto gravada no copo térmico</h1>
    <p style={{ color: "#475569", maxWidth: 760 }}>Escolha a foto, tire o fundo e veja no copo antes de pedir. A prévia é grátis; a equipe confirma o modelo do copo, o valor e o prazo antes de produzir.</p>
    <Editor />
    <p style={{ color: "#475569", marginBottom: 40 }}>Prefere em madeira? <Link href="/foto-mdf" style={{ color: "#0E3A4F", fontWeight: 800 }}>Veja sua foto gravada em MDF</Link>.</p>
  </div></main>;
}
