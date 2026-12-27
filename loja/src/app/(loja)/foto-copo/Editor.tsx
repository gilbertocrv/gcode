"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Recorte from "@/components/loja/Recorte";
import { WHATSAPP } from "@/lib/catalogo";
import { aplicar, limites, novaTela, preparar } from "@/lib/recorte";

type Cor = { id: string; nome: string; rgb: [number, number, number]; claro?: boolean };
const CORES: Cor[] = [
  { id: "branco", nome: "Branco", rgb: [249, 247, 244], claro: true },
  { id: "preto", nome: "Preto", rgb: [44, 45, 48] },
  { id: "azul", nome: "Azul", rgb: [24, 62, 118] },
  { id: "vermelho", nome: "Vermelho", rgb: [158, 26, 34] },
  { id: "verde", nome: "Verde", rgb: [22, 88, 66] },
  { id: "rosa", nome: "Rosa", rgb: [214, 96, 140] },
];
const inp: React.CSSProperties = { width: "100%", padding: "10px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 16 };
const rot: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 800, margin: "14px 0 6px" };
const chip = (a: boolean): React.CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 12px", borderRadius: 999, cursor: "pointer", fontWeight: 800, border: a ? "2px solid #0E3A4F" : "1px solid #cbd5e1", background: a ? "#0E3A4F" : "#fff", color: a ? "#fff" : "#0E3A4F" });

// copo térmico: 9 cm em cima, 7 cm embaixo (medidas da tela, em pontos)
const W = 640, H = 900, CX = 320, MM = 4.55;
const TOPO = 192, BASE = 742, R0 = 204, R1 = 161;
const raio = (y: number) => R0 + ((y - TOPO) / (BASE - TOPO)) * (R1 - R0);
const ALTURA_MM = 108, LARGURA_MAX = 78;

/** Quanto o laser grava em cada ponto (0 a 1). No copo claro grava o escuro da foto; no escuro, o claro. */
function gravacao(foto: HTMLCanvasElement, alfa: Uint8ClampedArray | null, claro: boolean, contraste: number, brilho: number, cortar: number) {
  const q = limites(foto, alfa, cortar / 100), k = Math.min(1, 560 / Math.max(q.w, q.h));
  const c = novaTela(Math.max(1, Math.round(q.w * k)), Math.max(1, Math.round(q.h * k)));
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.imageSmoothingQuality = "high";
  x.drawImage(aplicar(foto, alfa), q.x, q.y, q.w, q.h, 0, 0, c.width, c.height);
  const p = x.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height;
  const v = new Float32Array(n), hist = new Uint32Array(256); let total = 0;
  for (let i = 0; i < n; i++) {
    v[i] = 0.45 * p[i * 4] + 0.45 * p[i * 4 + 1] + 0.1 * p[i * 4 + 2];
    if (p[i * 4 + 3] > 128) { hist[v[i] | 0]++; total++; }
  }
  let lo = 0, hi = 255, s = 0;
  while (lo < 255 && (s += hist[lo]) < total * 0.02) lo++;
  s = 0; while (hi > lo + 1 && (s += hist[hi]) < total * 0.02) hi--;
  const e = new Float32Array(n), cw = c.width, ch = c.height;
  const m = Math.max(4, Math.min(cw, ch) * 0.06);
  for (let i = 0; i < n; i++) {
    let t = Math.max(0, Math.min(1, (v[i] - lo) / (hi - lo)));
    t = Math.pow(t, claro ? 0.86 : 0.95);
    t = Math.max(0, Math.min(1, (t - 0.5) * (1 + contraste / 60) + 0.5 + brilho / 120));
    let a = p[i * 4 + 3] / 255;
    if (!alfa) { // sem recorte: suaviza as bordas da foto
      const px = i % cw, py = (i / cw) | 0;
      a *= Math.min(1, Math.min(px, cw - 1 - px, py, ch - 1 - py) / m);
    } else if (cortar > 0 || q.y + q.h > foto.height - 4) { // pessoa cortada embaixo: some aos poucos
      a *= Math.min(1, (ch - 1 - ((i / cw) | 0)) / (ch * 0.14));
    }
    e[i] = (claro ? 1 - t : t) * a;
  }
  return { e, w: cw, h: ch };
}

function metal(ctx: CanvasRenderingContext2D, y0: number, y1: number, r0: number, r1: number, c0: number, c1: number) {
  const g = ctx.createLinearGradient(CX - r0, 0, CX + r0, 0);
  ([[0, "#77736f"], [0.12, "#c9c5c1"], [0.3, "#8f8a86"], [0.45, "#e9e6e3"], [0.62, "#a39e9a"], [0.82, "#d6d2ce"], [1, "#6d6966"]] as const).forEach(([p, c]) => g.addColorStop(p, c));
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(CX - r0, y0); ctx.quadraticCurveTo(CX, y0 + c0 * 2, CX + r0, y0);
  ctx.lineTo(CX + r1, y1); ctx.quadraticCurveTo(CX, y1 + c1 * 2, CX - r1, y1);
  ctx.closePath(); ctx.fill();
}

export default function Editor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [foto, setFoto] = useState<HTMLCanvasElement | null>(null);
  const [alfa, setAlfa] = useState<Uint8ClampedArray | null>(null);
  const [arquivo, setArquivo] = useState("");
  const [erro, setErro] = useState("");
  const [cor, setCor] = useState<Cor>(CORES[0]);
  const [nome, setNome] = useState("");
  const [tam, setTam] = useState(85);
  const [cortar, setCortar] = useState(0);
  const [alt, setAlt] = useState(50);
  const [contraste, setContraste] = useState(12);
  const [brilho, setBrilho] = useState(0);

  const arte = useMemo(() => foto && gravacao(foto, alfa, !!cor.claro, contraste, brilho, cortar), [foto, alfa, cor, contraste, brilho, cortar]);
  const medida = useMemo(() => {
    if (!arte) return null;
    const maxH = nome.trim() ? ALTURA_MM - 14 : ALTURA_MM;
    const k = Math.min(maxH / arte.h, LARGURA_MAX / arte.w) * (tam / 100);
    return { l: arte.w * k, a: arte.h * k, maxH };
  }, [arte, tam, nome]);

  useEffect(() => {
    const c = canvas.current, ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!c || !ctx) return;
    const fundo = ctx.createLinearGradient(0, 0, 0, H); fundo.addColorStop(0, "#f6f0e6"); fundo.addColorStop(1, "#e4d9c8");
    ctx.fillStyle = fundo; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = "blur(14px)"; ctx.fillStyle = "rgba(40,30,20,.35)"; ctx.beginPath(); ctx.ellipse(CX + 14, 842, 170, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // tampa, aro de cima e aro de baixo
    ctx.fillStyle = "#1d1e20"; ctx.beginPath(); ctx.ellipse(CX, 104, 214, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a3c40"; ctx.beginPath(); ctx.ellipse(CX, 99, 198, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#17181a"; ctx.beginPath(); ctx.roundRect(CX - 62, 62, 124, 54, 12); ctx.fill();
    ctx.fillStyle = "#4a4d52"; ctx.beginPath(); ctx.roundRect(CX - 48, 70, 96, 12, 6); ctx.fill();
    metal(ctx, 110, TOPO + 6, 210, R0, 24, 24);
    metal(ctx, BASE - 4, 830, R1, 153, 22, 20);

    // corpo pintado + gravação enrolada no copo
    const im = ctx.getImageData(0, 0, W, H), d = im.data;
    let texto: Uint8ClampedArray | null = null; const TL = 400, TA = 70;
    if (nome.trim()) {
      const t = novaTela(TL, TA), tx = t.getContext("2d", { willReadFrequently: true })!;
      tx.textAlign = "center"; tx.textBaseline = "middle"; tx.font = "italic 700 44px Georgia,serif"; tx.fillText(nome.trim(), TL / 2, TA / 2, TL - 20);
      texto = tx.getImageData(0, 0, TL, TA).data;
    }
    const meio = (TOPO + BASE) / 2 - (texto ? 7 * MM : 0);
    const folga = medida ? Math.max(0, medida.maxH - medida.a) : 0;
    const cy = meio + ((alt - 50) / 50) * (folga / 2) * MM;
    const ty = medida ? cy + (medida.a / 2 + 7) * MM : (TOPO + BASE) / 2;
    const marca = cor.claro ? [92, 90, 88] : [222, 221, 218];
    for (let y = TOPO; y < BASE + 26; y++) {
      for (let x = CX - R0 - 2; x <= CX + R0 + 2; x++) {
        const r = raio(Math.min(y, BASE)), u = (x - CX) / r;
        if (u <= -1.01 || u >= 1.01) continue;
        const uu = Math.max(-1, Math.min(1, u)), el = Math.sqrt(1 - uu * uu), yb = y - el * 24;
        if (yb < TOPO || yb > BASE) continue;
        const th = Math.asin(uu);
        let luz = 0.8 + 0.2 * Math.cos(th + 0.35) - 0.9 * Math.pow(Math.max(0, Math.abs(uu) - 0.76), 1.4) * 2.2;
        const brilhoLuz = Math.exp(-(((uu + 0.52) / 0.09) ** 2)) * (cor.claro ? 0.03 : 0.09);
        luz *= 1 - 0.14 * Math.exp(-(((yb - TOPO) / 6) ** 2)) - 0.12 * Math.exp(-(((yb - BASE + 16) / 2.5) ** 2));
        let e = 0;
        const mmx = (th * r) / MM;
        if (arte && medida) {
          const fx = (mmx / medida.l + 0.5) * arte.w - 0.5, fy = ((yb - cy) / MM / medida.a + 0.5) * arte.h - 0.5;
          if (fx >= 0 && fy >= 0 && fx < arte.w - 1 && fy < arte.h - 1) {
            const ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy, j = iy * arte.w + ix;
            e = (arte.e[j] * (1 - ax) + arte.e[j + 1] * ax) * (1 - ay) + (arte.e[j + arte.w] * (1 - ax) + arte.e[j + arte.w + 1] * ax) * ay;
          }
        }
        if (texto) {
          const px = Math.round(mmx * 5 + TL / 2), py = Math.round(((yb - ty) / MM) * 5 + TA / 2);
          if (px >= 0 && px < TL && py >= 0 && py < TA) e = Math.max(e, texto[(py * TL + px) * 4 + 3] / 255);
        }
        // granulado leve, como os pontos do laser
        if (e > 0.03 && e < 0.97) { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; e = Math.max(0, Math.min(1, e + (s - Math.floor(s) - 0.5) * 0.16)); }
        e *= 0.94;
        const i = (y * W + x) * 4, borda = Math.min(1, (1.01 - Math.abs(u)) * r * 0.8);
        for (let k = 0; k < 3; k++) {
          const tinta = cor.rgb[k] * luz + 255 * brilhoLuz, aco = marca[k] * (0.72 + 0.32 * luz);
          d[i + k] = d[i + k] * (1 - borda) + (tinta * (1 - e) + aco * e) * borda;
        }
      }
    }
    ctx.putImageData(im, 0, 0);
    if (!arte) {
      ctx.fillStyle = cor.claro ? "#0E3A4F" : "#fff"; ctx.textAlign = "center";
      ctx.font = "800 30px system-ui"; ctx.fillText("Sua foto aqui", CX, 440);
      ctx.font = "600 19px system-ui"; ctx.fillText("Toque em escolher foto", CX, 474);
    }
  }, [arte, medida, cor, nome, alt]);

  function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { setErro(""); setArquivo(f.name); setAlfa(null); setCortar(0); setFoto(preparar(im)); URL.revokeObjectURL(url); };
    im.onerror = () => { setErro("Não consegui abrir essa foto. Tente uma em JPG ou PNG."); URL.revokeObjectURL(url); };
    im.src = url;
  }
  function baixar() {
    canvas.current?.toBlob((b) => {
      if (!b) return;
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "previa-copo-g-code.png"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png");
  }
  const pedido = useMemo(() => {
    const t = ["Olá, G-Code! Montei no site a prévia da minha foto gravada no copo térmico.",
      `Cor do copo: ${cor.nome}`,
      medida ? `Tamanho da gravação: ${(medida.l / 10).toFixed(1).replace(".", ",")} × ${(medida.a / 10).toFixed(1).replace(".", ",")} cm` : null,
      foto ? `Fundo da foto: ${alfa ? "retirado" : "manter"}` : null,
      nome.trim() ? `Texto: ${nome.trim()}` : null,
      "Vou enviar a foto original e a prévia nesta conversa.",
      "Pode confirmar se tem essa cor, o valor e o prazo?"].filter(Boolean).join("\n");
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
  }, [cor, medida, foto, alfa, nome]);

  const ajustes = [["Tamanho da foto", tam, setTam, 40, 100], ["Aproximar (corta embaixo)", cortar, setCortar, 0, 65], ["Posição na altura", alt, setAlt, 0, 100], ["Contraste", contraste, setContraste, -30, 60], ["Clarear ou escurecer", brilho, setBrilho, -40, 40]] as const;

  return <div className="fc" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(300px,100%),1fr))", gap: 24, margin: "18px 0 28px" }}>
    <style>{`.fc-previa{align-self:start;position:sticky;top:16px}.fc-previa canvas{width:100%;max-width:460px}
@media(max-width:699px){.fc-previa{order:-1;top:0;z-index:5;background:#FBF8F3;padding:8px 0}.fc-previa canvas{width:auto;max-width:100%;height:38vh}.fc-previa p{margin:4px 0 0}.fc:has(canvas[aria-label^="Área"]) .fc-previa{position:static}}`}</style>
    <div>
      <label style={{ ...chip(false), display: "block", textAlign: "center", padding: 16, background: "#D9502F", color: "#fff", borderColor: "#D9502F" }}>
        📷 {foto ? "Trocar a foto" : "Escolher foto do celular"}
        <input type="file" accept="image/*" onChange={escolher} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      </label>
      {erro && <p role="alert" style={{ color: "#b91c1c", fontSize: 14 }}>{erro}</p>}
      {arquivo && <p style={{ color: "#475569", fontSize: 13, overflowWrap: "anywhere" }}>Foto: {arquivo}. Ela fica só no seu aparelho; envie a original no WhatsApp ao pedir.</p>}
      {foto && <Recorte foto={foto} alfa={alfa} aoMudar={setAlfa} />}
      <span style={rot}>Cor do copo</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>{CORES.map((c) => <button key={c.id} type="button" aria-pressed={c.id === cor.id} style={chip(c.id === cor.id)} onClick={() => setCor(c)}>
        <span aria-hidden style={{ width: 15, height: 15, borderRadius: 99, background: `rgb(${c.rgb.join(",")})`, border: "1px solid #94a3b8" }} />{c.nome}</button>)}</div>
      <p style={{ color: "#64748b", fontSize: 13, margin: "8px 0 0" }}>{cor.claro ? "No branco a foto sai em cinza prateado, mais suave." : "No copo escuro a foto sai prateada, com mais contraste."} As cores dependem do estoque.</p>
      <label style={rot}>Nome ou frase (opcional)
        <input style={{ ...inp, marginTop: 6, fontWeight: 400 }} value={nome} maxLength={26} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Nossa família · 2026" />
      </label>
      {ajustes.map(([r, v, set, min, max]) => <label key={r} style={rot}>{r}
        <input type="range" min={min} max={max} value={v} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%" }} />
      </label>)}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 14 }}>
        <a href={pedido} target="_blank" rel="noreferrer" style={{ background: "#0E3A4F", color: "#fff", padding: "14px 20px", borderRadius: 12, fontWeight: 900, textDecoration: "none" }}>Pedir este copo no WhatsApp</a>
        {foto && <button type="button" onClick={baixar} style={{ ...chip(false), borderRadius: 12, padding: "13px 16px" }}>Baixar a prévia</button>}
      </div>
      <p style={{ color: "#64748b", fontSize: 13 }}>Rosto bem iluminado e de perto grava melhor. A equipe confere a foto original e mostra a prévia final antes de produzir.</p>
    </div>
    <div className="fc-previa">
      <canvas ref={canvas} width={W} height={H} role="img" aria-label={`Prévia da foto gravada no copo ${cor.nome.toLowerCase()}`} style={{ display: "block", margin: "0 auto", borderRadius: 18 }} />
      <p style={{ color: "#475569", fontSize: 14, textAlign: "center" }}>Copo térmico {cor.nome.toLowerCase()}{medida ? ` · gravação de ${(medida.l / 10).toFixed(1).replace(".", ",")} × ${(medida.a / 10).toFixed(1).replace(".", ",")} cm` : ""} · simulação</p>
    </div>
  </div>;
}
