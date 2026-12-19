import "server-only";
import { createHash, randomBytes } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Kit cortesia (cardápio, QR Code, porta-copos e etiquetas).
 * Os dados do kit ficam guardados no cadastro do cliente (clientes.observacoes),
 * num bloco JSON marcado, para funcionar sem migration nova no Supabase.
 * O link do cliente é um token aleatório; no banco fica só o hash dele.
 */
export const MARCA = "[[KIT_CORTESIA]]";

export type ItemCardapio = { nome: string; preco: string; descricao?: string };
export type FotoKit = { path: string; tipo: "logo" | "produto" | "pet"; nome?: string };

export type Promo = { codigo: string; criadoEm: string; expiraEm: string; usadoEm: string | null };
export type Pet = { nome: string; especie?: string; raca?: string; idade?: string; vacina?: string; coleira?: string };
export type Kit = {
  tipoNegocio: "lanchonete" | "petshop";
  pets: Pet[];
  tokenHash: string;
  status: "cadastrando" | "enviado" | "previa" | "aprovado_cliente" | "aprovado_gilberto" | "produzido";
  pix: string | null;
  pixConfirmado: boolean;
  cor: string | null;
  cardapio: ItemCardapio[];
  querLogo: boolean;
  logoDescricao: string | null;
  fotos: FotoKit[];
  previaTexto: string | null;
  previaUrl: string | null;
  enviadoEm: string | null;
  promo: Promo | null;
  atualizadoEm: string;
};

const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function novoCodigoPromo(): Promo {
  const bytes = randomBytes(6);
  const sufixo = [...bytes].map((b) => ALFABETO[b % ALFABETO.length]).join("");
  const agora = new Date();
  return { codigo: `CORTESIA-${sufixo}`, criadoEm: agora.toISOString(),
    expiraEm: new Date(agora.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(), usadoEm: null };
}
export const normalizarCodigo = (c: string) => c.trim().toUpperCase().replace(/\s+/g, "");
export const promoExpirada = (promo: Promo | null) => !!promo && !promo.usadoEm && Date.now() > Date.parse(promo.expiraEm);

export const novoToken = () => randomBytes(24).toString("base64url");
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export function kitVazio(token: string): Kit {
  return {
    tokenHash: hashToken(token), tipoNegocio: "lanchonete", pets: [], status: "cadastrando", pix: null, pixConfirmado: false,
    cor: null, cardapio: [], querLogo: false, logoDescricao: null, fotos: [],
    previaTexto: null, previaUrl: null, enviadoEm: null, promo: novoCodigoPromo(), atualizadoEm: new Date().toISOString(),
  };
}

export function lerKit(observacoes: string | null | undefined): Kit | null {
  if (!observacoes) return null;
  const i = observacoes.indexOf(MARCA);
  if (i < 0) return null;
  try { const k = JSON.parse(observacoes.slice(i + MARCA.length)) as Kit; k.tipoNegocio ??= "lanchonete"; k.pets ??= []; k.promo ??= null; return k; } catch { return null; }
}

export function gravarKit(observacoes: string | null | undefined, kit: Kit): string {
  const antes = (observacoes ?? "").split(MARCA)[0].trim();
  kit.atualizadoEm = new Date().toISOString();
  return `${antes ? antes + "\n" : ""}${MARCA}${JSON.stringify(kit)}`;
}

export type ClienteKit = {
  id: string; nome: string; whatsapp: string | null; instagram: string | null;
  observacoes: string | null; kit: Kit;
};

/** Acha o cliente pelo token do link. Usa a chave secreta (servidor); o token é a credencial. */
export async function clientePorToken(token: string): Promise<ClienteKit | null> {
  if (!token || token.length < 20) return null;
  const sb = createAdminClient();
  if (!sb) return null;
  const { data } = await sb.from("clientes")
    .select("id, nome, whatsapp, instagram, observacoes")
    .ilike("observacoes", `%${hashToken(token)}%`).limit(1).maybeSingle();
  if (!data) return null;
  const kit = lerKit(data.observacoes);
  if (!kit || kit.tokenHash !== hashToken(token)) return null;
  return { ...data, kit };
}

export async function salvarKitCliente(id: string, observacoes: string | null, kit: Kit, extra: Record<string, unknown> = {}) {
  const sb = createAdminClient();
  if (!sb) throw new Error("Servidor sem chave do Supabase.");
  const { error } = await sb.from("clientes")
    .update({ ...extra, observacoes: gravarKit(observacoes, kit) }).eq("id", id);
  if (error) throw new Error(error.message);
}
