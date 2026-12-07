"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { FONTES, MARCA_PADRAO, familia, fonte, type Marca } from "@/lib/estudio";
import { btn, btn2, btnPerigo, campo, cartao, rotulo } from "@/components/admin/ui";
import { excluirMarca, salvarMarca } from "./actions";

const NOVA: Marca = { ...MARCA_PADRAO, id: "", nome: "", logo_url: null, instagram: null, whatsapp: null, site: null };

export default function Marcas({ marcas, marca, onEscolher, onMarca }: { marcas: Marca[]; marca: Marca; onEscolher: (id: string) => void; onMarca: (m: Marca, remover?: boolean) => void }) {
  const [f, setF] = useState<Marca>(marca);
  const [msg, setMsg] = useState<string | null>(null);
  const [apagar, setApagar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [pend, start] = useTransition();
  const arquivo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setF(marca);
    setApagar(false);
  }, [marca]);

  const set = (k: keyof Marca, v: string) => setF((x) => ({ ...x, [k]: v }));

  function salvar() {
    setMsg(null);
    start(async () => {
      try {
        const m = await salvarMarca(f);
        onMarca(m);
        setMsg("Marca salva.");
      } catch (e) {
        setMsg("Erro: " + (e as Error).message);
      }
    });
  }
  function excluir() {
    if (!f.id) return;
    start(async () => {
      try {
        await excluirMarca(f.id);
        onMarca(f, true);
        setMsg("Marca excluída.");
      } catch (e) {
        setMsg("Erro: " + (e as Error).message);
      }
    });
  }
  async function enviarLogo(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setEnviando(true);
    setMsg(null);
    try {
      const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `marcas/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const sb = createClient();
      const up = await sb.storage.from("produtos").upload(path, file, { contentType: file.type || "image/png", upsert: false });
      if (up.error) throw up.error;
      set("logo_url", sb.storage.from("produtos").getPublicUrl(path).data.publicUrl);
      setMsg("Logo enviado. Clique em Salvar marca para gravar.");
    } catch (e) {
      setMsg("Erro ao enviar o logo: " + (e as Error).message);
    } finally {
      setEnviando(false);
      if (arquivo.current) arquivo.current.value = "";
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className={`${cartao} flex flex-col gap-2 self-start`}>
        {marcas.map((m) => (
          <button key={m.id} type="button" onClick={() => onEscolher(m.id)} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left ${m.id === marca.id ? "bg-[var(--sel)] font-bold" : "hover:bg-[var(--sel)]"}`}>
            <span className="flex">
              {[m.cor1, m.cor2, m.cor3].map((c, i) => (
                <span key={i} className="h-4 w-4 rounded-full border border-white -ml-1 first:ml-0" style={{ background: c }} />
              ))}
            </span>
            {m.nome}
          </button>
        ))}
        <button type="button" className={btn2} onClick={() => setF(NOVA)}>
          + Nova marca
        </button>
      </aside>

      <div className={`${cartao} grid gap-4 md:grid-cols-2`}>
        <label className={rotulo}>
          Nome da marca / cliente
          <input value={f.nome} onChange={(e) => set("nome", e.target.value)} className={campo} />
        </label>
        <div className={rotulo}>
          Logo (PNG com fundo transparente fica melhor)
          <div className="flex items-center gap-3">
            {f.logo_url ? <img src={f.logo_url} alt="" className="h-14 w-14 rounded-lg border border-[var(--line)] object-contain bg-white" /> : <span className="h-14 w-14 rounded-lg border border-dashed border-[var(--line)]" />}
            <button type="button" className={btn2} disabled={enviando} onClick={() => arquivo.current?.click()}>
              {enviando ? "Enviando…" : "Enviar logo"}
            </button>
            <input ref={arquivo} type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" className="hidden" onChange={(e) => enviarLogo(e.target.files)} />
          </div>
        </div>
        {(["fonte_titulo", "fonte_texto"] as const).map((k) => (
          <label key={k} className={rotulo}>
            {k === "fonte_titulo" ? "Fonte do título" : "Fonte do texto"}
            <select value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} className={campo} style={{ fontFamily: familia(f[k]) }}>
              <option value="">— escolher na aba Texto e fontes —</option>
              {FONTES.map((x) => (
                <option key={x.id} value={x.id} style={{ fontFamily: familia(x.id) }}>
                  {x.nome}
                </option>
              ))}
            </select>
            <span className="text-2xl text-[var(--ink)]" style={{ fontFamily: familia(f[k]) }}>
              {f.nome || "Exemplo"} · {fonte(f[k]).nome}
            </span>
          </label>
        ))}
        <div className={`${rotulo} md:col-span-2`}>
          Cores (principal, apoio e destaque)
          <div className="flex flex-wrap gap-4">
            {(["cor1", "cor2", "cor3"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2">
                <input type="color" value={f[k]} onChange={(e) => set(k, e.target.value)} className="h-11 w-14 cursor-pointer rounded-lg border border-[var(--line)] bg-transparent" />
                <input value={f[k]} onChange={(e) => set(k, e.target.value)} className={`${campo} w-28 font-mono`} />
              </label>
            ))}
          </div>
        </div>
        <label className={rotulo}>
          Instagram
          <input value={f.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} className={campo} placeholder="@perfil" />
        </label>
        <label className={rotulo}>
          WhatsApp (com DDD)
          <input value={f.whatsapp ?? ""} onChange={(e) => set("whatsapp", e.target.value)} className={campo} inputMode="tel" placeholder="73 9 9999-9999" />
        </label>
        <label className={rotulo}>
          Site
          <input value={f.site ?? ""} onChange={(e) => set("site", e.target.value)} className={campo} />
        </label>
        <label className={rotulo}>
          Observações
          <input value={f.obs ?? ""} onChange={(e) => set("obs", e.target.value)} className={campo} />
        </label>
        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <button type="button" className={btn} disabled={pend || !f.nome.trim()} onClick={salvar}>
            Salvar marca
          </button>
          {f.id && !apagar && (
            <button type="button" className={btnPerigo} onClick={() => setApagar(true)}>
              Excluir
            </button>
          )}
          {f.id && apagar && (
            <>
              <button type="button" className={btnPerigo} disabled={pend} onClick={excluir}>
                Confirmar exclusão de {f.nome}
              </button>
              <button type="button" className="text-sm underline" onClick={() => setApagar(false)}>
                Cancelar
              </button>
            </>
          )}
          {msg && <span className="text-sm text-[var(--teal)]">{msg}</span>}
        </div>
      </div>
    </div>
  );
}
