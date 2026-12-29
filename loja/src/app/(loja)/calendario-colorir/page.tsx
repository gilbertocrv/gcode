import type { Metadata } from "next";
import { WHATSAPP } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Calendário de colorir 2027 grátis · 3 meses pra baixar · G-Code",
  description:
    "Baixe grátis 3 meses do calendário de colorir adulto 2027 da G-Code: jubarte, golfinhos e barco de festa em mosaico marinho, A4 preto e branco pronto pra imprimir. Sem cadastro.",
};

const MESES = [
  {
    nome: "Janeiro · Jubarte e farol",
    arquivo: "/calendario-colorir/baixar/janeiro",
    previa: "/calendario-colorir/previa/janeiro",
    alt: "Página de janeiro do calendário de colorir: baleia jubarte em mosaico com farol e barco a vela",
  },
  {
    nome: "Julho · Golfinhos",
    arquivo: "/calendario-colorir/baixar/julho",
    previa: "/calendario-colorir/previa/julho",
    alt: "Página de julho do calendário de colorir: golfinhos em mosaico marinho",
  },
  {
    nome: "Dezembro · Barco de festa",
    arquivo: "/calendario-colorir/baixar/dezembro",
    previa: "/calendario-colorir/previa/dezembro",
    alt: "Página de dezembro do calendário de colorir: barco de festa com fogos em mosaico",
  },
];

const TEXTO_WHATS =
  "Oi! Baixei os meses grátis do calendário de colorir 2027 no site e quero o calendário completo, com os 12 meses. Pode me passar como funciona?";

export default function CalendarioColorir() {
  return (
    <main className="band" style={{ paddingTop: 18 }}>
      <div className="wrap">
        <p className="sobre-t">Grátis pra baixar</p>
        <h1 style={{ margin: "4px 0", fontSize: "clamp(28px,5vw,42px)" }}>
          Calendário de colorir 2027
        </h1>
        <p style={{ color: "var(--soft)", maxWidth: 720, fontSize: 17 }}>
          Três meses do nosso calendário de colorir adulto, em mosaico marinho,
          pra você baixar grátis e imprimir em casa: A4 preto e branco, sem
          cadastro. É só escolher, baixar e pegar os lápis. Bora criar?
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))",
            gap: 18,
            marginTop: 26,
          }}
        >
          {MESES.map((m) => (
            <article
              key={m.arquivo}
              style={{
                background: "var(--card)",
                border: "1.5px solid var(--line)",
                borderRadius: 18,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.previa}
                alt={m.alt}
                loading="lazy"
                style={{ width: "100%", aspectRatio: "560/792", objectFit: "cover", display: "block", background: "#fff" }}
              />
              <div style={{ padding: 16, display: "grid", gap: 10, marginTop: "auto" }}>
                <h2 style={{ fontSize: 19 }}>{m.nome}</h2>
                <a
                  href={m.arquivo}
                  download
                  className="btn"
                  style={{
                    background: "var(--coral)",
                    color: "#fff",
                    justifyContent: "center",
                    minHeight: 50,
                    fontSize: 16,
                  }}
                >
                  Baixar grátis (PDF A4)
                </a>
              </div>
            </article>
          ))}
        </div>

        <section
          style={{
            marginTop: 30,
            background: "var(--navy)",
            color: "#fff",
            borderRadius: 18,
            padding: "clamp(20px,4vw,34px)",
          }}
        >
          <h2 style={{ fontSize: "clamp(22px,4vw,30px)" }}>Quer os 12 meses?</h2>
          <p style={{ color: "#C9DCE2", maxWidth: 680, margin: "10px 0 18px" }}>
            O calendário completo tem uma arte em mosaico pra cada mês do ano:
            tartaruga, cavalo-marinho, polvo, caranguejo, arraia, canoa,
            peixe-frade, âncora e mais. Peça o completo em PDF ou impresso e
            encadernado, prontinho pra colorir ou presentear.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(TEXTO_WHATS)}`}
            target="_blank"
            rel="noreferrer"
            className="btn"
            style={{ background: "#25D366", color: "#fff", minHeight: 52, fontSize: 16, padding: "12px 22px" }}
          >
            Pedir o calendário completo no WhatsApp
          </a>
          <p style={{ color: "#9FC3CC", fontSize: 14, margin: "14px 0 0" }}>
            Dica de impressão: papel fosco de 120 a 180 g segura melhor o lápis
            de cor e a canetinha, sem atravessar pra folha de trás.
          </p>
        </section>
      </div>
    </main>
  );
}
