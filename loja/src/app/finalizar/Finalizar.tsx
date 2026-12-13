"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import type { Produto } from "@/lib/types";
import { formatBRL, precoTexto } from "@/lib/format";
import { finalizarPedido, type FinalizarState } from "./actions";

type P = Pick<Produto, "id" | "titulo" | "dimensoes" | "preco" | "preco_a_partir_de" | "status" | "prazo_producao_dias" | "personalizacao_url">;
type Entrega = "retirada" | "envio" | "combinar";
const CHAVE = "gcode-pedido-v2";
const campo = "w-full min-h-11 rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 text-base focus:outline-3 focus:outline-[var(--coral)] focus:outline-offset-1";
const rotulo = "flex flex-col gap-1 text-sm text-[var(--soft)]";

export default function Finalizar({ produtos }: { produtos: P[] }) {
  const [pedido, setPedido] = useState<Record<string, number> | null>(null);
  const [notas, setNotas] = useState<Record<string, string>>({});
  const [entrega, setEntrega] = useState<Entrega | null>(null);
  const [cep, setCep] = useState("");
  const [end, setEnd] = useState({ rua: "", bairro: "", cidade: "", uf: "" });
  const [opcoes, setOpcoes] = useState<{ id: number; nome: string; empresa: string; preco: number; prazo: number }[] | null>(null);
  const [freteId, setFreteId] = useState<string>("");
  const [freteMsg, setFreteMsg] = useState<string | null>(null);
  const [calculando, setCalculando] = useState(false);
  const [estado, acao, enviando] = useActionState<FinalizarState, FormData>(finalizarPedido, {});

  useEffect(() => {
    try { setPedido(JSON.parse(localStorage.getItem(CHAVE) ?? "{}")); } catch { setPedido({}); }
  }, []);

  if (pedido === null) return <p className="text-[var(--soft)]">Carregando…</p>;
  const itens = Object.entries(pedido)
    .map(([id, q]) => ({ p: produtos.find((x) => x.id === id), q }))
    .filter((x): x is { p: P; q: number } => !!x.p);

  if (!itens.length) return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6">
      <p>Seu pedido está vazio.</p>
      <Link href="/" className="btn wa mt-4 inline-flex">Escolher peças</Link>
    </div>
  );

  const fechado = itens.every(({ p }) => p.preco != null && !p.preco_a_partir_de);
  const escolhido = opcoes?.find((o) => String(o.id) === freteId) ?? null;

  async function calcular() {
    const c = cep.replace(/\D/g, "");
    if (c.length !== 8) { setFreteMsg("Digite o CEP com 8 números."); return; }
    setCalculando(true); setFreteMsg(null); setOpcoes(null); setFreteId("");
    try {
      fetch(`https://viacep.com.br/ws/${c}/json/`).then((r) => r.json()).then((v) => {
        if (!v.erro) setEnd({ rua: v.logradouro ?? "", bairro: v.bairro ?? "", cidade: v.localidade ?? "", uf: v.uf ?? "" });
      }).catch(() => {});
      const r = await fetch("/api/frete", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cep: c, itens: itens.map(({ p, q }) => ({ produto_id: p.id, quantidade: q })) }) });
      const j = await r.json();
      if (!j.disponivel) { setFreteMsg("O cálculo automático ainda não está ativo. Escolha “combinar pelo WhatsApp”."); return; }
      if (j.erro) { setFreteMsg(j.erro); return; }
      if (!j.opcoes.length) { setFreteMsg("Nenhuma transportadora atende esse CEP. Escolha retirada ou combinar pelo WhatsApp."); return; }
      setOpcoes(j.opcoes); setFreteId(String(j.opcoes[0].id));
    } catch { setFreteMsg("Não foi possível calcular agora. Tente de novo."); }
    finally { setCalculando(false); }
  }
  const totalProdutos = itens.reduce((s, { p, q }) => s + (p.preco ?? 0) * q, 0);
  const prazoProducao = Math.max(0, ...itens.map(({ p }) => p.status === "sob_encomenda" ? (p.prazo_producao_dias ?? 0) : 0));
  const faltaEntrega = !entrega;
  const faltaFrete = entrega === "envio" && !escolhido;
  const totalFinal = totalProdutos + (entrega === "envio" && escolhido ? escolhido.preco : 0);
  const payload = JSON.stringify(itens.map(({ p, q }) => ({
    produto_id: p.id, quantidade: q, ...(notas[p.id] ? { personalizacao: { nota: notas[p.id] } } : {}),
  })));

  return (
    <form action={(f) => { acao(f); }} className="flex flex-col gap-5">
      <input type="hidden" name="itens" value={payload} />
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
        <h2 className="text-xl mb-2">Como funciona</h2>
        <ol className="grid gap-2 text-sm sm:grid-cols-2">
          <li><b>1. Pedido</b><br /><span className="text-[var(--soft)]">Você confirma aqui e paga por Pix/cartão, ou recebe o orçamento quando o preço depende da peça.</span></li>
          <li><b>2. Personalização</b><br /><span className="text-[var(--soft)]">Escreva nome, frase, cor e tamanho abaixo. Logo ou foto você envia pelo WhatsApp depois do pedido.</span></li>
          <li><b>3. Prévia</b><br /><span className="text-[var(--soft)]">Mandamos a arte para você aprovar antes de produzir.</span></li>
          <li><b>4. Produção e entrega</b><br /><span className="text-[var(--soft)]">{prazoProducao ? `Produção em até ${prazoProducao} dias úteis após a aprovação da prévia, mais o prazo de entrega.` : "Avisamos pelo WhatsApp quando estiver pronto para retirada ou postagem."}</span></li>
        </ol>
      </section>
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
        <h2 className="text-xl mb-3">Suas peças</h2>
        <ul className="flex flex-col gap-4">
          {itens.map(({ p, q }) => (
            <li key={p.id}>
              <div className="flex justify-between gap-3">
                <b>{q}× {p.titulo}</b>
                <span className="whitespace-nowrap text-right">
                  {p.preco != null && !p.preco_a_partir_de && q > 1 ? <><b>{formatBRL(Number(p.preco) * q)}</b><br /><small className="text-[var(--soft)]">{formatBRL(Number(p.preco))} cada</small></> : precoTexto(p)}
                </span>
              </div>
              <p className="text-sm text-[var(--soft)]">
                {[p.dimensoes, p.status === "sob_encomenda" && p.prazo_producao_dias ? `produção em até ${p.prazo_producao_dias} dias úteis após aprovar a prévia` : p.status === "disponivel" ? "pronta entrega" : null].filter(Boolean).join(" · ")}
              </p>
              <label className={`${rotulo} mt-2`}>
                Personalização desta peça
                <textarea
                  className={`${campo} py-2 text-sm`}
                  rows={3}
                  placeholder={p.personalizacao_url ? "Cole o código da personalização, se você já criou. Se não criou, escreva nome/frase, cor, tamanho e o que quer gravar." : "Ex.: nome “Ana”, frase “Obrigado!”, cor azul, tamanho 25×25 cm. Se tiver logo ou foto, envie pelo WhatsApp após o pedido."}
                  value={notas[p.id] ?? ""}
                  onChange={(e) => setNotas((n) => ({ ...n, [p.id]: e.target.value }))}
                  maxLength={800}
                />
              </label>
              <p className="text-xs text-[var(--soft)] mt-1">Não sabe todos os detalhes agora? Escreva o que já sabe; confirmamos com você antes da prévia.</p>
              {p.personalizacao_url && <a href={p.personalizacao_url} target="_blank" className="text-sm underline">Criar a personalização desta peça ↗</a>}
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-[var(--line)] pt-3 text-sm flex flex-col gap-1">
          {fechado ? <>
            <p className="flex justify-between"><span>Peças</span><b>{formatBRL(totalProdutos)}</b></p>
            <p className="flex justify-between"><span>Entrega</span><span>{entrega === "retirada" ? "Grátis · retirada na loja" : entrega === "envio" ? (escolhido ? formatBRL(escolhido.preco) : "calcule pelo CEP abaixo") : entrega === "combinar" ? "a combinar pelo WhatsApp" : "escolha abaixo"}</span></p>
            <p className="flex justify-between text-lg pt-1"><span>{entrega === "retirada" || escolhido ? "Total" : "Total das peças"}</span><b>{entrega === "combinar" ? `${formatBRL(totalProdutos)} + entrega` : formatBRL(totalFinal)}</b></p>
          </> : <p>Algumas peças dependem de orçamento. Mandamos o valor final pelo WhatsApp e você paga pelo link do pedido.</p>}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 flex flex-col gap-3">
        <h2 className="text-xl">Como você quer receber? *</h2>
        <input type="hidden" name="entrega" value={entrega ?? ""} />
        <input type="hidden" name="frete_id" value={entrega === "envio" ? freteId : ""} />
        {([["retirada", "Retirar na loja (Caravelas)", "Grátis. Retirada de segunda a sábado, das 7h às 9h, ou em horário combinado antecipadamente. Avisamos pelo WhatsApp quando estiver pronto."],
           ["envio", "Enviar para o meu endereço", "Calcule o frete pelo CEP: Correios e transportadoras."],
           ["combinar", "Combinar a entrega pelo WhatsApp", "Para entrega local ou se o seu CEP não aparecer."]] as const).map(([v, t, d]) => (
          <label key={v} className="flex items-start gap-3 rounded-xl border-[1.5px] p-3 cursor-pointer" style={{ borderColor: entrega === v ? "var(--teal)" : "var(--line)" }}>
            <input type="radio" checked={entrega === v} onChange={() => setEntrega(v)} className="mt-1 size-5 accent-[var(--teal)]" />
            <span><b>{t}</b><br /><span className="text-sm text-[var(--soft)]">{d}</span></span>
          </label>
        ))}
        {entrega && entrega !== "retirada" && (
          <div className="grid gap-3 sm:grid-cols-6 mt-2">
            <label className={`${rotulo} sm:col-span-2`}>CEP *
              <input name="cep" value={cep} onChange={(e) => setCep(e.target.value)} inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" required className={campo} />
            </label>
            {entrega === "envio" && (
              <div className="sm:col-span-4 flex items-end">
                <button type="button" onClick={calcular} disabled={calculando} className="min-h-11 rounded-xl bg-[var(--sel)] px-4 font-semibold cursor-pointer disabled:opacity-60">
                  {calculando ? "Calculando…" : "Calcular frete"}
                </button>
              </div>
            )}
            {freteMsg && <p className="sm:col-span-6 text-sm text-[var(--coral)]">{freteMsg}</p>}
            {entrega === "envio" && opcoes && (
              <div className="sm:col-span-6 flex flex-col gap-2">
                {opcoes.map((o) => (
                  <label key={o.id} className="flex items-center gap-3 rounded-xl border p-3 cursor-pointer" style={{ borderColor: freteId === String(o.id) ? "var(--teal)" : "var(--line)" }}>
                    <input type="radio" checked={freteId === String(o.id)} onChange={() => setFreteId(String(o.id))} className="size-5 accent-[var(--teal)]" />
                    <span className="flex-1"><b>{o.empresa} {o.nome}</b> <span className="text-sm text-[var(--soft)]">· até {o.prazo} dias úteis após a postagem</span></span>
                    <b className="tabular-nums">{formatBRL(o.preco)}</b>
                  </label>
                ))}
              </div>
            )}
            <label className={`${rotulo} sm:col-span-4`}>Rua *<input name="rua" value={end.rua} onChange={(e) => setEnd({ ...end, rua: e.target.value })} autoComplete="address-line1" required className={campo} /></label>
            <label className={`${rotulo} sm:col-span-2`}>Número *<input name="numero" autoComplete="address-line2" required className={campo} /></label>
            <label className={`${rotulo} sm:col-span-3`}>Complemento<input name="complemento" className={campo} /></label>
            <label className={`${rotulo} sm:col-span-3`}>Bairro<input name="bairro" value={end.bairro} onChange={(e) => setEnd({ ...end, bairro: e.target.value })} className={campo} /></label>
            <label className={`${rotulo} sm:col-span-4`}>Cidade *<input name="cidade_end" value={end.cidade} onChange={(e) => setEnd({ ...end, cidade: e.target.value })} autoComplete="address-level2" required className={campo} /></label>
            <label className={`${rotulo} sm:col-span-2`}>UF *<input name="uf_end" value={end.uf} onChange={(e) => setEnd({ ...end, uf: e.target.value })} maxLength={2} required className={campo} /></label>
            {entrega === "envio" && (
              <label className={`${rotulo} sm:col-span-6`}>CPF (exigido pelas transportadoras na etiqueta)
                <input name="documento" inputMode="numeric" autoComplete="off" className={campo} />
              </label>
            )}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 grid gap-3 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">Seus dados</h2>
        <label className={`${rotulo} sm:col-span-2`}>Nome *<input name="nome" required minLength={2} maxLength={80} autoComplete="name" className={campo} /></label>
        <label className={rotulo}>WhatsApp com DDD *<input name="whatsapp" required inputMode="tel" autoComplete="tel" placeholder="73 99999-9999" className={campo} /></label>
        <label className={rotulo}>E-mail<input name="email" type="email" autoComplete="email" className={campo} /></label>
        {entrega === "retirada" && <>
          <label className={rotulo}>Cidade<input name="cidade" className={campo} /></label>
          <label className={rotulo}>UF<input name="uf" maxLength={2} className={campo} /></label>
        </>}
        <label className={`${rotulo} sm:col-span-2`}>Observações<textarea name="observacoes" rows={3} maxLength={2000} placeholder="Prazo desejado, ponto de referência…" className={`${campo} py-2`} /></label>
        <label className="sm:col-span-2 flex items-start gap-2 text-sm">
          <input type="checkbox" name="lgpd" required className="mt-0.5 size-5 accent-[var(--teal)]" />
          <span>Concordo que a G-Code guarde meus dados para produzir e entregar este pedido, conforme as <a href="/politicas#privacidade" target="_blank" className="underline">políticas da loja</a>. Posso pedir a exclusão a qualquer momento pelo WhatsApp.</span>
        </label>
      </section>

      {estado.erro && <p role="alert" className="font-semibold text-[var(--coral)]">{estado.erro}</p>}
      {(faltaEntrega || faltaFrete) && <p className="text-sm font-semibold text-[var(--coral)]">{faltaEntrega ? "Escolha retirada, envio ou combinar pelo WhatsApp para continuar." : "Calcule o frete pelo CEP e escolha uma opção de envio para continuar."}</p>}
      <button type="submit" disabled={enviando || faltaEntrega || faltaFrete} className="btn wa min-h-12 justify-center text-lg disabled:opacity-60">
        {enviando ? "Registrando…" : faltaEntrega ? "Escolha como quer receber" : faltaFrete ? "Calcule o frete para continuar" : fechado && entrega !== "combinar" ? `Ir para o pagamento · ${formatBRL(totalFinal)}` : "Enviar pedido para orçamento"}
      </button>
      <p className="text-xs text-[var(--soft)]">Pagamento por Pix ou cartão no ambiente seguro do Mercado Pago; não guardamos dados de cartão. Você aprova a prévia antes da produção. Defeito ou erro nosso: veja a <a href="/politicas" target="_blank" className="underline">troca e garantia</a>.</p>
    </form>
  );
}
