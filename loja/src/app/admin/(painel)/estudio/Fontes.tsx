"use client";

import { useMemo, useState, useTransition } from "react";
import opentype from "opentype.js";
import { FONTES, familia, fonte, largura, type Marca, type TipoFonte } from "@/lib/estudio";
import { btn, btn2, campo, cartao, rotulo } from "@/components/admin/ui";
import { salvarMarca } from "./actions";

const FORMAS = [
  { id: "placa", nome: "Placa 20 × 10 cm", w: 200, h: 100, r: 6, circ: false },
  { id: "porta-copo", nome: "Porta-copo Ø 9 cm", w: 90, h: 90, r: 0, circ: true },
  { id: "chaveiro", nome: "Chaveiro 5 × 3 cm", w: 50, h: 30, r: 4, circ: false },
  { id: "quadro", nome: "Quadro 30 × 30 cm", w: 300, h: 300, r: 0, circ: false },
] as const;
type Forma = (typeof FORMAS)[number];

const FUNDOS = [
  { id: "mdf", nome: "MDF cru", cor: "#D9B48A" },
  { id: "branco", nome: "Branco", cor: "#FFFFFF" },
  { id: "preto", nome: "Preto", cor: "#1B1B1B" },
  { id: "cortica", nome: "Cortiça", cor: "#C49A6C" },
];

const cache = new Map<string, Promise<opentype.Font>>();
function carregar(id: string) {
  const f = fonte(id);
  if (!cache.has(f.id)) cache.set(f.id, fetch(`/fonts/${f.arquivo}`).then((r) => r.arrayBuffer()).then((b) => opentype.parse(b)));
  return cache.get(f.id)!;
}

/** Gera o SVG do texto em curvas (mm), centralizado, para o LightBurn. */
async function svgCurvas(o: { linhas: string[]; fonteId: string; larguraMm: number; modo: "gravar" | "cortar"; forma: Forma | null }) {
  const font = await carregar(o.fonteId);
  const tam = 100;
  const passo = tam * 1.25;
  const paths = o.linhas.map((l, i) => font.getPath(l, 0, i * passo, tam));
  const caixas = paths.map((p) => p.getBoundingBox());
  const x1 = Math.min(...caixas.map((b) => b.x1)), x2 = Math.max(...caixas.map((b) => b.x2));
  const y1 = Math.min(...caixas.map((b) => b.y1)), y2 = Math.max(...caixas.map((b) => b.y2));
  const k = o.larguraMm / (x2 - x1 || 1);
  const textoW = o.larguraMm, textoH = (y2 - y1) * k;
  const W = o.forma ? o.forma.w : textoW + 4, H = o.forma ? o.forma.h : textoH + 4;
  const ox = (W - textoW) / 2, oy = (H - textoH) / 2;
  const d = paths
    .map((p, i) => {
      const larg = (caixas[i].x2 - caixas[i].x1) * k;
      const centro = (textoW - larg) / 2 - (caixas[i].x1 - x1) * k; // centraliza cada linha
      return p.commands
        .map((c) => {
          const X = (x: number) => (ox + centro + (x - x1) * k).toFixed(3);
          const Y = (y: number) => (oy + (y - y1) * k).toFixed(3);
          switch (c.type) {
            case "M": return `M${X(c.x)} ${Y(c.y)}`;
            case "L": return `L${X(c.x)} ${Y(c.y)}`;
            case "Q": return `Q${X(c.x1)} ${Y(c.y1)} ${X(c.x)} ${Y(c.y)}`;
            case "C": return `C${X(c.x1)} ${Y(c.y1)} ${X(c.x2)} ${Y(c.y2)} ${X(c.x)} ${Y(c.y)}`;
            default: return "Z";
          }
        })
        .join("");
    })
    .join("");
  const estilo = o.modo === "gravar" ? 'fill="#000000" stroke="none"' : 'fill="none" stroke="#FF0000" stroke-width="0.1"';
  let contorno = "";
  if (o.forma) {
    contorno = o.forma.circ
      ? `<circle cx="${W / 2}" cy="${H / 2}" r="${W / 2}" fill="none" stroke="#FF0000" stroke-width="0.1"/>`
      : `<rect x="0" y="0" width="${W}" height="${H}" rx="${o.forma.r}" fill="none" stroke="#FF0000" stroke-width="0.1"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(2)}mm" height="${H.toFixed(2)}mm" viewBox="0 0 ${W.toFixed(3)} ${H.toFixed(3)}"><path d="${d}" ${estilo}/>${contorno}</svg>`;
}

export default function Fontes({ marca, onMarca, pronto }: { marca: Marca; onMarca: (m: Marca) => void; pronto: number }) {
  const [texto, setTexto] = useState(marca.nome);
  const [linha2, setLinha2] = useState("");
  const [tipo, setTipo] = useState<TipoFonte | "todas">("todas");
  const [comparar, setComparar] = useState<string[]>([marca.fonte_titulo ?? "bebas-neue", marca.fonte_texto ?? "playfair"].filter((v, i, a) => a.indexOf(v) === i));
  const [forma, setForma] = useState<Forma>(FORMAS[0]);
  const [fundo, setFundo] = useState(FUNDOS[0].cor);
  const [corTexto, setCorTexto] = useState(marca.cor1);
  const [larg, setLarg] = useState(160);
  const [modo, setModo] = useState<"gravar" | "cortar">("gravar");
  const [comContorno, setComContorno] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [salvando, start] = useTransition();

  const lista = useMemo(() => FONTES.filter((f) => tipo === "todas" || f.tipo === tipo), [tipo]);
  const linhas = [texto, linha2].map((s) => s.trim()).filter(Boolean);
  const alterna = (id: string) => setComparar((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id].slice(-4)));

  async function baixar(id: string) {
    if (!linhas.length) return;
    const svg = await svgCurvas({ linhas, fonteId: id, larguraMm: Math.min(larg, forma.w * (forma.circ ? 0.72 : 0.9)), modo, forma: comContorno ? forma : null });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = `${(linhas[0] || "texto").replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40)} - ${fonte(id).nome} (${modo}).svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function usarNaMarca(id: string, campoMarca: "fonte_titulo" | "fonte_texto") {
    if (!marca.id) return;
    start(async () => {
      try {
        const m = await salvarMarca({ ...marca, [campoMarca]: id });
        onMarca(m);
        setMsg(`${fonte(id).nome} agora é a fonte de ${campoMarca === "fonte_titulo" ? "título" : "texto"} da marca ${m.nome}.`);
      } catch (e) {
        setMsg("Erro ao salvar: " + (e as Error).message);
      }
    });
  }

  // tamanho do texto na prévia: ocupa a largura útil da peça
  const util = forma.w * (forma.circ ? 0.72 : 0.9);
  const escala = 260 / Math.max(forma.w, forma.h); // px por mm na prévia

  return (
    <div className="flex flex-col gap-5">
      <div className={`${cartao} grid gap-3 md:grid-cols-2`}>
        <label className={rotulo}>
          Texto do cliente
          <input value={texto} onChange={(e) => setTexto(e.target.value)} className={campo} />
        </label>
        <label className={rotulo}>
          Segunda linha (opcional)
          <input value={linha2} onChange={(e) => setLinha2(e.target.value)} className={campo} />
        </label>
        <div className="flex flex-wrap gap-2 md:col-span-2">
          {(["todas", "título", "texto", "manuscrita"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTipo(t)} className={`min-h-10 rounded-full px-3 text-sm border-[1.5px] ${tipo === t ? "bg-[var(--teal)] text-white border-[var(--teal)]" : "border-[var(--line)]"}`}>
              {t === "todas" ? "Todas" : t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
          <span className="ml-auto self-center text-sm text-[var(--soft)]">Toque nas fontes para comparar (até 4)</span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {lista.map((f) => {
          const sel = comparar.includes(f.id);
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => alterna(f.id)}
              className={`text-left rounded-2xl border-2 p-3 bg-[var(--card)] ${sel ? "border-[var(--coral)]" : "border-[var(--line)]"}`}
            >
              <span className="block truncate text-[30px] leading-tight" style={{ fontFamily: familia(f.id) }}>
                {linhas[0] || "Texto"}
              </span>
              <small className="text-[var(--soft)]">
                {f.nome} · {f.tipo}
                {marca.fonte_titulo === f.id && " · título da marca"}
                {marca.fonte_texto === f.id && " · texto da marca"}
              </small>
            </button>
          );
        })}
      </div>

      <div className={`${cartao} flex flex-col gap-4`}>
        <h2 className="text-xl">Prévia na peça (para mostrar ao cliente)</h2>
        <div className="flex flex-wrap gap-3">
          <label className={rotulo}>
            Peça
            <select value={forma.id} onChange={(e) => setForma(FORMAS.find((x) => x.id === e.target.value) ?? FORMAS[0])} className={campo}>
              {FORMAS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.nome}
                </option>
              ))}
            </select>
          </label>
          <label className={rotulo}>
            Material
            <select value={fundo} onChange={(e) => setFundo(e.target.value)} className={campo}>
              {FUNDOS.map((x) => (
                <option key={x.id} value={x.cor}>
                  {x.nome}
                </option>
              ))}
            </select>
          </label>
          <div className={rotulo}>
            Cor do texto
            <div className="flex gap-2">
              {[marca.cor1, marca.cor2, marca.cor3, "#3A2414", "#000000", "#FFFFFF"].map((c) => (
                <button key={c} type="button" onClick={() => setCorTexto(c)} aria-label={c} className={`h-11 w-11 rounded-full border-2 ${corTexto === c ? "border-[var(--coral)]" : "border-[var(--line)]"}`} style={{ background: c }} />
              ))}
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {comparar.map((id) => (
            <div key={`${id}-${pronto}`} className="flex flex-col items-center gap-2">
              <svg viewBox={`0 0 ${forma.w} ${forma.h}`} width={forma.w * escala} height={forma.h * escala} className="max-w-full h-auto">
                {forma.circ ? (
                  <circle cx={forma.w / 2} cy={forma.h / 2} r={forma.w / 2 - 0.5} fill={fundo} stroke="#00000022" />
                ) : (
                  <rect x={0.5} y={0.5} width={forma.w - 1} height={forma.h - 1} rx={forma.r} fill={fundo} stroke="#00000022" />
                )}
                <foreignObject x={(forma.w - util) / 2} y={0} width={util} height={forma.h}>
                  <div
                    style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: familia(id), color: corTexto, lineHeight: 1.1, textAlign: "center" }}
                  >
                    {linhas.map((l, i) => (
                      <span key={i} style={{ fontSize: `${Math.min(forma.h / (linhas.length + 0.7), util / Math.max(0.05, largura(l, id, 1)))}px`, whiteSpace: "nowrap" }}>
                        {l}
                      </span>
                    ))}
                  </div>
                </foreignObject>
              </svg>
              <strong>{fonte(id).nome}</strong>
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className={btn2} disabled={salvando || !marca.id} onClick={() => usarNaMarca(id, "fonte_titulo")}>
                  Usar como título
                </button>
                <button type="button" className={btn2} disabled={salvando || !marca.id} onClick={() => usarNaMarca(id, "fonte_texto")}>
                  Usar como texto
                </button>
                <button type="button" className={btn} onClick={() => baixar(id)}>
                  SVG para o laser
                </button>
              </div>
            </div>
          ))}
          {!comparar.length && <p className="text-[var(--soft)]">Toque em uma ou mais fontes acima.</p>}
        </div>
        {msg && <p className="text-sm text-[var(--teal)]">{msg}</p>}
        <div className="flex flex-wrap items-end gap-3 border-t border-[var(--line)] pt-3">
          <label className={rotulo}>
            Largura do texto (mm)
            <input value={larg} onChange={(e) => setLarg(Math.max(5, Math.min(600, Number(e.target.value) || 0)))} inputMode="numeric" className={`${campo} w-28`} />
          </label>
          <label className={rotulo}>
            No laser
            <select value={modo} onChange={(e) => setModo(e.target.value as "gravar" | "cortar")} className={campo}>
              <option value="gravar">Gravar (letra preenchida, preto)</option>
              <option value="cortar">Cortar as letras (contorno vermelho)</option>
            </select>
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={comContorno} onChange={(e) => setComContorno(e.target.checked)} className="h-5 w-5" />
            Incluir o contorno da peça (corte)
          </label>
          <p className="basis-full text-xs text-[var(--soft)]">
            O SVG já sai com o texto em curvas, em milímetros e centralizado: no LightBurn é só importar. A largura é limitada ao tamanho útil da peça.
          </p>
        </div>
      </div>
    </div>
  );
}
