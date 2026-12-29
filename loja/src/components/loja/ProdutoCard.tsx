"use client";

import type { Produto } from "@/lib/types";
import { formatBRL, fotoUrl, precoTexto, STATUS_LABEL } from "@/lib/format";
import { useCarrinho } from "./Carrinho";
import Compartilhar from "@/components/Compartilhar";

export default function ProdutoCard({ p, descricaoCompleta = false }: { p: Produto; descricaoCompleta?: boolean }) {
  const { pedido, muda } = useCarrinho();
  const img = fotoUrl([...p.produto_imagens].sort((a, b) => a.ordem - b.ordem)[0]);
  const q = pedido[p.id] ?? 0;
  const vendido = p.status === "vendido";
  const esgotado = p.status === "disponivel" && p.controla_estoque && p.estoque <= 0;
  // Acessório de prateleira: o cliente reserva no site e retira no horário da loja (ou combina).
  const pronta = p.tipo === "tiragem" && p.status === "disponivel" && !esgotado;
  const resumo = { id: p.id, titulo: p.titulo, preco: p.preco != null ? precoTexto(p) : "" };
  const kitQtd = Number(p.titulo.match(/kit\s+(?:com\s+)?(\d+)/i)?.[1] ?? 0);
  const precoUnitario = p.preco != null && !p.preco_a_partir_de && kitQtd > 1 ? Number(p.preco) / kitQtd : null;

  return (
    <article className={`card ${q ? "on" : ""}`}>
      <div className="pic">
        {p.codigo ? (
          <a href={`/p/${p.codigo}`} tabIndex={-1} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {img && <img src={img} alt="" loading="lazy" />}
          </a>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          img && <img src={img} alt={p.titulo} loading="lazy" />
        )}
        {img ? (
          <span className={`tag ${p.foto_real ? "" : "p"}`}>{p.foto_real ? "foto real" : "imagem ilustrativa"}</span>
        ) : (
          <span className="sem-foto" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" width={56} height={56} />
            <small>foto em breve</small>
          </span>
        )}
      </div>
      <div className="body">
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`st ${esgotado ? "vendido" : p.status}`}>{esgotado ? "Esgotado" : STATUS_LABEL[p.status]}</span>
          {p.dimensoes && <span style={{ fontSize: 13, color: "var(--soft)" }}>{p.dimensoes}</span>}

        </div>
        <h3>{p.codigo ? <a className="tit-link" href={`/p/${p.codigo}`}>{p.titulo}</a> : p.titulo}</h3>
        {p.status === "sob_encomenda" && p.prazo_producao_dias ? (
          <p className="prazo">Pronto em até {p.prazo_producao_dias} dias úteis</p>
        ) : null}
        {(p.marca || p.compatibilidade) && (
          <p style={{ fontSize: 13 }}>{[p.marca, p.compatibilidade].filter(Boolean).join(" · ")}</p>
        )}
        {p.descricao && (
          <p className="desc" style={descricaoCompleta ? { display: "block", overflow: "visible" } : undefined}>
            {p.descricao}
          </p>
        )}
        {p.personalizacao_url && (
          <a className="mk" href={p.personalizacao_url} target={p.personalizacao_url.includes("wa.me") ? "_blank" : undefined} rel="noopener">
            {p.personalizacao_url.includes("wa.me") ? "Personalizar com nome e data no WhatsApp →" : "Crie o seu agora →"}
          </a>
        )}
        <div className="foot">
          <span>
            <span className="price">{precoTexto(p)}</span>
            {precoUnitario != null && (
              <small style={{ display: "block", fontSize: 12, color: "var(--soft)" }}>{formatBRL(precoUnitario)} por unidade</small>
            )}
          </span>
          {vendido || esgotado ? null : q ? (
            <span className="step">
              <button type="button" aria-label={`Tirar uma unidade de ${p.titulo}`} onClick={() => muda(resumo, -1)}>
                −
              </button>
              <b>{q}</b>
              <button type="button" aria-label={`Mais uma unidade de ${p.titulo}`} onClick={() => muda(resumo, 1)}>
                +
              </button>
            </span>
          ) : (
            <button className="add" type="button" onClick={() => muda(resumo, 1)}>
              {pronta ? "Reservar" : "Quero este"}
            </button>
          )}
        </div>
        {pronta && (
          <p className="prazo" style={{ marginTop: 6 }}>
            Pronta entrega · reserve e retire seg a sáb, 7h às 9h, ou em horário combinado
          </p>
        )}
        {p.ml_url && (
          <a className="ml" href={p.ml_url} target="_blank" rel="noopener">
            Também no Mercado Livre ↗
          </a>
        )}
        {p.codigo && (
          <Compartilhar
            url={`https://gcodecaravelas.com.br/p/${p.codigo}`}
            titulo={p.titulo}
            texto={`${p.titulo} · ${precoTexto(p)} na G-Code`}
            imagem={img}
          />
        )}
      </div>
    </article>
  );
}

export function Grade({ produtos }: { produtos: Produto[] }) {
  return (
    <div className="cards-grid">
      {produtos.map((p) => (
        <ProdutoCard key={p.id} p={p} />
      ))}
    </div>
  );
}
