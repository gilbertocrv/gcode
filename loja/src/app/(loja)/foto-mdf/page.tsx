import type { Metadata } from "next";
import Link from "next/link";
import Editor from "./Editor";
export const metadata: Metadata = {
  title: "Foto gravada em MDF personalizada · prévia grátis · G-Code",
  description: "Envie uma foto do celular e veja a prévia em escala de cinza para gravação a laser em MDF: placa retangular, coração ou chaveiro redondo, com nome. Peça pelo WhatsApp.",
};
export default function FotoMdf() {
  return <main className="band" style={{paddingTop:18}}><div className="wrap">
    <p className="sobre-t">Personalizados G-Code</p>
    <h1 style={{margin:"4px 0"}}>Sua foto gravada em MDF, com prévia grátis</h1>
    <p style={{color:"#475569",maxWidth:760}}>Escolha uma foto do pet, do casal ou de quem você ama, veja como ela fica preparada para o laser e peça pelo WhatsApp. A prévia é grátis; a equipe confirma tamanho, prazo e valor antes de produzir.</p>
    <Editor />
    <p style={{color:"#475569",marginBottom:40}}>Prefere no copo? <Link href="/foto-copo" style={{color:"#0E3A4F",fontWeight:800}}>Veja sua foto no copo térmico</Link>.</p>
  </div></main>;
}
