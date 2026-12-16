"use client";

import { useMemo, useState } from "react";
import { WHATSAPP } from "@/lib/catalogo";

const FONTES = ["Anton", "Bebas Neue", "Montserrat", "Pacifico"];
const ICONES = [
  { nome: "Sem ícone", simbolo: "" },
  { nome: "Coração", simbolo: "♥" },
  { nome: "Estrela", simbolo: "★" },
  { nome: "Âncora", simbolo: "⚓" },
  { nome: "Jubarte", simbolo: "🐋" },
];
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

// Largura útil da gravação no corpo do pé de galinha (unidades do viewBox).
const LARGURA_TEXTO = 330;
// Fator médio de largura por caractere, em fração do tamanho da fonte.
const FATOR: Record<string, number> = { Anton: 0.52, "Bebas Neue": 0.46, Montserrat: 0.66, Pacifico: 0.58 };
function tamanhoQueCabe(texto: string, fonte: string, maximo: number, minimo = 15, largura = LARGURA_TEXTO) {
  const fator = FATOR[fonte] ?? 0.6;
  const estimado = largura / Math.max(1, texto.length * fator);
  return Math.max(minimo, Math.min(maximo, Math.floor(estimado)));
}

export default function Editor() {
  const [nome, setNome] = useState("SUA EMPRESA");
  const [tel, setTel] = useState("(73) 98888-0000");
  const [insta, setInsta] = useState("@suaempresa");
  const [fonte, setFonte] = useState("Anton");
  const [icone, setIcone] = useState(ICONES[0]);
  const [cor, setCor] = useState(CORES[0]);
  const [kit, setKit] = useState(KITS[2]);

  const total = kit.preco + (cor.unica ? kit.adicional : 0);
  const unitario = total / kit.qtd;

  const nomeExibido = nome.trim() || "SEU NOME";
  const linhasContato = [tel.trim(), insta.trim()].filter(Boolean);
  const contatoJunto = linhasContato.join("  ·  ");
  // Telefone e Instagram só ficam na mesma linha se couberem sem transbordar.
  const larguraTexto = icone.simbolo ? 265 : LARGURA_TEXTO;
  const contatoEmpilhado = linhasContato.length > 1 && contatoJunto.length * 0.62 * 23 > larguraTexto;
  const tamNome = tamanhoQueCabe(nomeExibido, fonte, contatoEmpilhado ? 40 : 46, 15, larguraTexto);
  const tamContato = contatoEmpilhado
    ? Math.min(...linhasContato.map((l) => tamanhoQueCabe(l, "Montserrat", 23, 13, larguraTexto)))
    : tamanhoQueCabe(contatoJunto, "Montserrat", 23, 13, larguraTexto);

  const pedido = useMemo(() => {
    const texto = [
      "Olá, G-Code! Montei meu chaveiro abridor pé de galinha de alumínio grátis no site e quero a produção.",
      `Nome gravado: ${nome}`,
      tel ? `Telefone/WhatsApp: ${tel}` : null,
      insta ? `Instagram: ${insta}` : null,
      `Fonte: ${fonte === "Montserrat" ? "Montserrat ExtraBold" : fonte}`,
      icone.simbolo ? `Ícone: ${icone.nome}` : null,
      `Cor do alumínio: ${cor.nome}`,
      `Kit: ${kit.qtd} un. — ${brl(unitario)} cada (${brl(total)} o kit)`,
      `Prazo: ${kit.prazo} dias úteis após aprovar a prévia`,
    ].filter(Boolean).join("\n");
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }, [nome, tel, insta, fonte, icone, cor, kit, total, unitario]);

  const xTexto = icone.simbolo ? 245 : 185;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 24, margin: "18px 0 40px" }}>
      <div>
        <label style={rot}>Nome gravado</label>
        <input style={inp} value={nome} maxLength={26} onChange={(e) => setNome(e.target.value)} placeholder="Nome da empresa ou da pessoa" />
        <label style={rot}>Telefone / WhatsApp (opcional)</label>
        <input style={inp} value={tel} maxLength={20} onChange={(e) => setTel(e.target.value)} placeholder="(73) 98888-0000" />
        <label style={rot}>Instagram (opcional)</label>
        <input style={inp} value={insta} maxLength={26} onChange={(e) => setInsta(e.target.value)} placeholder="@sualoja" />
        <span style={rot}>Fonte do nome</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {FONTES.map((f) => (
            <button key={f} type="button" style={{ ...chip(f === fonte), fontFamily: `'${f}',sans-serif` }} onClick={() => setFonte(f)}>{f === "Montserrat" ? "Montserrat ExtraBold" : f}</button>
          ))}
        </div>
        <span style={rot}>Ícone (opcional)</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {ICONES.map((i) => (
            <button key={i.nome} type="button" style={chip(i.nome === icone.nome)} onClick={() => setIcone(i)}>{i.simbolo ? `${i.simbolo} ` : ""}{i.nome}</button>
          ))}
        </div>
        <span style={rot}>Cor do alumínio</span>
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
        <p style={{ color: "#64748b", fontSize: 13 }}>Tem logo própria? Manda no WhatsApp que a gente grava do seu arquivo. Prévia grátis antes de produzir; o arquivo em alta resolução acompanha o pedido pago.</p>
      </div>

      <div aria-label="Prévia do chaveiro abridor pé de galinha de alumínio" style={{ alignSelf: "start", position: "sticky", top: 16 }}>
        <svg viewBox="0 0 640 300" style={{ width: "100%", height: "auto", display: "block" }} role="img">
          <circle cx="70" cy="150" r="52" fill="none" stroke="#94a3b8" strokeWidth="13" />
          {/* Corpo do pé de galinha: alumínio anodizado colorido, ponta abridora à direita */}
          <path d="M105 88 L520 88 Q575 88 600 122 L618 150 L600 178 Q575 212 520 212 L105 212 Q70 212 70 176 L70 124 Q70 88 105 88 Z" fill={cor.hex} />
          <path d="M520 88 Q575 88 600 122 L618 150 L560 150 Q545 115 520 88 Z" fill="#00000033" />
          <path d="M560 150 L618 150 L600 178 Q575 212 520 212 Q545 185 560 150 Z" fill="#ffffff22" />
          <circle cx="128" cy="150" r="17" fill="#FBF8F3" />
          {icone.simbolo && <text x="162" y="168" fontSize="50" fill="#e5e7eb">{icone.simbolo}</text>}
          <text x={xTexto} y={linhasContato.length ? (contatoEmpilhado ? 132 : 142) : 162} fontSize={tamNome} fill="#f3f4f6"
            style={{ fontFamily: `'${fonte}',sans-serif`, fontWeight: fonte === "Montserrat" ? 800 : 400 }}>{nomeExibido}</text>
          {contatoEmpilhado ? (
            <>
              <text x={xTexto + 2} y="166" fontSize={tamContato} fill="#e5e7eb" style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700 }}>{linhasContato[0]}</text>
              <text x={xTexto + 2} y="196" fontSize={tamContato} fill="#e5e7eb" style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700 }}>{linhasContato[1]}</text>
            </>
          ) : linhasContato.length ? (
            <text x={xTexto + 2} y="188" fontSize={tamContato} fill="#e5e7eb" style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700 }}>{contatoJunto}</text>
          ) : null}
        </svg>
        <p style={{ color: "#475569", fontSize: 14, textAlign: "center" }}>
          Chaveiro abridor pé de galinha em alumínio {cor.unica ? cor.nome.toLowerCase() : "de cores mistas"}, com gravação prateada a laser.
          {" "}{brl(unitario)} cada no kit com {kit.qtd} ({brl(total)} o kit).
        </p>
      </div>
    </div>
  );
}
