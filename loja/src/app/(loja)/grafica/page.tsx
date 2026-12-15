import type { Metadata } from "next";
import Link from "next/link";
import { WHATSAPP } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Gráfica · arte grátis, você paga só a produção · G-Code",
  description:
    "Encarte de ofertas, cardápio, adesivo, tag, cartão e placa QR com a arte montada grátis. Você envia os dados escritos ou por voz, aprova a prévia e paga só a produção na G-Code.",
};

const zap = (t: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;

const SERVICOS = [
  {
    nome: "Encarte de ofertas",
    desc: "Jornal de ofertas de mercado, açougue, farmácia e loja. Monte grátis no site, colando a lista escrita ou ditando por voz.",
    href: "/encartes",
    cta: "Montar meu encarte grátis",
    interno: true,
  },
  {
    nome: "Cardápio",
    desc: "Lanchonete, restaurante, barraca de caipfruta e adega: cole itens e preços escritos, a foto entra automática e você aprova a prévia.",
    href: "/cardapio",
    cta: "Montar meu cardápio grátis",
    interno: true,
  },
  {
    nome: "Cartaz avulso / placa de serviços",
    desc: "A placa colorida do negócio: nome gigante, serviços em destaque, WhatsApp bem grande e slogan. Monte grátis no site.",
    href: "/cartaz",
    cta: "Montar meu cartaz grátis",
    interno: true,
  },
  {
    nome: "Adesivo e etiqueta",
    desc: "Logo e texto viram adesivo para embalagem, pote, sacola e vitrine. Escolha tamanho, formato e quantidade.",
    href: zap("Olá, G-Code! Quero adesivos com arte grátis e produção de vocês.\nTexto/logo:\nTamanho:\nFormato: redondo, quadrado ou outro\nQuantidade:"),
    cta: "Pedir adesivos",
  },
  {
    nome: "Tag de agradecimento",
    desc: "Tag para acompanhar a entrega: nome da loja, Instagram, QR Pix e mensagem para o cliente voltar.",
    href: zap("Olá, G-Code! Quero tags de agradecimento com arte grátis e produção de vocês.\nNome da loja:\nInstagram:\nMensagem:\nQuantidade:"),
    cta: "Pedir tags",
  },
  {
    nome: "Cartão de visita",
    desc: "Nome, serviço, WhatsApp e Instagram em temas prontos. Você aprova a prévia e a gente imprime.",
    href: zap("Olá, G-Code! Quero cartão de visita com arte grátis e produção de vocês.\nNome:\nServiço/profissão:\nWhatsApp:\nInstagram:\nQuantidade:"),
    cta: "Pedir cartões",
  },
  {
    nome: "Placa QR Pix e Instagram",
    desc: "Arte montada grátis e placa gravada a laser para o balcão. Cliente aponta a câmera e paga ou segue a loja.",
    href: zap("Olá, G-Code! Quero uma placa QR com arte grátis e produção de vocês.\nQR de: Pix ou Instagram\nNome da loja:\nTamanho: balcão ou parede"),
    cta: "Pedir placa QR",
  },
];

export default function Grafica() {
  return (
    <>
      <section className="band hero-b emp-hero">
        <div className="wrap">
          <p className="sobre-t">Gráfica G-Code</p>
          <h1>Arte grátis. Você paga só a produção.</h1>
          <p>
            Mande os dados escritos — ou dite por voz — que a gente monta a arte, você aprova a prévia e só paga a
            impressão ou a peça produzida. Sem precisar saber design e sem pagar arte separada.
          </p>
          <div className="hero-cta">
            <Link className="cta" href="/encartes">
              Montar encarte grátis
            </Link>
            <a className="cta2" href="#servicos">
              Ver serviços da gráfica
            </a>
          </div>
          <div className="chips0">
            <span>Montagem em tema pronto: grátis</span>
            <span>Prévia aprovada antes de produzir</span>
            <span>Pix ou cartão</span>
            <span>Retirada na loja ou envio</span>
          </div>
        </div>
      </section>

      <main className="band" style={{ paddingTop: 18 }}>
        <div className="wrap">
          <section id="servicos">
            <div className="sec">
              <h2>O que a gente monta e produz</h2>
              <p>Escolha o serviço, envie os dados e receba a prévia</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
              {SERVICOS.map((s) => (
                <article
                  key={s.nome}
                  style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 20, background: "#fff", display: "flex", flexDirection: "column", gap: 10 }}
                >
                  <h3 style={{ margin: 0 }}>{s.nome}</h3>
                  <p style={{ margin: 0, color: "#475569", flex: 1 }}>{s.desc}</p>
                  <p style={{ margin: 0, fontWeight: 800, color: "#166534" }}>Arte: grátis · Produção: sob orçamento</p>
                  {s.interno ? (
                    <Link className="btn" href={s.href} style={{ justifyContent: "center", background: "#166534", color: "#fff" }}>
                      {s.cta}
                    </Link>
                  ) : (
                    <a className="btn wa" href={s.href} target="_blank" rel="noopener" style={{ justifyContent: "center" }}>
                      {s.cta}
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="passos" aria-labelledby="graf-como">
            <div className="sec">
              <h2 id="graf-como">Como funciona</h2>
            </div>
            <ol>
              <li>
                <b>1. Mande escrito ou por voz</b>
                <span>Nome da loja, textos, itens e preços — do jeito que você escreveria no WhatsApp. Se tiver logo, mande o arquivo.</span>
              </li>
              <li>
                <b>2. A gente monta grátis</b>
                <span>Sua arte entra num tema pronto da G-Code, com suas cores e informações.</span>
              </li>
              <li>
                <b>3. Aprove a prévia</b>
                <span>Você confere textos e preços e pede os ajustes antes de produzir.</span>
              </li>
              <li>
                <b>4. Pague só a produção</b>
                <span>Quantidade, material e prazo fechados antes do pagamento. Retirada na loja ou envio.</span>
              </li>
            </ol>
          </section>

          <section>
            <div className="sec">
              <h2>Regras da arte grátis</h2>
              <p>Para a gente conseguir manter a montagem sem custo</p>
            </div>
            <ul style={{ lineHeight: 1.9, maxWidth: 760 }}>
              <li>A arte grátis é a <b>montagem em tema pronto</b>, com logo e textos enviados por você.</li>
              <li>Criação de logo do zero, ilustração exclusiva e identidade visual completa são serviços à parte.</li>
              <li>O <b>arquivo final em alta resolução acompanha a produção</b>. Quem quiser só o arquivo digital pode comprar avulso.</li>
              <li>Cada serviço tem <b>quantidade mínima de produção</b> e até 2 rodadas de ajuste incluídas.</li>
              <li>Confira nomes, preços e validade na prévia: depois da aprovação, a produção segue exatamente o aprovado.</li>
            </ul>
            <p className="emp-nota">
              Precisa de outra coisa da gráfica — banner, panfleto, convite, lembrancinha?{" "}
              <a href={zap("Olá, G-Code! Quero um serviço de gráfica com arte grátis e produção de vocês.\nO que preciso:\nQuantidade:\nPrazo:")} target="_blank" rel="noopener">
                <b>Chama no WhatsApp</b>
              </a>{" "}
              que a gente monta e orça a produção.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
