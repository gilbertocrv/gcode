"use client";

import { useEffect, useMemo, useState } from "react";
import { WHATSAPP } from "@/lib/catalogo";

type Tema = { id: string; nome: string; fundo: string; faixa: string; texto: string; preco: string };
type Produto = { nome: string; de: string; por: string; unidade: string; foto: string };

const TEMAS: Tema[] = [
  { id: "mercado", nome: "Mercado", fundo: "#fff8e6", faixa: "#1d7a3a", texto: "#ffffff", preco: "#d92323" },
  { id: "acougue", nome: "Açougue", fundo: "#fff3f0", faixa: "#a31621", texto: "#ffffff", preco: "#a31621" },
  { id: "farmacia", nome: "Farmácia", fundo: "#eef6ff", faixa: "#1256a0", texto: "#ffffff", preco: "#e07b00" },
  { id: "ofertas", nome: "Ofertão", fundo: "#fffbe0", faixa: "#ffd400", texto: "#111111", preco: "#d92323" },
];

const VAZIO: Produto = { nome: "", de: "", por: "", unidade: "un", foto: "" };
const EXEMPLO: Produto[] = [
  { nome: "Arroz tipo 1 · 5 kg", de: "24,90", por: "19,90", unidade: "un", foto: "" },
  { nome: "Feijão carioca · 1 kg", de: "8,49", por: "6,99", unidade: "un", foto: "" },
  { nome: "Óleo de soja · 900 ml", de: "7,99", por: "5,89", unidade: "un", foto: "" },
  { nome: "Açúcar cristal · 1 kg", de: "5,49", por: "4,29", unidade: "un", foto: "" },
  { nome: "Café torrado · 500 g", de: "18,90", por: "14,90", unidade: "un", foto: "" },
  { nome: "Leite integral · 1 L", de: "5,99", por: "4,79", unidade: "un", foto: "" },
];
const EXEMPLOS: Record<string, { loja: string; produtos: Produto[] }> = {
  mercado: { loja: "Mercado Exemplo", produtos: EXEMPLO },
  acougue: {
    loja: "Açougue Exemplo",
    produtos: [
      { nome: "Picanha bovina", de: "69,90", por: "54,90", unidade: "kg", foto: "" },
      { nome: "Frango inteiro", de: "14,90", por: "11,90", unidade: "kg", foto: "" },
      { nome: "Linguiça toscana", de: "24,90", por: "19,90", unidade: "kg", foto: "" },
      { nome: "Costela bovina", de: "34,90", por: "27,90", unidade: "kg", foto: "" },
      { nome: "Filé de peito", de: "21,90", por: "17,90", unidade: "kg", foto: "" },
      { nome: "Carne moída", de: "32,90", por: "25,90", unidade: "kg", foto: "" },
    ],
  },
  farmacia: {
    loja: "Farmácia Exemplo",
    produtos: [
      { nome: "Dipirona 500mg · 20 comp", de: "12,90", por: "8,90", unidade: "un", foto: "" },
      { nome: "Vitamina C · 20 comp", de: "24,90", por: "17,90", unidade: "un", foto: "" },
      { nome: "Protetor solar FPS 50", de: "59,90", por: "44,90", unidade: "un", foto: "" },
      { nome: "Shampoo · 350 ml", de: "22,90", por: "16,90", unidade: "un", foto: "" },
      { nome: "Fralda infantil · pacote", de: "49,90", por: "39,90", unidade: "un", foto: "" },
      { nome: "Álcool 70% · 500 ml", de: "9,90", por: "6,90", unidade: "un", foto: "" },
    ],
  },
  ofertas: { loja: "Loja Exemplo", produtos: EXEMPLO },
};



// Le a lista escrita que o cliente cola (texto do WhatsApp, bloco de notas ou
// planilha copiada). Aceita, por linha:
//   Arroz tipo 1 5kg - de 24,90 por 19,90
//   Feijão carioca 1kg R$ 6,99
//   Óleo de soja 900ml;7,99;5,89;un   (ou colunas separadas por TAB)
export function lerListaEscrita(texto: string): { produtos: Produto[]; ignoradas: number } {
  const preco = (v: string) => v.replace(".", ",");
  const produtos: Produto[] = [];
  let ignoradas = 0;
  for (const linhaBruta of texto.split(/\r?\n/)) {
    const linha = linhaBruta.trim();
    if (!linha || /^produto\b/i.test(linha)) continue;
    let nome = "", de = "", por = "", unidade = "un";
    const colunas = linha.split(/[;\t]/).map((c) => c.trim()).filter(Boolean);
    if (colunas.length >= 2 && /\d+[.,]\d{2}/.test(colunas[1])) {
      nome = colunas[0];
      const precos = colunas.slice(1).filter((c) => /\d+[.,]\d{2}/.test(c));
      if (precos.length >= 2) { de = preco(precos[0].match(/\d+[.,]\d{2}/)![0]); por = preco(precos[1].match(/\d+[.,]\d{2}/)![0]); }
      else if (precos.length === 1) por = preco(precos[0].match(/\d+[.,]\d{2}/)![0]);
      const un = colunas.find((c) => /^(un|kg|g|ml|l|lt|dz|cx|pc)$/i.test(c));
      if (un) unidade = un.toLowerCase();
    } else {
      const precos = [...linha.matchAll(/\d+[.,]\d{2}/g)].map((m) => m[0]);
      if (!precos.length) { ignoradas++; continue; }
      nome = linha.slice(0, linha.indexOf(precos[0])).replace(/[-–—:]?\s*(de\s*)?(r\$\s*)?$/i, "").trim();
      if (precos.length >= 2) { de = preco(precos[0]); por = preco(precos[1]); } else por = preco(precos[0]);
      const un = linha.slice(linha.lastIndexOf(precos[precos.length - 1])).match(/\b(kg|g|ml|lt|l|un|dz|cx|pc)\b/i);
      if (un) unidade = un[1].toLowerCase();
    }
    nome = nome.replace(/^[-•*]\s*/, "").trim();
    if (!nome || !por) { ignoradas++; continue; }
    produtos.push({ nome, de, por, unidade, foto: "" });
    if (produtos.length >= 12) break;
  }
  return { produtos, ignoradas };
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
  const [layout, setLayout] = useState<"jornal" | "cartaz">("jornal");
  const [listaEscrita, setListaEscrita] = useState("");
  const [avisoLista, setAvisoLista] = useState("");
  const [validadeData, setValidadeData] = useState("");
  const [briefing, setBriefing] = useState("");
  const [ouvindo, setOuvindo] = useState(false);
  const [avisoVoz, setAvisoVoz] = useState("");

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
          setProdutos(d.produtos.map((p: Produto) => ({ ...p, foto: "" })));
        const t = TEMAS.find((x) => x.id === d.tema);
        if (t) setTema(t);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "gcode-encarte",
        JSON.stringify({ tema: tema.id, loja, titulo, validade, rodape, produtos: produtos.map(({ foto, ...p }) => p) }),
      );
    } catch {}
  }, [tema, loja, titulo, validade, rodape, produtos]);

  const fotoDe = (arquivo: File | undefined, aplicar: (url: string) => void) => {
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => aplicar(String(leitor.result));
    leitor.readAsDataURL(arquivo);
  };

  const montarDaLista = (texto: string) => {
    const { produtos: lidos, ignoradas } = lerListaEscrita(texto);
    if (!lidos.length) {
      setAvisoLista("Não consegui ler nenhum produto. Confira se cada linha tem nome e preço, ex.: Arroz 5kg - de 24,90 por 19,90");
      return;
    }
    setProdutos(lidos);
    setAvisoLista(
      `${lidos.length} produto(s) montado(s) na prévia.` +
        (ignoradas ? ` ${ignoradas} linha(s) sem preço foram ignoradas.` : "") +
        " Confira nomes e preços abaixo antes de pedir a impressão.",
    );
  };

  // Cliente manda tudo escrito (ou ditado por voz): loja, titulo, validade,
  // endereco e a lista de produtos. O site separa e monta do jeito que veio.
  const montarDoBriefing = (texto: string) => {
    const linhasProdutos: string[] = [];
    let emProdutos = false;
    for (const linhaBruta of texto.split(/\r?\n/)) {
      const linha = linhaBruta.trim();
      if (!linha) continue;
      const campo = linha.match(/^(loja|empresa|titulo|título|validade|endereco|endereço|rodape|rodapé|whatsapp|tema|produtos?)\s*[:\-]\s*(.*)$/i);
      if (campo) {
        const nome = campo[1].toLowerCase();
        const valor = campo[2].trim();
        emProdutos = nome.startsWith("produto");
        if (nome === "loja" || nome === "empresa") setLoja(valor);
        else if (nome.startsWith("t")) setTitulo(valor);
        else if (nome === "validade") setValidade(valor);
        else if (nome === "tema") {
          const t = TEMAS.find((x) => valor.toLowerCase().includes(x.nome.toLowerCase()) || valor.toLowerCase().includes(x.id));
          if (t) setTema(t);
        } else if (!emProdutos && valor) setRodape((r) => (nome === "whatsapp" ? `${r.split("·")[0].trim()} · WhatsApp ${valor}` : valor));
        if (emProdutos && valor) linhasProdutos.push(valor);
        continue;
      }
      if (emProdutos || /\d+[.,]\d{2}/.test(linha)) linhasProdutos.push(linha);
    }
    if (linhasProdutos.length) montarDaLista(linhasProdutos.join("\n"));
    else setAvisoLista("Recebi os dados da loja. Agora cole ou dite a lista de produtos com preços.");
  };

  const ditarPorVoz = () => {
    const Rec = (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    if (!Rec) {
      setAvisoVoz("Seu navegador não tem ditado por voz aqui. Use o Chrome no celular, ou mande o áudio no WhatsApp da G-Code que a gente monta.");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec: any = new (Rec as new () => unknown)();
    rec.lang = "pt-BR";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
      const falado = Array.from(e.results).map((r) => r[0].transcript).join(" ");
      setBriefing((b) => (b ? b + "\n" : "") + falado);
    };
    rec.onend = () => setOuvindo(false);
    rec.onerror = () => { setOuvindo(false); setAvisoVoz("Não consegui ouvir. Tente de novo ou escreva a lista."); };
    setOuvindo(true);
    setAvisoVoz("Ouvindo... fale a loja, a validade e os produtos com preços. Toque de novo para parar.");
    rec.start();
    (window as unknown as { __gcodeRec?: unknown }).__gcodeRec = rec;
  };
  const pararVoz = () => {
    const rec = (window as unknown as { __gcodeRec?: { stop: () => void } }).__gcodeRec;
    if (rec) rec.stop();
    setOuvindo(false);
  };

  const mudar = (i: number, campo: keyof Produto, valor: string) =>
    setProdutos((ps) => ps.map((p, j) => (j === i ? { ...p, [campo]: valor } : p)));

  const pedido = useMemo(() => {
    const linhas = produtos
      .filter((p) => p.nome.trim())
      .map((p) => `- ${p.nome}${p.de ? ` · de R$ ${p.de}` : ""} · por R$ ${p.por || "?"} /${p.unidade}`);
    return [
      "Olá, G-Code! Montei meu encarte grátis no site e quero imprimir.",
      `Loja: ${loja}`,
      `Tema: ${tema.nome} · Título: ${titulo}`,
      `Validade: ${validadeData ? `até ${new Date(validadeData + "T00:00").toLocaleDateString("pt-BR")}` : validade}`,
      `Rodapé: ${rodape}`,
      "",
      "Produtos:",
      ...linhas,
      "",
      `Impressão: ${qtd} unidades · ${tamanho} · ${lados} · papel ${papel}`,
      cliente ? `Nome: ${cliente}` : "",
      zapCliente ? `Meu WhatsApp: ${zapCliente}` : "",
      "Pode me passar o total e o prazo?",
    ]
      .filter(Boolean)
      .join("\n");
  }, [produtos, loja, tema, titulo, validade, validadeData, rodape, qtd, tamanho, lados, papel, cliente, zapCliente]);

  return (
    <div className="enc-grid">
      <style>{`
        .enc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;margin-top:18px}
        .enc-previa{position:sticky;top:12px;align-self:start}
        @media(max-width:860px){.enc-previa{order:-1;position:static}}
      `}</style>
      <div>
        <label style={rot}>1 · Tema</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TEMAS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTema(t);
                const nomesExemplo = Object.values(EXEMPLOS).map((e) => e.loja);
                if (nomesExemplo.includes(loja)) {
                  setLoja(EXEMPLOS[t.id].loja);
                  setProdutos(EXEMPLOS[t.id].produtos);
                }
              }}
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

        <label style={rot}>Formato da arte</label>
        <div style={{ display: "flex", gap: 8 }}>
          {([["jornal", "Jornal · vários produtos"], ["cartaz", "Cartaz · 1 produto em destaque"]] as const).map(([v, nome]) => (
            <button
              key={v}
              onClick={() => setLayout(v)}
              style={{
                padding: "9px 14px", borderRadius: 999, cursor: "pointer", fontWeight: 700,
                border: layout === v ? "3px solid #111" : "1px solid #cbd5e1", background: "#fff",
              }}
            >
              {nome}
            </button>
          ))}
        </div>
        <label style={{ ...rot, fontWeight: 400 }}>
          Validade até (data, opcional){" "}
          <input type="date" value={validadeData} onChange={(e) => setValidadeData(e.target.value)} style={{ padding: "7px 9px", borderRadius: 10, border: "1px solid #cbd5e1" }} />
        </label>

        <label style={rot}>3 · Mande tudo escrito ou por voz</label>
        <p style={{ fontSize: 13, color: "#475569", margin: "0 0 6px" }}>
          Cole a mensagem completa ou dite por voz. Ex.:
          <br />Loja: Mercado Bom Preço
          <br />Título: Ofertas do fim de semana
          <br />Validade: até domingo
          <br />Endereço: Rua A, 123 · WhatsApp (73) 90000-0000
          <br />Produtos:
          <br />Arroz 5kg - de 24,90 por 19,90
        </p>
        <textarea
          style={{ ...inp, minHeight: 120, resize: "vertical" }}
          value={briefing}
          onChange={(e) => setBriefing(e.target.value)}
          placeholder="Cole aqui os dados da loja e dos produtos, do seu jeito..."
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <button
            onClick={() => montarDoBriefing(briefing)}
            style={{ padding: "10px 16px", borderRadius: 10, border: 0, background: "#166534", color: "#fff", cursor: "pointer", fontWeight: 800 }}
          >
            Montar do jeito que mandei
          </button>
          <button
            onClick={ouvindo ? pararVoz : ditarPorVoz}
            style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #cbd5e1", background: ouvindo ? "#fee2e2" : "#fff", cursor: "pointer", fontWeight: 800 }}
          >
            {ouvindo ? "■ Parar de ouvir" : "🎙 Ditar por voz"}
          </button>
        </div>
        {avisoVoz && <p style={{ fontSize: 13, color: "#475569" }}>{avisoVoz}</p>}

        <label style={rot}>Ou cole só a lista de produtos</label>
        <p style={{ fontSize: 13, color: "#475569", margin: "0 0 6px" }}>
          Um produto por linha, do jeito que você escreveria no WhatsApp. Ex.:
          <br />Arroz tipo 1 5kg - de 24,90 por 19,90
          <br />Feijão carioca 1kg R$ 6,99
          <br />Também aceita lista copiada de planilha.
        </p>
        <textarea
          style={{ ...inp, minHeight: 110, resize: "vertical" }}
          value={listaEscrita}
          onChange={(e) => setListaEscrita(e.target.value)}
          placeholder={"Cole aqui a lista de produtos e preços..."}
        />
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 8 }}>
          <button
            onClick={() => montarDaLista(listaEscrita)}
            style={{ padding: "10px 16px", borderRadius: 10, border: 0, background: "#111827", color: "#fff", cursor: "pointer", fontWeight: 800 }}
          >
            Montar a partir do texto
          </button>
          <label style={{ fontSize: 13 }}>
            ou envie arquivo .txt/.csv{" "}
            <input
              type="file"
              accept=".txt,.csv,text/plain,text/csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                f.text().then((t) => { setListaEscrita(t); montarDaLista(t); });
              }}
            />
          </label>
        </div>
        {avisoLista && <p style={{ fontSize: 13, color: "#166534", fontWeight: 700 }}>{avisoLista}</p>}

        <label style={rot}>Confira e ajuste os produtos (até 12)</label>
        {produtos.map((p, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 74px 74px 52px 30px", gap: 6, marginBottom: 6 }}>
            <input style={inp} value={p.nome} onChange={(e) => mudar(i, "nome", e.target.value)} placeholder={`Produto ${i + 1}`} />
            <input style={inp} value={p.de} onChange={(e) => mudar(i, "de", e.target.value)} placeholder="de R$" inputMode="decimal" />
            <input style={inp} value={p.por} onChange={(e) => mudar(i, "por", e.target.value)} placeholder="por R$" inputMode="decimal" />
            <input style={inp} value={p.unidade} onChange={(e) => mudar(i, "unidade", e.target.value)} placeholder="un" />
            <button
              aria-label="Remover produto"
              onClick={() => setProdutos((ps) => ps.filter((_, j) => j !== i))}
              style={{ border: "1px solid #cbd5e1", borderRadius: 10, background: "#fff", cursor: "pointer" }}
            >
              ×
            </button>
            <label style={{ gridColumn: "1 / -1", fontSize: 12, color: "#475569" }}>
              Foto do produto {i + 1} (opcional){" "}
              <input type="file" accept="image/*" onChange={(e) => fotoDe(e.target.files?.[0], (u) => mudar(i, "foto", u))} />
            </label>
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
          A montagem é grátis. Respondemos com o total da impressão e o prazo antes de você pagar. Se tiver logo e
          fotos, mande os arquivos na conversa. No formato A3, imprimimos em 2 folhas A4: lado a lado para
          cartaz/parede, ou dobrado como jornal de 4 páginas.
        </p>
      </div>

      <div className="enc-previa">
        <label style={rot}>Prévia do encarte · tema {tema.nome}</label>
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
            <div style={{ fontSize: "clamp(10px,1.6vw,14px)", marginTop: 4 }}>{validadeData ? `Válido até ${new Date(validadeData + "T00:00").toLocaleDateString("pt-BR")} ou enquanto durar o estoque` : validade}</div>
          </div>
          {layout === "cartaz" && produtos[0] ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "6%", textAlign: "center" }}>
              <div style={{ fontWeight: 900, textTransform: "uppercase", color: tema.preco, fontSize: "clamp(26px,6vw,54px)", lineHeight: 1 }}>OFERTA</div>
              {produtos[0].foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={produtos[0].foto} alt="" style={{ maxWidth: "70%", maxHeight: 220, objectFit: "contain", margin: "4% 0" }} />
              ) : (
                <div style={{ fontSize: 90, margin: "4% 0" }}>🛒</div>
              )}
              <div style={{ fontWeight: 900, fontSize: "clamp(20px,4.6vw,42px)", lineHeight: 1.1, textTransform: "uppercase" }}>{produtos[0].nome}</div>
              {produtos[0].de && <div style={{ fontSize: "clamp(14px,2.6vw,22px)", color: "#64748b", marginTop: 8 }}>de <s>R$ {produtos[0].de}</s></div>}
              <div style={{ color: tema.preco, fontWeight: 900, fontSize: "clamp(44px,10vw,96px)", lineHeight: 1.05 }}>
                R$ {produtos[0].por || "0,00"}
                <span style={{ fontSize: "0.35em", color: "#334155" }}> /{produtos[0].unidade || "un"}</span>
              </div>
            </div>
          ) : (
          <div style={{ display: "grid", gridTemplateColumns: tamanho.startsWith("A3 montado") ? "repeat(4,1fr)" : "repeat(3,1fr)", gap: "2.5%", padding: "4%", flex: 1, alignContent: "start" }}>
            {produtos.filter((p) => p.nome.trim()).map((p, i) => (
              <div key={i} style={{ background: "#fff", borderRadius: 10, padding: "8%", textAlign: "center", border: "1px solid #e2e8f0" }}>
                {p.foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.foto} alt="" style={{ width: "100%", height: 64, objectFit: "contain" }} />
                ) : (
                  <div style={{ height: 64, display: "grid", placeItems: "center", fontSize: 30 }}>🛒</div>
                )}
                <div style={{ fontWeight: 700, fontSize: "clamp(10px,1.7vw,15px)", lineHeight: 1.15, minHeight: "2.3em" }}>{p.nome}</div>
                {p.de && <div style={{ fontSize: 12, color: "#64748b" }}>de <s>R$ {p.de}</s></div>}
                <div style={{ color: tema.preco, fontWeight: 900, fontSize: "clamp(16px,3vw,28px)", lineHeight: 1.05 }}>
                  R$ {p.por || "0,00"}
                  <span style={{ fontSize: "0.45em", color: "#334155" }}> /{p.unidade || "un"}</span>
                </div>
              </div>
            ))}
          </div>
          )}
          <div style={{ background: tema.faixa, color: tema.texto, padding: "2.5% 5%", textAlign: "center", fontWeight: 700, fontSize: "clamp(10px,1.8vw,15px)" }}>
            {rodape}
          </div>
        </div>
        <p style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
          Prévia ilustrativa. Na impressão, a G-Code confere fotos, preços e validade com você antes de produzir.
        </p>
      </div>
    </div>
  );
}
