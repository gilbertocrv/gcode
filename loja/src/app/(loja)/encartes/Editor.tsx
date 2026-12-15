"use client";

import { useEffect, useMemo, useState } from "react";
import { WHATSAPP } from "@/lib/catalogo";

type Tema = { id: string; nome: string; fundo: string; faixa: string; texto: string; preco: string };
type Produto = { nome: string; marca: string; peso: string; de: string; por: string; unidade: string };

const TEMAS: Tema[] = [
  { id: "mercado", nome: "Mercado", fundo: "#fff8e6", faixa: "#1d7a3a", texto: "#ffffff", preco: "#d92323" },
  { id: "acougue", nome: "Açougue", fundo: "#fff3f0", faixa: "#a31621", texto: "#ffffff", preco: "#a31621" },
  { id: "farmacia", nome: "Farmácia", fundo: "#eef6ff", faixa: "#1256a0", texto: "#ffffff", preco: "#e07b00" },
  { id: "ofertas", nome: "Ofertão", fundo: "#fffbe0", faixa: "#ffd400", texto: "#111111", preco: "#d92323" },
];

const VAZIO: Produto = { nome: "", marca: "", peso: "", de: "", por: "", unidade: "un" };
const EXEMPLO: Produto[] = [
  { nome: "Arroz tipo 1", marca: "Tio João", peso: "5 kg", de: "24,90", por: "19,90", unidade: "un" },
  { nome: "Feijão carioca", marca: "Camil", peso: "1 kg", de: "8,49", por: "6,99", unidade: "un" },
  { nome: "Óleo de soja", marca: "Soya", peso: "900 ml", de: "7,99", por: "5,89", unidade: "un" },
  { nome: "Açúcar cristal", marca: "União", peso: "1 kg", de: "5,49", por: "4,29", unidade: "un" },
  { nome: "Café torrado", marca: "Pilão", peso: "500 g", de: "18,90", por: "14,90", unidade: "un" },
  { nome: "Leite integral", marca: "Piracanjuba", peso: "1 L", de: "5,99", por: "4,79", unidade: "un" },
];

const PRECO = /(\d{1,4}(?:[.,]\d{2}))/g;
const PESO = /(\d+(?:[.,]\d+)?\s?(?:kg|g|mg|ml|l|lt|un|und|unid|pct|cx|dz)\b)/i;

/** Lê uma lista colada (WhatsApp, planilha): "Produto; Marca; Peso; De; Por" ou texto livre com o preço no fim. */
function lerLista(texto: string): Produto[] {
  return texto
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*\d.)\s]+(?=\D)/, "").trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((l) => {
      const partes = l.split(/\s*[;\t|]\s*/).filter(Boolean);
      if (partes.length >= 3) {
        const [nome, marca = "", peso = "", a = "", b = ""] = partes;
        const limpa = (v: string) => v.replace(/r\$\s*/i, "").trim();
        return b ? { ...VAZIO, nome, marca, peso, de: limpa(a), por: limpa(b) } : { ...VAZIO, nome, marca, peso, por: limpa(a) };
      }
      const precos = [...l.matchAll(PRECO)].map((m) => m[1].replace(".", ","));
      let resto = l.replace(/(?:(?<!\p{L})(?:de|por|apenas|só)\s*)?(?:r\$\s*)?\d{1,4}[.,]\d{2}/giu, " ");
      let unidade = "un";
      if (/(?<![\p{L}\d])kg(?!\p{L})/iu.test(resto) && !PESO.test(resto)) {
        unidade = "kg";
        resto = resto.replace(/(?<![\p{L}\d])(o\s)?kg(?!\p{L})/iu, " ");
      }
      const peso = resto.match(PESO)?.[1] ?? "";
      if (peso) resto = resto.replace(peso, " ");
      const nome = resto.replace(/\s{2,}/g, " ").replace(/[\s·,-]+$/, "").trim();
      const [de, por] = precos.length >= 2 ? [precos[0], precos[precos.length - 1]] : ["", precos[0] ?? ""];
      return { ...VAZIO, nome, peso, de, por, unidade };
    });
}

const inp: React.CSSProperties = {
  width: "100%", padding: "9px 10px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 14,
};
const rot: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, margin: "12px 0 5px" };

export default function Editor() {
  const [tema, setTema] = useState(TEMAS[0]);
  const [loja, setLoja] = useState("Mercado Exemplo");
  const [titulo, setTitulo] = useState("Ofertas da Semana");
  const [validade, setValidade] = useState("Válido até domingo ou enquanto durar o estoque");
  const [rodape, setRodape] = useState("Rua Exemplo, 123 · WhatsApp (73) 90000-0000");
  const [logo, setLogo] = useState("");
  const [produtos, setProdutos] = useState<Produto[]>(EXEMPLO);
  const [qtd, setQtd] = useState("100");
  const [tamanho, setTamanho] = useState("A4");
  const [lados, setLados] = useState("frente");
  const [papel, setPapel] = useState("couchê 90g");
  const [cliente, setCliente] = useState("");
  const [zapCliente, setZapCliente] = useState("");
  const [lista, setLista] = useState("");

  useEffect(() => {
    try {
      const salvo = localStorage.getItem("gcode-encarte");
      if (salvo) {
        const d = JSON.parse(salvo);
        if (d.loja) setLoja(d.loja);
        if (d.titulo) setTitulo(d.titulo);
        if (d.validade) setValidade(d.validade);
        if (d.rodape) setRodape(d.rodape);
        if (Array.isArray(d.produtos) && d.produtos.length)
          setProdutos(d.produtos.map((p: Partial<Produto>) => ({ ...VAZIO, ...p })));
        const t = TEMAS.find((x) => x.id === d.tema);
        if (t) setTema(t);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "gcode-encarte",
        JSON.stringify({ tema: tema.id, loja, titulo, validade, rodape, produtos }),
      );
    } catch {}
  }, [tema, loja, titulo, validade, rodape, produtos]);

  const fotoDe = (arquivo: File | undefined, aplicar: (url: string) => void) => {
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => aplicar(String(leitor.result));
    leitor.readAsDataURL(arquivo);
  };

  const mudar = (i: number, campo: keyof Produto, valor: string) =>
    setProdutos((ps) => ps.map((p, j) => (j === i ? { ...p, [campo]: valor } : p)));

  const pedido = useMemo(() => {
    const linhas = produtos
      .filter((p) => p.nome.trim())
      .map((p) => `- ${[p.nome, p.marca, p.peso].filter(Boolean).join(" · ")}${p.de ? ` · de R$ ${p.de}` : ""} · por R$ ${p.por || "?"} /${p.unidade}`);
    return [
      "Olá, G-Code! Montei meu encarte grátis no site e quero imprimir.",
      `Loja: ${loja}`,
      `Tema: ${tema.nome} · Título: ${titulo}`,
      `Validade: ${validade}`,
      `Rodapé: ${rodape}`,
      "",
      "Produtos (as fotos ficam por conta da G-Code):",
      ...linhas,
      "",
      `Impressão: ${qtd} unidades · ${tamanho} · ${lados} · papel ${papel}`,
      cliente ? `Nome: ${cliente}` : "",
      zapCliente ? `Meu WhatsApp: ${zapCliente}` : "",
      "Pode me passar o total e o prazo?",
    ]
      .filter(Boolean)
      .join("\n");
  }, [produtos, loja, tema, titulo, validade, rodape, qtd, tamanho, lados, papel, cliente, zapCliente]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24, marginTop: 18 }}>
      <div>
        <label style={rot}>1 · Tema</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TEMAS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTema(t)}
              style={{
                padding: "9px 14px", borderRadius: 999, cursor: "pointer", fontWeight: 700,
                border: tema.id === t.id ? "3px solid #111" : "1px solid #cbd5e1",
                background: t.faixa, color: t.texto,
              }}
            >
              {t.nome}
            </button>
          ))}
        </div>

        <label style={rot}>2 · Sua loja</label>
        <input style={inp} value={loja} onChange={(e) => setLoja(e.target.value)} placeholder="Nome da loja" />
        <input style={{ ...inp, marginTop: 8 }} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título do encarte" />
        <input style={{ ...inp, marginTop: 8 }} value={validade} onChange={(e) => setValidade(e.target.value)} placeholder="Validade das ofertas" />
        <input style={{ ...inp, marginTop: 8 }} value={rodape} onChange={(e) => setRodape(e.target.value)} placeholder="Endereço e WhatsApp da loja" />
        <label style={{ ...rot, fontWeight: 400 }}>
          Logo da loja (opcional){" "}
          <input type="file" accept="image/*" onChange={(e) => fotoDe(e.target.files?.[0], setLogo)} />
        </label>

        <label style={rot}>3 · Produtos e preços (até 12)</label>
        <p style={{ fontSize: 13, color: "#475569", margin: "0 0 8px" }}>
          Escreva só o produto, a marca, o peso e o preço. <b>As fotos a G-Code coloca</b>, em alta qualidade, pela marca e
          pelo peso que você informar.
        </p>
        <details style={{ marginBottom: 10 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 14 }}>Colar a lista de uma vez (do WhatsApp ou planilha)</summary>
          <textarea
            style={{ ...inp, minHeight: 110, marginTop: 8, fontFamily: "inherit" }}
            value={lista}
            onChange={(e) => setLista(e.target.value)}
            placeholder={"Uma linha por produto. Exemplos:\nArroz tipo 1; Tio João; 5 kg; 24,90; 19,90\nFeijão carioca Camil 1 kg 6,99"}
          />
          <button
            onClick={() => { const l = lerLista(lista); if (l.length) setProdutos(l); }}
            style={{ marginTop: 6, padding: "8px 14px", borderRadius: 10, border: "1px solid #94a3b8", background: "#fff", cursor: "pointer", fontWeight: 700 }}
          >
            Preencher os produtos
          </button>
          <span style={{ fontSize: 12, color: "#64748b", marginLeft: 8 }}>Confira depois nos campos abaixo.</span>
        </details>
        {produtos.map((p, i) => (
          <div key={i} style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: 8, marginBottom: 8 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 30px", gap: 6 }}>
              <input style={inp} value={p.nome} onChange={(e) => mudar(i, "nome", e.target.value)} placeholder={`Produto ${i + 1} (ex.: Arroz tipo 1)`} aria-label={`Produto ${i + 1}`} />
              <button
                aria-label="Remover produto"
                onClick={() => setProdutos((ps) => ps.filter((_, j) => j !== i))}
                style={{ border: "1px solid #cbd5e1", borderRadius: 10, background: "#fff", cursor: "pointer" }}
              >
                ×
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 6 }}>
              <input style={inp} value={p.marca} onChange={(e) => mudar(i, "marca", e.target.value)} placeholder="Marca" aria-label="Marca" />
              <input style={inp} value={p.peso} onChange={(e) => mudar(i, "peso", e.target.value)} placeholder="Peso/volume (ex.: 5 kg)" aria-label="Peso ou volume" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 70px", gap: 6, marginTop: 6 }}>
              <input style={inp} value={p.de} onChange={(e) => mudar(i, "de", e.target.value)} placeholder="de R$ (opcional)" inputMode="decimal" aria-label="Preço antigo" />
              <input style={inp} value={p.por} onChange={(e) => mudar(i, "por", e.target.value)} placeholder="por R$" inputMode="decimal" aria-label="Preço da oferta" />
              <input style={inp} value={p.unidade} onChange={(e) => mudar(i, "unidade", e.target.value)} placeholder="un" aria-label="Unidade" />
            </div>
          </div>
        ))}
        {produtos.length < 12 && (
          <button
            onClick={() => setProdutos((ps) => [...ps, { ...VAZIO }])}
            style={{ padding: "9px 14px", borderRadius: 10, border: "1px dashed #94a3b8", background: "#fff", cursor: "pointer", fontWeight: 700 }}
          >
            + Adicionar produto
          </button>
        )}

        <label style={rot}>4 · Impressão na G-Code</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <select style={inp} value={qtd} onChange={(e) => setQtd(e.target.value)} aria-label="Quantidade">
            {["50", "100", "250", "500", "1000", "outra quantidade"].map((q) => (
              <option key={q} value={q}>{q === "outra quantidade" ? q : `${q} unidades`}</option>
            ))}
          </select>
          <select style={inp} value={tamanho} onChange={(e) => setTamanho(e.target.value)} aria-label="Tamanho">
            <option>A4</option>
            <option>A5</option>
            <option value="A3 montado com 2 folhas A4 lado a lado">A3 em 2 folhas A4 (lado a lado)</option>
            <option value="A3 dobrado, 4 páginas A4">A3 dobrado (4 páginas A4)</option>
          </select>
          <select style={inp} value={lados} onChange={(e) => setLados(e.target.value)} aria-label="Lados">
            <option value="frente">Só frente</option>
            <option value="frente e verso">Frente e verso</option>
          </select>
          <select style={inp} value={papel} onChange={(e) => setPapel(e.target.value)} aria-label="Papel">
            <option>couchê 90g</option>
            <option>couchê 115g</option>
            <option>sulfite 75g</option>
          </select>
        </div>
        <input style={{ ...inp, marginTop: 8 }} value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Seu nome" />
        <input style={{ ...inp, marginTop: 8 }} value={zapCliente} onChange={(e) => setZapCliente(e.target.value)} placeholder="Seu WhatsApp" inputMode="tel" />
        <a
          className="btn wa"
          style={{ display: "flex", justifyContent: "center", marginTop: 14, textAlign: "center" }}
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(pedido)}`}
          target="_blank"
          rel="noopener"
        >
          Pedir impressão no WhatsApp
        </a>
        <p style={{ fontSize: 13, color: "#475569" }}>
          A montagem é grátis. Respondemos com o total da impressão e o prazo antes de você pagar. As fotos dos produtos a G-Code
          coloca; se tiver a logo em boa qualidade, mande na conversa. No formato A3, imprimimos em 2 folhas A4: lado a lado para
          cartaz/parede, ou dobrado como jornal de 4 páginas.
        </p>
      </div>

      <div>
        <label style={rot}>Prévia do encarte</label>
        <div
          style={{
            background: tema.fundo, border: "1px solid #cbd5e1", borderRadius: 14, overflow: "hidden",
            aspectRatio: tamanho.startsWith("A3 montado") ? "420 / 297" : "210 / 297", display: "flex", flexDirection: "column", boxShadow: "0 10px 30px rgba(0,0,0,.12)",
          }}
        >
          <div style={{ background: tema.faixa, color: tema.texto, padding: "4% 5%", textAlign: "center" }}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="Logo da loja" style={{ maxHeight: 54, maxWidth: "60%", objectFit: "contain", background: "#fff", borderRadius: 8, padding: 4 }} />
            ) : (
              <div style={{ fontWeight: 900, fontSize: "clamp(18px,3.4vw,30px)", lineHeight: 1.1 }}>{loja || "Sua loja"}</div>
            )}
            <div style={{ fontWeight: 900, fontSize: "clamp(22px,4.4vw,40px)", lineHeight: 1.05, textTransform: "uppercase" }}>
              {titulo || "Ofertas"}
            </div>
            <div style={{ fontSize: "clamp(10px,1.6vw,14px)", marginTop: 4 }}>{validade}</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: tamanho.startsWith("A3 montado") ? "repeat(4,1fr)" : "repeat(3,1fr)", gap: "2.5%", padding: "4%", flex: 1, alignContent: "start" }}>
            {produtos.filter((p) => p.nome.trim()).map((p, i) => (
              <div key={i} style={{ background: "#fff", borderRadius: 10, padding: "8%", textAlign: "center", border: "1px solid #e2e8f0" }}>
                <div style={{ height: 64, display: "grid", placeItems: "center", background: "#f1f5f9", borderRadius: 8, color: "#94a3b8", fontSize: 11, fontWeight: 700, lineHeight: 1.2 }}>
                  📷<br />foto G-Code
                </div>
                <div style={{ fontWeight: 700, fontSize: "clamp(10px,1.7vw,15px)", lineHeight: 1.15, marginTop: 4 }}>{p.nome}</div>
                <div style={{ fontSize: "clamp(9px,1.4vw,12px)", color: "#475569", minHeight: "1.2em" }}>{[p.marca, p.peso].filter(Boolean).join(" · ")}</div>
                {p.de && <div style={{ fontSize: 12, color: "#64748b" }}>de <s>R$ {p.de}</s></div>}
                <div style={{ color: tema.preco, fontWeight: 900, fontSize: "clamp(16px,3vw,28px)", lineHeight: 1.05 }}>
                  R$ {p.por || "0,00"}
                  <span style={{ fontSize: "0.45em", color: "#334155" }}> /{p.unidade || "un"}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ background: tema.faixa, color: tema.texto, padding: "2.5% 5%", textAlign: "center", fontWeight: 700, fontSize: "clamp(10px,1.8vw,15px)" }}>
            {rodape}
          </div>
        </div>
        <p style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
          Prévia ilustrativa. As fotos entram na versão final: a G-Code monta com imagens em alta qualidade e manda a prova para você aprovar antes de imprimir.
        </p>
      </div>
    </div>
  );
}
