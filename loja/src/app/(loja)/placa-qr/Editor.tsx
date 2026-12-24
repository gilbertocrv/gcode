"use client";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { WHATSAPP } from "@/lib/catalogo";

type Tipo = "pix" | "instagram" | "whatsapp" | "link";
const TIPOS: { id: Tipo; nome: string; chamada: string }[] = [
  { id: "pix", nome: "Pix", chamada: "Pague com Pix" },
  { id: "instagram", nome: "Instagram", chamada: "Siga a gente no Instagram" },
  { id: "whatsapp", nome: "WhatsApp", chamada: "Chame no WhatsApp" },
  { id: "link", nome: "Cardápio / link", chamada: "Veja nosso cardápio" },
];
const CORES = ["#0E3A4F", "#167C81", "#D9502F", "#7C2D12", "#14532D", "#1E3A8A", "#581C87", "#111827"];
const inp: React.CSSProperties = { width: "100%", padding: "10px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 16, boxSizing: "border-box" };
const rot: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 800, margin: "14px 0 6px" };
const chip = (a: boolean): React.CSSProperties => ({ padding: "9px 12px", borderRadius: 999, cursor: "pointer", fontWeight: 800, border: a ? "2px solid #0E3A4F" : "1px solid #cbd5e1", background: a ? "#0E3A4F" : "#fff", color: a ? "#fff" : "#0E3A4F" });

function campo(id: string, valor: string) {
  return id + String(valor.length).padStart(2, "0") + valor;
}
function crc16(texto: string) {
  let crc = 0xffff;
  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
function semAcento(s: string, max: number) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9 ]/g, "").trim().toUpperCase().slice(0, max);
}
/** Pix copia e cola estático (BR Code), sem valor: quem paga digita o valor. */
function pixPayload(chave: string, nome: string, cidade: string) {
  const conta = campo("00", "BR.GOV.BCB.PIX") + campo("01", chave.trim());
  const base =
    campo("00", "01") +
    campo("26", conta) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("58", "BR") +
    campo("59", semAcento(nome, 25) || "RECEBEDOR") +
    campo("60", semAcento(cidade, 15) || "CARAVELAS") +
    campo("62", campo("05", "***")) +
    "6304";
  return base + crc16(base);
}

export default function Editor() {
  const [tipo, setTipo] = useState<Tipo>("pix");
  const [loja, setLoja] = useState("");
  const [chavePix, setChavePix] = useState("");
  const [chavePix2, setChavePix2] = useState("");
  const [nomePix, setNomePix] = useState("");
  const [cidadePix, setCidadePix] = useState("Caravelas");
  const [instagram, setInstagram] = useState("");
  const [whats, setWhats] = useState("");
  const [link, setLink] = useState("");
  const [queroCardapio, setQueroCardapio] = useState(false);
  const [cor, setCor] = useState(CORES[0]);
  const [chamada, setChamada] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [logoNome, setLogoNome] = useState("");
  const [kit, setKit] = useState<"uma" | "dez">("uma");
  const [arranjo, setArranjo] = useState<"duas" | "quatro" | "grande">("quatro");
  const [qr, setQr] = useState<string | null>(null);

  const tipoAtual = TIPOS.find((t) => t.id === tipo)!;
  const chamadaFinal = chamada.trim() || tipoAtual.chamada;
  const preco = kit === "dez" ? "R$ 299,00" : "R$ 34,90";

  const destino = useMemo(() => {
    if (tipo === "pix") return chavePix.trim() ? pixPayload(chavePix, nomePix || loja, cidadePix) : "";
    if (tipo === "instagram") {
      const u = instagram.trim().replace(/^@/, "");
      return u ? `https://www.instagram.com/${u}/` : "";
    }
    if (tipo === "whatsapp") {
      const d = whats.replace(/\D/g, "");
      return d.length >= 10 ? `https://wa.me/${d.startsWith("55") ? d : "55" + d}` : "";
    }
    const l = link.trim();
    return l ? (/^https?:\/\//i.test(l) ? l : `https://${l}`) : "";
  }, [tipo, chavePix, nomePix, loja, cidadePix, instagram, whats, link]);

  useEffect(() => {
    if (!destino) { setQr(null); return; }
    QRCode.toDataURL(destino, { margin: 1, width: 640, errorCorrectionLevel: "M", color: { dark: "#0E3A4F", light: "#FFFFFF" } })
      .then(setQr).catch(() => setQr(null));
  }, [destino]);

  const pixConfere = tipo !== "pix" || (chavePix.trim() !== "" && chavePix.trim() === chavePix2.trim());
  const pronto = loja.trim() !== "" && destino !== "" && pixConfere;

  function escolherLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setLogoNome(f.name);
    setLogoUrl(URL.createObjectURL(f));
  }

  const pedido = useMemo(() => {
    const dado =
      tipo === "pix" ? `Chave Pix: ${chavePix.trim()}\nNome no Pix: ${nomePix.trim() || loja.trim()}\nCidade: ${cidadePix.trim()}`
      : tipo === "instagram" ? `Instagram: @${instagram.trim().replace(/^@/, "")}`
      : tipo === "whatsapp" ? `WhatsApp do QR: ${whats.trim()}`
      : `Link do QR: ${link.trim()}${queroCardapio ? "\nTambém quero o cardápio digital da G-Code (R$ 29,90/mês)" : ""}`;
    const texto = [
      "Olá, G-Code! Montei a prévia da minha placa QR no site e quero a produção.",
      `Loja: ${loja.trim()}`,
      `QR de: ${tipoAtual.nome}`,
      dado,
      `Texto da placa: ${chamadaFinal}`,
      `Cor principal: ${cor}`,
      logoNome ? `Logo: ${logoNome} (vou enviar o arquivo nesta conversa)` : "Sem logo por enquanto",
      kit === "dez" ? "Quantidade: kit com 10 mesas (R$ 299,00)" : "Quantidade: 1 placa (R$ 34,90)",
      "Pode confirmar a prévia final, valor e prazo antes de produzir?",
    ].join("\n");
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }, [tipo, tipoAtual, loja, chavePix, nomePix, cidadePix, instagram, whats, link, queroCardapio, chamadaFinal, cor, logoNome, kit]);

  /** Arte final 10×15 cm a 300 dpi, pronta pra imprimir direto ou baixar. */
  async function gerarArte(): Promise<string | null> {
    if (!qr) return null;
    const W = 1181, H = 1772;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    const carregar = (src: string) => new Promise<HTMLImageElement | null>((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
    ctx.fillStyle = "#FBF8F3";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = cor;
    ctx.fillRect(0, 0, W, 470);
    ctx.textAlign = "center";
    let yNome = 300;
    if (logoUrl) {
      const logo = await carregar(logoUrl);
      if (logo) {
        const escala = Math.min(760 / logo.width, 240 / logo.height);
        const dw = logo.width * escala, dh = logo.height * escala;
        ctx.drawImage(logo, (W - dw) / 2, 56, dw, dh);
        yNome = 56 + dh + 96;
      }
    }
    ctx.fillStyle = "#FFFFFF";
    let tam = 104;
    ctx.font = `900 ${tam}px system-ui, sans-serif`;
    while (ctx.measureText(loja.trim()).width > W - 140 && tam > 44) {
      tam -= 6;
      ctx.font = `900 ${tam}px system-ui, sans-serif`;
    }
    ctx.fillText(loja.trim(), W / 2, Math.min(yNome, 420), W - 120);
    ctx.fillStyle = "#0E3A4F";
    ctx.font = "900 84px system-ui, sans-serif";
    ctx.fillText("Aponte a câmera", W / 2, 610, W - 120);
    ctx.fillStyle = "#167C81";
    ctx.font = "700 56px system-ui, sans-serif";
    ctx.fillText(chamadaFinal, W / 2, 692, W - 120);
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#D9502F";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect((W - 760) / 2, 750, 760, 760, 52);
    ctx.fill();
    ctx.stroke();
    const qrImg = await carregar(qr);
    if (qrImg) ctx.drawImage(qrImg, (W - 680) / 2, 790, 680, 680);
    ctx.fillStyle = "#D9502F";
    ctx.font = "900 64px system-ui, sans-serif";
    const rodape = tipo === "instagram" && instagram.trim() ? `@${instagram.trim().replace(/^@/, "")}`
      : tipo === "whatsapp" && whats.trim() ? whats.trim()
      : tipo === "pix" ? (nomePix.trim() || loja.trim())
      : link.trim() || "Cardápio digital";
    ctx.fillText(rodape, W / 2, 1620, W - 120);
    ctx.fillStyle = "#167C81";
    ctx.fillRect(0, H - 44, W, 44);
    return c.toDataURL("image/png");
  }

  /** Folha A4 cheia (21×29,7 cm a 300 dpi) no arranjo escolhido, com linha de corte. */
  async function gerarFolha(): Promise<string | null> {
    const arte = await gerarArte();
    if (!arte) return null;
    const img = await new Promise<HTMLImageElement | null>((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = arte;
    });
    if (!img) return null;
    const CM = 118.11;
    const c = document.createElement("canvas");
    c.width = 2480; c.height = 3508;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, c.width, c.height);
    // x, y, largura, altura em cm; deitada = arte girada 90°
    const pecas: { x: number; y: number; w: number; h: number; deitada?: boolean }[] =
      arranjo === "duas"
        ? [{ x: 0.5, y: 7.35, w: 10, h: 15 }, { x: 10.5, y: 7.35, w: 10, h: 15 }]
        : arranjo === "quatro"
          ? [
              { x: 1, y: 0.6, w: 9.5, h: 14.25 }, { x: 10.5, y: 0.6, w: 9.5, h: 14.25 },
              { x: 1, y: 14.85, w: 9.5, h: 14.25 }, { x: 10.5, y: 14.85, w: 9.5, h: 14.25 },
            ]
          : [
              { x: 0.5, y: 0.5, w: 14, h: 21 },
              { x: 14.5, y: 0.5, w: 7, h: 10.5 }, { x: 14.5, y: 11, w: 7, h: 10.5 },
              { x: 0.5, y: 22.2, w: 9.8, h: 6.53, deitada: true }, { x: 10.7, y: 22.2, w: 9.8, h: 6.53, deitada: true },
            ];
    for (const p of pecas) {
      const x = p.x * CM, y = p.y * CM, w = p.w * CM, h = p.h * CM;
      if (p.deitada) {
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(img, -h / 2, -w / 2, h, w);
        ctx.restore();
      } else {
        ctx.drawImage(img, x, y, w, h);
      }
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.setLineDash([14, 10]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
    }
    return c.toDataURL("image/png");
  }

  async function baixar() {
    const folha = await gerarFolha();
    if (!folha) return;
    const a = document.createElement("a");
    a.href = folha;
    a.download = `placa-qr-folha-a4-${loja.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "loja"}.png`;
    a.click();
  }

  async function imprimir() {
    const folha = await gerarFolha();
    if (!folha) return;
    const janela = window.open("", "_blank");
    if (!janela) { baixar(); return; }
    janela.document.write(
      `<!doctype html><html><head><title>Placa QR · folha A4</title><style>@page{size:A4;margin:0}body{margin:0}img{width:21cm;height:29.7cm;display:block}</style></head><body><img src="${folha}" onload="window.print()"></body></html>`
    );
    janela.document.close();
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 24, margin: "18px 0 44px" }}>
      <div>
        <span style={rot}>1. Qual QR vai na placa?</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {TIPOS.map((t) => (
            <button key={t.id} type="button" style={chip(t.id === tipo)} onClick={() => setTipo(t.id)}>{t.nome}</button>
          ))}
        </div>

        <span style={rot}>2. Dados do QR</span>
        <label style={rot}>Nome da loja</label>
        <input style={inp} value={loja} maxLength={40} onChange={(e) => setLoja(e.target.value)} placeholder="Ex.: Lanchonete da Praça" />

        {tipo === "pix" && (
          <>
            <label style={rot}>Chave Pix</label>
            <input style={inp} value={chavePix} onChange={(e) => setChavePix(e.target.value)} placeholder="CPF, CNPJ, e-mail, celular ou chave aleatória" autoComplete="off" />
            <label style={rot}>Digite a chave Pix de novo, pra conferir</label>
            <input style={inp} value={chavePix2} onChange={(e) => setChavePix2(e.target.value)} placeholder="Repita a chave" autoComplete="off" />
            {chavePix2 && !pixConfere && <p style={{ color: "#b91c1c", fontSize: 13, fontWeight: 700 }}>As duas chaves não conferem. Confira antes de pedir.</p>}
            {pixConfere && chavePix.trim() && <p style={{ color: "#15803d", fontSize: 13, fontWeight: 700 }}>Chave conferida. Teste o QR da prévia com o app do seu banco antes de pedir.</p>}
            <label style={rot}>Nome que aparece no Pix</label>
            <input style={inp} value={nomePix} maxLength={25} onChange={(e) => setNomePix(e.target.value)} placeholder="Como aparece no banco" />
            <label style={rot}>Cidade</label>
            <input style={inp} value={cidadePix} maxLength={15} onChange={(e) => setCidadePix(e.target.value)} />
            <p style={{ color: "#64748b", fontSize: 13 }}>Só a chave Pix entra na placa. Nunca pedimos senha, código ou dado de banco.</p>
          </>
        )}
        {tipo === "instagram" && (
          <>
            <label style={rot}>@ do Instagram</label>
            <input style={inp} value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@sualoja" autoComplete="off" />
          </>
        )}
        {tipo === "whatsapp" && (
          <>
            <label style={rot}>Número de WhatsApp com DDD</label>
            <input style={inp} value={whats} inputMode="tel" onChange={(e) => setWhats(e.target.value)} placeholder="(73) 99999-9999" autoComplete="off" />
          </>
        )}
        {tipo === "link" && (
          <>
            <label style={rot}>Link do cardápio ou da loja</label>
            <input style={inp} value={link} onChange={(e) => setLink(e.target.value)} placeholder="seucardapio.com.br" autoComplete="off" />
            <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12, fontSize: 14, fontWeight: 700 }}>
              <input type="checkbox" checked={queroCardapio} onChange={(e) => setQueroCardapio(e.target.checked)} />
              Quero o cardápio digital da G-Code (R$ 29,90/mês, sem fidelidade)
            </label>
          </>
        )}

        <span style={rot}>3. Cara da placa</span>
        <label style={{ ...chip(false), display: "block", textAlign: "center", padding: 14 }}>
          Enviar logo da loja (opcional)
          <input type="file" accept="image/*" onChange={escolherLogo} style={{ display: "none" }} />
        </label>
        {logoNome && <p style={{ color: "#475569", fontSize: 13 }}>Logo: {logoNome}. Ela fica só no seu celular nesta prévia; envie o arquivo no WhatsApp ao pedir.</p>}
        <label style={rot}>Cor principal</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          {CORES.map((c) => (
            <button key={c} type="button" aria-label={`Cor ${c}`} onClick={() => setCor(c)}
              style={{ width: 38, height: 38, borderRadius: "50%", background: c, cursor: "pointer", border: cor === c ? "3px solid #D9502F" : "1px solid #cbd5e1" }} />
          ))}
          <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} aria-label="Outra cor" style={{ width: 44, height: 38, border: "none", background: "none", cursor: "pointer" }} />
        </div>
        <label style={rot}>Texto de chamada (opcional)</label>
        <input style={inp} value={chamada} maxLength={42} onChange={(e) => setChamada(e.target.value)} placeholder={tipoAtual.chamada} />

        <span style={rot}>4. Quantidade</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          <button type="button" style={chip(kit === "uma")} onClick={() => setKit("uma")}>1 placa · R$ 34,90</button>
          <button type="button" style={chip(kit === "dez")} onClick={() => setKit("dez")}>Kit 10 mesas · R$ 299,00</button>
        </div>

        <span style={rot}>5. Imprimir em casa: folha A4 cheia</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          <button type="button" style={chip(arranjo === "quatro")} onClick={() => setArranjo("quatro")}>4 placas 9,5×14,3</button>
          <button type="button" style={chip(arranjo === "duas")} onClick={() => setArranjo("duas")}>2 placas 10×15</button>
          <button type="button" style={chip(arranjo === "grande")} onClick={() => setArranjo("grande")}>1 grande 14×21 + 4 pequenas</button>
        </div>
        <p style={{ color: "#64748b", fontSize: 13 }}>
          A folha sai com linha de corte tracejada: imprime, recorta e cola no MDF ou plastifica.
          Na impressora, escolha papel A4 e escala 100% (sem “ajustar à página”).
        </p>

        {pronto ? (
          <div style={{ marginTop: 18, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button type="button" onClick={imprimir}
              style={{ background: "#D9502F", color: "#fff", padding: "14px 20px", borderRadius: 12, fontWeight: 900, border: "none", cursor: "pointer", fontSize: 16 }}>
              Imprimir folha A4 agora
            </button>
            <button type="button" onClick={baixar}
              style={{ background: "#fff", color: "#0E3A4F", padding: "14px 20px", borderRadius: 12, fontWeight: 900, border: "2px solid #0E3A4F", cursor: "pointer", fontSize: 16 }}>
              Baixar folha A4 PNG
            </button>
            <a href={pedido} target="_blank" rel="noreferrer"
              style={{ display: "inline-block", background: "#0E3A4F", color: "#fff", padding: "14px 20px", borderRadius: 12, fontWeight: 900, textDecoration: "none" }}>
              Quero a placa em MDF · {preco}
            </a>
          </div>
        ) : (
          <p style={{ marginTop: 18, color: "#64748b", fontSize: 14, fontWeight: 700 }}>
            Preencha o nome da loja e os dados do QR{tipo === "pix" ? ", conferindo a chave duas vezes," : ""} pra liberar o pedido.
          </p>
        )}
        <p style={{ color: "#64748b", fontSize: 13 }}>
          A equipe confere os dados, mostra a prévia final pra aprovação e só produz depois do seu sim.
          {tipo === "pix" ? " No Pix, a conferência da chave é feita com você antes de produzir." : ""}
        </p>
      </div>

      <div style={{ alignSelf: "start", position: "sticky", top: 16 }}>
        <div aria-label="Prévia da placa QR"
          style={{ maxWidth: 380, margin: "0 auto", background: "#FBF8F3", borderRadius: 18, overflow: "hidden", border: "1px solid #e2e8f0", boxShadow: "0 10px 30px rgba(14,58,79,.15)", textAlign: "center" }}>
          <div style={{ background: cor, color: "#fff", padding: "26px 16px 20px" }}>
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="Logo da loja" style={{ maxHeight: 84, maxWidth: "80%", objectFit: "contain", margin: "0 auto 8px", display: "block" }} />
            )}
            <div style={{ fontWeight: 900, fontSize: 30, lineHeight: 1.1, wordBreak: "break-word" }}>{loja.trim() || "Nome da sua loja"}</div>
          </div>
          <div style={{ padding: "20px 18px 24px" }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: "#0E3A4F" }}>Aponte a câmera</div>
            <div style={{ color: "#167C81", fontWeight: 700, margin: "4px 0 14px" }}>{chamadaFinal}</div>
            <div style={{ background: "#fff", border: "3px solid #D9502F", borderRadius: 16, padding: 14, width: 248, height: 248, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
              {qr ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr} alt="QR Code da placa" style={{ width: "100%", height: "100%" }} />
              ) : (
                <span style={{ color: "#94a3b8", fontWeight: 800 }}>Seu QR aparece aqui</span>
              )}
            </div>
            <div style={{ marginTop: 14, fontWeight: 900, color: "#D9502F", wordBreak: "break-all" }}>
              {tipo === "instagram" && instagram.trim() ? `@${instagram.trim().replace(/^@/, "")}`
                : tipo === "whatsapp" && whats.trim() ? whats.trim()
                : tipo === "pix" ? (nomePix.trim() || loja.trim() || "Pix")
                : link.trim() || "Cardápio digital"}
            </div>
          </div>
          <div style={{ background: "#167C81", height: 14 }} />
        </div>
        <p style={{ color: "#475569", fontSize: 14, textAlign: "center" }}>
          Placa MDF 10×15 cm, arte colorida laminada. {kit === "dez" ? "Kit com 10 mesas · R$ 299,00" : "1 placa · R$ 34,90"} · arte grátis.
          {qr ? " Teste o QR da prévia com a câmera do celular." : ""}
        </p>
      </div>
    </div>
  );
}
