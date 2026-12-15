"use client";

import { useEffect, useRef, useState } from "react";
import { type Dados, type Produto, type Tema, medidas, nomeCompleto, fotoDoProduto } from "@/lib/encarte";

/** Uma folha do encarte/cartaz em tamanho real (mm). Na tela é reduzida para caber; na impressão sai 1:1. */

type Props = {
  dados: Dados;
  logo?: string;
  fotos?: Record<number, string>;
  /** "cliente": mostra o espaço "foto G-Code" no lugar da foto. "montagem": só mostra a foto se tiver. */
  modo: "cliente" | "montagem";
};

const MM = 96 / 25.4; // px por mm

function Preco({ valor, cor, tam, unidade, sub = "#334155" }: { valor: string; cor: string; tam: number; unidade: string; sub?: string }) {
  const [inteiro, cent = "00"] = (valor || "0,00").replace(".", ",").split(",");
  return (
    <div style={{ color: cor, fontWeight: 900, lineHeight: 0.9, display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      <span style={{ fontSize: `${tam * 0.32}mm`, marginTop: `${tam * 0.12}mm`, marginRight: `${tam * 0.06}mm` }}>R$</span>
      <span style={{ fontSize: `${tam}mm`, letterSpacing: "-0.03em" }}>{inteiro}</span>
      <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginLeft: `${tam * 0.04}mm` }}>
        <span style={{ fontSize: `${tam * 0.46}mm` }}>,{cent.padEnd(2, "0").slice(0, 2)}</span>
        <span style={{ fontSize: `${tam * 0.2}mm`, color: sub, fontWeight: 700 }}>/{unidade || "un"}</span>
      </span>
    </div>
  );
}

/** Tamanho de fonte (mm) para o nome caber na largura sem quebrar demais. */
const ajusta = (texto: string, largura: number, max: number, linhas = 2) => {
  const palavra = Math.max(4, ...texto.split(/\s+/).map((x) => x.length));
  return Math.max(2.4, Math.min(max, (largura * linhas * 1.45) / Math.max(texto.length, 4), (largura * 1.6) / palavra));
};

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

/** Estrela de 16 pontas (selo "explosão") como clip-path. */
const ESTRELA = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 32; i++) {
    const r = i % 2 ? 40 : 50;
    const a = (Math.PI * 2 * i) / 32 - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`);
  }
  return `polygon(${pts.join(",")})`;
})();

const IMPRIME = { WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" } as const;

/** Fundo da folha de cada estilo (tudo em CSS: sai igual na tela e na impressão). */
function fundoFolha(t: Tema): React.CSSProperties {
  switch (t.estilo) {
    case "explosao":
      return { background: `repeating-conic-gradient(from 0deg at 50% 0%, #ffe14d 0deg 6deg, ${t.fundo} 6deg 12deg)` };
    case "feira":
      return { background: `repeating-linear-gradient(45deg, ${t.fundo} 0 6mm, #eaf4d6 6mm 12mm)` };
    case "black":
      return { background: "#111" };
    case "natal":
      return { background: `radial-gradient(circle, rgba(242,193,78,.35) 0.6mm, transparent 0.8mm) 0 0 / 9mm 9mm, ${t.fundo}` };
    case "azul":
      return { background: `linear-gradient(180deg, #cfe2ff 0%, ${t.fundo} 40%)` };
    default:
      return { background: t.fundo };
  }
}

function Titulo({ d, w, alto }: { d: Dados; w: number; alto: number }) {
  const t = d.tema;
  const texto = d.titulo || "Ofertas";
  const tam = ajusta(texto, w * 0.9, alto * 0.42, 1);
  const base: React.CSSProperties = { fontWeight: 900, fontSize: `${tam}mm`, lineHeight: 1, textTransform: "uppercase", marginTop: "1mm" };
  const forte = (cor: string, borda: string, sombra: string): React.CSSProperties => ({
    ...base, color: cor, WebkitTextStroke: `${tam * 0.06}mm ${borda}`, paintOrder: "stroke fill",
    textShadow: `${tam * 0.05}mm ${tam * 0.07}mm 0 ${sombra}`, letterSpacing: "-0.01em",
  });
  switch (t.estilo) {
    case "explosao":
      return <div style={{ ...forte("#ffe14d", "#7a0b0b", "#5a0606"), transform: "rotate(-3deg)", fontStyle: "italic" }}>{texto}</div>;
    case "feira":
      return <div style={{ ...forte("#ffe14d", "#0f4a1d", "#0b3615"), fontStyle: "italic" }}>{texto}</div>;
    case "black":
      return <div style={{ ...base, color: "#ffd400", letterSpacing: "0.02em" }}>{texto}</div>;
    case "natal":
      return <div style={{ ...forte("#ffffff", "#5c0a0f", "#3d0609"), color: "#fff" }}>{texto}</div>;
    case "azul":
      return <div style={{ ...forte("#ffffff", "#062f6e", "#c4161c") }}>{texto}</div>;
    case "clean":
      return <div style={{ ...base, color: t.faixa }}>{texto}</div>;
    default:
      return <div style={{ ...base, color: t.texto }}>{texto}</div>;
  }
}

function Cabeca({ d, logo, w, alto }: { d: Dados; logo?: string; w: number; alto: number }) {
  const t = d.tema;
  const e = t.estilo ?? "classico";
  const fundo: React.CSSProperties =
    e === "explosao" ? { background: `repeating-conic-gradient(from 0deg at 50% 60%, ${t.faixa} 0deg 7deg, #b51616 7deg 14deg)` }
    : e === "feira" ? { background: `repeating-linear-gradient(90deg, ${t.faixa} 0 10mm, #ffffff 10mm 20mm) top / 100% ${alto * 0.18}mm no-repeat, linear-gradient(180deg, #2e9445, ${t.faixa})` }
    : e === "black" ? { background: `repeating-linear-gradient(-45deg, #ffd400 0 4mm, #111 4mm 8mm) bottom / 100% ${alto * 0.1}mm no-repeat, #000` }
    : e === "natal" ? { background: `linear-gradient(180deg, ${t.faixa}, #6e0b11)`, borderBottom: `${alto * 0.06}mm solid #1d6b34` }
    : e === "azul" ? { background: `linear-gradient(135deg, #1565d8, ${t.faixa})`, borderBottom: `${alto * 0.05}mm solid #ffd400` }
    : e === "clean" ? { background: "#fff", borderBottom: `${alto * 0.03}mm solid ${t.faixa}` }
    : { background: t.faixa };
  const corLoja = e === "clean" ? "#1e293b" : e === "black" ? "#fff" : t.estilo ? "#fff" : t.texto;
  return (
    <div style={{ ...fundo, color: t.texto, height: `${alto}mm`, flexShrink: 0, padding: `${e === "feira" ? alto * 0.16 : 0}mm ${w * 0.05}mm 0`, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", overflow: "hidden" }}>
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="Logo" style={{ maxHeight: `${alto * 0.34}mm`, maxWidth: "60%", objectFit: "contain", background: "#fff", borderRadius: "2mm", padding: "1mm" }} />
      ) : (
        <div style={{ fontWeight: 900, fontSize: `${alto * 0.16}mm`, lineHeight: 1.05, color: corLoja, ...(e === "explosao" || e === "azul" ? { background: "rgba(0,0,0,.25)", padding: "0.6mm 3mm", borderRadius: "999px" } : {}) }}>{d.loja || "Sua loja"}</div>
      )}
      <Titulo d={d} w={w} alto={alto} />
      {d.validade && (
        <div style={{ fontSize: `${alto * 0.085}mm`, marginTop: "1.8mm", fontWeight: 800, color: e === "clean" ? "#fff" : e === "black" ? "#111" : "#111", background: e === "clean" ? t.faixa : t.destaque === "#ffffff" ? "#fff" : t.destaque, padding: "0.5mm 3mm", borderRadius: "999px" }}>
          {d.validade}
        </div>
      )}
    </div>
  );
}

function Rodape({ d, w }: { d: Dados; w: number }) {
  const t = d.tema;
  const fundo = t.estilo === "black" ? "#ffd400" : t.estilo === "natal" ? "#1d6b34" : t.faixa;
  const cor = t.estilo === "black" ? "#111" : t.estilo === "clean" ? "#fff" : t.estilo ? "#fff" : t.texto;
  return (
    <div style={{ flexShrink: 0, background: fundo, color: cor, padding: `2.5mm ${w * 0.05}mm`, textAlign: "center", fontWeight: 700, fontSize: `${Math.max(3, w * 0.018)}mm` }}>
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
  const cab = h * (d.tema.estilo && d.tema.estilo !== "clean" ? 0.2 : 0.17);
  const pad = w * 0.035;
  const gap = w * 0.02;
  const cw = (w - pad * 2 - gap * (cols - 1)) / cols;
  const ch = (h - cab - 14 - pad * 2 - gap * (rows - 1)) / rows;
  const fotoH = ch * 0.42;
  return (
    <div style={{ width: `${w}mm`, height: `${h}mm`, ...fundoFolha(d.tema), ...IMPRIME, display: "flex", flexDirection: "column", overflow: "hidden", fontFamily: "Arial, Helvetica, sans-serif", position: "relative" }}>
      <Cabeca d={d} logo={logo} w={w} alto={cab} />
      <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`, gap: `${gap}mm`, padding: `${pad}mm` }}>
        {itens.map(({ p, i }) => (
          <Cartao key={i} p={p} foto={fotos?.[i]} modo={modo} cw={cw} ch={ch} fotoH={fotoH} t={d.tema} />
        ))}
      </div>
      <div style={{ position: "absolute", bottom: "2mm", right: "2mm", background: "#0f2a43", color: "#fff", fontWeight: 900, fontSize: "3.2mm", padding: "1mm 2.5mm", borderRadius: "999px", zIndex: 5 }}>G-Code</div>
      <Rodape d={d} w={w} />
    </div>
  );
}

/** Selo de preço de cada estilo. */
function SeloPreco({ p, t, cw, ch }: { p: Produto; t: Tema; cw: number; ch: number }) {
  const tam = t.estilo && t.estilo !== "clean" ? Math.min(cw * 0.27, ch * 0.24) : Math.min(cw * 0.2, ch * 0.2);
  const de = p.de && <div style={{ fontSize: `${Math.min(ch * 0.05, 3.6)}mm`, color: t.estilo === "natal" || t.estilo === "azul" ? "#fff" : "#475569", fontWeight: 700 }}>de <s>R$ {p.de}</s> por</div>;
  switch (t.estilo) {
    case "explosao":
      return (
        <div style={{ position: "relative", margin: `0 -${cw * 0.04}mm -${cw * 0.04}mm`, padding: `${tam * 0.32}mm ${tam * 0.2}mm`, ...IMPRIME }}>
          <div style={{ position: "absolute", inset: 0, background: "#ffd400", clipPath: ESTRELA }} />
          <div style={{ position: "relative" }}>{de}<Preco valor={p.por} cor={t.preco} tam={tam * 0.92} unidade={p.unidade} /></div>
        </div>
      );
    case "feira":
      return (
        <div style={{ background: "#ffe14d", border: `0.6mm solid ${t.faixa}`, borderRadius: "2mm", padding: "0.8mm 1mm", transform: "rotate(-2deg)", ...IMPRIME }}>
          {de}<Preco valor={p.por} cor={t.preco} tam={tam * 0.9} unidade={p.unidade} />
        </div>
      );
    case "black":
      return (
        <div style={{ background: "#ffd400", margin: `0 -${cw * 0.06}mm -${cw * 0.06}mm`, padding: "1mm", ...IMPRIME }}>
          {de}<Preco valor={p.por} cor="#111" tam={tam * 0.9} unidade={p.unidade} sub="#111" />
        </div>
      );
    case "natal":
      return (
        <div style={{ background: "#c4161c", border: "0.6mm solid #f2c14e", borderRadius: "3mm", padding: "1mm", ...IMPRIME }}>
          {de}<Preco valor={p.por} cor="#fff" tam={tam * 0.9} unidade={p.unidade} sub="#ffe9b0" />
        </div>
      );
    case "azul":
      return (
        <div style={{ background: "#d61f1f", margin: `0 -${cw * 0.06}mm`, padding: "1mm", clipPath: "polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%)", ...IMPRIME }}>
          {de}<Preco valor={p.por} cor="#fff" tam={tam * 0.9} unidade={p.unidade} sub="#ffe14d" />
        </div>
      );
    default:
      return <div>{de}<Preco valor={p.por} cor={t.preco} tam={tam} unidade={p.unidade} /></div>;
  }
}

function Cartao({ p, foto, modo, cw, ch, fotoH, t }: { p: Produto; foto?: string; modo: Props["modo"]; cw: number; ch: number; fotoH: number; t: Tema }) {
  const desconto = (() => {
    const a = Number(p.de.replace(",", ".")), b = Number(p.por.replace(",", "."));
    return a > b && b > 0 ? Math.round((1 - b / a) * 100) : 0;
  })();
  const borda =
    t.estilo === "black" ? "0.6mm solid #ffd400"
    : t.estilo === "natal" ? "0.6mm solid #f2c14e"
    : t.estilo === "feira" ? `0.5mm solid ${t.faixa}`
    : t.estilo === "clean" ? "0.3mm solid #f1f5f9"
    : "0.3mm solid #e2e8f0";
  const selo = t.estilo === "black" ? { bg: "#d61f1f", cor: "#fff" } : t.estilo === "natal" ? { bg: "#1d6b34", cor: "#fff" } : t.estilo === "clean" ? { bg: t.faixa, cor: "#fff" } : { bg: t.destaque === "#ffffff" ? "#ffd400" : t.destaque, cor: "#111" };
  return (
    <div style={{ position: "relative", background: "#fff", borderRadius: "2.5mm", padding: `${cw * 0.06}mm`, textAlign: "center", border: borda, display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden", boxShadow: t.estilo === "clean" ? "0 0.6mm 2mm rgba(0,0,0,.08)" : undefined }}>
      {desconto >= 5 && (
        <div style={{ position: "absolute", top: "1.5mm", right: "1.5mm", background: selo.bg, color: selo.cor, fontWeight: 900, borderRadius: "50%", width: `${cw * 0.22}mm`, height: `${cw * 0.22}mm`, display: "grid", placeItems: "center", fontSize: `${cw * 0.065}mm`, lineHeight: 1, zIndex: 2, ...IMPRIME }}>
          -{desconto}%
        </div>
      )}
      <Foto src={foto ?? fotoDoProduto(p.nome)} modo={modo} alt={nomeCompleto(p)} h={fotoH} />
      <div>
        <div style={{ color: "#1e293b", fontWeight: 800, fontSize: `${ajusta(p.nome, cw * 0.88, ch * 0.085)}mm`, lineHeight: 1.1, textTransform: "uppercase" }}>{p.nome}</div>
        <div style={{ fontSize: `${Math.min(ch * 0.055, 4)}mm`, color: "#475569", marginTop: "0.5mm" }}>{[p.marca, p.peso].filter(Boolean).join(" · ")}</div>
      </div>
      <SeloPreco p={p} t={t} cw={cw} ch={ch} />
    </div>
  );
}

/** Cartaz: 1 produto por folha (estilo placa de oferta de mercado). */
function PaginaCartaz({ d, p, foto, logo, modo }: { d: Dados; p: Produto; foto?: string; logo?: string; modo: Props["modo"] }) {
  const { w, h } = medidas(d.tamanho);
  const faixa = h * 0.16;
  return (
    <div style={{ width: `${w}mm`, height: `${h}mm`, background: d.tema.destaque === "#ffffff" ? d.tema.fundo : d.tema.destaque, display: "flex", flexDirection: "column", overflow: "hidden", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div style={{ background: d.tema.faixa, color: d.tema.texto, minHeight: `${faixa}mm`, display: "grid", placeItems: "center", fontWeight: 900, fontSize: `${ajusta(d.titulo || "Oferta", w * 0.92, faixa * 0.62, 2)}mm`, letterSpacing: "0.02em", lineHeight: 1.02, textAlign: "center", padding: "2mm 4mm", boxSizing: "border-box" }}>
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
          <Preco valor={p.por} cor={d.tema.preco === (d.tema.destaque === "#ffffff" ? d.tema.fundo : d.tema.destaque) ? "#b91c1c" : d.tema.preco} tam={h * 0.17} unidade={p.unidade} />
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
