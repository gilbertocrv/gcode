"use client";

import { useMemo, useState } from "react";
import { WHATSAPP } from "@/lib/catalogo";

type Tema = { id: string; nome: string; fundo: string; faixa: string; nomeCor: string; chip: string[] };
const TEMAS: Tema[] = [
  { id: "azul", nome: "Azul chamativo", fundo: "#1d4ed8", faixa: "#facc15", nomeCor: "#fde047", chip: ["#dc2626", "#16a34a", "#f97316", "#7c3aed"] },
  { id: "vermelho", nome: "Vermelho oferta", fundo: "#b91c1c", faixa: "#facc15", nomeCor: "#ffffff", chip: ["#1d4ed8", "#16a34a", "#f97316", "#111827"] },
  { id: "verde", nome: "Verde mercado", fundo: "#15803d", faixa: "#fde047", nomeCor: "#ffffff", chip: ["#dc2626", "#1d4ed8", "#f97316", "#7c3aed"] },
  { id: "preto", nome: "Preto e ouro", fundo: "#111827", faixa: "#f59e0b", nomeCor: "#fbbf24", chip: ["#374151", "#7f1d1d", "#14532d", "#1e3a8a"] },
];

const inp: React.CSSProperties = { width: "100%", padding: "9px 10px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 14 };
const rot: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, margin: "12px 0 5px" };

export default function Editor() {
  const [tema, setTema] = useState(TEMAS[0]);
  const [nome, setNome] = useState("G-Code");
  const [servicos, setServicos] = useState("Gravação a laser\nEncarte de ofertas\nCardápio plastificado\nImpressão 3D\nChaveiro personalizado");
  const [destaque, setDestaque] = useState("Arte grátis · pague só a produção");
  const [zap, setZap] = useState("(73) 98806-2663");
  const [slogan, setSlogan] = useState("Laser, gráfica e 3D em um só lugar!");
  const [foto, setFoto] = useState("");
  const [escrito, setEscrito] = useState("");
  const [qtd, setQtd] = useState("1");
  const [formato, setFormato] = useState("A4 plastificado");

  const aplicarEscrito = (texto: string) => {
    setEscrito(texto);
    const serv: string[] = [];
    let coletando = false;
    for (const linhaBruta of texto.split(/\r?\n/)) {
      const linha = linhaBruta.trim();
      if (!linha) continue;
      const campo = linha.match(/^(nome|negocio|negócio|destaque|whatsapp|telefone|slogan|servicos|serviços)\s*[:\-]\s*(.*)$/i);
      if (campo) {
        const chave = campo[1].toLowerCase();
        coletando = chave.startsWith("servi");
        if (chave === "nome" || chave.startsWith("neg")) setNome(campo[2]);
        else if (chave === "destaque") setDestaque(campo[2]);
        else if (chave === "whatsapp" || chave === "telefone") setZap(campo[2]);
        else if (chave === "slogan") setSlogan(campo[2]);
        else if (coletando && campo[2]) serv.push(campo[2]);
        continue;
      }
      if (coletando) serv.push(linha.replace(/^[-•]\s*/, ""));
    }
    if (serv.length) setServicos(serv.join("\n"));
  };

  const lista = servicos.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 6);

  const pedido = useMemo(() => {
    const texto = [
      "Olá, G-Code! Montei meu cartaz grátis no site e quero a produção.",
      `Nome do negócio: ${nome}`, `Tema: ${tema.nome}`,
      `Serviços: ${lista.join(", ")}`, `Destaque: ${destaque}`,
      `WhatsApp no cartaz: ${zap}`, `Slogan: ${slogan}`,
      foto ? "Tenho foto/logo: vou mandar aqui na conversa." : null,
      `Quantidade: ${qtd}`, `Formato: ${formato}`,
      "Pode me passar o total e o prazo?",
    ].filter(Boolean).join("\n");
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }, [nome, tema, lista, destaque, zap, slogan, foto, qtd, formato]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24, marginTop: 18 }}>
      <div>
        <label style={rot}>1 · Cor do cartaz</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TEMAS.map((t) => (
            <button key={t.id} onClick={() => setTema(t)} style={{ padding: "9px 14px", borderRadius: 999, cursor: "pointer", fontWeight: 700, border: tema.id === t.id ? "3px solid #111" : "1px solid #cbd5e1", background: t.fundo, color: t.nomeCor }}>
              {t.nome}
            </button>
          ))}
        </div>

        <label style={rot}>2 · Cole tudo escrito (ou preencha abaixo)</label>
        <textarea style={{ ...inp, minHeight: 110 }} value={escrito} onChange={(e) => aplicarEscrito(e.target.value)}
          placeholder={"Nome: G-Code\nServiços:\nGravação a laser\nEncarte de ofertas\nCardápio plastificado\nImpressão 3D\nDestaque: Arte grátis · pague só a produção\nWhatsApp: (73) 98806-2663\nSlogan: Laser, gráfica e 3D em um só lugar!"} />

        <label style={rot}>Nome do negócio</label>
        <input style={inp} value={nome} onChange={(e) => setNome(e.target.value)} />
        <label style={rot}>Serviços (um por linha, até 6)</label>
        <textarea style={{ ...inp, minHeight: 90 }} value={servicos} onChange={(e) => setServicos(e.target.value)} />
        <label style={rot}>Faixa de destaque</label>
        <input style={inp} value={destaque} onChange={(e) => setDestaque(e.target.value)} />
        <label style={rot}>WhatsApp do negócio</label>
        <input style={inp} value={zap} onChange={(e) => setZap(e.target.value)} />
        <label style={rot}>Slogan</label>
        <input style={inp} value={slogan} onChange={(e) => setSlogan(e.target.value)} />
        <label style={{ ...rot, fontWeight: 400 }}>
          Foto da pessoa ou logo (opcional, só pra prévia){" "}
          <input type="file" accept="image/*" onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => setFoto(String(r.result));
            r.readAsDataURL(f);
          }} />
        </label>

        <label style={rot}>3 · Produção</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input style={inp} value={qtd} onChange={(e) => setQtd(e.target.value)} placeholder="Quantidade" inputMode="numeric" />
          <select style={inp} value={formato} onChange={(e) => setFormato(e.target.value)}>
            <option>A4 plastificado</option><option>A3 em 2 folhas A4 plastificadas</option><option>Faixa 21×60 cm (sob consulta)</option><option>Faixa 21×90 cm (sob consulta)</option>
            <option>Placa PVC (sob consulta)</option><option>Lona com ilhós (sob consulta)</option>
          </select>
        </div>

        <div style={{ marginTop: 12, background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 12, padding: "10px 14px", color: "#14532d" }}>
          <b>Arte: grátis · A4 plastificado: R$ 14,90 · A3 em 2 folhas: R$ 19,90 · Faixa 21×60 cm: R$ 24,90</b>
          <div style={{ fontSize: 12 }}>Placa PVC e lona são sob encomenda, com prazo combinado. Valor fechado antes de pagar.</div>
        </div>
        <a href={pedido} target="_blank" rel="noopener" style={{ display: "block", textAlign: "center", marginTop: 16, background: "#16a34a", color: "#fff", fontWeight: 800, padding: "13px", borderRadius: 12, textDecoration: "none" }}>
          Pedir produção no WhatsApp
        </a>
        <p style={{ fontSize: 12, color: "#475569" }}>A montagem é grátis. Respondemos com o total e o prazo antes de você pagar. A prévia vai com a tag G-Code; ela só sai na impressão ou no arquivo digital pago.</p>
      </div>

      <div>
        <label style={rot}>Prévia do cartaz</label>
        <div style={{ position: "relative", background: tema.fundo, border: "10px solid #0f2a43", borderRadius: 14, padding: "18px 14px 22px", textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", overflow: "hidden" }}>
          <div style={{ color: tema.nomeCor, fontWeight: 900, fontSize: "clamp(38px,9vw,64px)", lineHeight: 1, textShadow: "3px 3px 0 #111" }}>{nome || "Seu Negócio"}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 14, alignItems: "stretch" }}>
            {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="" style={{ width: "32%", objectFit: "cover", borderRadius: 10, border: "4px solid #fff" }} />}
            <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", justifyContent: "center" }}>
              {lista.map((s, i) => (
                <span key={s} style={{ background: tema.chip[i % tema.chip.length], color: "#fff", fontWeight: 900, padding: "8px 14px", borderRadius: 12, fontSize: "clamp(14px,3.4vw,20px)", transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`, boxShadow: "2px 2px 0 rgba(0,0,0,.35)" }}>{s}</span>
              ))}
            </div>
          </div>
          {destaque && (
            <div style={{ background: tema.faixa, color: "#111", fontWeight: 900, fontSize: "clamp(22px,5.5vw,36px)", padding: "8px 10px", borderRadius: 12, marginTop: 16, textTransform: "uppercase" }}>{destaque}</div>
          )}
          <div style={{ background: "#14532d", color: "#fff", fontWeight: 900, fontSize: "clamp(24px,6vw,40px)", padding: "8px 10px", borderRadius: 999, marginTop: 12 }}>
            💬 {zap}
          </div>
          {slogan && (
            <div style={{ background: "#dc2626", color: "#fff", fontWeight: 900, fontStyle: "italic", fontSize: "clamp(18px,4.5vw,28px)", padding: "8px 10px", borderRadius: 12, marginTop: 12 }}>{slogan}</div>
          )}
          <div style={{ position: "absolute", bottom: 6, right: 6, background: "#0f2a43", color: "#fff", fontWeight: 900, fontSize: 12, padding: "3px 10px", borderRadius: 999, fontFamily: "Arial, sans-serif" }}>G-Code</div>
        </div>
      </div>
    </div>
  );
}
