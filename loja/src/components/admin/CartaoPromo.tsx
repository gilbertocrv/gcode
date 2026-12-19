"use client";
import { FOTO_MASCOTE } from "@/components/loja/Mascote";

/** Cartão de divulgação do kit cortesia (1080×1350), para baixar e mandar no WhatsApp. */
export default function CartaoPromo({ codigo }: { codigo: string }) {

  async function baixar() {
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 1350;
    const x = c.getContext("2d")!;
    x.fillStyle = "#FBF8F3"; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#0E3A4F"; x.fillRect(0, 0, 1080, 300);
    x.fillStyle = "#F2694B"; x.fillRect(0, 300, 1080, 14);
    x.textAlign = "center";
    x.fillStyle = "#fff"; x.font = "900 92px system-ui, sans-serif";
    x.fillText("KIT CORTESIA", 540, 140);
    x.font = "700 52px system-ui, sans-serif"; x.fillStyle = "#7FD1D4";
    x.fillText("G-Code · Laser e Gráfica", 540, 225);

    x.fillStyle = "#0E3A4F"; x.font = "800 56px system-ui, sans-serif";
    x.fillText("Cardápio · QR Code", 540, 440);
    x.fillText("Porta-copos · Adesivos", 540, 520);
    x.font = "500 40px system-ui, sans-serif"; x.fillStyle = "#444";
    x.fillText("com a sua logo, sem compromisso", 540, 595);

    // código em destaque
    x.fillStyle = "#fff";
    x.beginPath(); x.roundRect(140, 660, 800, 210, 36); x.fill();
    x.strokeStyle = "#F2694B"; x.lineWidth = 6; x.stroke();
    x.fillStyle = "#666"; x.font = "700 36px system-ui, sans-serif";
    x.fillText("SEU CÓDIGO (uso único)", 540, 730);
    x.fillStyle = "#0E3A4F"; x.font = "900 84px ui-monospace, monospace";
    x.fillText(codigo, 540, 830);

    x.fillStyle = "#0E3A4F"; x.font = "800 54px system-ui, sans-serif";
    x.fillText("WhatsApp (73) 98806-2663", 540, 1060);
    x.font = "700 46px system-ui, sans-serif"; x.fillStyle = "#167C81";
    x.fillText("gcodecaravelas.com.br", 540, 1135);
    x.font = "500 38px system-ui, sans-serif"; x.fillStyle = "#666";
    x.fillText("@gcodecaravelas", 540, 1205);

    // mascote figurinha no canto, sem frase
    const img = new Image();
    await new Promise<void>((ok) => { img.onload = () => ok(); img.onerror = () => ok(); img.src = FOTO_MASCOTE; });
    if (img.width) {
      x.save();
      x.beginPath(); x.arc(905, 1175, 130, 0, Math.PI * 2); x.clip();
      x.drawImage(img, 775, 1045, 260, 260);
      x.restore();
      x.beginPath(); x.arc(905, 1175, 130, 0, Math.PI * 2);
      x.strokeStyle = "#F2694B"; x.lineWidth = 10; x.stroke();
    }
    const a = document.createElement("a");
    a.download = `kit-cortesia-${codigo}.png`;
    a.href = c.toDataURL("image/png");
    a.click();
  }

  return (
    <div className="mt-3 rounded-2xl border-2 border-dashed border-[var(--teal)] p-4 text-center">
      <p className="text-sm font-bold tracking-wide">KIT CORTESIA · G-Code · Laser e Gráfica</p>
      <p className="mt-1">Cardápio · QR Code · Porta-copos · Adesivos</p>
      <p className="my-2 text-3xl font-black tracking-wider select-all">{codigo}</p>
      <p className="text-sm">Uso único · WhatsApp (73) 98806-2663 · gcodecaravelas.com.br</p>
      <button type="button" onClick={baixar}
        className="mt-3 min-h-12 rounded-xl bg-[var(--teal)] px-5 font-bold text-white">
        Baixar cartão para WhatsApp
      </button>
    </div>
  );
}
