import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/supabase/server";

/** Usado em Server Actions e páginas do painel: garante que é um administrador. */
export async function requireAdmin() {
  const { supabase, user, isAdmin } = await getAdmin();
  if (!user) redirect("/admin/login");
  if (!isAdmin) throw new Error("Sem permissão.");
  return supabase;
}

export const txt = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? "").trim();
  return v === "" ? null : v;
};
export const num = (f: FormData, k: string) => {
  const v = txt(f, k);
  if (v == null) return null;
  // Aceita "1.234,56", "1234,56" e "1234.56". Ponto sozinho = decimal (é assim que o campo mostra o valor salvo);
  // só vira separador de milhar se tiver mais de um ponto ou vier junto com vírgula.
  const s = v.replace(/\s|R\$/g, "");
  const temVirgula = s.includes(",");
  const pontos = (s.match(/\./g) ?? []).length;
  const norm = temVirgula ? s.replace(/\./g, "").replace(",", ".") : pontos > 1 ? s.replace(/\./g, "") : s;
  const n = Number(norm);
  return Number.isFinite(n) ? n : null;
};
export const int = (f: FormData, k: string) => {
  const n = num(f, k);
  return n == null ? null : Math.round(n);
};
export const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
export const soDigitos = (s: string | null) => (s ? s.replace(/\D/g, "") : null);
