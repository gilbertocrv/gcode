"use client";

import { useEffect, useState } from "react";
import { avisoNatal, type AvisoNatal as Aviso } from "@/lib/natal";

export default function AvisoNatal({ variante = "card" }: { variante?: "faixa" | "card" }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);

  useEffect(() => {
    setAviso(avisoNatal());
  }, []);

  if (!aviso) return null;
  if (variante === "faixa") {
    return (
      <div className="topo" style={{ background: "var(--coral)", fontWeight: 700 }} role="note">
        {aviso.curto}
      </div>
    );
  }
  return (
    <section
      className="rounded-2xl border p-4"
      style={{ borderColor: "var(--coral)", background: "var(--card)" }}
      aria-label={aviso.titulo}
    >
      <h2 className="text-xl mb-1">🎄 {aviso.titulo}</h2>
      <p className="text-sm text-[var(--soft)]">{aviso.texto}</p>
    </section>
  );
}
