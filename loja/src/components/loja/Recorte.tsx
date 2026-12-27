"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { mascaraCheia, tirarFundo } from "@/lib/recorte";

const bt = (ativo: boolean): React.CSSProperties => ({ padding: "9px 12px", borderRadius: 999, cursor: "pointer", fontWeight: 800, border: ativo ? "2px solid #0E3A4F" : "1px solid #cbd5e1", background: ativo ? "#0E3A4F" : "#fff", color: ativo ? "#fff" : "#0E3A4F" });

/** Botão "Tirar o fundo" + pincel de apagar/restaurar. A foto não sai do aparelho. */
export default function Recorte({ foto, alfa, aoMudar }: {
  foto: HTMLCanvasElement;
  alfa: Uint8ClampedArray | null;
  aoMudar: (a: Uint8ClampedArray | null) => void;
}) {
  const tela = useRef<HTMLCanvasElement>(null);
  const trabalho = useRef<Uint8ClampedArray | null>(null);
  const ultimo = useRef<{ x: number; y: number } | null>(null);
  const historico = useRef<Uint8ClampedArray[]>([]);
  const [estado, setEstado] = useState<"" | "indo" | "erro">("");
  const [aviso, setAviso] = useState("");
  const [retocar, setRetocar] = useState(false);
  const [modo, setModo] = useState<"apagar" | "voltar">("apagar");
  const [pincel, setPincel] = useState(40);
  const [desfazer, setDesfazer] = useState(0);
  const fotoAtual = useRef(foto);
  fotoAtual.current = foto;

  const pintar = useCallback(() => {
    const c = tela.current, a = trabalho.current;
    if (!c || !a) return;
    const x = c.getContext("2d", { willReadFrequently: true })!;
    x.drawImage(foto, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < a.length; i++) {
      const k = 1 - a[i] / 255;
      if (k <= 0) continue;
      // fundo retirado aparece em xadrez claro, com a foto bem fraquinha atrás
      const xx = i % c.width, yy = (i / c.width) | 0, q = ((xx >> 4) + (yy >> 4)) & 1 ? 236 : 252;
      for (let j = 0; j < 3; j++) p[i * 4 + j] = p[i * 4 + j] * (1 - k * 0.8) + q * k * 0.8;
    }
    x.putImageData(d, 0, 0);
  }, [foto]);

  useEffect(() => { setRetocar(false); setEstado(""); setAviso(""); historico.current = []; setDesfazer(0); }, [foto]);
  useEffect(() => { trabalho.current = alfa ? new Uint8ClampedArray(alfa) : null; if (retocar) pintar(); }, [alfa, retocar, pintar]);

  async function tirar() {
    setEstado("indo"); setAviso("");
    const desta = foto;
    try {
      const a = await tirarFundo(desta);
      if (fotoAtual.current !== desta) return; // trocou a foto no meio
      historico.current = []; setDesfazer(0);
      aoMudar(a); setEstado("");
    } catch (e) {
      if (fotoAtual.current !== desta) return;
      setEstado("erro");
      setAviso(e instanceof Error && e.message.startsWith("Não achei")
        ? "Não achei uma pessoa nesta foto. Para pet ou objeto, use o recorte à mão."
        : "Não consegui tirar o fundo neste aparelho. Use o recorte à mão, ou mande a foto que a gente recorta para você.");
    }
  }
  function aMao() { aoMudar(mascaraCheia(foto)); setEstado(""); setAviso(""); setModo("apagar"); setRetocar(true); }

  function ponto(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = e.currentTarget, b = c.getBoundingClientRect(), k = c.width / b.width;
    return { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k, r: (pincel / 2) * k };
  }
  function risco(e: React.PointerEvent<HTMLCanvasElement>) {
    const a = trabalho.current; if (!a) return;
    const { x, y, r } = ponto(e), de = ultimo.current ?? { x, y }, w = foto.width, h = foto.height;
    const passos = Math.max(1, Math.ceil(Math.hypot(x - de.x, y - de.y) / (r / 3)));
    for (let s = 0; s <= passos; s++) {
      const cx = de.x + ((x - de.x) * s) / passos, cy = de.y + ((y - de.y) * s) / passos;
      for (let yy = Math.max(0, Math.floor(cy - r)); yy < Math.min(h, cy + r); yy++)
        for (let xx = Math.max(0, Math.floor(cx - r)); xx < Math.min(w, cx + r); xx++) {
          const f = Math.min(1, (r - Math.hypot(xx - cx, yy - cy)) / Math.max(1.5, r * 0.18));
          if (f <= 0) continue;
          const i = yy * w + xx;
          a[i] = modo === "apagar" ? Math.min(a[i], 255 * (1 - f)) : Math.max(a[i], 255 * f);
        }
    }
    ultimo.current = { x, y };
    pintar();
  }
  function comecar(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault(); if (!trabalho.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    historico.current = [...historico.current.slice(-9), new Uint8ClampedArray(trabalho.current)];
    setDesfazer(historico.current.length);
    ultimo.current = null; risco(e);
  }
  function terminar() {
    if (!ultimo.current || !trabalho.current) return;
    ultimo.current = null; aoMudar(new Uint8ClampedArray(trabalho.current));
  }
  function voltar() {
    const a = historico.current.pop(); setDesfazer(historico.current.length);
    if (a) aoMudar(a);
  }

  return <div style={{ marginTop: 14, padding: 12, border: "1px solid #cbd5e1", borderRadius: 14, background: "#fff" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
      {!alfa && <button type="button" onClick={tirar} disabled={estado === "indo"} style={{ ...bt(true), opacity: estado === "indo" ? 0.7 : 1 }}>
        {estado === "indo" ? "Tirando o fundo…" : "✂️ Tirar o fundo"}
      </button>}
      {!alfa && <button type="button" onClick={aMao} disabled={estado === "indo"} style={bt(false)}>Recortar à mão</button>}
      {alfa && <button type="button" onClick={() => setRetocar(!retocar)} style={bt(retocar)}>{retocar ? "Fechar o retoque" : "🖌️ Retocar o recorte"}</button>}
      {alfa && <button type="button" onClick={() => { historico.current = []; setDesfazer(0); setRetocar(false); aoMudar(null); }} style={bt(false)}>Voltar o fundo</button>}
    </div>
    <p role="status" style={{ color: estado === "erro" ? "#b91c1c" : "#475569", fontSize: 13, margin: "8px 0 0" }}>
      {aviso || (estado === "indo" ? "Na primeira vez demora um pouco mais, porque baixa a ferramenta (uns 6 MB)."
        : alfa ? "Sobrou fundo ou cortou alguém? Use o retoque." : "Funciona com pessoas. A foto não sai do seu aparelho.")}
    </p>
    {alfa && retocar && <div style={{ marginTop: 10 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center" }}>
        <button type="button" onClick={() => setModo("apagar")} aria-pressed={modo === "apagar"} style={bt(modo === "apagar")}>Apagar fundo</button>
        <button type="button" onClick={() => setModo("voltar")} aria-pressed={modo === "voltar"} style={bt(modo === "voltar")}>Trazer de volta</button>
        <button type="button" onClick={voltar} disabled={!desfazer} style={{ ...bt(false), opacity: desfazer ? 1 : 0.45 }}>Desfazer</button>
      </div>
      <label style={{ display: "block", fontSize: 13, fontWeight: 800, margin: "10px 0 6px" }}>Tamanho do pincel
        <input type="range" min={8} max={110} value={pincel} onChange={(e) => setPincel(Number(e.target.value))} style={{ width: "100%" }} />
      </label>
      <canvas ref={tela} width={foto.width} height={foto.height} aria-label="Área de retoque: passe o dedo para apagar ou trazer de volta"
        onPointerDown={comecar} onPointerMove={(e) => { if (ultimo.current) risco(e); }} onPointerUp={terminar} onPointerCancel={terminar}
        style={{ display: "block", maxWidth: "100%", maxHeight: "65vh", margin: "0 auto", borderRadius: 10, touchAction: "none", cursor: "crosshair", border: "1px solid #e2e8f0" }} />
    </div>}
  </div>;
}
