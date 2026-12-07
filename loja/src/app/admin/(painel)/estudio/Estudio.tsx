"use client";

import { useEffect, useState } from "react";
import { FONTES, familia, fonteCss, MARCA_PADRAO, type Marca } from "@/lib/estudio";
import Impressos from "./Impressos";
import Fontes from "./Fontes";
import Marcas from "./Marcas";

const ABAS = [
  { id: "impressos", nome: "Impressos A4" },
  { id: "fontes", nome: "Texto e fontes" },
  { id: "marcas", nome: "Marcas dos clientes" },
] as const;
type Aba = (typeof ABAS)[number]["id"];

export default function Estudio({ marcas: inicial }: { marcas: Marca[] }) {
  const [aba, setAba] = useState<Aba>("impressos");
  const [marcas, setMarcas] = useState<Marca[]>(inicial);
  const [mid, setMid] = useState<string>(inicial.find((m) => m.nome === "G-Code")?.id ?? inicial[0]?.id ?? "");
  const [fontesProntas, setFontesProntas] = useState(0);

  // Carrega todas as fontes do estúdio antes de medir/encaixar textos.
  useEffect(() => {
    Promise.all(FONTES.map((f) => document.fonts.load(`20px ${familia(f.id)}`, "ÁáçãÕ"))).finally(() => setFontesProntas((n) => n + 1));
  }, []);

  const marca = marcas.find((m) => m.id === mid) ?? marcas[0] ?? MARCA_PADRAO;
  const atualiza = (m: Marca, remover = false) => {
    setMarcas((l) => {
      if (remover) return l.filter((x) => x.id !== m.id);
      return l.some((x) => x.id === m.id) ? l.map((x) => (x.id === m.id ? m : x)) : [...l, m].sort((a, b) => a.nome.localeCompare(b.nome));
    });
    if (!remover) setMid(m.id);
    else if (m.id === mid) setMid(marcas.find((x) => x.id !== m.id)?.id ?? "");
  };

  return (
    <>
      <style>{fonteCss}</style>
      <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
        {ABAS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAba(a.id)}
            className={`min-h-11 rounded-full px-4 font-semibold border-[1.5px] ${aba === a.id ? "bg-[var(--navy)] text-white border-[var(--navy)]" : "border-[var(--line)] bg-[var(--card)]"}`}
          >
            {a.nome}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm text-[var(--soft)]">
          Marca
          <select value={marca.id} onChange={(e) => setMid(e.target.value)} className="min-h-11 rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 text-base text-[var(--ink)]">
            {marcas.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </select>
        </label>
      </div>
      {aba === "impressos" && <Impressos marca={marca} pronto={fontesProntas} />}
      {aba === "fontes" && <Fontes marca={marca} onMarca={atualiza} pronto={fontesProntas} />}
      {aba === "marcas" && <Marcas marcas={marcas} marca={marca} onEscolher={setMid} onMarca={atualiza} />}
    </>
  );
}
