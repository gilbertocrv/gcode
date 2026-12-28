"use client";
import { useMemo, useState } from "react";
import { formatBRL } from "@/lib/format";
import { btn, btn2, campo, cartao, rotulo } from "@/components/admin/ui";

type Tipo = "3d" | "laser" | "grafica";
type Item = {
  id: number; tipo: Tipo; nome: string; qtd: number;
  // 3D
  pesoG: number; tempoH: number; filamentoKg: number;
  // laser
  material: string; larguraCm: number; alturaCm: number; tempoMin: number; materialManual: number; argola: number; preset: boolean;
  // gráfica (preço de tabela) e comum
  precoTabela: number; acabamento: number; maoObraMin: number;
  // tempo estimado de produção (min/un.) só pra ratear o DAS em item de tabela, sem tempo de máquina
  tempoDasMin: number;
};

const FILAMENTOS = [
  { nome: "PLA preto", kg: 108.74 }, { nome: "PLA+ branco", kg: 91.68 },
  { nome: "PLA+ azul", kg: 91.68 }, { nome: "PLA Plus vermelho", kg: 54.82 },
  { nome: "Outro (~R$ 90/kg)", kg: 90 },
];
const GRAFICA = [
  { nome: "Cardápio plastificado (un.)", preco: 14.9 },
  { nome: "Placa QR laminada (un.)", preco: 14.9 },
  { nome: "Placa QR laminada kit 10 mesas", preco: 119.9 },
  { nome: "Encarte A4 sulfite 50 un.", preco: 59.9 },
  { nome: "Encarte A4 sulfite 100 un.", preco: 99.9 },
  { nome: "Encarte A4 sulfite 250 un.", preco: 179.9 },
  { nome: "Encarte A4 sulfite 500 un.", preco: 299.9 },
  { nome: "Cartaz A4 plastificado", preco: 14.9 },
  { nome: "Chaveiro abridor kit 10", preco: 29.9 },
  { nome: "Chaveiro abridor kit 20", preco: 54.9 },
  { nome: "Chaveiro abridor kit 50", preco: 119.9 },
  { nome: "Chaveiro abridor kit 100", preco: 219.9 },
  { nome: "Item manual", preco: 0 },
];
const ESTIMATIVA_3D = [
  { nome: "Pequena (~5 cm)", pesoG: 15, tempoH: 1 },
  { nome: "Média (~10 cm)", pesoG: 45, tempoH: 2.5 },
  { nome: "Grande (~15 cm)", pesoG: 110, tempoH: 5 },
];

let seq = 1;
const novoItem = (tipo: Tipo): Item => ({
  id: seq++, tipo, qtd: 1, pesoG: 45, tempoH: 2.5, filamentoKg: 91.68,
  material: "mdf", larguraCm: 10, alturaCm: 10, tempoMin: 5, materialManual: 0, argola: 0, preset: false,
  precoTabela: 14.9, acabamento: 0, maoObraMin: 5, tempoDasMin: 5,
  nome: tipo === "3d" ? "Peça 3D" : tipo === "laser" ? "Peça no laser" : "Cardápio plastificado (un.)",
});

const novoPeDeGalinha = (): Item => ({
  ...novoItem("laser"), nome: "Chaveiro pé de galinha (abridor alumínio)", qtd: 10,
  material: "aluminio", tempoMin: 0.5, argola: 0, maoObraMin: 0, preset: true,
});
const KITS_PE_DE_GALINHA = [
  { qtd: 10, preco: 29.9 }, { qtd: 20, preco: 54.9 },
  { qtd: 50, preco: 119.9 }, { qtd: 100, preco: 219.9 },
];

type Props = {
  valorHora: number; horaLaser: number; hora3d: number; dasHora: number;
  margemPadrao: number; taxaPix: number; tarifaKwh: number; potenciaKw: number;
  mlComissao: number; mlFixo: number; shpPct: number; shpFixo: number;
};

export default function Orcamento(p: Props) {
  const [itens, setItens] = useState<Item[]>([novoItem("3d")]);
  const [cliente, setCliente] = useState("");
  const [falha, setFalha] = useState(10);
  const [margem, setMargem] = useState(Math.round(p.margemPadrao));
  const [sinalPct, setSinalPct] = useState(50);
  const [prazoDias, setPrazoDias] = useState(3);
  const [validadeDias, setValidadeDias] = useState(7);
  const [precoManual, setPrecoManual] = useState("");
  // Valor mínimo do pedido: padrão = 1h mínima de produção (mão de obra + DAS/hora), arredondado pra cima. Editável.
  const minimoSugerido = Math.ceil(p.valorHora + p.dasHora);
  const [valorMinimo, setValorMinimo] = useState(minimoSugerido);
  const [taxaMkt, setTaxaMkt] = useState(Math.round(p.mlComissao));
  const [fixoMkt, setFixoMkt] = useState(p.mlFixo);

  const muda = (id: number, patch: Partial<Item>) =>
    setItens((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const num = (v: string) => { const n = parseFloat(v.replace(",", ".")); return isNaN(n) ? 0 : n; };

  const linhas = useMemo(() => itens.map((it) => {
    let material = 0, maquina = 0, energia = 0;
    if (it.tipo === "3d") {
      material = (it.pesoG / 1000) * it.filamentoKg;
      maquina = it.tempoH * p.hora3d;
      energia = it.tempoH * 0.15 * p.tarifaKwh;
    } else if (it.tipo === "laser") {
      material = it.material === "mdf" ? ((it.larguraCm * it.alturaCm) / 900) * 1.58
        : it.material === "aluminio" ? 0.95 + it.argola : it.materialManual;
      maquina = (it.tempoMin / 60) * p.horaLaser;
      energia = (it.tempoMin / 60) * p.potenciaKw * p.tarifaKwh;
    } else {
      material = it.materialManual;
    }
    const falhaRs = (material + maquina) * (falha / 100);
    const maoObra = (it.maoObraMin / 60) * p.valorHora;
    // DAS é mensal fixo: entra pelo tempo de produção, não por peça.
    // 3D/laser usam o tempo de máquina + mão de obra; gráfica de tabela usa o tempo estimado editável.
    const tempoProducaoMin = it.tipo === "3d" ? it.tempoH * 60 + it.maoObraMin
      : it.tipo === "laser" ? it.tempoMin + it.maoObraMin
      : it.tempoDasMin;
    const das = (tempoProducaoMin / 60) * p.dasHora;
    const custoUn = material + maquina + energia + falhaRs + it.acabamento + maoObra + das;
    const precoUn = it.tipo === "grafica" && it.precoTabela > 0
      ? it.precoTabela
      : custoUn / Math.max(0.05, 1 - margem / 100 - p.taxaPix / 100);
    return { it, material, maquina, energia, falhaRs, maoObra, das, tempoProducaoMin, custoUn, precoUn, total: precoUn * it.qtd, custoTotal: custoUn * it.qtd };
  }), [itens, falha, margem, p]);

  const totalCalculado = linhas.reduce((s, l) => s + l.total, 0);
  const custoTotal = linhas.reduce((s, l) => s + l.custoTotal, 0);
  // Abaixo do mínimo, cobra o mínimo (preço manual digitado por ele continua mandando).
  const aplicadoMinimo = precoManual === "" && totalCalculado > 0 && totalCalculado < Math.max(0, valorMinimo);
  const total = precoManual !== "" ? num(precoManual) : Math.max(totalCalculado, aplicadoMinimo ? Math.max(0, valorMinimo) : 0);
  const sinal = total * (sinalPct / 100);
  const lucro = total * (1 - p.taxaPix / 100) - custoTotal;
  const precoMkt = (total + fixoMkt) / Math.max(0.05, 1 - taxaMkt / 100);
  const soma = (k: "material" | "maquina" | "energia" | "falhaRs" | "maoObra" | "das") =>
    linhas.reduce((s, l) => s + l[k] * l.it.qtd, 0);
  const tempoProducaoH = linhas.reduce((s, l) => s + l.tempoProducaoMin * l.it.qtd, 0) / 60;
  const hoje = new Date().toLocaleDateString("pt-BR");

  const textoWhats = [
    `Olá${cliente ? `, ${cliente}` : ""}! Aqui é da equipe G-Code · Laser e Gráfica. Segue o orçamento:`,
    ...linhas.map((l) => `• ${l.it.qtd}× ${l.it.nome} — ${formatBRL(l.total)}`),
    `Total: ${formatBRL(total)}`,
    `Sinal de ${sinalPct}% para começar: ${formatBRL(sinal)} (restante na retirada)`,
    `Prazo: ${prazoDias} dia(s) após o sinal. Orçamento válido por ${validadeDias} dias.`,
    "Qualquer ajuste é só falar. Bora criar?",
  ].join("\n");


  const baixarPdf = () => {
    const esc = (t: string) => t.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
    const linhasPdf: [string, number, boolean][] = [
      ["G-Code \u00b7 Laser e Gr\u00e1fica", 20, true],
      [`Or\u00e7amento${cliente ? ` para ${cliente}` : ""} \u00b7 ${hoje}`, 12, false],
      ["", 12, false],
      ...linhas.map((l): [string, number, boolean] => [`${l.it.qtd}x ${l.it.nome} - ${formatBRL(l.total)}`, 12, false]),
      ["", 12, false],
      [`Total: ${formatBRL(total)}`, 16, true],
      [`Sinal de ${sinalPct}% para come\u00e7ar: ${formatBRL(sinal)} (restante na retirada)`, 12, false],
      [`Prazo: ${prazoDias} dia(s) ap\u00f3s o sinal \u00b7 Or\u00e7amento v\u00e1lido por ${validadeDias} dias`, 12, false],
      ["", 12, false],
      ["Feito com capricho na G-Code. Bora criar?", 12, false],
    ];
    let y = 800;
    const conteudo = linhasPdf.map(([t, tam, negrito]) => {
      const cmd = `BT /${negrito ? "F2" : "F1"} ${tam} Tf 48 ${y} Td (${esc(t)}) Tj ET`;
      y -= tam + 10; return cmd;
    }).join("\n");
    const objs = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>",
      `<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    ];
    let pdf = "%PDF-1.4\n"; const offsets: number[] = [];
    objs.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
      offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("") +
      `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const bytes = new Uint8Array([...pdf].map((c) => c.charCodeAt(0) & 0xff));
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const a = document.createElement("a");
    a.href = url; a.download = `orcamento-g-code${cliente ? "-" + cliente.toLowerCase().replace(/[^a-z0-9]+/g, "-") : ""}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const N = (label: string, valor: number, onChange: (n: number) => void, step = "any") => (
    <label className={rotulo}>{label}
      <input type="number" inputMode="decimal" step={step} min="0" value={valor || ""}
        onChange={(e) => onChange(num(e.target.value))} className={campo} />
    </label>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px] items-start">
      <div className="grid gap-4 print:hidden">
        <div className={`${cartao} grid gap-3 sm:grid-cols-2`}>
          <label className={rotulo}>Nome do cliente
            <input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Ex.: Maria" className={campo} />
          </label>
          <div className="grid grid-cols-3 gap-2">
            {N("Prazo (dias)", prazoDias, setPrazoDias, "1")}
            {N("Validade (dias)", validadeDias, setValidadeDias, "1")}
            {N("Sinal (%)", sinalPct, setSinalPct, "1")}
          </div>
        </div>

        {linhas.map(({ it, custoUn, precoUn }) => (
          <section key={it.id} className={cartao} aria-label={it.nome}>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="rounded-full px-3 py-1 text-xs font-bold text-white"
                style={{ background: it.tipo === "3d" ? "var(--teal, #167C81)" : it.tipo === "laser" ? "var(--coral)" : "var(--navy)" }}>
                {it.tipo === "3d" ? "Impressão 3D" : it.tipo === "laser" ? "Laser" : "Gráfica"}
              </span>
              <input value={it.nome} onChange={(e) => muda(it.id, { nome: e.target.value })}
                className={`${campo} flex-1 min-w-40`} aria-label="Nome do item" />
              <button type="button" className={btn2} onClick={() => setItens((xs) => xs.filter((x) => x.id !== it.id))}>Remover</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {N("Quantidade", it.qtd, (n) => muda(it.id, { qtd: Math.max(1, Math.round(n)) }), "1")}
              {it.tipo === "3d" && <>
                <label className={rotulo}>Estimativa por tamanho
                  <select className={campo} defaultValue="" onChange={(e) => {
                    const est = ESTIMATIVA_3D[Number(e.target.value)];
                    if (est) muda(it.id, { pesoG: est.pesoG, tempoH: est.tempoH });
                  }}>
                    <option value="">Peso/tempo do fatiador</option>
                    {ESTIMATIVA_3D.map((e, i) => <option key={e.nome} value={i}>{e.nome}</option>)}
                  </select>
                </label>
                {N("Peso (g)", it.pesoG, (n) => muda(it.id, { pesoG: n }))}
                {N("Tempo (horas)", it.tempoH, (n) => muda(it.id, { tempoH: n }))}
                <label className={rotulo}>Filamento
                  <select className={campo} value={it.filamentoKg} onChange={(e) => muda(it.id, { filamentoKg: Number(e.target.value) })}>
                    {FILAMENTOS.map((f) => <option key={f.nome} value={f.kg}>{f.nome} · {formatBRL(f.kg)}/kg</option>)}
                  </select>
                </label>
              </>}
              {it.tipo === "laser" && <>
                <label className={rotulo}>Material
                  <select className={campo} value={it.material} onChange={(e) => muda(it.id, { material: e.target.value })}>
                    <option value="mdf">MDF 3 mm (chapa 30×30 · R$ 1,58)</option>
                    <option value="aluminio">Blank alumínio (R$ 0,95)</option>
                    <option value="manual">Outro (custo manual)</option>
                  </select>
                </label>
                {it.material === "mdf" && <>
                  {N("Largura (cm)", it.larguraCm, (n) => muda(it.id, { larguraCm: n }))}
                  {N("Altura (cm)", it.alturaCm, (n) => muda(it.id, { alturaCm: n }))}
                </>}
                {it.material === "aluminio" && N("Argola (R$/un., 0 se não souber)", it.argola, (n) => muda(it.id, { argola: n }))}
                {it.material === "manual" && N("Material (R$/un.)", it.materialManual, (n) => muda(it.id, { materialManual: n }))}
                {N("Tempo de máquina (min/un.)", it.tempoMin, (n) => muda(it.id, { tempoMin: n }))}
              </>}
              {it.tipo === "grafica" && <>
                <label className={rotulo}>Item da tabela
                  <select className={campo} value={it.nome} onChange={(e) => {
                    const g = GRAFICA.find((x) => x.nome === e.target.value);
                    if (g) muda(it.id, { nome: g.nome, precoTabela: g.preco });
                  }}>
                    {GRAFICA.map((g) => <option key={g.nome} value={g.nome}>{g.nome}{g.preco ? ` · ${formatBRL(g.preco)}` : ""}</option>)}
                  </select>
                </label>
                {N("Preço (R$/un.)", it.precoTabela, (n) => muda(it.id, { precoTabela: n }))}
                {N("Custo material (R$/un.)", it.materialManual, (n) => muda(it.id, { materialManual: n }))}
                {N("Tempo de produção p/ DAS (min/un.)", it.tempoDasMin, (n) => muda(it.id, { tempoDasMin: n }))}
              </>}
              {N("Acabamento (R$/un.)", it.acabamento, (n) => muda(it.id, { acabamento: n }))}
              {N("Mão de obra (min/un.)", it.maoObraMin, (n) => muda(it.id, { maoObraMin: n }))}
            </div>
            <p className="mt-3 text-sm text-[var(--soft)]">
              Custo seu: <b>{formatBRL(custoUn)}/un.</b> · Preço: <b>{formatBRL(precoUn)}/un.</b> · Item: <b>{formatBRL(precoUn * it.qtd)}</b>
            </p>
            {it.preset && (
              <p className="mt-1 text-sm text-[var(--soft)]">
                Comparando com o preço fechado: {KITS_PE_DE_GALINHA.map((k) => `kit ${k.qtd} = ${formatBRL(k.preco / k.qtd)}/un.`).join(" · ")}.
                Acima é o calculado (blank R$ 0,95 + argola + gravação de 30 s); ajuste quantidade, argola e mão de obra.
              </p>
            )}
          </section>
        ))}

        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn2} onClick={() => setItens((xs) => [...xs, novoItem("3d")])}>+ Item 3D</button>
          <button type="button" className={btn2} onClick={() => setItens((xs) => [...xs, novoItem("laser")])}>+ Item laser</button>
          <button type="button" className={btn2} onClick={() => setItens((xs) => [...xs, novoItem("grafica")])}>+ Item gráfica</button>
          <button type="button" className={btn2} onClick={() => setItens((xs) => [...xs, novoPeDeGalinha()])}>+ Chaveiro pé de galinha (laser calculado)</button>
        </div>
      </div>

      <aside className={`${cartao} print:hidden lg:sticky lg:top-4`}>
        <h2 className="text-xl font-bold mb-3">Sua conta (o cliente não vê)</h2>
        <dl className="grid gap-1 text-sm">
          {([["Material", soma("material")], ["Máquina", soma("maquina")], ["Energia", soma("energia")],
            [`Falha (${falha}%)`, soma("falhaRs")],
            ["Acabamento", linhas.reduce((s, l) => s + l.it.acabamento * l.it.qtd, 0)],
            ["Mão de obra", soma("maoObra")],
            [`DAS (${tempoProducaoH.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}h × ${formatBRL(p.dasHora)}/h)`, soma("das")]] as [string, number][]).map(([k, v]) => (
            <div key={k} className="flex justify-between"><dt className="text-[var(--soft)]">{k}</dt><dd className="tabular-nums">{formatBRL(v)}</dd></div>
          ))}
          <div className="flex justify-between border-t border-[var(--line)] pt-2 font-bold">
            <dt>Custo total</dt><dd className="tabular-nums">{formatBRL(custoTotal)}</dd>
          </div>
          <div className="flex justify-between" style={{ color: lucro < 0 ? "var(--coral)" : undefined }}>
            <dt>Lucro no Pix</dt><dd className="tabular-nums font-bold">{formatBRL(lucro)}</dd>
          </div>
        </dl>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {N("Taxa de falha (%)", falha, setFalha, "1")}
          {N("Margem (%)", margem, setMargem, "1")}
        </div>
        <label className={`${rotulo} mt-3`}>Total final (vazio = calculado {formatBRL(totalCalculado)})
          <input inputMode="decimal" value={precoManual} placeholder={totalCalculado.toFixed(2).replace(".", ",")}
            onChange={(e) => setPrecoManual(e.target.value)} className={campo} />
        </label>
        <div className="mt-3">
          {N("Valor mínimo do pedido (R$)", valorMinimo, setValorMinimo)}
          <p className="text-xs text-[var(--soft)] mt-1">
            Base do padrão: 1h mínima de produção = mão de obra {formatBRL(p.valorHora)}/h + DAS {formatBRL(p.dasHora)}/h
            = {formatBRL(p.valorHora + p.dasHora)}, arredondado pra {formatBRL(minimoSugerido)}. Pode mudar.
          </p>
          {aplicadoMinimo && (
            <p className="text-sm font-bold mt-1" style={{ color: "var(--coral)" }}>
              Aplicado valor mínimo: calculado {formatBRL(totalCalculado)} → cobra {formatBRL(total)}.
            </p>
          )}
        </div>
        <p className="mt-3 text-2xl font-bold">Total {formatBRL(total)}</p>
        <p className="text-sm text-[var(--soft)]">Sinal de {sinalPct}%: {formatBRL(sinal)} · Prazo {prazoDias} dia(s) · Validade {validadeDias} dias</p>

        <div className="mt-4 rounded-xl bg-[var(--sel)] p-3">
          <h3 className="font-bold text-sm mb-2">Preço pra marketplace (taxa embutida)</h3>
          <div className="grid grid-cols-2 gap-2">
            {N("Taxa (%)", taxaMkt, setTaxaMkt, "1")}
            {N("Fixo (R$)", fixoMkt, setFixoMkt)}
          </div>
          <div className="flex gap-2 mt-2">
            <button type="button" className={`${btn2} min-h-9 px-3 text-xs`} onClick={() => { setTaxaMkt(Math.round(p.mlComissao)); setFixoMkt(p.mlFixo); }}>Mercado Livre</button>
            <button type="button" className={`${btn2} min-h-9 px-3 text-xs`} onClick={() => { setTaxaMkt(Math.round(p.shpPct)); setFixoMkt(p.shpFixo); }}>Shopee</button>
          </div>
          <p className="mt-2 font-bold">Anunciar por {formatBRL(precoMkt)}</p>
        </div>

        <div className="grid gap-2 mt-4">
          <button type="button" className={btn} onClick={baixarPdf}>Baixar PDF do orçamento</button>
          <a className={`${btn2} text-center`} target="_blank" rel="noopener"
            href={`https://wa.me/?text=${encodeURIComponent(textoWhats)}`}>Mandar resumo no WhatsApp</a>
        </div>
      </aside>

      {/* Folha do cliente: só isto sai no PDF */}
      <section className="hidden print:block col-span-full text-black" aria-hidden>
        <h1 style={{ fontSize: 26, fontWeight: 800 }}>G-Code · Laser e Gráfica</h1>
        <p>Orçamento{cliente ? ` para ${cliente}` : ""} · {hoje}</p>
        <table style={{ width: "100%", marginTop: 16, borderCollapse: "collapse" }}>
          <thead><tr>{["Item", "Qtd.", "Valor"].map((h) => (
            <th key={h} style={{ textAlign: "left", borderBottom: "2px solid #0E3A4F", padding: 6 }}>{h}</th>))}</tr></thead>
          <tbody>
            {linhas.map((l) => (
              <tr key={l.it.id}>
                <td style={{ padding: 6, borderBottom: "1px solid #ddd" }}>{l.it.nome}</td>
                <td style={{ padding: 6, borderBottom: "1px solid #ddd" }}>{l.it.qtd}</td>
                <td style={{ padding: 6, borderBottom: "1px solid #ddd" }}>{formatBRL(l.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ marginTop: 16, fontSize: 20 }}><b>Total: {formatBRL(total)}</b></p>
        <p>Sinal de {sinalPct}% para começar: {formatBRL(sinal)} · restante na retirada</p>
        <p>Prazo: {prazoDias} dia(s) após o sinal · Orçamento válido por {validadeDias} dias</p>
        <p style={{ marginTop: 12 }}>Feito com capricho na G-Code. Bora criar?</p>
      </section>
      <style>{`@media print { header, nav { display: none !important; } body { background: #fff !important; } }`}</style>
    </div>
  );
}
