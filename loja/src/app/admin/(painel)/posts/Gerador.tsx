"use client";

import { useEffect, useMemo, useState } from "react";
import { btn, btn2, campo, cartao, rotulo } from "@/components/admin/ui";

export type ProdPost = {
  id: string; codigo: string | null; titulo: string; descricao: string | null; preco: string | null; dimensoes: string | null;
  prazo: number | null; pronta: boolean; fotoReal: boolean; categoria: string; fotos: string[];
};

const SITE = "gcodecaravelas.com.br";
const ZAP = "(73) 98806-2663";
const LOCAL = "📍 Barra de Caravelas – BA";

const CANAIS = {
  feed: "Instagram · feed / carrossel / Reel",
  story: "Story ou status (texto curto)",
  whats: "WhatsApp · mensagem / lista de transmissão",
} as const;
type Canal = keyof typeof CANAIS;

const MODELOS = {
  novidade: "Novidade",
  personalizado: "Personalizado (do seu jeito)",
  pronta: "Pronta entrega",
  promocao: "Promoção",
  data: "Data comemorativa",
  prova: "Prova social (pedido entregue)",
} as const;
type Modelo = keyof typeof MODELOS;

const TAGS: Record<string, string> = {
  rel: "#relogiopersonalizado #relogiodeparede #decoracao",
  dec: "#decoracao #casadecorada #presentepersonalizado",
  org: "#organizacao #mdf #decoracao",
  coz: "#cozinha #cortica #casanova",
  chav: "#chaveiropersonalizado #lembrancinha #presente",
  festa: "#festainfantil #lembrancinhas #festapersonalizada",
  kitpres: "#kitpresente #presentepersonalizado #caixamdf",
  mus: "#musica #presenteparaele #decoracao",
  fe: "#fe #catolico #lembrancinhareligiosa",
  hol: "#holistico #mandala #energia",
  neg: "#empreendedorismo #suamarca #brindes",
  ades: "#adesivos #rotulos #embalagem",
  arte: "#logo #identidadevisual #designgrafico",
  p3d: "#impressao3d #3dprint #organizacao",
  naut: "#mergulho #nautico #abrolhos",
};
const tagsDe = (cat: string, pronta: boolean) =>
  pronta ? "#acessorios #celular #prontaentrega #gcodecaravelas" : `${TAGS[cat] ?? "#personalizados #presentepersonalizado"} #gravacaolaser #gcodecaravelas`;

const curta = (s: string | null, n = 180) => {
  if (!s) return "";
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const corte = t.slice(0, n);
  const p = Math.max(corte.lastIndexOf(". "), corte.lastIndexOf("; "));
  return (p > 60 ? corte.slice(0, p + 1) : corte.replace(/\s+\S*$/, "") + "…").trim();
};

type Extra = { promo: string; validade: string; ocasiao: string; cliente: string; chamada: string };

function gerar(p: ProdPost | null, modelo: Modelo, canal: Canal, x: Extra): string {
  const nome = p?.titulo ?? "nossas peças personalizadas";
  const link = p?.codigo ? `${SITE}/p/${p.codigo}` : SITE;
  const preco = p?.preco ? (p.preco.startsWith("a partir") ? p.preco : `por ${p.preco}`) : "";
  const det = [p?.dimensoes, p?.prazo && !p.pronta ? `pronto em até ${p.prazo} dias úteis` : ""].filter(Boolean).join(" · ");
  const retirada = "Retire na loja seg a sáb, 7h às 9h, ou em horário combinado.";
  const prev = p && !p.pronta ? "Você recebe a prévia para aprovar antes de produzirmos." : "";

  // ---- story/status: curto, para colocar por cima da foto
  if (canal === "story") {
    const l: Record<Modelo, string[]> = {
      novidade: [x.chamada || "Novidade na bancada ✨", nome, preco],
      personalizado: [x.chamada || "Do seu jeito 💙", `${nome} com nome, data ou logo`, preco],
      pronta: [x.chamada || "Tem na loja 🛒", `${nome} ${preco}`.trim(), "Reserve pelo site e retire hoje"],
      promocao: [x.chamada || "Promoção 🔥", nome, x.promo ? `por ${x.promo}` : preco, x.validade ? `até ${x.validade}` : ""],
      data: [x.chamada || `${x.ocasiao || "Data especial"} chegando 🎁`, nome, preco],
      prova: [x.chamada || "Saiu da bancada hoje 💙", x.cliente ? `Feito para ${x.cliente}` : nome],
    };
    return [...l[modelo].filter(Boolean), "", `Peça: ${link}`].join("\n");
  }

  // ---- corpo comum (feed e WhatsApp)
  const corpo: Record<Modelo, string[]> = {
    novidade: [x.chamada || `Novidade na bancada ✨`, "", `${nome}${preco ? ` ${preco}` : ""}.`, curta(p?.descricao ?? null), det, prev],
    personalizado: [x.chamada || `Do seu jeito, feito aqui na bancada 💙`, "", `${nome}: com nome, data, frase ou a logo que você quiser.`, curta(p?.descricao ?? null), det, prev, preco ? `Valor ${preco}.` : ""],
    pronta: [x.chamada || `Tem na loja, pronta entrega 🛒`, "", `${nome} ${preco}.`.trim(), curta(p?.descricao ?? null, 120), `Reserve pelo site ou WhatsApp. ${retirada}`],
    promocao: [x.chamada || `Promoção 🔥`, "", `${nome}${x.promo ? ` por ${x.promo}` : preco ? ` ${preco}` : ""}${x.validade ? `, só até ${x.validade}` : ""}.`, curta(p?.descricao ?? null, 140), det],
    data: [x.chamada || `${x.ocasiao || "A data"} está chegando 🎁`, "", `Que tal presentear com ${nome}${preco ? ` (${preco})` : ""}?`, curta(p?.descricao ?? null, 140), det, p && !p.pronta ? "Encomende com antecedência para chegar a tempo." : ""],
    prova: [x.chamada || `Mais um pedido saindo da bancada 💙`, "", `${nome}${x.cliente ? `, feito para ${x.cliente}` : ""}.`, curta(p?.descricao ?? null, 140), "Quer um com a sua cara? Chama a gente."],
  };
  const linhas = corpo[modelo].filter((l, i, a) => l !== "" || (i > 0 && a[i - 1] !== ""));

  if (canal === "whats") {
    return [...linhas, "", `👉 ${link}`, `💬 ${ZAP}`].join("\n").replace(/\n{3,}/g, "\n\n");
  }
  return [
    ...linhas,
    "",
    `🛒 ${SITE} (link na bio)`,
    `💬 WhatsApp ${ZAP}`,
    LOCAL,
    "",
    tagsDe(p?.categoria ?? "", !!p?.pronta),
  ].join("\n").replace(/\n{3,}/g, "\n\n");
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Gerador({ produtos }: { produtos: ProdPost[] }) {
  const [busca, setBusca] = useState("");
  const [pid, setPid] = useState<string>("");
  const [modelo, setModelo] = useState<Modelo>("novidade");
  const [canal, setCanal] = useState<Canal>("feed");
  const [x, setX] = useState<Extra>({ promo: "", validade: "", ocasiao: "Natal", cliente: "", chamada: "" });
  const [texto, setTexto] = useState("");
  const [editado, setEditado] = useState(false);
  const [locais, setLocais] = useState<{ nome: string; url: string; file: File }[]>([]);
  const [aviso, setAviso] = useState("");

  const p = produtos.find((i) => i.id === pid) ?? null;
  const lista = useMemo(() => {
    const t = norm(busca).split(/\s+/).filter(Boolean);
    return produtos.filter((i) => t.every((w) => norm(`${i.titulo} ${i.codigo ?? ""}`).includes(w))).slice(0, 60);
  }, [busca, produtos]);

  const gerado = useMemo(() => gerar(p, modelo, canal, x), [p, modelo, canal, x]);
  useEffect(() => {
    if (!editado) setTexto(gerado);
  }, [gerado, editado]);
  useEffect(() => () => locais.forEach((l) => URL.revokeObjectURL(l.url)), [locais]);

  const recarregar = () => { setEditado(false); setTexto(gerado); };
  const msg = (t: string) => { setAviso(t); setTimeout(() => setAviso(""), 3500); };

  async function copiar() {
    try { await navigator.clipboard.writeText(texto); msg("Texto copiado."); }
    catch { msg("Não consegui copiar: selecione o texto e copie manualmente."); }
  }

  async function arquivosDasFotos(): Promise<File[]> {
    const out: File[] = locais.map((l) => l.file);
    for (const [i, u] of (p?.fotos ?? []).entries()) {
      try {
        const r = await fetch(u, { mode: "cors" });
        if (!r.ok) continue;
        const b = await r.blob();
        out.push(new File([b], `${p?.codigo ?? "foto"}-${i + 1}.${(b.type.split("/")[1] || "jpg").replace("jpeg", "jpg")}`, { type: b.type }));
      } catch { /* foto de outro site sem permissão: fica só para baixar */ }
    }
    return out;
  }

  async function compartilhar() {
    try { await navigator.clipboard.writeText(texto); } catch { /* segue mesmo sem copiar */ }
    const files = await arquivosDasFotos();
    const dados: ShareData = { text: texto };
    if (files.length && navigator.canShare?.({ files })) dados.files = files;
    if (!navigator.share) { await copiar(); msg("Compartilhar direto só funciona no celular. O texto foi copiado; baixe as fotos abaixo."); return; }
    try { await navigator.share(dados); }
    catch (e) { if ((e as Error).name !== "AbortError") msg("Não deu para compartilhar. Copie o texto e baixe as fotos."); }
  }

  const fotos = [...locais.map((l) => ({ url: l.url, nome: l.nome, local: true })), ...(p?.fotos ?? []).map((u, i) => ({ url: u, nome: `${p?.codigo}-${i + 1}`, local: false }))];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className={`${cartao} flex flex-col gap-4`}>
        <label className={rotulo}>
          Produto (opcional)
          <input className={campo} placeholder="Buscar por nome ou código…" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <select className={campo} value={pid} onChange={(e) => { setPid(e.target.value); setEditado(false); }} aria-label="Produto">
          <option value="">— Sem produto (post geral da loja) —</option>
          {lista.map((i) => (
            <option key={i.id} value={i.id}>{i.codigo ? `${i.codigo} · ` : ""}{i.titulo}{i.preco ? ` · ${i.preco}` : ""}</option>
          ))}
        </select>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className={rotulo}>Modelo
            <select className={campo} value={modelo} onChange={(e) => { setModelo(e.target.value as Modelo); setEditado(false); }}>
              {Object.entries(MODELOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className={rotulo}>Canal
            <select className={campo} value={canal} onChange={(e) => { setCanal(e.target.value as Canal); setEditado(false); }}>
              {Object.entries(CANAIS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>

        <label className={rotulo}>Chamada (primeira linha, opcional)
          <input className={campo} value={x.chamada} placeholder="Deixe vazio para usar a do modelo" onChange={(e) => { setX({ ...x, chamada: e.target.value }); setEditado(false); }} />
        </label>
        {modelo === "promocao" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={rotulo}>Preço da promoção<input className={campo} placeholder="R$ 29,90" value={x.promo} onChange={(e) => { setX({ ...x, promo: e.target.value }); setEditado(false); }} /></label>
            <label className={rotulo}>Válida até<input className={campo} placeholder="24/12" value={x.validade} onChange={(e) => { setX({ ...x, validade: e.target.value }); setEditado(false); }} /></label>
          </div>
        )}
        {modelo === "data" && (
          <label className={rotulo}>Ocasião<input className={campo} placeholder="Natal, Dia das Mães…" value={x.ocasiao} onChange={(e) => { setX({ ...x, ocasiao: e.target.value }); setEditado(false); }} /></label>
        )}
        {modelo === "prova" && (
          <label className={rotulo}>Para quem (com autorização do cliente)<input className={campo} placeholder="Casa de Romerinho, a Maria…" value={x.cliente} onChange={(e) => { setX({ ...x, cliente: e.target.value }); setEditado(false); }} /></label>
        )}

        <label className={rotulo}>
          Fotos do celular (ficam só neste aparelho, não vão para o site)
          <input type="file" accept="image/*,video/*" multiple className={campo + " py-2"} onChange={(e) => {
            const fs = Array.from(e.target.files ?? []);
            setLocais((l) => [...l, ...fs.map((f) => ({ nome: f.name, url: URL.createObjectURL(f), file: f }))]);
            e.target.value = "";
          }} />
        </label>
        {p && !p.fotoReal && (
          <p className="text-sm" style={{ color: "var(--coral)" }}>As fotos deste produto são imagem ilustrativa. Se tiver foto da peça feita, use a do celular.</p>
        )}
      </section>

      <section className={`${cartao} flex flex-col gap-3`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg">Texto</h2>
          <span className="text-xs" style={{ color: texto.length > 2200 ? "var(--coral)" : "var(--soft)" }}>{texto.length} / 2200</span>
        </div>
        <textarea className={campo + " py-2 font-[inherit]"} rows={16} value={texto} onChange={(e) => { setTexto(e.target.value); setEditado(true); }} aria-label="Texto do post" />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={compartilhar}>Compartilhar com fotos</button>
          <button type="button" className={btn2} onClick={copiar}>Copiar texto</button>
          <a className={btn2} href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener">Abrir no WhatsApp</a>
          {editado && <button type="button" className={btn2} onClick={recarregar}>Refazer pelo modelo</button>}
        </div>
        {aviso && <p className="text-sm" role="status" style={{ color: "var(--teal)" }}>{aviso}</p>}

        {fotos.length > 0 && (
          <>
            <h2 className="text-lg mt-2">Fotos</h2>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {fotos.map((f) => (
                <figure key={f.url} className="flex flex-col gap-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.url} alt="" className="aspect-square w-full rounded-lg object-cover bg-[var(--pic)]" />
                  <a href={f.url} download={f.nome} target="_blank" rel="noopener" className="text-xs underline text-center">Baixar</a>
                  {f.local && (
                    <button type="button" className="text-xs" style={{ color: "var(--soft)" }} onClick={() => setLocais((l) => l.filter((i) => i.url !== f.url))}>remover</button>
                  )}
                </figure>
              ))}
            </div>
          </>
        )}
        <p className="text-xs" style={{ color: "var(--soft)" }}>
          No celular, “Compartilhar com fotos” abre a lista do aparelho: escolha Instagram (feed ou story) ou WhatsApp (status ou conversa). Se o app não colar o texto sozinho, ele já está copiado: é só colar.
        </p>
      </section>
    </div>
  );
}
