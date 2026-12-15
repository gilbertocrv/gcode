"use client";

import { useEffect, useMemo, useState } from "react";
import { WHATSAPP } from "@/lib/catalogo";
import {
  type Produto, type Tema, type TipoEncarte, TEMAS, VAZIO, EXEMPLO, EXEMPLO_POR_TEMA, ROTULO_TIPO, lerLista, linhaProduto, medidas,
} from "@/lib/encarte";
import { Escala, Folhas } from "@/components/encarte/Folha";

const inp: React.CSSProperties = {
  width: "100%", padding: "9px 10px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 14,
};
const rot: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, margin: "12px 0 5px" };

export default function Editor() {
  const [tipo, setTipo] = useState<TipoEncarte>("encarte");
  const [tema, setTema] = useState<Tema>(TEMAS[0]);
  const [loja, setLoja] = useState("Mercado Exemplo");
  const [titulo, setTitulo] = useState("Ofertas da Semana");
  const [validade, setValidade] = useState("Válido até domingo ou enquanto durar o estoque");
  const [rodape, setRodape] = useState("Rua Exemplo, 123 · WhatsApp (73) 90000-0000");
  const [logo, setLogo] = useState("");
  const [produtos, setProdutos] = useState<Produto[]>(EXEMPLO);
  const [fotosMarca, setFotosMarca] = useState<Record<number, string>>({});
  const [candidatas, setCandidatas] = useState<Record<number, string[]>>({});
  const [buscandoFoto, setBuscandoFoto] = useState(-1);
  const buscarFotoMarca = async (i: number) => {
    const p = produtos[i];
    const q = [p.nome, p.marca, p.peso].filter(Boolean).join(" ");
    if (q.trim().length < 3) return;
    setBuscandoFoto(i);
    try {
      const r = await fetch(`/api/foto-marca?q=${encodeURIComponent(q)}`);
      const d = await r.json();
      setCandidatas((c) => ({ ...c, [i]: d.fotos ?? [] }));
    } catch { setCandidatas((c) => ({ ...c, [i]: [] })); }
    setBuscandoFoto(-1);
  };
  const [qtd, setQtd] = useState("100");
  const [tamanho, setTamanho] = useState("A4");
  const [lados, setLados] = useState("frente");
  const [papel, setPapel] = useState("sulfite 75g");
  const [cliente, setCliente] = useState("");
  const [zapCliente, setZapCliente] = useState("");
  const [lista, setLista] = useState("");
  const [pagina, setPagina] = useState(0);
  const [avisoLista, setAvisoLista] = useState("");
  const [ouvindo, setOuvindo] = useState(false);
  const [avisoVoz, setAvisoVoz] = useState("");
  const [validadeData, setValidadeData] = useState("");
  const [atualizar, setAtualizar] = useState(0);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem("gcode-encarte");
      if (salvo) {
        const d = JSON.parse(salvo);
        if (d.tipo === "cartaz" || d.tipo === "encarte") setTipo(d.tipo);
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
      localStorage.setItem("gcode-encarte", JSON.stringify({ tipo, tema: tema.id, loja, titulo, validade, rodape, produtos }));
    } catch {}
  }, [tipo, tema, loja, titulo, validade, rodape, produtos]);

  const escolherTipo = (t: TipoEncarte) => {
    setTipo(t);
    setPagina(0);
    if (t === "cartaz" && titulo === "Ofertas da Semana") setTitulo("Oferta");
    if (t === "encarte" && titulo === "Oferta") setTitulo("Ofertas da Semana");
    if (t === "cartaz" && tamanho.startsWith("A3")) setTamanho("A4");
    setQtd(t === "cartaz" ? "1" : "100");
  };

  const fotoDe = (arquivo: File | undefined, aplicar: (url: string) => void) => {
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => aplicar(String(leitor.result));
    leitor.readAsDataURL(arquivo);
  };

  const montarDaLista = (texto: string) => {
    const lidos = lerLista(texto).filter((p) => p.nome && p.por);
    const ignoradas = texto.split(/\r?\n/).filter((l) => l.trim()).length - lidos.length;
    if (!lidos.length) {
      setAvisoLista("Não consegui ler nenhum produto. Confira se cada linha tem nome e preço, ex.: Arroz Tio João 5 kg - de 24,90 por 19,90");
      return;
    }
    setProdutos(lidos);
    setPagina(0);
    setAvisoLista(
      `${lidos.length} produto(s) na prévia.` +
        (ignoradas > 0 ? ` ${ignoradas} linha(s) sem preço foram ignoradas.` : "") +
        " Confira nome, marca, peso e preço abaixo.",
    );
  };

  // Cliente manda tudo escrito (ou ditado por voz): loja, título, validade, endereço, tema e a lista de produtos.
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
        else if (nome.startsWith("t") && nome !== "tema") setTitulo(valor);
        else if (nome === "validade") setValidade(valor);
        else if (nome === "tema") {
          const t = TEMAS.find((x) => valor.toLowerCase().includes(x.nome.toLowerCase()) || valor.toLowerCase().includes(x.id));
          if (t) setTema(t);
        } else if (!emProdutos && valor)
          setRodape((r) => (nome === "whatsapp" ? `${r.split("·")[0].trim()} · WhatsApp ${valor}` : valor));
        if (emProdutos && valor) linhasProdutos.push(valor);
        continue;
      }
      if (emProdutos || /\d+[.,]\d{2}/.test(linha)) linhasProdutos.push(linha);
    }
    if (linhasProdutos.length) montarDaLista(linhasProdutos.join("\n"));
    else setAvisoLista("Recebi os dados da loja. Agora cole ou dite a lista de produtos com preços.");
  };

  const ditarPorVoz = () => {
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown; __gcodeRec?: unknown };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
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
      setLista((b) => (b ? b + "\n" : "") + falado);
    };
    rec.onend = () => setOuvindo(false);
    rec.onerror = () => { setOuvindo(false); setAvisoVoz("Não consegui ouvir. Tente de novo ou escreva a lista."); };
    setOuvindo(true);
    setAvisoVoz("Ouvindo... fale a loja, a validade e os produtos com marca, peso e preço. Toque de novo para parar.");
    rec.start();
    w.__gcodeRec = rec;
  };
  const pararVoz = () => {
    const rec = (window as unknown as { __gcodeRec?: { stop: () => void } }).__gcodeRec;
    if (rec) rec.stop();
    setOuvindo(false);
  };

  const escolherData = (v: string) => {
    setValidadeData(v);
    if (v) setValidade(`Válido até ${new Date(v + "T00:00").toLocaleDateString("pt-BR")} ou enquanto durar o estoque`);
  };

  const mudar = (i: number, campo: keyof Produto, valor: string) =>
    setProdutos((ps) => ps.map((p, j) => (j === i ? { ...p, [campo]: valor } : p)));

  const validos = produtos.filter((p) => p.nome.trim());
  const folhas = tipo === "cartaz" ? Math.max(validos.length, 1) : 1;


  const precoEstimado = useMemo(() => {
    const n = Number(qtd);
    if (!n) return null;
    const tabela: Record<number, number> = { 50: 59.9, 100: 99.9, 250: 179.9, 500: 299.9, 1000: 499.9 };
    let base = tabela[n] ?? n * 0.6;
    if (tipo === "cartaz") base = n * folhas * 4.9;
    if (tamanho === "A5") base *= 0.7;
    if (tamanho.startsWith("A3 montado")) base *= 1.8;
    if (tamanho.startsWith("A3 dobrado")) base *= 3.2;
    if (papel.startsWith("couchê")) base *= 1.4;
    if (lados === "frente e verso") base *= 1.7;
    return Math.round(base * 100) / 100;
  }, [qtd, tipo, folhas, tamanho, papel, lados]);
  const precoTexto = precoEstimado ? precoEstimado.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : null;

  const pedido = useMemo(() => {
    const qtdTexto = tipo === "cartaz" ? `${qtd} de cada cartaz` : `${qtd} unidades`;
    return [
      "Olá, G-Code! Montei meu encarte grátis no site e quero imprimir.",
      `Tipo: ${ROTULO_TIPO[tipo]}`,
      `Loja: ${loja}`,
      `Tema: ${tema.nome} · Título: ${titulo}`,
      `Validade: ${validade}`,
      tipo === "encarte" ? `Rodapé: ${rodape}` : null,
      "",
      "Produtos (as fotos ficam por conta da G-Code):",
      ...validos.map(linhaProduto),
      "",
      `Impressão: ${qtdTexto} · ${tamanho} · ${lados} · papel ${papel}`,
      precoTexto ? `Valor estimado no site: ${precoTexto}` : null,
      cliente ? `Nome: ${cliente}` : null,
      zapCliente ? `Meu WhatsApp: ${zapCliente}` : null,
      logo ? "Tenho logo: vou mandar o arquivo aqui na conversa." : null,
      "Pode me passar o total e o prazo?",
    ]
      .filter((l) => l !== null)
      .join("\n");
  }, [validos, tipo, loja, tema, titulo, validade, rodape, qtd, tamanho, lados, papel, cliente, zapCliente, logo, precoTexto]);

  const dados = { tipo, tema, loja, titulo, validade, rodape, produtos, tamanho };
  const m = medidas(tamanho);
  const pag = Math.min(pagina, folhas - 1);
  const dadosPagina = tipo === "cartaz" ? { ...dados, produtos: validos.length ? [validos[pag]] : [VAZIO] } : dados;

  return (
    <div className="enc-grid">
      <style>{`
        .enc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;margin-top:18px}
        .enc-previa{position:sticky;top:12px;align-self:start}
        @media(max-width:860px){.enc-previa{order:-1;position:static}}
      `}</style>
      <div>
        <label style={rot}>1 · O que você quer</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {(["encarte", "cartaz"] as TipoEncarte[]).map((t) => (
            <button
              key={t}
              onClick={() => escolherTipo(t)}
              style={{
                padding: "10px", borderRadius: 12, cursor: "pointer", textAlign: "left", background: "#fff", color: "#111827",
                border: tipo === t ? "3px solid #111" : "1px solid #cbd5e1",
              }}
            >
              <b>{t === "encarte" ? "Encarte / jornal" : "Cartaz de oferta"}</b>
              <div style={{ fontSize: 12, color: "#475569" }}>
                {t === "encarte" ? "Vários produtos na mesma folha" : "1 produto por folha, para gôndola e vitrine"}
              </div>
            </button>
          ))}
        </div>

        <label style={rot}>2 · Tema</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TEMAS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTema(t);
                const exemplos = Object.values(EXEMPLO_POR_TEMA);
                if (exemplos.some((e) => e.loja === loja)) {
                  setLoja(EXEMPLO_POR_TEMA[t.id].loja);
                  setProdutos(EXEMPLO_POR_TEMA[t.id].produtos);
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

        <label style={rot}>3 · Sua loja</label>
        <input style={inp} value={loja} onChange={(e) => setLoja(e.target.value)} placeholder="Nome da loja" />
        <input style={{ ...inp, marginTop: 8 }} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={tipo === "cartaz" ? "Faixa do cartaz (ex.: OFERTA)" : "Título do encarte"} />
        <input style={{ ...inp, marginTop: 8 }} value={validade} onChange={(e) => setValidade(e.target.value)} placeholder="Validade das ofertas" />
        <label style={{ ...rot, fontWeight: 400 }}>
          ou escolha a data final{" "}
          <input type="date" value={validadeData} onChange={(e) => escolherData(e.target.value)} style={{ padding: "7px 9px", borderRadius: 10, border: "1px solid #cbd5e1" }} />
        </label>
        {tipo === "encarte" && (
          <input style={{ ...inp, marginTop: 8 }} value={rodape} onChange={(e) => setRodape(e.target.value)} placeholder="Endereço e WhatsApp da loja" />
        )}
        <label style={{ ...rot, fontWeight: 400 }}>
          Logo da loja (opcional, só para a prévia){" "}
          <input type="file" accept="image/*" onChange={(e) => fotoDe(e.target.files?.[0], setLogo)} />
        </label>

        <label style={rot}>4 · Produtos e preços (até 12)</label>
        <p style={{ fontSize: 13, color: "#475569", margin: "0 0 8px" }}>
          Escreva só o produto, a marca, o peso e o preço. <b>A foto entra automática</b> pelo nome do produto; na montagem final a G-Code coloca a imagem em alta qualidade, pela marca e
          pelo peso que você informar.
        </p>
        <details open style={{ marginBottom: 10 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 14 }}>Mande tudo escrito ou por voz (lista do WhatsApp, planilha ou ditado)</summary>
          <textarea
            style={{ ...inp, minHeight: 110, marginTop: 8, fontFamily: "inherit" }}
            value={lista}
            onChange={(e) => setLista(e.target.value)}
            placeholder={"Pode colar a mensagem inteira. Exemplo:\nLoja: Mercadinho Boa Vista\nValidade: até domingo\nProdutos:\nArroz tipo 1; Tio João; 5 kg; 24,90; 19,90\nFeijão carioca Camil 1 kg 6,99"}
          />
          <button
            onClick={() => montarDoBriefing(lista)}
            style={{ marginTop: 6, padding: "8px 14px", borderRadius: 10, border: "1px solid #94a3b8", background: "#fff", cursor: "pointer", fontWeight: 700 }}
          >
            Montar a partir do texto
          </button>
          <button
            onClick={() => (ouvindo ? pararVoz() : ditarPorVoz())}
            style={{ marginTop: 6, marginLeft: 6, padding: "8px 14px", borderRadius: 10, border: "1px solid #94a3b8", background: ouvindo ? "#fee2e2" : "#fff", cursor: "pointer", fontWeight: 700 }}
          >
            {ouvindo ? "■ Parar de ouvir" : "🎙 Ditar por voz"}
          </button>
          <label style={{ fontSize: 13, marginLeft: 8 }}>
            ou arquivo .txt/.csv{" "}
            <input
              type="file"
              accept=".txt,.csv,text/plain,text/csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) f.text().then((t) => { setLista(t); montarDoBriefing(t); });
              }}
            />
          </label>
        </details>
        {avisoVoz && <p style={{ fontSize: 13, color: "#475569", margin: "0 0 6px" }}>{avisoVoz}</p>}
        {avisoLista && <p style={{ fontSize: 13, color: "#166534", fontWeight: 700, margin: "0 0 8px" }}>{avisoLista}</p>}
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
            <button onClick={() => buscarFotoMarca(i)} style={{ marginTop: 6, padding: "6px 10px", borderRadius: 10, border: "1px solid #94a3b8", background: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
              {buscandoFoto === i ? "Buscando foto da marca…" : "🔎 Buscar foto da marca"}
            </button>
            {candidatas[i] && candidatas[i].length === 0 && <span style={{ fontSize: 12, color: "#64748b", marginLeft: 8 }}>Não achei — a foto ilustrativa continua.</span>}
            {candidatas[i] && candidatas[i].length > 0 && (
              <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                {candidatas[i].map((u) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={u} src={u} alt="Foto da marca" onClick={() => setFotosMarca((f) => ({ ...f, [i]: u }))}
                    style={{ width: 64, height: 64, objectFit: "contain", border: fotosMarca[i] === u ? "3px solid #166534" : "1px solid #cbd5e1", borderRadius: 10, cursor: "pointer", background: "#fff" }} />
                ))}
              </div>
            )}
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

        <label style={rot}>5 · Impressão na G-Code</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <select style={inp} value={qtd} onChange={(e) => setQtd(e.target.value)} aria-label="Quantidade">
            {(tipo === "cartaz" ? ["1", "2", "5", "10", "outra quantidade"] : ["50", "100", "250", "500", "1000", "outra quantidade"]).map((q) => (
              <option key={q} value={q}>{q === "outra quantidade" ? q : tipo === "cartaz" ? `${q} de cada` : `${q} unidades`}</option>
            ))}
          </select>
          <select style={inp} value={tamanho} onChange={(e) => setTamanho(e.target.value)} aria-label="Tamanho">
            <option>A4</option>
            <option>A5</option>
            {tipo === "encarte" && <option value="A3 montado com 2 folhas A4 lado a lado">A3 em 2 folhas A4 (lado a lado)</option>}
            {tipo === "encarte" && <option value="A3 dobrado, 4 páginas A4">A3 dobrado (4 páginas A4)</option>}
          </select>
          <select style={inp} value={lados} onChange={(e) => setLados(e.target.value)} aria-label="Lados">
            <option value="frente">Só frente</option>
            <option value="frente e verso">Frente e verso</option>
          </select>
          <select style={inp} value={papel} onChange={(e) => setPapel(e.target.value)} aria-label="Papel">
            <option value="couchê 90g">couchê 90g (sob consulta)</option>
            <option value="couchê 115g">couchê 115g (sob consulta)</option>
            <option value="sulfite 75g">sulfite 75g</option>
            <option value="fotográfico">fotográfico brilhante</option>
            {tipo === "cartaz" && <option value="couchê 170g">couchê 170g (sob consulta)</option>}
          </select>
        </div>
        {precoTexto && (
          <div style={{ marginTop: 10, background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 12, padding: "10px 14px", color: "#14532d" }}>
            <b>Arte: grátis · Impressão estimada: {precoTexto}</b>
            <div style={{ fontSize: 12 }}>Valor fechado e prazo confirmados no WhatsApp antes de pagar.</div>
          </div>
        )}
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
          A montagem é grátis. Respondemos com o total da impressão e o prazo antes de você pagar. As fotos dos produtos a
          G-Code coloca; se tiver a logo em boa qualidade, mande na conversa. No formato A3, imprimimos em 2 folhas A4:
          lado a lado para cartaz/parede, ou dobrado como jornal de 4 páginas. A prévia vai com a tag G-Code; ela só sai
          na impressão ou no arquivo digital pago.
        </p>
      </div>

      <div className="enc-previa">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <label style={rot}>Prévia · tema {tema.nome}{tipo === "cartaz" && folhas > 1 ? ` · cartaz ${pag + 1} de ${folhas}` : ""}</label>
          <button onClick={() => setAtualizar(atualizar + 1)} style={{ padding: "7px 14px", borderRadius: 999, border: "1px solid #cbd5e1", background: "#fff", color: "#111827", fontWeight: 800, cursor: "pointer" }}>
            ↻ Atualizar prévia
          </button>
        </div>
        {tipo === "cartaz" && folhas > 1 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            {validos.map((p, i) => (
              <button
                key={i}
                onClick={() => setPagina(i)}
                style={{ padding: "4px 10px", borderRadius: 999, border: i === pag ? "2px solid #111" : "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontSize: 12 }}
              >
                {p.nome.slice(0, 14) || `Cartaz ${i + 1}`}
              </button>
            ))}
          </div>
        )}
        <Escala w={m.w} h={m.h}>
          <Folhas key={atualizar} dados={dadosPagina} logo={logo} modo="cliente"  fotos={tipo === "cartaz" ? { 0: fotosMarca[produtos.indexOf(validos[pag])] } : fotosMarca} />
        </Escala>
        <p style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
          Prévia ilustrativa. As fotos entram na versão final: a G-Code monta com imagens em alta qualidade e manda a prova
          para você aprovar antes de imprimir.
        </p>
      </div>
    </div>
  );
}
