"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { fotoDoProduto } from "@/lib/encarte";

type Item = { nome: string; desc: string; preco: string };
type Secao = { titulo: string; itens: Item[] };

function Cardapio() {
  const sp = useSearchParams();
  let dados: { n: string; z: string; s: Secao[] } | null = null;
  try {
    const d = sp.get("d") || "";
    dados = JSON.parse(decodeURIComponent(escape(atob(d.replace(/-/g, "+").replace(/_/g, "/")))));
  } catch { dados = null; }
  if (!dados) return <main style={{ padding: 24, fontFamily: "Arial" }}><h1>Cardápio não encontrado</h1><p>Confira o link ou peça um novo à loja.</p></main>;
  const zap = dados.z.replace(/\D/g, "");
  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: 16, fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ textAlign: "center", margin: "12px 0 4px" }}>{dados.n}</h1>
      <p style={{ textAlign: "center", color: "#64748b", marginTop: 0 }}>Cardápio digital · toque em pedir e o pedido vai pro WhatsApp da loja</p>
      {dados.s.map((s) => (
        <section key={s.titulo}>
          <h2 style={{ borderBottom: "3px solid #facc15", paddingBottom: 4 }}>{s.titulo}</h2>
          {s.itens.map((i) => {
            const foto = fotoDoProduto(i.nome);
            const msg = encodeURIComponent(`Olá, ${dados!.n}! Quero pedir: ${i.nome} — R$ ${i.preco}`);
            return (
              <article key={i.nome} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderBottom: "1px solid #e2e8f0" }}>
                {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt={i.nome} style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 12 }} />}
                <div style={{ flex: 1 }}>
                  <b>{i.nome}</b>
                  {i.desc && <div style={{ color: "#64748b", fontSize: 13 }}>{i.desc}</div>}
                  <div style={{ fontWeight: 900, color: "#166534" }}>R$ {i.preco}</div>
                </div>
                {zap && <a href={`https://wa.me/${zap.startsWith("55") ? zap : "55" + zap}?text=${msg}`} target="_blank" rel="noopener" style={{ background: "#25D366", color: "#fff", fontWeight: 800, padding: "10px 14px", borderRadius: 12, textDecoration: "none" }}>Pedir</a>}
              </article>
            );
          })}
        </section>
      ))}
      <p style={{ textAlign: "center", color: "#94a3b8", fontSize: 12, marginTop: 24 }}>Cardápio digital G-Code · gcodecaravelas.com.br</p>
    </main>
  );
}
export default function Pagina() { return <Suspense><Cardapio /></Suspense>; }
