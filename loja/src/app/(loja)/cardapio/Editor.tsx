"use client";

import { useMemo, useState } from "react";
import { WHATSAPP } from "@/lib/catalogo";
import { fotoDoProduto } from "@/lib/encarte";

type Item = { nome: string; desc: string; preco: string };
type Secao = { titulo: string; itens: Item[] };
type Tema = { id: string; nome: string; fundo: string; faixa: string; destaque: string; foto: string; exemplo: string; secoes: Secao[] };

const TEMAS: Tema[] = [
  {
    id: "lanchonete", nome: "Lanchonete", fundo: "#fff7ed", faixa: "#c2410c", destaque: "#facc15", foto: fotoDoProduto("hamburguer") ?? "", exemplo: "Lanchonete Exemplo",
    secoes: [
      { titulo: "Lanches", itens: [
        { nome: "X-Burger", desc: "pão, carne, queijo e salada", preco: "16,90" },
        { nome: "X-Bacon", desc: "pão, carne, bacon, queijo e ovo", preco: "21,90" },
        { nome: "Cachorro-quente", desc: "salsicha, milho, batata palha", preco: "12,90" },
        { nome: "Batata frita", desc: "porção com cheddar e bacon", preco: "24,90" },
      ]},
      { titulo: "Bebidas", itens: [
        { nome: "Refrigerante lata", desc: "", preco: "6,00" },
        { nome: "Suco natural", desc: "laranja, maracujá ou limão", preco: "10,00" },
        { nome: "Milkshake", desc: "chocolate ou morango", preco: "16,00" },
      ]},
    ],
  },
  {
    id: "comidas", nome: "Comidas / Restaurante", fundo: "#fefce8", faixa: "#166534", destaque: "#facc15", foto: fotoDoProduto("feijoada") ?? "", exemplo: "Restaurante Exemplo",
    secoes: [
      { titulo: "Pratos", itens: [
        { nome: "Feijoada completa", desc: "arroz, couve, farofa e laranja", preco: "34,90" },
        { nome: "Moqueca de peixe", desc: "acompanha arroz e pirão", preco: "49,90" },
        { nome: "Frango assado", desc: "com farofa e vinagrete", preco: "29,90" },
        { nome: "Espetinho misto", desc: "carne, frango e linguiça", preco: "18,90" },
      ]},
      { titulo: "Acompanhamentos e bebidas", itens: [
        { nome: "Salada da casa", desc: "", preco: "14,90" },
        { nome: "Suco natural", desc: "", preco: "10,00" },
        { nome: "Refrigerante 1L", desc: "", preco: "12,00" },
      ]},
    ],
  },
  {
    id: "caipifruta", nome: "Barraca de caipifruta", fundo: "#f0fdf4", faixa: "#15803d", destaque: "#fde047", foto: fotoDoProduto("caipirinha") ?? "", exemplo: "Barraca Exemplo",
    secoes: [
      { titulo: "Caipifrutas", itens: [
        { nome: "Caipifruta de morango", desc: "vodka, morango e leite condensado", preco: "18,00" },
        { nome: "Caipirinha de limão", desc: "cachaça, limão e açúcar", preco: "15,00" },
        { nome: "Caipifruta de maracujá", desc: "vodka e maracujá", preco: "18,00" },
        { nome: "Caipifruta de abacaxi", desc: "vodka e abacaxi", preco: "16,00" },
      ]},
      { titulo: "Petiscos e bebidas", itens: [
        { nome: "Espetinho", desc: "carne ou frango", preco: "12,00" },
        { nome: "Cerveja long neck", desc: "", preco: "10,00" },
        { nome: "Água mineral", desc: "", preco: "4,00" },
      ]},
    ],
  },
  {
    id: "adega", nome: "Adega / Bebidas", fundo: "#1c1917", faixa: "#7f1d1d", destaque: "#facc15", foto: fotoDoProduto("vinho") ?? "", exemplo: "Adega Exemplo",
    secoes: [
      { titulo: "Vinhos e destilados", itens: [
        { nome: "Vinho tinto 750ml", desc: "", preco: "39,90" },
        { nome: "Whisky 1L", desc: "", preco: "119,90" },
        { nome: "Vodka 1L", desc: "", preco: "49,90" },
        { nome: "Gin 750ml", desc: "", preco: "69,90" },
      ]},
      { titulo: "Cervejas e outros", itens: [
        { nome: "Cerveja lata", desc: "", preco: "6,50" },
        { nome: "Energético", desc: "", preco: "12,00" },
        { nome: "Refrigerante 2L", desc: "", preco: "13,00" },
      ]},
    ],
  },
];

const inp: React.CSSProperties = { width: "100%", padding: "9px 10px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 14 };
const rot: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, margin: "12px 0 5px" };

function lerEscrito(texto: string): { nome?: string; secoes: Secao[] } {
  const secoes: Secao[] = [];
  let nome: string | undefined;
  let atual: Secao | null = null;
  for (const linhaBruta of texto.split(/\r?\n/)) {
    const linha = linhaBruta.trim();
    if (!linha) continue;
    const campo = linha.match(/^(nome|loja|estabelecimento)\s*[:\-]\s*(.+)$/i);
    if (campo) { nome = campo[2].trim(); continue; }
    const preco = linha.match(/(\d{1,4}[.,]\d{2})\s*$/);
    if (!preco) {
      atual = { titulo: linha.replace(/[:\-]+$/, "").trim(), itens: [] };
      secoes.push(atual);
      continue;
    }
    if (!atual) { atual = { titulo: "Cardápio", itens: [] }; secoes.push(atual); }
    const resto = linha.slice(0, preco.index).replace(/[-–—:R$\s]+$/, "").trim();
    const [n, ...desc] = resto.split(/\s*[-–—]\s+|\s*\(\s*/);
    atual.itens.push({ nome: n.trim(), desc: desc.join(" ").replace(/\)$/, "").trim(), preco: preco[1].replace(".", ",") });
  }
  return { nome, secoes: secoes.filter((s) => s.itens.length) };
}

export default function Editor() {
  const [tema, setTema] = useState(TEMAS[0]);
  const [nome, setNome] = useState(TEMAS[0].exemplo);
  const [secoes, setSecoes] = useState<Secao[]>(TEMAS[0].secoes);
  const [escrito, setEscrito] = useState("");
  const [qtd, setQtd] = useState("10");
  const [acabamento, setAcabamento] = useState("A4 plastificado");
  const [zapLoja, setZapLoja] = useState("");
  const [linkDigital, setLinkDigital] = useState("");
  const publicarDigital = () => {
    const dados = { n: nome, z: zapLoja, s: secoes };
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(dados)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    setLinkDigital(`${window.location.origin}/cardapio/digital?d=${b64}`);
  };
  const escuro = tema.id === "adega";

  const aplicarEscrito = (texto: string) => {
    setEscrito(texto);
    const { nome: n, secoes: s } = lerEscrito(texto);
    if (n) setNome(n);
    if (s.length) setSecoes(s);
  };

  const pedido = useMemo(() => {
    const linhas = secoes.flatMap((s) => [`*${s.titulo}*`, ...s.itens.map((i) => `- ${i.nome}${i.desc ? ` (${i.desc})` : ""}: R$ ${i.preco}`)]);
    const texto = [
      "Olá, G-Code! Montei meu cardápio grátis no site e quero a produção.",
      `Estabelecimento: ${nome}`, `Tipo: ${tema.nome}`, "",
      ...linhas, "",
      `Quantidade: ${qtd}`, `Acabamento: ${acabamento}`,
      "Pode me passar o total e o prazo?",
    ].join("\n");
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }, [nome, tema, secoes, qtd, acabamento]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24, marginTop: 18 }}>
      <div>
        <label style={rot}>1 · Tipo do negócio</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TEMAS.map((t) => (
            <button key={t.id} onClick={() => {
              setTema(t);
              if (TEMAS.some((x) => x.exemplo === nome)) { setNome(t.exemplo); setSecoes(t.secoes); }
            }} style={{ padding: "9px 14px", borderRadius: 999, cursor: "pointer", fontWeight: 700, border: tema.id === t.id ? "3px solid #111" : "1px solid #cbd5e1", background: t.faixa, color: "#fff" }}>
              {t.nome}
            </button>
          ))}
        </div>

        <label style={rot}>2 · Nome do estabelecimento</label>
        <input style={inp} value={nome} onChange={(e) => setNome(e.target.value)} />

        <label style={rot}>3 · Cole os itens e preços escritos</label>
        <textarea style={{ ...inp, minHeight: 170 }} value={escrito} onChange={(e) => aplicarEscrito(e.target.value)}
          placeholder={"Lanches:\nX-Burger - pão, carne e queijo - 16,90\nX-Bacon - 21,90\nBebidas:\nRefrigerante lata - 6,00\nSuco natural - 10,00"} />
        <p style={{ fontSize: 12, color: "#475569" }}>Categoria numa linha, item e preço nas seguintes. A foto de cada item entra automática na prévia.</p>

        <label style={rot}>4 · WhatsApp da loja (pro cardápio digital)</label>
        <input style={inp} value={zapLoja} onChange={(e) => setZapLoja(e.target.value)} placeholder="(73) 99999-0000" inputMode="tel" />
        <button onClick={publicarDigital} style={{ display: "block", width: "100%", marginTop: 10, background: "#0E3A4F", color: "#fff", fontWeight: 800, padding: 13, borderRadius: 12, border: 0, cursor: "pointer" }}>
          📱 Gerar link do cardápio digital
        </button>
        {linkDigital && (
          <div style={{ marginTop: 10, background: "#eff6ff", border: "1px solid #93c5fd", borderRadius: 12, padding: 12, textAlign: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(linkDigital)}`} alt="QR do cardápio digital" style={{ width: 180, height: 180 }} />
            <div style={{ fontSize: 12, wordBreak: "break-all", marginTop: 8 }}><a href={linkDigital} target="_blank" rel="noopener">{linkDigital}</a></div>
            <button onClick={() => navigator.clipboard?.writeText(linkDigital)} style={{ marginTop: 8, padding: "8px 14px", borderRadius: 10, border: "1px solid #94a3b8", background: "#fff", cursor: "pointer", fontWeight: 700 }}>Copiar link</button>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 6 }}>Imprima o QR na plaquinha de mesa. Cardápio digital G-Code: R$ 29,90/mês, sem fidelidade — implantação grátis com cardápio impresso + placa QR/NFC.</div>
          </div>
        )}

        <label style={rot}>5 · Produção impressa</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input style={inp} value={qtd} onChange={(e) => setQtd(e.target.value)} placeholder="Quantidade" inputMode="numeric" />
          <select style={inp} value={acabamento} onChange={(e) => setAcabamento(e.target.value)}>
            <option>A4 plastificado</option><option>A4 papel fotográfico</option><option>A3 em 2 folhas A4 plastificadas</option>
            <option>Prancheta A4 (sob consulta)</option><option>Faixa de parede 21×60 cm (sob consulta)</option>
          </select>
        </div>

        <div style={{ marginTop: 12, background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 12, padding: "10px 14px", color: "#14532d" }}>
          <b>Arte: grátis · Cardápio A4 plastificado: R$ 14,90 un. · R$ 11,90 a partir de 5 · R$ 9,90 a partir de 10</b>
          <div style={{ fontSize: 12 }}>Valor fechado e prazo confirmados no WhatsApp antes de pagar.</div>
        </div>
        <a href={pedido} target="_blank" rel="noopener" style={{ display: "block", textAlign: "center", marginTop: 16, background: "#16a34a", color: "#fff", fontWeight: 800, padding: "13px", borderRadius: 12, textDecoration: "none" }}>
          Pedir produção no WhatsApp
        </a>
        <p style={{ fontSize: 12, color: "#475569" }}>A montagem é grátis. Respondemos com o total da produção e o prazo antes de você pagar. A prévia vai com a tag G-Code; ela só sai na impressão ou no arquivo digital pago.</p>
      </div>

      <div>
        <label style={rot}>Prévia · {tema.nome}</label>
        <div style={{ position: "relative", background: tema.fundo, color: escuro ? "#fafaf9" : "#1e293b", borderRadius: 16, overflow: "hidden", border: "1px solid #e2e8f0", fontFamily: "Arial, Helvetica, sans-serif" }}>
          <div style={{ position: "relative", height: 150 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tema.foto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent, rgba(0,0,0,.72))" }} />
            <div style={{ position: "absolute", bottom: 10, left: 16, right: 16, color: "#fff" }}>
              <div style={{ fontWeight: 900, fontSize: 28, lineHeight: 1.05 }}>{nome || "Seu estabelecimento"}</div>
              <div style={{ fontWeight: 800, color: tema.destaque, letterSpacing: 2, fontSize: 13 }}>CARDÁPIO</div>
            </div>
          </div>
          <div style={{ padding: "14px 16px 20px" }}>
            {secoes.map((s) => (
              <div key={s.titulo} style={{ marginBottom: 14 }}>
                <div style={{ background: tema.faixa, color: "#fff", fontWeight: 900, padding: "5px 12px", borderRadius: 999, display: "inline-block", textTransform: "uppercase", fontSize: 13 }}>{s.titulo}</div>
                {s.itens.map((i) => {
                  const foto = fotoDoProduto(i.nome);
                  return (
                    <div key={i.nome} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: escuro ? "1px dashed #44403c" : "1px dashed #cbd5e1" }}>
                      {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 10, flexShrink: 0 }} />}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800 }}>{i.nome}</div>
                        {i.desc && <div style={{ fontSize: 12, opacity: 0.75 }}>{i.desc}</div>}
                      </div>
                      <div style={{ fontWeight: 900, fontSize: 18, color: escuro ? tema.destaque : tema.faixa, whiteSpace: "nowrap" }}>R$ {i.preco}</div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", bottom: 8, right: 8, background: "#0f2a43", color: "#fff", fontWeight: 900, fontSize: 12, padding: "3px 10px", borderRadius: 999 }}>G-Code</div>
        </div>
      </div>
    </div>
  );
}
