"use client";

import { useMemo, useState } from "react";
import { WHATSAPP } from "@/lib/catalogo";

type Categoria = { id: string; nome: string; icone: string; fonte: string; exemplo: string; tel: string; insta: string };
const CATEGORIAS: Categoria[] = [
  { id: "bar", nome: "Bar / restaurante", icone: "🍺", fonte: "Anton", exemplo: "CHURRASCO DO JOÃO", tel: "15/08/2026 · Beba com moderação", insta: "" },
  { id: "delivery", nome: "Delivery", icone: "🛵", fonte: "Anton", exemplo: "PIZZARIA FORNO ALTO", tel: "(73) 93333-0000", insta: "@fornoalto" },
  { id: "pousada", nome: "Pousada / hotel", icone: "🌴", fonte: "Montserrat", exemplo: "POUSADA MAR AZUL", tel: "(73) 95555-0000", insta: "@pousadamarazul" },
  { id: "beleza", nome: "Beleza / barbearia", icone: "✂", fonte: "Pacifico", exemplo: "Studio Bela", tel: "(73) 98888-0000", insta: "" },
  { id: "odonto", nome: "Odontologia", icone: "🦷", fonte: "Montserrat", exemplo: "DR. RICARDO", tel: "(73) 99999-0000", insta: "@dr.ricardo" },
  { id: "oficina", nome: "Oficina / auto center", icone: "⚙", fonte: "Bebas Neue", exemplo: "AUTO CENTER SILVA", tel: "(73) 97777-0000", insta: "@autocentersilva" },
  { id: "advocacia", nome: "Advocacia", icone: "⚖", fonte: "Montserrat", exemplo: "MENDES ADVOCACIA", tel: "(73) 96666-0000", insta: "@mendes.adv" },
  { id: "academia", nome: "Academia", icone: "🏋", fonte: "Anton", exemplo: "ACADEMIA FORMA VIVA", tel: "(73) 92222-0000", insta: "@formaviva" },
  { id: "pet", nome: "Pet shop", icone: "🐾", fonte: "Montserrat", exemplo: "PET SHOP AMIGO FIEL", tel: "(73) 91111-0000", insta: "@amigofiel" },
  { id: "imobiliaria", nome: "Imobiliária", icone: "🏠", fonte: "Montserrat", exemplo: "IMOBILIÁRIA LAR CERTO", tel: "(73) 90000-0000", insta: "@larcerto" },
  { id: "igreja", nome: "Igreja / evento", icone: "✚", fonte: "Montserrat", exemplo: "FESTA DA COMUNIDADE", tel: "(73) 94444-0000", insta: "@comunidade" },
  { id: "casamento", nome: "Casamento / aniversário", icone: "♥", fonte: "Pacifico", exemplo: "Ana & Pedro", tel: "20/09/2026 · Obrigado por vir", insta: "" },
];

const FONTES = ["Anton", "Bebas Neue", "Montserrat", "Pacifico"];
const CORES = [
  { nome: "Cores mistas", hex: "#1d4ed8", unica: false },
  { nome: "Preto", hex: "#111827", unica: true },
  { nome: "Azul", hex: "#1d4ed8", unica: true },
  { nome: "Vermelho", hex: "#b91c1c", unica: true },
  { nome: "Verde", hex: "#15803d", unica: true },
  { nome: "Rosa", hex: "#db2777", unica: true },
  { nome: "Dourado", hex: "#b45309", unica: true },
  { nome: "Prata", hex: "#6b7280", unica: true },
];
const KITS = [
  { qtd: 10, preco: 29.9, prazo: 3, adicional: 0 },
  { qtd: 20, preco: 54.9, prazo: 4, adicional: 0 },
  { qtd: 50, preco: 119.9, prazo: 5, adicional: 10 },
  { qtd: 100, preco: 219.9, prazo: 7, adicional: 20 },
];
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const inp: React.CSSProperties = { width: "100%", padding: "9px 10px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 14 };
const rot: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, margin: "12px 0 5px" };
const chip = (ativo: boolean): React.CSSProperties => ({
  padding: "7px 11px", borderRadius: 999, cursor: "pointer", fontSize: 13, fontWeight: 700,
  border: ativo ? "2px solid #0E3A4F" : "1px solid #cbd5e1",
  background: ativo ? "#0E3A4F" : "#fff", color: ativo ? "#fff" : "#0E3A4F",
});

export default function Editor() {
  const [cat, setCat] = useState(CATEGORIAS[0]);
  const [nome, setNome] = useState(CATEGORIAS[0].exemplo);
  const [tel, setTel] = useState(CATEGORIAS[0].tel);
  const [insta, setInsta] = useState(CATEGORIAS[0].insta);
  const [fonte, setFonte] = useState(CATEGORIAS[0].fonte);
  const [cor, setCor] = useState(CORES[0]);
  const [kit, setKit] = useState(KITS[2]);

  const aplicar = (c: Categoria) => {
    setCat(c); setNome(c.exemplo); setTel(c.tel); setInsta(c.insta); setFonte(c.fonte);
  };
  const total = kit.preco + (cor.unica ? kit.adicional : 0);
  const unitario = total / kit.qtd;

  const pedido = useMemo(() => {
    const texto = [
      "Olá, G-Code! Montei meu chaveiro abridor grátis no site e quero a produção.",
      `Categoria: ${cat.nome}`,
      `Nome gravado: ${nome}`,
      tel ? `Telefone/WhatsApp: ${tel}` : null,
      insta ? `Instagram: ${insta}` : null,
      `Fonte: ${fonte}`,
      `Cor: ${cor.nome}`,
      `Kit: ${kit.qtd} un. — ${brl(unitario)} cada (${brl(total)} o kit)`,
      `Prazo: ${kit.prazo} dias úteis após aprovar a prévia`,
    ].filter(Boolean).join("\n");
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }, [cat, nome, tel, insta, fonte, cor, kit, total, unitario]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 24, margin: "18px 0 40px" }}>
      <div>
        <span style={rot}>Categoria</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {CATEGORIAS.map((c) => (
            <button key={c.id} type="button" style={chip(c.id === cat.id)} onClick={() => aplicar(c)}>{c.icone} {c.nome}</button>
          ))}
        </div>
        <label style={rot}>Nome gravado</label>
        <input style={inp} value={nome} maxLength={26} onChange={(e) => setNome(e.target.value)} />
        <label style={rot}>Telefone / WhatsApp (opcional)</label>
        <input style={inp} value={tel} maxLength={34} onChange={(e) => setTel(e.target.value)} />
        <label style={rot}>Instagram (opcional)</label>
        <input style={inp} value={insta} maxLength={26} onChange={(e) => setInsta(e.target.value)} placeholder="@sualoja" />
        <span style={rot}>Fonte do nome</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {FONTES.map((f) => (
            <button key={f} type="button" style={{ ...chip(f === fonte), fontFamily: `'${f}',sans-serif` }} onClick={() => setFonte(f)}>{f === "Montserrat" ? "Montserrat ExtraBold" : f}</button>
          ))}
        </div>
        <span style={rot}>Cor do chaveiro</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {CORES.map((c) => (
            <button key={c.nome} type="button" style={chip(c.nome === cor.nome)} onClick={() => setCor(c)}>
              <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: "50%", background: c.hex, marginRight: 6, verticalAlign: -1 }} />{c.nome}
            </button>
          ))}
        </div>
        <span style={rot}>Quantidade</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {KITS.map((k) => {
            const t = k.preco + (cor.unica ? k.adicional : 0);
            return (
              <button key={k.qtd} type="button" style={chip(k.qtd === kit.qtd)} onClick={() => setKit(k)}>
                {brl(t / k.qtd)} cada · kit {k.qtd} ({brl(t)})
              </button>
            );
          })}
        </div>
        <p style={{ color: "#475569", fontSize: 14 }}>
          Prazo de {kit.prazo} dias úteis após aprovar a prévia.
          {cor.unica && kit.adicional ? ` Cor única já incluída (+${brl(kit.adicional)} neste kit).` : " Cores mistas sem adicional."}
        </p>
        <a className="cta" href={pedido} target="_blank" rel="noreferrer" style={{ display: "inline-block", background: "#0E3A4F", color: "#fff", padding: "13px 20px", borderRadius: 12, fontWeight: 800, textDecoration: "none" }}>
          Pedir esse chaveiro no WhatsApp
        </a>
        <p style={{ color: "#64748b", fontSize: 13 }}>Prévia grátis antes de produzir. O arquivo em alta resolução acompanha o pedido pago.</p>
      </div>

      <div aria-label="Prévia do chaveiro" style={{ alignSelf: "start", position: "sticky", top: 16 }}>
        <svg viewBox="0 0 640 300" style={{ width: "100%", height: "auto", display: "block" }} role="img">
          <circle cx="70" cy="150" r="52" fill="none" stroke="#94a3b8" strokeWidth="13" />
          <path d="M105 88 L545 88 Q610 88 610 150 Q610 212 545 212 L105 212 Q70 212 70 176 L70 124 Q70 88 105 88 Z" fill={cor.hex} />
          <path d="M545 88 L610 150 L545 212 L560 150 Z" fill="#00000033" />
          <circle cx="128" cy="150" r="17" fill="#FBF8F3" />
          <text x="168" y="168" fontSize="52" fill="#e5e7eb">{cat.icone}</text>
          <text x="235" y={tel || insta ? 142 : 162} fontSize={nome.length > 18 ? 34 : 44} fill="#f3f4f6"
            style={{ fontFamily: `'${fonte}',sans-serif`, fontWeight: fonte === "Montserrat" ? 800 : 400 }}>{nome}</text>
          {(tel || insta) && (
            <text x="237" y="188" fontSize="25" fill="#e5e7eb" style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700 }}>
              {[tel, insta].filter(Boolean).join("  ·  ")}
            </text>
          )}
        </svg>
        <p style={{ color: "#475569", fontSize: 14, textAlign: "center" }}>
          Gravação prateada no alumínio colorido, do jeito que sai no laser. {brl(unitario)} cada no kit com {kit.qtd} ({brl(total)} o kit).
        </p>
      </div>
    </div>
  );
}
