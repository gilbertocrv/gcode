import { requireAdmin } from "@/lib/admin";
import { formatBRL } from "@/lib/format";
import { Topo, Vazio, btn, campo, cartao, rotulo, dataBR } from "@/components/admin/ui";
import BotaoConfirmar from "@/components/admin/BotaoConfirmar";
import { CFG_SELECT, horaEquip, horasPorGrupo, numCfg, type Equipamento } from "@/lib/precificacao";
import { excluirEquipamento, salvarEquipamento } from "./actions";

export const dynamic = "force-dynamic";

type E = Equipamento & { id: string; nome: string; data_compra: string | null; origem: string | null; obs: string | null };
const GRUPOS: Record<string, string> = {
  laser: "Laser", "3d": "Impressão 3D", laminacao: "Laminação", impressao: "Impressão (gráfica)",
  acabamento: "Acabamento", informatica: "Informática", loja: "Loja e móveis", outro: "Outros",
};
const STATUS: Record<string, string> = { em_uso: "Em uso", a_caminho: "A caminho", parado: "Parado", vendido: "Vendido" };
const v = (x: unknown) => (x == null ? "" : String(x));

function Campos({ e }: { e?: Partial<E> }) {
  return (
    <>
      {e?.id && <input type="hidden" name="id" value={e.id} />}
      <label className={`${rotulo} col-span-2`}>Nome *<input name="nome" required defaultValue={e?.nome} className={campo} /></label>
      <label className={rotulo}>Grupo
        <select name="grupo" defaultValue={e?.grupo ?? "outro"} className={campo}>
          {Object.entries(GRUPOS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select>
      </label>
      <label className={rotulo}>Situação
        <select name="status" defaultValue={e?.status ?? "em_uso"} className={campo}>
          {Object.entries(STATUS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select>
      </label>
      <label className={rotulo}>Valor pago (R$)<input name="valor_pago" inputMode="decimal" defaultValue={v(e?.valor_pago)} className={campo} /></label>
      <label className={rotulo}>Data da compra<input name="data_compra" type="date" defaultValue={v(e?.data_compra)} className={campo} /></label>
      <label className={rotulo}>Vida útil (horas)<input name="vida_util_h" inputMode="decimal" defaultValue={v(e?.vida_util_h)} placeholder="vazio = não entra no preço" className={campo} /></label>
      <label className={rotulo}>Potência (W)<input name="potencia_w" inputMode="decimal" defaultValue={v(e?.potencia_w)} className={campo} /></label>
      <label className={rotulo}>Manutenção (R$/h)<input name="manutencao_h" inputMode="decimal" defaultValue={v(e?.manutencao_h ?? 0)} className={campo} /></label>
      <label className={`${rotulo} col-span-2`}>Onde comprou<input name="origem" defaultValue={v(e?.origem)} className={campo} /></label>
      <label className={`${rotulo} col-span-2`}>Obs.<input name="obs" defaultValue={v(e?.obs)} className={campo} /></label>
    </>
  );
}

export default async function Equipamentos() {
  const sb = await requireAdmin();
  const [{ data }, { data: cfgRaw }] = await Promise.all([
    sb.from("equipamentos").select("*").order("grupo").order("valor_pago", { ascending: false, nullsFirst: false }),
    sb.from("config_precificacao").select(CFG_SELECT).eq("id", 1).single(),
  ]);
  const lista = (data ?? []) as E[];
  const tarifa = Number(numCfg(cfgRaw ?? {}).tarifa_kwh ?? 0);
  const ativos = lista.filter((e) => e.status !== "vendido");
  const total = ativos.reduce((s, e) => s + Number(e.valor_pago ?? 0), 0);
  const caminho = ativos.filter((e) => e.status === "a_caminho").reduce((s, e) => s + Number(e.valor_pago ?? 0), 0);
  const semValor = ativos.filter((e) => e.valor_pago == null).length;
  const horas = horasPorGrupo(lista, tarifa);
  const grupos = Object.keys(GRUPOS).filter((g) => lista.some((e) => e.grupo === g));

  return (
    <>
      <Topo titulo="Equipamentos" />
      <div className="mb-5 grid gap-3 grid-cols-2 lg:grid-cols-4">
        <div className={cartao}><div className="text-sm text-[var(--soft)]">Total investido</div><div className="text-2xl font-bold">{formatBRL(total)}</div>
          <div className="text-xs text-[var(--soft)]">{caminho ? `${formatBRL(caminho)} ainda a caminho` : "tudo entregue"}{semValor ? ` · ${semValor} sem valor` : ""}</div></div>
        {(["laser", "3d", "laminacao"] as const).map((g) => (
          <div key={g} className={cartao}><div className="text-sm text-[var(--soft)]">Hora de {GRUPOS[g].toLowerCase()}</div>
            <div className="text-2xl font-bold">{horas[g] ? formatBRL(horas[g]) : "—"}</div>
            <div className="text-xs text-[var(--soft)]">desgaste + energia + manutenção</div></div>
        ))}
      </div>
      <p className="mb-5 max-w-3xl text-sm text-[var(--soft)]">
        O custo por hora de laser, 3D e laminação vai direto para a Precificação. Só entram na conta os equipamentos com vida útil preenchida.
        Para que um produto use a 3D ou a laminadora, preencha os minutos dela no cadastro do produto.
      </p>

      {!lista.length && <Vazio>Nenhum equipamento cadastrado.</Vazio>}
      {grupos.map((g) => (
        <section key={g} className="mb-6">
          <h2 className="mb-2 text-xl">{GRUPOS[g]} <span className="text-sm text-[var(--soft)]">
            {formatBRL(lista.filter((e) => e.grupo === g && e.status !== "vendido").reduce((s, e) => s + Number(e.valor_pago ?? 0), 0))}</span></h2>
          <ul className="flex flex-col gap-3">
            {lista.filter((e) => e.grupo === g).map((e) => {
              const h = e.vida_util_h ? horaEquip(e, tarifa) : null;
              return (
                <li key={e.id} className={cartao}>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-48 flex-1">
                      <b>{e.nome}</b>
                      <div className="text-sm text-[var(--soft)]">
                        {e.data_compra ? dataBR(e.data_compra) : "sem data"}{e.origem ? ` · ${e.origem}` : ""}{h != null ? ` · ${formatBRL(h)}/h` : ""}
                      </div>
                    </div>
                    {e.status !== "em_uso" && <span className="rounded-full border border-[var(--line)] px-2 text-xs">{STATUS[e.status]}</span>}
                    <strong className="text-lg tabular-nums">{e.valor_pago != null ? formatBRL(Number(e.valor_pago)) : "—"}</strong>
                  </div>
                  {e.obs && <p className="mt-1 text-sm text-[var(--soft)]">{e.obs}</p>}
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm underline">Editar</summary>
                    <form action={salvarEquipamento} className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                      <Campos e={e} />
                      <div className="col-span-2 md:col-span-4"><button className={btn} type="submit">Salvar</button></div>
                    </form>
                    <form action={excluirEquipamento} className="mt-2">
                      <input type="hidden" name="id" value={e.id} />
                      <BotaoConfirmar className="cursor-pointer text-sm text-[var(--coral)] underline" msg="Excluir este equipamento?">Excluir</BotaoConfirmar>
                    </form>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section className={cartao}>
        <h2 className="mb-3 text-xl">Cadastrar equipamento</h2>
        <form action={salvarEquipamento} className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Campos />
          <div className="col-span-2 md:col-span-4"><button className={btn} type="submit">Adicionar</button></div>
        </form>
      </section>
    </>
  );
}
