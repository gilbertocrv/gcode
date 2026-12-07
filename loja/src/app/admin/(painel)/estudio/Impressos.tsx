"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { familia, foneBonito, largura, linkWhats, type Marca } from "@/lib/estudio";
import { btn, campo, cartao, rotulo } from "@/components/admin/ui";

/* ---------- encaixa o tamanho do texto na largura disponível ---------- */
function cabe(t: string, f: string | null | undefined, max: number, maxW: number) {
  let s = max;
  while (s > 0.8 && largura(t, f, s) > maxW) s -= 0.1;
  return Math.round(s * 10) / 10;
}

function mistura(hex: string, com: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = p(hex), b = p(com);
  return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
const claro = (hex: string) => mistura(hex, "#ffffff", 0.62);

type V = Record<string, string>;
type Cel = { v: V; m: Marca; qr: string | null };

function T(p: { x: number; y: number; t?: string; f?: string | null; s: number; w: number; c: string; a?: "start" | "middle" | "end"; peso?: number }) {
  if (!p.t) return null;
  const s = cabe(p.t, p.f, p.s, p.w);
  return (
    <text x={p.x} y={p.y} fontFamily={familia(p.f)} fontSize={s} fill={p.c} textAnchor={p.a ?? "start"} fontWeight={p.peso ?? 400}>
      {p.t}
    </text>
  );
}
function Logo({ m, x, y, w, h }: { m: Marca; x: number; y: number; w: number; h: number }) {
  if (!m.logo_url) return <T x={x + w / 2} y={y + h / 2 + 2} t={m.nome} f={m.fonte_titulo} s={h / 3} w={w} c={m.cor1} a="middle" />;
  return <image href={m.logo_url} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet" />;
}
function QR({ qr, x, y, s }: { qr: string | null; x: number; y: number; s: number }) {
  if (!qr) return null;
  return (
    <>
      <rect x={x - 0.8} y={y - 0.8} width={s + 1.6} height={s + 1.6} fill="#fff" />
      <image href={qr} x={x} y={y} width={s} height={s} />
    </>
  );
}

/* ---------- modelos ---------- */
type Campo = { k: string; nome: string };
type Modelo = {
  id: string;
  nome: string;
  desc: string;
  w: number;
  h: number;
  cols: number;
  rows: number;
  papel: string;
  campos: Campo[];
  padrao: (m: Marca) => V;
  fundo: (m: Marca) => string;
  cel: (c: Cel) => React.ReactNode;
};

const obrigado = (m: Marca): V => {
  const w = linkWhats(m.whatsapp);
  const qr = w || (m.site ? `https://${m.site}` : "");
  return {
    titulo: "Obrigado!",
    qrL1: w ? "Chame no" : qr ? "Visite nosso" : "",
    qrL2: w ? "WhatsApp →" : qr ? "site →" : "",
    rodape: m.instagram ?? m.site ?? "",
    qr,
  };
};
const CAMPOS_QR: Campo[] = [
  { k: "qrL1", nome: "Texto do QR (linha 1)" },
  { k: "qrL2", nome: "Texto do QR (linha 2)" },
  { k: "rodape", nome: "Rodapé (Instagram ou site)" },
  { k: "qr", nome: "Link do QR (vazio = sem QR)" },
];

const MODELOS: Modelo[] = [
  {
    id: "tag",
    nome: "Tag de agradecimento",
    desc: "8,5 × 5,5 cm · 10 por A4",
    w: 85, h: 55, cols: 2, rows: 5,
    papel: "Papel fotográfico ou couché, guilhotina nas marquinhas.",
    campos: [
      { k: "titulo", nome: "Título" },
      { k: "l1", nome: "Texto (linha 1)" },
      { k: "l2", nome: "Texto (linha 2)" },
      { k: "l3", nome: "Texto (linha 3)" },
      { k: "chamada", nome: "Chamada (destaque)" },
      ...CAMPOS_QR,
    ],
    padrao: (m) => ({ ...obrigado(m), l1: "Sua peça foi feita à mão,", l2: "uma por uma, aqui na", l3: "nossa bancada.", chamada: "Marque a gente no Insta :)" }),
    fundo: () => "#ffffff",
    cel: ({ v, m, qr }) => (
      <>
        <rect width={85} height={55} fill="#fff" />
        <rect x={3} y={3} width={36} height={49} rx={3} fill={claro(m.cor2)} />
        <Logo m={m} x={5} y={5} w={32} h={45} />
        <T x={43} y={13} t={v.titulo} f={m.fonte_titulo} s={6.5} w={39} c={m.cor1} />
        <T x={43} y={19} t={v.l1} f={m.fonte_texto} s={2.6} w={39} c="#3c4f58" />
        <T x={43} y={22.6} t={v.l2} f={m.fonte_texto} s={2.6} w={39} c="#3c4f58" />
        <T x={43} y={26.2} t={v.l3} f={m.fonte_texto} s={2.6} w={39} c="#3c4f58" />
        <T x={43} y={31.5} t={v.chamada} f={m.fonte_texto} s={2.5} w={39} c={m.cor3} peso={700} />
        <QR qr={qr} x={65} y={35} s={17} />
        <T x={43} y={41.5} t={v.qrL1} f={m.fonte_texto} s={2.4} w={qr ? 20 : 39} c={m.cor1} peso={700} />
        <T x={43} y={44.7} t={v.qrL2} f={m.fonte_texto} s={2.4} w={qr ? 20 : 39} c={m.cor1} peso={700} />
        <T x={43} y={49} t={v.rodape} f={m.fonte_texto} s={2} w={qr ? 20 : 39} c={m.cor1} />
      </>
    ),
  },
  {
    id: "cartela",
    nome: "Cartela de chaveiro",
    desc: "5 × 13 cm · 8 por A4 · furo e recorte ∩",
    w: 50, h: 130, cols: 4, rows: 2,
    papel: "Papel fotográfico. Guilhotina nas marquinhas, furador no círculo e estilete na linha ∩.",
    campos: [{ k: "titulo", nome: "Título" }, ...CAMPOS_QR],
    padrao: obrigado,
    fundo: (m) => claro(m.cor2),
    cel: ({ v, m, qr }) => (
      <>
        <rect width={50} height={130} fill={claro(m.cor2)} />
        <circle cx={25} cy={7} r={3} fill="#fff" stroke="#8a9aa0" strokeWidth={0.3} />
        <Logo m={m} x={3} y={11.5} w={44} h={21} />
        <path d="M21 49 L21 41 A4 4 0 0 1 29 41 L29 49" fill="none" stroke={mistura(claro(m.cor2), "#000000", 0.18)} strokeWidth={0.35} />
        <rect x={2.5} y={105.5} width={45} height={22} rx={2.5} fill="#fff" />
        <T x={5} y={112} t={v.titulo} f={m.fonte_titulo} s={4} w={qr ? 22 : 40} c={m.cor1} />
        <T x={5} y={116.6} t={v.qrL1} f={m.fonte_texto} s={2} w={qr ? 22 : 40} c={m.cor1} peso={700} />
        <T x={5} y={119.4} t={v.qrL2} f={m.fonte_texto} s={2} w={qr ? 22 : 40} c={m.cor1} peso={700} />
        <T x={5} y={123.6} t={v.rodape} f={m.fonte_texto} s={1.6} w={qr ? 22 : 40} c={m.cor3} />
        <QR qr={qr} x={29} y={108} s={16.5} />
      </>
    ),
  },
  {
    id: "adesivo",
    nome: "Adesivo quadrado",
    desc: "4 × 4 cm · 35 por A4",
    w: 40, h: 40, cols: 5, rows: 7,
    papel: "Papel adesivo. 6 cortes verticais e 8 horizontais na guilhotina.",
    campos: [{ k: "titulo", nome: "Título" }, ...CAMPOS_QR],
    padrao: obrigado,
    fundo: (m) => claro(m.cor2),
    cel: ({ v, m, qr }) => (
      <>
        <rect width={40} height={40} fill={claro(m.cor2)} />
        <Logo m={m} x={4} y={2.5} w={32} h={18} />
        <rect x={2} y={21.5} width={36} height={16.5} rx={1.8} fill="#fff" />
        <T x={3.6} y={27} t={v.titulo} f={m.fonte_titulo} s={2.8} w={qr ? 18 : 32} c={m.cor1} />
        <T x={3.6} y={30.8} t={v.qrL1} f={m.fonte_texto} s={1.6} w={qr ? 18 : 32} c={m.cor1} peso={700} />
        <T x={3.6} y={33} t={v.qrL2} f={m.fonte_texto} s={1.6} w={qr ? 18 : 32} c={m.cor1} peso={700} />
        <T x={3.6} y={35.7} t={v.rodape} f={m.fonte_texto} s={1.25} w={qr ? 18 : 32} c={m.cor3} />
        <QR qr={qr} x={23} y={23.3} s={13.5} />
      </>
    ),
  },
  {
    id: "horario",
    nome: "Cartão de horário",
    desc: "20,5 × 5,6 cm · 4 por A4 · moldura da porta",
    w: 205, h: 56, cols: 1, rows: 4,
    papel: "Papel comum ou fotográfico. Se plastificar, corte o plástico rente.",
    campos: [{ k: "l1", nome: "Linha principal" }, { k: "l2", nome: "Linha de baixo" }],
    padrao: () => ({ l1: "SEG A SÁB · 7H ÀS 9H", l2: "ou em horário combinado · online 24h" }),
    fundo: (m) => m.cor1,
    cel: ({ v, m }) => (
      <>
        <rect width={205} height={56} fill={m.cor1} />
        <T x={102.5} y={30} t={v.l1} f={m.fonte_titulo} s={9} w={180} c="#ffffff" a="middle" />
        <T x={102.5} y={41} t={v.l2} f={m.fonte_texto} s={3.9} w={180} c={m.cor2} a="middle" />
      </>
    ),
  },
  {
    id: "preco",
    nome: "Etiqueta de preço",
    desc: "5 × 3 cm · 36 por A4",
    w: 50, h: 30, cols: 4, rows: 9,
    papel: "Papel adesivo ou comum.",
    campos: [{ k: "titulo", nome: "Produto" }, { k: "detalhe", nome: "Detalhe" }, { k: "preco", nome: "Preço" }, { k: "rodape", nome: "Rodapé" }],
    padrao: (m) => ({ titulo: "Nome do produto", detalhe: "modelo / tamanho", preco: "R$ 0,00", rodape: m.nome }),
    fundo: () => "#ffffff",
    cel: ({ v, m }) => (
      <>
        <rect width={50} height={30} fill="#fff" />
        <rect width={1.6} height={30} fill={m.cor3} />
        <T x={4} y={8} t={v.titulo} f={m.fonte_titulo} s={3.6} w={43} c={m.cor1} />
        <T x={4} y={12.5} t={v.detalhe} f={m.fonte_texto} s={2.3} w={43} c="#5b6b73" />
        <T x={46} y={24.5} t={v.preco} f={m.fonte_titulo} s={8} w={30} c={m.cor3} a="end" />
        <T x={4} y={27} t={v.rodape} f={m.fonte_texto} s={1.8} w={14} c={m.cor1} />
      </>
    ),
  },
  {
    id: "visita",
    nome: "Cartão de visita",
    desc: "9 × 5 cm · 10 por A4",
    w: 90, h: 50, cols: 2, rows: 5,
    papel: "Papel couché 250 g ou fotográfico.",
    campos: [
      { k: "titulo", nome: "Nome" },
      { k: "l1", nome: "Linha de baixo (cargo, serviços)" },
      { k: "c1", nome: "Contato 1" },
      { k: "c2", nome: "Contato 2" },
      { k: "c3", nome: "Contato 3" },
      { k: "qr", nome: "Link do QR (vazio = sem QR)" },
    ],
    padrao: (m) => ({
      titulo: m.nome,
      l1: m.nome === "G-Code" ? "Laser · Gráfica · Assistência" : "",
      c1: m.whatsapp ? `WhatsApp ${foneBonito(m.whatsapp)}` : "",
      c2: m.instagram ?? "",
      c3: m.site ?? "",
      qr: linkWhats(m.whatsapp) || (m.site ? `https://${m.site}` : ""),
    }),
    fundo: () => "#ffffff",
    cel: ({ v, m, qr }) => (
      <>
        <rect width={90} height={50} fill="#fff" />
        <Logo m={m} x={4} y={4} w={26} h={27} />
        <T x={34} y={13} t={v.titulo} f={m.fonte_titulo} s={5.2} w={52} c={m.cor1} />
        <T x={34} y={18.5} t={v.l1} f={m.fonte_texto} s={2.6} w={52} c={m.cor3} />
        <T x={6} y={37.5} t={v.c1} f={m.fonte_texto} s={2.5} w={qr ? 58 : 80} c="#3c4f58" />
        <T x={6} y={41} t={v.c2} f={m.fonte_texto} s={2.5} w={qr ? 58 : 80} c="#3c4f58" />
        <T x={6} y={44.5} t={v.c3} f={m.fonte_texto} s={2.5} w={qr ? 58 : 80} c="#3c4f58" />
        <QR qr={qr} x={70} y={27.5} s={15} />
        <rect y={48} width={90} height={2} fill={m.cor1} />
      </>
    ),
  },
];

/* ---------- folha A4 ---------- */
function Folha({ mod, v, m, qr }: { mod: Modelo; v: V; m: Marca; qr: string | null }) {
  const GW = mod.cols * mod.w, GH = mod.rows * mod.h;
  const x0 = (210 - GW) / 2, y0 = (297 - GH) / 2;
  const B = 2;
  const marcas: React.ReactNode[] = [];
  for (let i = 0; i <= mod.cols; i++) {
    const x = x0 + i * mod.w;
    marcas.push(<line key={`v${i}a`} x1={x} y1={y0 - B - 1} x2={x} y2={Math.max(0.5, y0 - B - 5)} />, <line key={`v${i}b`} x1={x} y1={y0 + GH + B + 1} x2={x} y2={Math.min(296.5, y0 + GH + B + 5)} />);
  }
  for (let j = 0; j <= mod.rows; j++) {
    const y = y0 + j * mod.h;
    if (x0 - B - 1 > 1) marcas.push(<line key={`h${j}a`} x1={x0 - B - 1} y1={y} x2={Math.max(0.5, x0 - B - 5)} y2={y} />, <line key={`h${j}b`} x1={x0 + GW + B + 1} y1={y} x2={Math.min(209.5, x0 + GW + B + 5)} y2={y} />);
  }
  return (
    <svg className="folha" viewBox="0 0 210 297" width="210mm" height="297mm" xmlns="http://www.w3.org/2000/svg">
      <rect width={210} height={297} fill="#fff" />
      <rect x={x0 - B} y={y0 - B} width={GW + 2 * B} height={GH + 2 * B} fill={mod.fundo(m)} />
      {Array.from({ length: mod.rows }).flatMap((_, r) =>
        Array.from({ length: mod.cols }).map((__, c) => (
          <svg key={`${r}-${c}`} x={x0 + c * mod.w} y={y0 + r * mod.h} width={mod.w} height={mod.h} viewBox={`0 0 ${mod.w} ${mod.h}`} overflow="hidden">
            {mod.cel({ v, m, qr })}
          </svg>
        )),
      )}
      <g stroke="#000" strokeWidth={0.2}>{marcas}</g>
    </svg>
  );
}

export default function Impressos({ marca, pronto }: { marca: Marca; pronto: number }) {
  const [mid, setMid] = useState(MODELOS[0].id);
  const mod = MODELOS.find((x) => x.id === mid) ?? MODELOS[0];
  const [vals, setVals] = useState<V>(() => mod.padrao(marca));
  const [folhas, setFolhas] = useState(1);
  const [qr, setQr] = useState<string | null>(null);
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);

  // trocar de modelo ou de marca recarrega os textos padrão
  useEffect(() => setVals(mod.padrao(marca)), [mid, marca]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const url = (vals.qr ?? "").trim();
    if (!url || !mod.campos.some((c) => c.k === "qr")) return setQr(null);
    QRCode.toDataURL(url, { margin: 0, width: 600, errorCorrectionLevel: "M" }).then(setQr).catch(() => setQr(null));
  }, [vals.qr, mod]);

  const porFolha = mod.cols * mod.rows;
  const lista = useMemo(() => Array.from({ length: folhas }), [folhas]);

  return (
    <>
      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          body * { visibility: hidden !important; }
          #folhas, #folhas * { visibility: visible !important; }
          #folhas { position: absolute; left: 0; top: 0; margin: 0 !important; gap: 0 !important; display: block !important; }
          #folhas .folha { width: 210mm !important; height: 297mm !important; max-width: none !important; display: block; break-after: page; box-shadow: none !important; }
        }
        .folha { width: 100%; max-width: 640px; height: auto; background: #fff; }
      `}</style>
      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className={`${cartao} flex flex-col gap-3 self-start print:hidden`}>
          <label className={rotulo}>
            Modelo
            <select value={mid} onChange={(e) => setMid(e.target.value)} className={campo}>
              {MODELOS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.nome} · {x.desc}
                </option>
              ))}
            </select>
          </label>
          {mod.campos.map((c) => (
            <label key={c.k} className={rotulo}>
              {c.nome}
              <input value={vals[c.k] ?? ""} onChange={(e) => setVals((v) => ({ ...v, [c.k]: e.target.value }))} className={campo} />
            </label>
          ))}
          <button type="button" className="self-start text-sm text-[var(--coral)] underline" onClick={() => setVals(mod.padrao(marca))}>
            Voltar aos textos padrão
          </button>
          <label className={rotulo}>
            Quantas folhas
            <input value={folhas} onChange={(e) => setFolhas(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} inputMode="numeric" className={campo} />
          </label>
          <p className="text-sm text-[var(--soft)]">
            {porFolha * folhas} unidades · {mod.papel} Na impressão: escala 100%, margens &quot;nenhuma&quot;.
          </p>
          <button type="button" className={btn} onClick={() => window.print()}>
            Imprimir / salvar PDF
          </button>
          <p className="text-xs text-[var(--soft)]">Cores, fontes e logo vêm da marca escolhida em cima. Para mudar, use a aba &quot;Marcas dos clientes&quot;.</p>
        </aside>
        <div id="folhas" className="flex flex-col items-center gap-6">
          {montado &&
            lista.map((_, i) => (
              <div key={`${i}-${pronto}`} className="w-full flex justify-center shadow-lg">
                <Folha mod={mod} v={vals} m={marca} qr={qr} />
              </div>
            ))}
        </div>
      </div>
    </>
  );
}
