import type { Metadata } from "next";
import Link from "next/link";
import { WHATSAPP } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Gráfica · arte grátis, você paga só a impressão · G-Code",
  description:
    "Encarte de ofertas, cardápio, adesivo, tag, cartão e placa QR com a arte montada grátis. Você envia os dados escritos ou por voz, aprova a prévia e paga só a impressão na G-Code.",
};

const zap = (t: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;

const SERVICOS = [
  {
    nome: "Encarte de ofertas",
    preco: "Arte grátis · 100 un. A4 por R$ 99,90",
    desc: "Jornal de ofertas de mercado, açougue, farmácia e loja. Monte grátis no site, colando a lista escrita ou ditando por voz.",
    href: "/encartes",
    cta: "Montar meu encarte grátis",
    interno: true,
  },
  {
    nome: "Cardápio",
    preco: "Arte grátis · A4 plastificado R$ 14,90 un.",
    desc: "Lanchonete, restaurante, barraca de caipifruta e adega: cole itens e preços escritos, a foto entra automática e você aprova a prévia.",
    href: "/cardapio",
    cta: "Montar meu cardápio grátis",
    interno: true,
  },
  {
    nome: "Cartaz avulso / placa de serviços",
    preco: "Arte grátis · A4 plastificado R$ 14,90 · A3 em 2 folhas R$ 19,90",
    desc: "A placa colorida do negócio: nome gigante, serviços em destaque, WhatsApp bem grande e slogan. Monte grátis no site.",
    href: "/cartaz",
    cta: "Montar meu cartaz grátis",
    interno: true,
  },
  {
    nome: "Chaveiro abridor personalizado",
    preco: "Arte grátis · R$ 2,40 cada no kit 50 (R$ 119,90 o kit)",
    desc: "Nome, WhatsApp e Instagram gravados a laser no alumínio colorido. Escolha a categoria, monte a prévia grátis e pague só a produção.",
    href: "/chaveiro",
    cta: "Montar meu chaveiro grátis",
    interno: true,
  },
  {
    nome: "Sua foto gravada a laser",
    preco: "Prévia grátis · copo térmico ou MDF",
    desc: "Escolha a foto no celular, tire o fundo e veja como ela fica no copo antes de pedir. Tem também placa, coração e chaveiro em MDF.",
    href: "/foto-copo",
    cta: "Ver minha foto no copo",
    interno: true,
  },
  {
    nome: "Adesivo e etiqueta",
    preco: "Arte grátis · cento a partir de R$ 24,90",
    desc: "Logo e texto viram adesivo para embalagem, pote, sacola e vitrine. Escolha tamanho, formato e quantidade.",
    href: zap("Olá, G-Code! Quero adesivos com arte grátis e impressão de vocês.\nTexto/logo:\nTamanho:\nFormato: redondo, quadrado ou outro\nQuantidade:"),
    cta: "Pedir adesivos",
  },
  {
    nome: "Tag de agradecimento",
    preco: "Arte grátis · cento a partir de R$ 19,90",
    desc: "Tag para acompanhar a entrega: nome da loja, Instagram, QR Pix e mensagem para o cliente voltar.",
    href: zap("Olá, G-Code! Quero tags de agradecimento com arte grátis e impressão de vocês.\nNome da loja:\nInstagram:\nMensagem:\nQuantidade:"),
    cta: "Pedir tags",
  },
  {
    nome: "Cartão de visita",
    preco: "Arte grátis · cento a partir de R$ 49,90",
    desc: "Nome, serviço, WhatsApp e Instagram em temas prontos. Você aprova a prévia e a gente imprime.",
    href: zap("Olá, G-Code! Quero cartão de visita com arte grátis e impressão de vocês.\nNome:\nServiço/profissão:\nWhatsApp:\nInstagram:\nQuantidade:"),
    cta: "Pedir cartões",
  },
  {
    nome: "Placa QR Pix e Instagram",
    preco: "Arte grátis · laminada a partir de R$ 14,90",
    desc: "Arte montada grátis e placa laminada para mesa e balcão. Marque Pix, Instagram, WhatsApp ou cardápio, preencha os dados e veja a prévia na hora.",
    href: "/placa-qr",
    cta: "Montar minha placa grátis",
  },
];

export default function Grafica() {
  return (
    <>
      <section className="band hero-b emp-hero">
        <div className="wrap">
          <p className="sobre-t">Gráfica rápida e inteligente em Barra de Caravelas-BA · envio nacional</p>
          <h1>Sua arte profissional montada de graça. Você paga só a impressão.</h1>
          <p>
            Mande os textos escritos ou um áudio. A gente monta seu encarte, cardápio, adesivo ou placa,
            envia a prévia para aprovação e produz com entrega rápida. Sem pagar arte separada.
          </p>
          <div className="hero-cta">
              <a className="cta" href="#servicos" style={{ background: "#0E3A4F", color: "#fff" }}>Montar minha arte grátis</a>
              <a className="cta2" href={zap("Olá, G-Code! Quero um serviço de gráfica com arte grátis: ")} target="_blank" rel="noopener" style={{ background: "#25D366", color: "#fff" }}>
                💬 Chamar no WhatsApp
              </a>
            </div>
            <p style={{ fontWeight: 800 }}>Você só paga se aprovar a prévia.</p>
            <div className="chips0">
            <span>Montagem R$ 0,00 em tema pronto</span>
            <span>Foto automática na prévia, alta qualidade na impressão</span>
            <span>Você só paga se aprovar a prévia</span>
            <span>Retirada na loja ou envio</span>
          </div>
        </div>
      </section>

      <main className="band" style={{ paddingTop: 18 }}>
        <div className="wrap">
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
                <span>Você confere textos e preços e pede os ajustes antes de imprimir.</span>
              </li>
              <li>
                <b>4. Pague só a impressão</b>
                <span>Quantidade, material e prazo fechados antes do pagamento. Retirada na loja ou envio.</span>
              </li>
            </ol>
          </section>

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
                  <p style={{ margin: 0, fontWeight: 800, color: "#166534" }}>{s.preco}</p>
                  {s.interno ? (
                    <Link className="btn" href={s.href} style={{ justifyContent: "center", background: "#0E3A4F", color: "#fff" }}>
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


          <section>
            <div className="sec">
              <h2>Planos recorrentes para o comércio</h2>
              <p>Divulga toda semana? A gente cuida da arte e da impressão</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
              <article style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 20, background: "#fff" }}>
                <h3 style={{ marginTop: 0 }}>📦 Clube da Oferta Semanal</h3>
                <p style={{ color: "#475569" }}>Para mercados, açougues e farmácias: toda semana arte pronta para Status e Instagram, cartazes de parede e encartes impressos entregues na loja.</p>
                <a className="btn wa" href={zap("Olá, G-Code! Quero consultar o Clube da Oferta Semanal para meu comércio.")} target="_blank" rel="noopener" style={{ justifyContent: "center" }}>Consultar pacote semanal</a>
              </article>
              <article style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 20, background: "#fff" }}>
                <h3 style={{ marginTop: 0 }}>🍽️ Cardápio Sempre Novo</h3>
                <p style={{ color: "#475569" }}>Para restaurantes, lanchonetes e pousadas: cardápio digital com link e QR Code por R$ 29,90/mês, sem fidelidade. Implantação grátis fechando cardápio impresso + placa QR. Pedido cai direto no WhatsApp da loja. Placa de mesa laminada com QR Code R$ 14,90 un. · kit 10 mesas R$ 119,90: apontou a câmera, abriu o cardápio.</p>
                <a className="btn wa" href={zap("Olá, G-Code! Quero conhecer o combo Cardápio Sempre Novo.")} target="_blank" rel="noopener" style={{ justifyContent: "center" }}>Quero o cardápio digital R$ 29,90/mês</a>
              </article>
            </div>
          </section>

          <section>
            <div className="sec">
              <h2>O que está incluso na sua arte grátis</h2>
              <p>Sem letras miúdas</p>
            </div>
            <ul style={{ lineHeight: 1.9, maxWidth: 760 }}>
              <li>✔ <b>Incluso:</b> montagem em tema profissional, com logo e textos enviados por você.</li>
              <li>✔ <b>Incluso:</b> prévia para aprovação e até 2 rodadas de ajuste antes de imprimir.</li>
              <li>ℹ <b>Opcional:</b> criação de logo do zero, ilustração exclusiva e identidade visual completa.</li>
              <li>✔ <b>Incluso:</b> arquivo final em alta resolução acompanhando a impressão. ℹ Só o arquivo digital, sem impressão, é vendido avulso — e a prévia gratuita sempre vai com a tag G-Code; a tag só sai na impressão ou no arquivo digital pago.</li>
              <li>ℹ Cada serviço tem <b>quantidade mínima de impressão</b>, informada no orçamento antes de pagar.</li>
              <li>Confira nomes, preços e validade na prévia: depois da aprovação, a impressão segue exatamente o aprovado.</li>
            </ul>
            <p className="emp-nota">
              Precisa de outra coisa da gráfica — banner, panfleto, convite, lembrancinha?{" "}
              <a href={zap("Olá, G-Code! Quero um serviço de gráfica com arte grátis e impressão de vocês.\nO que preciso:\nQuantidade:\nPrazo:")} target="_blank" rel="noopener">
                <b>Chama no WhatsApp</b>
              </a>{" "}
              que a gente monta e orça a impressão.
            </p>
          </section>
        </div>
      </main>

      <style>{`@media (max-width: 760px){ .graf-barra{display:flex !important} body{padding-bottom:64px} }`}</style>
      <div className="graf-barra" style={{ display: "none", position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 50, gap: 8, padding: 10, background: "#fff", borderTop: "1px solid #e2e8f0" }}>
        <a href="#servicos" style={{ flex: 1, textAlign: "center", background: "#0E3A4F", color: "#fff", fontWeight: 800, padding: "12px 8px", borderRadius: 12, textDecoration: "none" }}>Montar grátis</a>
        <a href={zap("Olá, G-Code! Quero um serviço de gráfica com arte grátis: ")} target="_blank" rel="noopener" style={{ flex: 1, textAlign: "center", background: "#25D366", color: "#fff", fontWeight: 800, padding: "12px 8px", borderRadius: 12, textDecoration: "none" }}>💬 WhatsApp</a>
      </div>
    </>
  );
}
