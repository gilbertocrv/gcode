import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { Topo, btn, campo, cartao, rotulo, dataBR } from "@/components/admin/ui";
import { CFG_SELECT, derivados, numCfg } from "@/lib/precificacao";
import { formatBRL } from "@/lib/format";
import { apagarHoras, lancarHoras } from "./actions";

export const dynamic = "force-dynamic";

const hojeSP = () => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
const ym = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const h = (v: number) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} h`;

type Item = { quantidade: number; descricao: string | null; produto_id: string | null; produtos: { titulo: string } | { titulo: string }[] | null };

export default async function Horas({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const sb = await requireAdmin();
  const { mes: mesQ } = await searchParams;
  const hoje = hojeSP();
  const mes = /^\d{4}-\d{2}$/.test(mesQ ?? "") ? mesQ! : ym(hoje);
  const [ano, m] = mes.split("-").map(Number);
  const ini = `${mes}-01`;
  const prox = m === 12 ? `${ano + 1}-01-01` : `${ano}-${String(m + 1).padStart(2, "0")}-01`;
  const ant = m === 1 ? `${ano - 1}-12` : `${ano}-${String(m - 1).padStart(2, "0")}`;
  const seg = m === 12 ? `${ano + 1}-01` : `${ano}-${String(m + 1).padStart(2, "0")}`;

  const [{ data: cfgRaw }, { data: lanc }, { data: peds }, { data: custos }] = await Promise.all([
    sb.from("config_precificacao").select(CFG_SELECT).eq("id", 1).single(),
    sb.from("banco_horas").select("id, data, horas, tipo, descricao").gte("data", ini).lt("data", prox).order("data", { ascending: false }).order("created_at", { ascending: false }),
    sb.from("pedidos").select("numero, pago_em, itens_pedido(quantidade, descricao, produto_id, produtos(titulo))")
      .not("pago_em", "is", null).neq("status", "cancelado").gte("pago_em", `${ini}T03:00:00Z`).lt("pago_em", `${prox}T03:00:00Z`),
    sb.from("produto_custos").select("produto_id, tempo_mao_obra_min"),
  ]);
  const cfg = numCfg(cfgRaw!);
  const valorHora = derivados(cfg).valorHora;
  const disponiveis = Number(cfg.horas_mes) || 52;

  const minPorProduto = new Map((custos ?? []).map((c) => [c.produto_id as string, Number(c.tempo_mao_obra_min ?? 0)]));
  const vendidas: { numero: number; item: string; qtd: number; horas: number }[] = [];
  const semTempo = new Set<string>();
  for (const p of peds ?? []) {
    for (const it of (p.itens_pedido ?? []) as Item[]) {
      const min = it.produto_id ? minPorProduto.get(it.produto_id) ?? 0 : 0;
      const tit = (Array.isArray(it.produtos) ? it.produtos[0]?.titulo : it.produtos?.titulo) ?? it.descricao ?? "item";
      if (!min) semTempo.add(tit);
      vendidas.push({ numero: p.numero as number, item: tit, qtd: it.quantidade, horas: (min * it.quantidade) / 60 });
    }
  }

  const lista = lanc ?? [];
  const tProd = lista.filter((l) => l.tipo === "producao").reduce((s, l) => s + Number(l.horas), 0);
  const tOutras = lista.filter((l) => l.tipo === "outras").reduce((s, l) => s + Number(l.horas), 0);
  const trabalhadas = tProd + tOutras;
  const hVendidas = vendidas.reduce((s, v) => s + v.horas, 0);
  const ocupacao = trabalhadas > 0 ? hVendidas / trabalhadas : 0;
  const investido = trabalhadas * valorHora; // o que você "comprou" de horas com o seu salário
  const pagoPelaLoja = hVendidas * valorHora; // mão de obra que entrou nas vendas
  const saldo = pagoPelaLoja - investido;

  const Card = ({ t, v, s }: { t: string; v: string; s?: string }) => (
    <div className={cartao}>
      <div className="text-sm text-[var(--soft)]">{t}</div>
      <div className="text-2xl font-bold">{v}</div>
      {s && <div className="text-xs text-[var(--soft)]">{s}</div>}
    </div>
  );

  return (
    <>
      <Topo titulo="Banco de horas" />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Link href={`/admin/horas?mes=${ant}`} className="underline">← {MESES[(m + 10) % 12]}</Link>
        <strong className="text-lg">{MESES[m - 1]} de {ano}</strong>
        <Link href={`/admin/horas?mes=${seg}`} className="underline">{MESES[m % 12]} →</Link>
        <span className="ml-auto text-sm text-[var(--soft)]">Hora: {formatBRL(valorHora)} · disponíveis: {disponiveis} h/mês (2 h/dia)</span>
      </div>

      <div className="mb-5 grid gap-3 grid-cols-2 lg:grid-cols-4">
        <Card t="Horas trabalhadas" v={h(trabalhadas)} s={`produção ${h(tProd)} · outras ${h(tOutras)} · de ${disponiveis} h`} />
        <Card t="Horas vendidas" v={h(hVendidas)} s="mão de obra dos pedidos pagos no mês" />
        <Card t="Ocupação" v={`${Math.round(ocupacao * 100)}%`} s="vendidas ÷ trabalhadas" />
        <Card t="Saldo do mês" v={formatBRL(saldo)} s={`a loja pagou ${formatBRL(pagoPelaLoja)} de ${formatBRL(investido)} em horas`} />
      </div>
      <p className="mb-5 text-sm text-[var(--soft)] max-w-3xl">
        {saldo >= 0
          ? "A loja pagou todas as suas horas deste mês. O que sobra fica no caixa da loja."
          : `Faltou ${formatBRL(-saldo)}: são as horas que você bancou com o seu salário este mês (investimento na loja).`}
      </p>

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <form action={lancarHoras} className={`${cartao} flex flex-col gap-3 self-start`}>
          <h2 className="text-lg font-semibold">Lançar horas</h2>
          <label className={rotulo}>Dia<input type="date" name="data" defaultValue={hoje.toISOString().slice(0, 10)} className={campo} /></label>
          <label className={rotulo}>Horas (ex.: 1,5)<input name="horas" inputMode="decimal" required defaultValue="2" className={campo} /></label>
          <label className={rotulo}>Tipo
            <select name="tipo" className={campo}>
              <option value="producao">Produção (cortar, montar, pintar, embalar)</option>
              <option value="outras">Outras (atender, postar, organizar, comprar)</option>
            </select>
          </label>
          <label className={rotulo}>O que fez<input name="descricao" placeholder="ex.: cortei e montei 2 lanternas" className={campo} /></label>
          <button className={btn} type="submit">Lançar</button>
        </form>

        <div className="flex flex-col gap-5">
          <div className={cartao}>
            <h2 className="mb-2 text-lg font-semibold">Lançamentos do mês</h2>
            {!lista.length && <p className="text-[var(--soft)]">Nenhuma hora lançada neste mês.</p>}
            <ul className="divide-y divide-[var(--line)]">
              {lista.map((l) => (
                <li key={l.id} className="flex items-center gap-3 py-2">
                  <span className="w-24 text-sm text-[var(--soft)]">{dataBR(l.data)}</span>
                  <strong className="w-16">{h(Number(l.horas))}</strong>
                  <span className={`rounded-full px-2 text-xs ${l.tipo === "producao" ? "bg-[var(--sel)]" : "border border-[var(--line)]"}`}>{l.tipo === "producao" ? "produção" : "outras"}</span>
                  <span className="flex-1 text-sm">{l.descricao}</span>
                  <form action={apagarHoras}><input type="hidden" name="id" value={l.id} /><button className="text-sm text-[var(--coral)] underline" type="submit">apagar</button></form>
                </li>
              ))}
            </ul>
          </div>
          <div className={cartao}>
            <h2 className="mb-2 text-lg font-semibold">Horas vendidas (pedidos pagos)</h2>
            {!vendidas.length && <p className="text-[var(--soft)]">Nenhum pedido pago neste mês.</p>}
            <ul className="divide-y divide-[var(--line)]">
              {vendidas.map((v, i) => (
                <li key={i} className="flex gap-3 py-2 text-sm">
                  <span className="w-20 text-[var(--soft)]">#{v.numero}</span>
                  <span className="flex-1">{v.qtd} × {v.item}</span>
                  <strong>{h(v.horas)}</strong>
                </li>
              ))}
            </ul>
            {semTempo.size > 0 && (
              <p className="mt-2 text-xs text-[var(--soft)]">
                Sem tempo de mão de obra cadastrado (conta como 0 h): {[...semTempo].join(", ")}. Cadastre em Precificação para a conta ficar certa.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
