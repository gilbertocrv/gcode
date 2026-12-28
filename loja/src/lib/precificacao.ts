/** Mesma conta da planilha "Precificação G-Code". */
export type Config = {
  teto_mei: number; das_mensal: number; horas_mes: number; parte_retirada: number; pecas_mes: number;
  tarifa_kwh: number; potencia_kw: number; valor_laser: number; vida_laser_h: number; manutencao_h: number;
  perda: number; margem: number; taxa_pix: number; taxa_cartao: number; ml_comissao: number; ml_fixo: number;
  shp_pct1: number; shp_fixo1: number; shp_pct2: number; shp_fixo2: number; shp_fixo3: number; shp_fixo4: number;
  /** Valor da hora definido à mão (banco de horas). Quando preenchido, substitui a conta pela retirada. */
  valor_hora_fixo?: number | null;
  /** Custo por hora vindo do inventário de equipamentos (quando cadastrado). */
  hora_laser?: number | null; hora_3d?: number | null; hora_laminacao?: number | null;
};
export type CustoProduto = {
  material_custo: number | null; material_largura: number | null; material_altura: number | null;
  largura_cm: number | null; altura_cm: number | null; camadas: number | null; extras: number | null;
  tempo_maquina_min: number | null; tempo_mao_obra_min: number | null;
  caixa_custo?: number | null;
  tempo_3d_min?: number | null; tempo_laminacao_min?: number | null;
};

export type Equipamento = { grupo: string; valor_pago: number | null; vida_util_h: number | null; potencia_w: number | null; manutencao_h: number | null; status: string };
/** Custo por hora de um equipamento: desgaste (valor ÷ vida útil) + energia + manutenção. */
export const horaEquip = (e: Equipamento, tarifaKwh: number) =>
  (e.valor_pago && e.vida_util_h ? Number(e.valor_pago) / Number(e.vida_util_h) : 0)
  + (Number(e.potencia_w ?? 0) / 1000) * tarifaKwh + Number(e.manutencao_h ?? 0);
/** Soma o custo por hora de cada grupo (laser, 3d, laminacao). Vendidos ficam de fora. */
export function horasPorGrupo(eqs: Equipamento[], tarifaKwh: number) {
  const r: Record<string, number> = {};
  for (const e of eqs) if (e.status !== "vendido" && e.vida_util_h) r[e.grupo] = (r[e.grupo] ?? 0) + horaEquip(e, tarifaKwh);
  return r;
}
/** Aplica no Config o custo por hora das máquinas cadastradas em Equipamentos. */
export function comEquipamentos(c: Config, eqs: Equipamento[] | null | undefined): Config {
  const g = horasPorGrupo(eqs ?? [], c.tarifa_kwh);
  return { ...c, hora_laser: g.laser ?? null, hora_3d: g["3d"] ?? null, hora_laminacao: g.laminacao ?? null };
}
export const EQ_SELECT = "grupo, valor_pago, vida_util_h, potencia_w, manutencao_h, status";

/** m² de papelão para embrulhar um pacote c × l × a cm (2 camadas + 10% de sobra) — igual à função embrulho_m2 do banco. */
export const embrulhoM2 = (c?: number | null, l?: number | null, a?: number | null) => {
  const [x, y, z] = [Number(c ?? 0), Number(l ?? 0), Number(a ?? 0)];
  return Math.round((2 * (x * y + x * z + y * z)) / 10000 * 2.2 * 1000) / 1000;
};

type ProdEmb = { embalagem?: string; caixa_comp_cm?: number | null; caixa_larg_cm?: number | null; caixa_alt_cm?: number | null; caixa?: { custo_unitario: number | null } | { custo_unitario: number | null }[] | null };
/** Custo da embalagem de um produto: caixa padrão ou papelão do embrulho. */
export const embalagemCusto = (pr: unknown, papelaoM2: number) => {
  const p = (Array.isArray(pr) ? pr[0] : pr) as ProdEmb | null;
  if (p?.embalagem === "embrulho") return embrulhoM2(p.caixa_comp_cm, p.caixa_larg_cm, p.caixa_alt_cm) * papelaoM2;
  const c = Array.isArray(p?.caixa) ? p?.caixa[0] : p?.caixa;
  return c?.custo_unitario != null ? Number(c.custo_unitario) : null;
};
export const CFG_SELECT = "*, papelao:materiais!config_precificacao_papelao_id_fkey(custo_unitario)";
export const PROD_EMB = "embalagem, caixa_comp_cm, caixa_larg_cm, caixa_alt_cm, caixa:materiais(custo_unitario)";
export const papelaoDoCfg = (cfgRaw: unknown) => {
  const papel = (cfgRaw as { papelao?: { custo_unitario: number } | { custo_unitario: number }[] | null } | null)?.papelao;
  return Number((Array.isArray(papel) ? papel[0] : papel)?.custo_unitario ?? 2.72);
};

export const numCfg = (c: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "string" && v !== "" && !isNaN(+v) ? +v : v])) as unknown as Config;

export function derivados(c: Config) {
  const faturamentoMes = c.teto_mei / 12;
  const valorHora = c.valor_hora_fixo && c.valor_hora_fixo > 0 ? c.valor_hora_fixo : (faturamentoMes * c.parte_retirada) / c.horas_mes;
  // DAS é mensal fixo: rateia pela hora de produção (mensal ÷ horas/mês),
  // não por peça — por peça, lote grande pagava DAS muitas vezes.
  const dasHora = c.horas_mes > 0 ? c.das_mensal / c.horas_mes : 0;
  const maquinaHora = c.hora_laser && c.hora_laser > 0 ? c.hora_laser : c.tarifa_kwh * c.potencia_kw + c.valor_laser / c.vida_laser_h + c.manutencao_h;
  const hora3d = c.hora_3d ?? 0;
  const horaLaminacao = c.hora_laminacao ?? 0;
  return { faturamentoMes, valorHora, dasHora, maquinaHora, hora3d, horaLaminacao };
}

const n = (v: unknown) => (v == null || v === "" ? 0 : Number(v));
const fim90 = (v: number) => Math.ceil(v) - 0.1;

export function custoPeca(c: Config, p: CustoProduto) {
  const d = derivados(c);
  const m2 = p.material_custo && p.material_largura && p.material_altura
    ? n(p.material_custo) / ((n(p.material_largura) * n(p.material_altura)) / 10000) : 0;
  const material = m2 * (n(p.largura_cm) * n(p.altura_cm)) / 10000 * Math.max(1, n(p.camadas)) * (1 + c.perda);
  // Tempo de produção da peça (máquina + 3D + laminação + mão de obra) paga o DAS por hora.
  const tempoProducaoMin = n(p.tempo_maquina_min) + n(p.tempo_3d_min) + n(p.tempo_laminacao_min) + n(p.tempo_mao_obra_min);
  return material + n(p.extras) + n(p.caixa_custo) + (n(p.tempo_maquina_min) / 60) * d.maquinaHora
    + (n(p.tempo_3d_min) / 60) * d.hora3d + (n(p.tempo_laminacao_min) / 60) * d.horaLaminacao
    + (n(p.tempo_mao_obra_min) / 60) * d.valorHora + (tempoProducaoMin / 60) * d.dasHora;
}

export function precos(c: Config, custo: number) {
  const pix = fim90(custo / (1 - c.taxa_pix - c.margem));
  const cartao = fim90(custo / (1 - c.taxa_cartao - c.margem));
  const mlBase = custo / (1 - c.ml_comissao - c.margem);
  const ml = fim90(mlBase < 79 ? (custo + c.ml_fixo) / (1 - c.ml_comissao - c.margem) : mlBase);
  const a = (custo + c.shp_fixo1) / (1 - c.shp_pct1 - c.margem);
  const b = (custo + c.shp_fixo2) / (1 - c.shp_pct2 - c.margem);
  const cc = (custo + c.shp_fixo3) / (1 - c.shp_pct2 - c.margem);
  const dd = (custo + c.shp_fixo4) / (1 - c.shp_pct2 - c.margem);
  const shopee = fim90(a < 80 ? a : b < 100 ? Math.max(80, b) : cc < 200 ? Math.max(100, cc) : Math.max(200, dd));
  return { pix, cartao, ml, shopee };
}

/** Regra da loja: preço do anúncio que mais vende; se ficar abaixo do mínimo no Pix, usa o mínimo. */
export function sugerido(mercado: number | null, minimoPix: number, atual: number | null = null) {
  if (mercado == null) {
    if (atual != null && atual >= minimoPix) return { valor: atual, motivo: "sem referência: mantém o atual" as const };
    return { valor: minimoPix, motivo: "sem referência: usa o mínimo" as const };
  }
  if (mercado < minimoPix) return { valor: minimoPix, motivo: "mercado abaixo do seu mínimo" as const };
  return { valor: mercado, motivo: "mercado" as const };
}
