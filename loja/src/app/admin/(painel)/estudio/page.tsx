import { requireAdmin } from "@/lib/admin";
import { Topo } from "@/components/admin/ui";
import { MARCA_COLS, type Marca } from "@/lib/estudio";
import Estudio from "./Estudio";

export const dynamic = "force-dynamic";

export default async function EstudioPage() {
  const sb = await requireAdmin();
  const { data } = await sb.from("marcas").select(MARCA_COLS).order("nome");
  return (
    <>
      <Topo titulo="Estúdio" />
      <Estudio marcas={(data ?? []) as Marca[]} />
    </>
  );
}
