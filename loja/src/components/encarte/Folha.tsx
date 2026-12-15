"use client";

import { useEffect, useRef, useState } from "react";
import { type Dados, type Produto, medidas, nomeCompleto, fotoDoProduto } from "@/lib/encarte";

/** Uma folha do encarte/cartaz em tamanho real (mm). Na tela é reduzida para caber; na impressão sai 1:1. */

type Props = {
  dados: Dados;
  logo?: string;
  fotos?: Record<number, string>;
  /** "cliente": mostra o espaço "foto G-Code" no lugar da foto. "montagem": só mostra a foto se tiver. */
  modo: "cliente" | "montagem";
};

const MM = 96 / 25.4; // px por mm

function Preco({ valor, cor, tam, unidade }: { valor: string; cor: string; tam: number; unidade: string }) {
  const [inteiro, cent = "00"] = (valor || "0,00").replace(".", ",").split(",");
  return (
    <div style={{ color: cor, fontWeight: 900, lineHeight: 0.9, display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      <span style={{ fontSize: `${tam * 0.32}mm`, marginTop: `${tam * 0.12}mm`, marginRight: `${tam * 0.06}mm` }}>R$</span>
      <span style={{ fontSize: `${tam}mm`, letterSpacing: "-0.03em" }}>{inteiro}</span>
      <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginLeft: `${tam * 0.04}mm` }}>
        <span style={{ fontSize: `${tam * 0.46}mm` }}>,{cent.padEnd(2, "0").slice(0, 2)}</span>
        <span style={{ fontSize: `${tam * 0.2}mm`, color: "#334155", fontWeight: 700 }}>/{unidade || "un"}</span>
      </span>
    </div>
  );
}

/** Tamanho de fonte (mm) para o nome caber na largura sem quebrar demais. */
const ajusta = (texto: string, largura: number, max: number, linhas = 2) =>
  Math.max(2.4, Math.min(max, (largura * linhas * 1.45) / Math.max(texto.length, 4)));

function Foto({ src, modo, alt, h }: { src?: string; modo: Props["modo"]; alt: string; h: number }) {
  const [tentativa, setTentativa] = useState(0);
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        key={`${src}-${tentativa}`}
        src={tentativa ? `${src}${src.includes("?") ? "&" : "?"}v=${tentativa}` : src}
        alt={alt}
        loading="eager"
        referrerPolicy="no-referrer"
        onError={() => tentativa < 2 && setTimeout(() => setTentativa(tentativa + 1), 600)}
        style={{ width: "100%", height: `${h}mm`, objectFit: "contain", display: "block" }}
      />
    );
  if (modo === "montagem") return <div style={{ height: `${h * 0.35}mm` }} />;
  return (
    <div style={{ height: `${h}mm`, display: "grid", placeItems: "center", background: "#f1f5f9", borderRadius: "2mm", color: "#94a3b8", fontSize: `${Math.max(2.2, h * 0.12)}mm`, fontWeight: 700, textAlign: "center", lineHeight: 1.2 }}>
      📷<br />foto G-Code
    </div>
  );
}

function Cabeca({ d, logo, w, alto }: { d: Dados; logo?: string; w: number; alto: number }) {
  const t = d.tema;
  return (
    <div style={{ background: t.faixa, color: t.texto, height: `${alto}mm`, flexShrink: 0, padding: `0 ${w * 0.05}mm`, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", overflow: "hidden" }}>
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="Logo" style={{ maxHeight: `${alto * 0.38}mm`, maxWidth: "60%", objectFit: "contain", background: "#fff", borderRadius: "2mm", padding: "1mm" }} />
      ) : (
        <div style={{ fontWeight: 900, fontSize: `${alto * 0.22}mm`, lineHeight: 1.05 }}>{d.loja || "Sua loja"}</div>
      )}
      <div style={{ fontWeight: 900, fontSize: `${ajusta(d.titulo || "Ofertas", w * 0.9, alto * 0.36, 1)}mm`, lineHeight: 1, textTransform: "uppercase", marginTop: "1mm" }}>
        {d.titulo || "Ofertas"}
      </div>
      {d.validade && <div style={{ fontSize: `${alto * 0.09}mm`, marginTop: "1.5mm" }}>{d.validade}</div>}
    </div>
  );
}

function Rodape({ d, w }: { d: Dados; w: number }) {
  return (
    <div style={{ flexShrink: 0, background: d.tema.faixa, color: d.tema.texto, padding: `2.5mm ${w * 0.05}mm`, textAlign: "center", fontWeight: 700, fontSize: `${Math.max(3, w * 0.018)}mm` }}>
      {d.rodape}
    </div>
  );
}

function PaginaEncarte({ d, logo, fotos, modo }: Props & { d: Dados }) {
  const { w, h } = medidas(d.tamanho);
  const itens = d.produtos.map((p, i) => ({ p, i })).filter(({ p }) => p.nome.trim());
  const n = Math.max(itens.length, 1);
  const largo = w > h;
  const cols = largo ? (n <= 2 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5) : n <= 2 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  const cab = h * 0.17;
  const pad = w * 0.035;
  const gap = w * 0.02;
  const cw = (w - pad * 2 - gap * (cols - 1)) / cols;
  const ch = (h - cab - 14 - pad * 2 - gap * (rows - 1)) / rows;
  const fotoH = ch * 0.42;
  return (
    <div style={{ width: `${w}mm`, height: `${h}mm`, background: d.tema.fundo, display: "flex", flexDirection: "column", overflow: "hidden", fontFamily: "Arial, Helvetica, sans-serif", position: "relative" }}>
      <Cabeca d={d} logo={logo} w={w} alto={cab} />
      <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`, gap: `${gap}mm`, padding: `${pad}mm` }}>
        {itens.map(({ p, i }) => (
          <Cartao key={i} p={p} foto={fotos?.[i]} modo={modo} cw={cw} ch={ch} fotoH={fotoH} cor={d.tema.preco} destaque={d.tema.destaque} />
        ))}
      </div>
      <div style={{ position: "absolute", bottom: "2mm", right: "2mm", background: "#0f2a43", color: "#fff", fontWeight: 900, fontSize: "3.2mm", padding: "1mm 2.5mm", borderRadius: "999px", zIndex: 5 }}>G-Code</div>
      <Rodape d={d} w={w} />
    </div>
  );
}

function Cartao({ p, foto, modo, cw, ch, fotoH, cor, destaque }: { p: Produto; foto?: string; modo: Props["modo"]; cw: number; ch: number; fotoH: number; cor: string; destaque: string }) {
  const desconto = (() => {
    const a = Number(p.de.replace(",", ".")), b = Number(p.por.replace(",", "."));
    return a > b && b > 0 ? Math.round((1 - b / a) * 100) : 0;
  })();
  return (
    <div style={{ position: "relative", background: "#fff", borderRadius: "2.5mm", padding: `${cw * 0.06}mm`, textAlign: "center", border: "0.3mm solid #e2e8f0", display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden" }}>
      {desconto >= 5 && (
        <div style={{ position: "absolute", top: "1.5mm", right: "1.5mm", background: destaque, color: "#111", fontWeight: 900, borderRadius: "50%", width: `${cw * 0.22}mm`, height: `${cw * 0.22}mm`, display: "grid", placeItems: "center", fontSize: `${cw * 0.065}mm`, lineHeight: 1 }}>
          -{desconto}%
        </div>
      )}
      <Foto src={foto ?? fotoDoProduto(p.nome)} modo={modo} alt={nomeCompleto(p)} h={fotoH} />
      <div>
        <div style={{ color: "#1e293b", fontWeight: 800, fontSize: `${ajusta(p.nome, cw * 0.88, ch * 0.085)}mm`, lineHeight: 1.1, textTransform: "uppercase" }}>{p.nome}</div>
        <div style={{ fontSize: `${Math.min(ch * 0.055, 4)}mm`, color: "#475569", marginTop: "0.5mm" }}>{[p.marca, p.peso].filter(Boolean).join(" · ")}</div>
      </div>
      <div>
        {p.de && <div style={{ fontSize: `${Math.min(ch * 0.05, 3.6)}mm`, color: "#64748b" }}>de <s>R$ {p.de}</s> por</div>}
        <Preco valor={p.por} cor={cor} tam={Math.min(cw * 0.2, ch * 0.2)} unidade={p.unidade} />
      </div>
    </div>
  );
}

/** Cartaz: 1 produto por folha (estilo placa de oferta de mercado). */
function PaginaCartaz({ d, p, foto, logo, modo }: { d: Dados; p: Produto; foto?: string; logo?: string; modo: Props["modo"] }) {
  const { w, h } = medidas(d.tamanho);
  const faixa = h * 0.16;
  return (
    <div style={{ width: `${w}mm`, height: `${h}mm`, background: d.tema.destaque === "#ffffff" ? d.tema.fundo : d.tema.destaque, display: "flex", flexDirection: "column", overflow: "hidden", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div style={{ background: d.tema.faixa, color: d.tema.texto, height: `${faixa}mm`, display: "grid", placeItems: "center", fontWeight: 900, fontSize: `${faixa * 0.62}mm`, letterSpacing: "0.02em", lineHeight: 1 }}>
        {(d.titulo || "Oferta").toUpperCase()}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: `${h * 0.03}mm ${w * 0.07}mm` }}>
        <div style={{ textAlign: "center", width: "100%" }}>
          <div style={{ color: "#1e293b", fontWeight: 900, fontSize: `${ajusta(p.nome || "Produto", w * 0.86, h * 0.085)}mm`, lineHeight: 1.02, textTransform: "uppercase" }}>{p.nome || "Produto"}</div>
          <div style={{ fontSize: `${h * 0.03}mm`, fontWeight: 700, color: "#334155", marginTop: "2mm" }}>{[p.marca, p.peso].filter(Boolean).join(" · ")}</div>
        </div>
        <div style={{ width: "62%" }}>
          <Foto src={foto ?? fotoDoProduto(p.nome)} modo={modo} alt={nomeCompleto(p)} h={h * 0.28} />
        </div>
        <div style={{ textAlign: "center" }}>
          {p.de && <div style={{ fontSize: `${h * 0.03}mm`, color: "#334155", fontWeight: 700 }}>de <s>R$ {p.de}</s> por</div>}
          <Preco valor={p.por} cor={d.tema.preco} tam={h * 0.17} unidade={p.unidade} />
        </div>
        <div style={{ width: "100%", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "4mm" }}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="Logo" style={{ maxHeight: `${h * 0.07}mm`, maxWidth: "40%", objectFit: "contain" }} />
          ) : (
            <div style={{ fontWeight: 900, fontSize: `${h * 0.028}mm` }}>{d.loja}</div>
          )}
          <div style={{ color: "#1e293b", fontWeight: 800, fontSize: `${h * 0.02}mm`, textAlign: "right", maxWidth: "58%" }}>{d.validade}</div>
        </div>
      </div>
    </div>
  );
}

/** Todas as folhas do pedido, em tamanho real. */
export function Folhas(props: Props) {
  const d = props.dados;
  if (d.tipo === "cartaz")
    return (
      <>
        {d.produtos.map((p, i) => (p.nome.trim() ? <PaginaCartaz key={i} d={d} p={p} foto={props.fotos?.[i]} logo={props.logo} modo={props.modo} /> : null))}
      </>
    );
  return <PaginaEncarte {...props} d={d} />;
}

/** Mostra uma folha em tamanho real reduzida para caber na largura disponível (só na tela). */
export function Escala({ w, h, children }: { w: number; h: number; children: React.ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [esc, setEsc] = useState(0.5);
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setEsc(Math.min(1, el.clientWidth / (w * MM))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={caixa} className="encarte-caixa" style={{ width: "100%", height: h * MM * esc, overflow: "hidden" }}>
      <div className="encarte-folha" style={{ transform: `scale(${esc})`, transformOrigin: "top left", width: `${w}mm`, height: `${h}mm`, boxShadow: "0 10px 30px rgba(0,0,0,.15)" }}>
        {children}
      </div>
    </div>
  );
}
