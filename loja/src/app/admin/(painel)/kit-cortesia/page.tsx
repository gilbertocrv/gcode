import { requireAdmin } from "@/lib/admin";
import { lerKit, MARCA } from "@/lib/kit";
import { Topo, Vazio, btn, btn2, campo, cartao, rotulo } from "@/components/admin/ui";
import { atualizarKit, criarKit, gerarCodigoPromo, regenerarLink } from "./actions";
import CartaoPromo from "@/components/admin/CartaoPromo";

export const dynamic = "force-dynamic";

const ROTULO: Record<string, string> = {
  cadastrando: "Cadastrando", enviado: "Enviou, montar prévia", previa: "Prévia com o cliente",
  aprovado_cliente: "Cliente aprovou", aprovado_gilberto: "Liberado por você", produzido: "Produzido",
};

export default async function KitCortesia({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const { link } = await searchParams;
  const sb = await requireAdmin();
  const { data } = await sb.from("clientes")
    .select("id, nome, whatsapp, instagram, observacoes, updated_at")
    .ilike("observacoes", `%${MARCA}%`).order("updated_at", { ascending: false }).limit(100);
  const clientes = (data ?? []).map((c) => ({ ...c, kit: lerKit(c.observacoes)! })).filter((c) => c.kit);

  return (
    <>
      <Topo titulo="Kit cortesia" />
      <p className="mb-4 text-sm text-[var(--soft)]">
        Cardápio, QR Code, porta-copos e etiquetas. Cria o cliente, manda o link no WhatsApp e a
        pessoa cadastra tudo (com foto da câmera ou da galeria). Nada produz sem prévia aprovada
        pelo cliente e Pix conferido por você.
      </p>
      {link && (
        <div className={`${cartao} mb-5 border-2 border-[var(--teal)]`}>
          <b>Link do cliente (copia e manda no WhatsApp):</b>
          <p className="break-all select-all mt-1">{link}</p>
          <p className="text-sm text-[var(--soft)] mt-1">Por segurança o link só aparece agora. Se perder, gera outro na lista, o antigo para de funcionar.</p>
        </div>
      )}
      <form action={criarKit} className={`${cartao} mb-6 flex flex-wrap items-end gap-3`}>
        <label className={rotulo}>Tipo
          <select name="tipoNegocio" className={campo}>
            <option value="lanchonete">Lanchonete</option><option value="petshop">Pet shop</option>
          </select></label>
        <label className={rotulo + " flex-1 min-w-52"}>Nome do negócio
          <input name="nome" required className={campo} /></label>
        <label className={rotulo}>WhatsApp
          <input name="whatsapp" inputMode="tel" className={campo} placeholder="73999999999" /></label>
        <button className={btn}>Criar e gerar link</button>
      </form>

      {!clientes.length ? <Vazio>Nenhum kit criado ainda.</Vazio> : (
        <ul className="flex flex-col gap-4">
          {clientes.map((c) => (
            <li key={c.id} className={cartao}>
              <div className="flex flex-wrap items-center gap-3">
                <b className="text-lg flex-1 min-w-40">{c.nome}</b>
                <span className="rounded-full bg-[var(--sel)] px-3 py-1 text-sm font-bold">{ROTULO[c.kit.status] ?? c.kit.status}</span>
                <form action={regenerarLink}>
                  <input type="hidden" name="id" value={c.id} />
                  <button className={btn2}>Gerar novo link</button>
                </form>
              </div>
              <p className="text-sm mt-2">
                WhatsApp {c.whatsapp ?? "—"} · Instagram {c.instagram ? "@" + c.instagram : "—"} ·
                Cor {c.kit.cor ?? "—"} · {c.kit.tipoNegocio === "petshop" ? `Pet shop · ${c.kit.pets.length} pet(s)` : "Lanchonete"} · {c.kit.cardapio.length} itens · {c.kit.fotos.length} foto(s)
                {c.kit.querLogo ? " · pediu para gerar logo" : ""}
              </p>
              <div className="text-sm mt-2">
                {c.kit.promo ? (
                  <>Código <b className="select-all">{c.kit.promo.codigo}</b> ·{" "}
                    {c.kit.promo.usadoEm
                      ? `já usado em ${new Date(c.kit.promo.usadoEm).toLocaleDateString("pt-BR")}`
                      : `aguardando uso · vence (interno) ${new Date(c.kit.promo.expiraEm).toLocaleDateString("pt-BR")}`}</>
                ) : "Sem código promocional ainda."}
                <form action={gerarCodigoPromo} className="inline ml-2">
                  <input type="hidden" name="id" value={c.id} />
                  <button className={btn2}>{c.kit.promo ? "Gerar novo código" : "Gerar código"}</button>
                </form>
              </div>
              {c.kit.promo && !c.kit.promo.usadoEm && <CartaoPromo codigo={c.kit.promo.codigo} />}
              {c.kit.logoDescricao && <p className="text-sm mt-1"><b>Logo pedida:</b> {c.kit.logoDescricao}</p>}
              {c.kit.cardapio.length > 0 && (
                <p className="text-sm mt-1">{c.kit.cardapio.map((i) => `${i.nome} ${i.preco}`).join(" · ")}</p>
              )}
              <form action={atualizarKit} className="mt-3 flex flex-wrap items-center gap-3">
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="acao" value="pix" />
                <span className="text-sm">Pix: <b className="select-all">{c.kit.pix ?? "não informado"}</b></span>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" name="confirmado" defaultChecked={c.kit.pixConfirmado} className="h-5 w-5" />
                  Conferi o Pix, pode gravar o QR
                </label>
                <button className={btn2}>Salvar</button>
              </form>
              <form action={atualizarKit} className="mt-3 flex flex-col gap-2">
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="acao" value="previa" />
                <label className={rotulo}>Prévia para o cliente aprovar (texto)
                  <textarea name="previaTexto" rows={2} className={campo} defaultValue={c.kit.previaTexto ?? ""} /></label>
                <label className={rotulo}>Link da imagem da prévia (opcional)
                  <input name="previaUrl" className={campo} defaultValue={c.kit.previaUrl ?? ""} /></label>
                <button className={btn2 + " self-start"}>Salvar prévia</button>
              </form>
              <form action={atualizarKit} className="mt-3 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="acao" value="status" />
                <select name="status" defaultValue={c.kit.status} className={campo + " max-w-56"}>
                  {Object.entries(ROTULO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                </select>
                <button className={btn2}>Mudar situação</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
