import { requireAdmin } from "@/lib/admin";
import { Topo } from "@/components/admin/ui";
import Montagem from "./Montagem";

export const dynamic = "force-dynamic";

export default async function Encartes() {
  await requireAdmin();
  return (
    <>
      <Topo titulo="Montar encarte / cartaz do cliente" />
      <Montagem />
    </>
  );
}
