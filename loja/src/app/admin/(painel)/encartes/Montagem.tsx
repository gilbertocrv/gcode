"use client";

import { useState } from "react";
import { type Dados, type Produto, type TipoEncarte, EXEMPLO, TEMAS, VAZIO, lerLista, lerPedido, medidas, nomeCompleto } from "@/lib/encarte";
import { Escala, Folhas } from "@/components/encarte/Folha";
import { btn, btn2, campo, cartao, rotulo } from "@/components/admin/ui";

const lerArquivo = (f: File) =>
  new Promise<string>((ok) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.readAsDataURL(f);
  });

export default function Montagem() {
  const [texto, setTexto] = useState("");
  const [impressao, setImpressao] = useState("");
  const [d, setD] = useState<Dados>({
    tipo: "encarte", tema: TEMAS[0], loja: "Mercado Exemplo", titulo: "Ofertas da Semana",
    validade: "Válido até domingo ou enquanto durar o estoque", rodape: "Endereço · WhatsApp", produtos: EXEMPLO, tamanho: "A4",
  });
  const [fotos, setFotos] = useState<Record<number, string>>({});
  const [logo, setLogo] = useState("");
  const [aviso, setAviso] = useState("");

  const ler = () => {
    const p = lerPedido(texto);
    if (!p.produtos?.length) {
      const l = lerLista(texto, 30);
      if (!l.length) return setAviso("Não achei produtos no texto. Cole a mensagem inteira do cliente.");
      setD((x) => ({ ...x, produtos: l }));
      setFotos({});
      return setAviso(`Lista lida: ${l.length} produtos. Confira os campos.`);
    }
    const { impressao: imp, ...resto } = p;
    setD((x) => ({ ...x, ...resto, tamanho: resto.tamanho?.startsWith("A3 dobrado") ? "A4" : resto.tamanho ?? x.tamanho }));
    setImpressao(imp ?? "");
    setFotos({});
    setAviso(`Pedido lido: ${p.produtos.length} produtos${p.loja ? ` · ${p.loja}` : ""}. Agora coloque as fotos.`);
  };

  const mudar = (i: number, k: keyof Produto, v: string) =>
    setD((x) => ({ ...x, produtos: x.produtos.map((p, j) => (j === i ? { ...p, [k]: v } : p)) }));

  const foto = async (i: number, f?: File | null) => {
    if (!f || !f.type.startsWith("image/")) return;
    const url = await lerArquivo(f);
    setFotos((x) => ({ ...x, [i]: url }));
  };

  const colar = (i: number) => async (e: React.ClipboardEvent) => {
    const item = [...e.clipboardData.items].find((it) => it.type.startsWith("image/"));
    if (item) {
      e.preventDefault();
      await foto(i, item.getAsFile());
    }
  };

  const m = medidas(d.tamanho);
  const validos = d.produtos.map((p, i) => ({ p, i })).filter(({ p }) => p.nome.trim());
  const semFoto = validos.filter(({ i }) => !fotos[i]).length;

  return (
    <>
      <style>{`
        @page { size: ${m.css}; margin: 0; }
        @media print {
          body * { visibility: hidden !important; }
          #encarte-print, #encarte-print * { visibility: visible !important; }
          #encarte-print { position: absolute; left: 0; top: 0; display: block !important; }
          #encarte-print .encarte-caixa { height: auto !important; overflow: visible !important; }
          #encarte-print .encarte-folha { transform: none !important; box-shadow: none !important; }
          #encarte-print .encarte-folha > div { break-after: page; }
          #encarte-print * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
      <div className="grid gap-5 lg:grid-cols-[400px_minmax(0,1fr)]">
        <aside className={`${cartao} flex flex-col gap-3 self-start print:hidden`}>
          <label className={rotulo}>
            1 · Cole aqui a mensagem do cliente (WhatsApp)
            <textarea value={texto} onChange={(e) => setTexto(e.target.value)} className={campo} rows={6}
              placeholder={"Olá, G-Code! Montei meu encarte...\nLoja: ...\n- Arroz tipo 1 · Tio João · 5 kg · por R$ 19,90 /un\n\nOu só uma lista: um produto por linha."} />
          </label>
          <button type="button" className={btn} onClick={ler}>Ler pedido</button>
          {aviso && <p className="text-sm" style={{ color: "var(--soft)" }}>{aviso}</p>}
          {impressao && <p className="text-sm"><b>Impressão pedida:</b> {impressao}</p>}

          <div className="grid grid-cols-2 gap-2">
            <label className={rotulo}>
              Tipo
              <select className={campo} value={d.tipo} onChange={(e) => setD({ ...d, tipo: e.target.value as TipoEncarte })}>
                <option value="encarte">Encarte</option>
                <option value="cartaz">Cartaz (1 por folha)</option>
              </select>
            </label>
            <label className={rotulo}>
              Tamanho
              <select className={campo} value={d.tamanho} onChange={(e) => setD({ ...d, tamanho: e.target.value })}>
                <option>A4</option>
                <option>A5</option>
                <option value="A3 montado com 2 folhas A4 lado a lado">A3 deitado</option>
              </select>
            </label>
            <label className={rotulo}>
              Tema
              <select className={campo} value={d.tema.id} onChange={(e) => setD({ ...d, tema: TEMAS.find((t) => t.id === e.target.value) ?? TEMAS[0] })}>
                {TEMAS.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </label>
            <label className={rotulo}>
              Logo do cliente
              <input type="file" accept="image/*" className="text-xs" onChange={async (e) => e.target.files?.[0] && setLogo(await lerArquivo(e.target.files[0]))} />
            </label>
          </div>
          {(["loja", "titulo", "validade", "rodape"] as const).map((k) => (
            <label key={k} className={rotulo}>
              {{ loja: "Loja", titulo: "Título / faixa", validade: "Validade", rodape: "Rodapé" }[k]}
              <input className={campo} value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} />
            </label>
          ))}

          <p className={rotulo}>2 · Fotos dos produtos {semFoto ? `· faltam ${semFoto}` : "· completas ✓"}</p>
          <p className="text-xs" style={{ color: "var(--soft)" }}>
            Para cada produto: &quot;Buscar foto&quot; abre a pesquisa com nome, marca e peso. Copie a imagem e cole (Ctrl+V) no
            quadro do produto, ou arraste/escolha o arquivo. Prefira foto de fundo branco, de boa resolução.
          </p>
          {d.produtos.map((p, i) => (
            <div key={i} className="rounded-xl border p-2 flex flex-col gap-1" style={{ borderColor: "var(--line, #e2e8f0)" }}>
              <div className="grid grid-cols-[1fr_28px] gap-1">
                <input className={campo} value={p.nome} onChange={(e) => mudar(i, "nome", e.target.value)} placeholder="Produto" />
                <button type="button" aria-label="Remover" onClick={() => setD({ ...d, produtos: d.produtos.filter((_, j) => j !== i) })}>×</button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                <input className={campo} value={p.marca} onChange={(e) => mudar(i, "marca", e.target.value)} placeholder="Marca" />
                <input className={campo} value={p.peso} onChange={(e) => mudar(i, "peso", e.target.value)} placeholder="Peso" />
              </div>
              <div className="grid grid-cols-3 gap-1">
                <input className={campo} value={p.de} onChange={(e) => mudar(i, "de", e.target.value)} placeholder="de R$" />
                <input className={campo} value={p.por} onChange={(e) => mudar(i, "por", e.target.value)} placeholder="por R$" />
                <input className={campo} value={p.unidade} onChange={(e) => mudar(i, "unidade", e.target.value)} placeholder="un" />
              </div>
              <div
                tabIndex={0}
                onPaste={colar(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); foto(i, e.dataTransfer.files?.[0]); }}
                className="flex items-center gap-2 rounded-lg border border-dashed p-1 text-xs outline-none focus:ring-2"
              >
                {fotos[i] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={fotos[i]} alt="" style={{ width: 44, height: 44, objectFit: "contain", background: "#fff" }} />
                ) : (
                  <span style={{ width: 44, textAlign: "center" }}>📷</span>
                )}
                <span className="flex-1">Clique aqui e Ctrl+V, ou arraste a foto</span>
                <label className="underline cursor-pointer">
                  arquivo
                  <input type="file" accept="image/*" hidden onChange={(e) => foto(i, e.target.files?.[0])} />
                </label>
                <a className="underline" target="_blank" rel="noopener"
                  href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(`${nomeCompleto(p)} ${p.peso} embalagem fundo branco`)}`}>
                  Buscar foto
                </a>
                {fotos[i] && <button type="button" className="underline" onClick={() => setFotos((x) => { const y = { ...x }; delete y[i]; return y; })}>tirar</button>}
              </div>
            </div>
          ))}
          <button type="button" className={btn2} onClick={() => setD({ ...d, produtos: [...d.produtos, { ...VAZIO }] })}>+ Produto</button>

          <p className={rotulo}>3 · Imprimir</p>
          <button type="button" className={btn} onClick={() => window.print()}>Imprimir / salvar PDF</button>
          <p className="text-xs" style={{ color: "var(--soft)" }}>
            Na janela de impressão: tamanho {m.css}, escala 100%, margens &quot;nenhuma&quot; e &quot;gráficos de fundo&quot; ligado.
            Salve o PDF e mande como prova para o cliente aprovar antes de imprimir a tiragem.
          </p>
        </aside>

        <div id="encarte-print" className="flex flex-col gap-6">
          {d.tipo === "cartaz" ? (
            validos.map(({ p, i }) => (
              <Escala key={i} w={m.w} h={m.h}>
                <Folhas dados={{ ...d, produtos: [p] }} fotos={fotos[i] ? { 0: fotos[i] } : {}} logo={logo} modo="montagem" />
              </Escala>
            ))
          ) : (
            <Escala w={m.w} h={m.h}>
              <Folhas dados={d} fotos={fotos} logo={logo} modo="montagem" />
            </Escala>
          )}
        </div>
      </div>
    </>
  );
}
