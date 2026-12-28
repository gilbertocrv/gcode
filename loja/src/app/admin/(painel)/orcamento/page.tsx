import { requireAdmin } from "@/lib/admin";
import { CFG_SELECT, EQ_SELECT, comEquipamentos, derivados, numCfg } from "@/lib/precificacao";
import { Topo } from "@/components/admin/ui";
import Orcamento from "./Orcamento";

export default async function OrcamentoPage() {
  const sb = await requireAdmin();
  const [{ data: cfgRaw }, { data: eqs }] = await Promise.all([
    sb.from("config_precificacao").select(CFG_SELECT).eq("id", 1).single(),
    sb.from("equipamentos").select(EQ_SELECT),
  ]);
  const cfg = comEquipamentos(numCfg(cfgRaw!), eqs);
  const d = derivados(cfg);
  return (
    <>
      <Topo titulo="Orçamento rápido" />
      <p className="mb-4 text-sm text-[var(--soft)] max-w-3xl">
        Monte com itens de 3D, laser e gráfica misturados. A conta de custo fica só nesta tela;
        o PDF e a mensagem do cliente levam só itens, total, sinal, prazo e validade.
      </p>
      <Orcamento
        valorHora={d.valorHora}
        horaLaser={d.maquinaHora}
        hora3d={d.hora3d}
        dasHora={d.dasHora}
        margemPadrao={cfg.margem * 100}
        taxaPix={cfg.taxa_pix * 100}
        tarifaKwh={cfg.tarifa_kwh}
        potenciaKw={cfg.potencia_kw}
        mlComissao={cfg.ml_comissao * 100}
        mlFixo={cfg.ml_fixo}
        shpPct={cfg.shp_pct1 * 100}
        shpFixo={cfg.shp_fixo1}
      />
    </>
  );
}
