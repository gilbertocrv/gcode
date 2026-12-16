import type { Metadata } from "next";
import Link from "next/link";
import { getProdutos, WHATSAPP } from "@/lib/catalogo";
import { formatBRL } from "@/lib/format";
import type { Produto } from "@/lib/types";
import { Grade } from "@/components/loja/ProdutoCard";
import { Trilha } from "@/components/loja/Blocos";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Para empresas · brindes e peças com a sua marca · G-Code",
  description:
    "Chaveiros, placas QR Pix, adesivos, tags, cardápios e brindes personalizados para empresas, bares, pousadas e eventos. Preço por quantidade, prévia aprovada antes de produzir e envio para todo o Brasil.",
};

const zap = (t: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const tem = (p: Produto, ...trechos: string[]) =>
  trechos.some((t) => p.titulo.toLowerCase().includes(t.toLowerCase()));
const kitQtd = (p: Produto) => Number(p.titulo.match(/kit\s+(?:com\s+)?(\d+)/i)?.[1] ?? 0);

function TabelaKits({ titulo, produtos, nota }: { titulo: string; produtos: Produto[]; nota?: string }) {
  const kits = produtos.filter((p) => kitQtd(p) > 1 && p.preco != null).sort((a, b) => kitQtd(a) - kitQtd(b));
  if (!kits.length) return null;
  return (
    <div className="emp-tab">
      <h3>{titulo}</h3>
      <table>
        <thead>
          <tr>
            <th>Quantidade</th>
            <th>Total</th>
            <th>Por unidade</th>
            <th>Prazo</th>
          </tr>
        </thead>
        <tbody>
          {kits.map((p) => (
            <tr key={p.id}>
              <td>
                <Link href={`/p/${p.codigo}`}>{kitQtd(p)} un.</Link>
              </td>
              <td>{formatBRL(Number(p.preco))}</td>
              <td>
                <b>{formatBRL(Number(p.preco) / kitQtd(p))}</b>
              </td>
              <td>{p.prazo_producao_dias ? `${p.prazo_producao_dias} dias úteis` : "confirmar"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {nota && <p>{nota}</p>}
    </div>
  );
}

export default async function Empresas() {
  const produtos = await getProdutos();

  const abridores = produtos.filter((p) => tem(p, "chaveiro abridor"));
  const chaveirosMdf = produtos.filter((p) => tem(p, "chaveiros personalizados em mdf"));
  const balcao = produtos.filter((p) =>
    tem(p, "display de qr", "placa pix", "disco giratório", "relógio de mesa", "relógio de parede"),
  );
  const papelaria = produtos.filter((p) =>
    tem(p, "adesivos personalizados", "tags de agradecimento", "cardápio a4", "prancheta de cardápio"),
  );
  const marca = produtos.filter((p) =>
    tem(p, "kit marca", "criação de logo", "identidade simples", "vetorização de logo", "criação da arte"),
  );
  const portaCopos = produtos.filter((p) => tem(p, "porta-copos de cortiça personalizado"));

  const orcamento = zap(
    "Olá, G-Code! Queria um orçamento para a minha empresa.\nProduto: \nQuantidade: \nPrazo que preciso: \nCidade de entrega: \nJá tenho logo/arte: sim ou não",
  );

  return (
    <>
      <section className="band hero-b emp-hero">
        <div className="wrap">
          <p className="sobre-t">Para empresas, bares, pousadas e eventos</p>
          <h1>Sua marca na mão do cliente, sem pedido mínimo de gráfica grande</h1>
          <p>
            Chaveiros, placas QR Pix, adesivos, tags, cardápios e brindes feitos na nossa bancada, a partir de kits
            pequenos. Você aprova a prévia antes de produzirmos e sabe o preço por unidade antes de fechar.
          </p>
          <div className="hero-cta">
            <a className="cta" href={orcamento} target="_blank" rel="noopener">
              Pedir orçamento no WhatsApp
            </a>
            <a className="cta2" href="#precos">
              Ver preços por quantidade
            </a>
          </div>
          <div className="chips0">
            <span>Kits a partir de 10 unidades</span>
            <span>Prévia aprovada antes de produzir</span>
            <span>Pix ou cartão</span>
            <span>Envio para todo o Brasil</span>
          </div>
        </div>
      </section>

      <main className="band" style={{ paddingTop: 18 }}>
        <div className="wrap">
          <Trilha itens={[{ nome: "Para empresas" }]} />

          <section id="precos">
            <div className="sec">
              <h2>Preço por quantidade</h2>
              <p>Os brindes que mais giram, com o valor fechado do kit</p>
            </div>
            <div className="emp-tabs">
              <TabelaKits
                titulo="Chaveiro abridor de alumínio gravado"
                produtos={abridores}
                nota="Cores sortidas. Cor única: +R$ 10 no kit 50 e +R$ 20 no kit 100, conforme estoque."
              />
              <TabelaKits
                titulo="Chaveiros personalizados em MDF"
                produtos={chaveirosMdf}
                nota="Com argola e saquinho individual. Nome, data, tema ou logo gravados a laser."
              />
            </div>
            <p className="emp-nota">
              Precisa de outra quantidade? O preço por unidade cai conforme o volume — mande a quantidade no WhatsApp
              que respondemos com o total e o prazo, sem compromisso.
            </p>
            <p className="emp-nota">
              Quer ver como fica?{" "}
              <Link href="/chaveiro">
                <b>Monte grátis a arte do seu chaveiro abridor</b>
              </Link>{" "}
              — nome, WhatsApp e Instagram gravados, com prévia na hora.
            </p>
          </section>

          <section>
            <div className="sec">
              <h2>Encarte de ofertas para a sua loja</h2>
              <p>Monte o jornal de ofertas grátis no site e pague só pela impressão</p>
            </div>
            <p className="emp-nota">
              Escolha o tema, coloque logo, produtos e preços e veja a prévia na hora.{" "}
              <Link href="/encartes">
                <b>Montar meu encarte grátis</b>
              </Link>
            </p>
          </section>

          <section className="passos" aria-labelledby="emp-como">
            <div className="sec">
              <h2 id="emp-como">Como funciona o pedido da empresa</h2>
            </div>
            <ol>
              <li>
                <b>1. Mande a ideia</b>
                <span>Produto, quantidade e prazo pelo WhatsApp. Se já tiver logo, mande o arquivo.</span>
              </li>
              <li>
                <b>2. Receba o orçamento</b>
                <span>Total fechado, preço por unidade e prazo de produção antes de pagar.</span>
              </li>
              <li>
                <b>3. Aprove a prévia</b>
                <span>Você vê como a peça vai ficar e pede ajustes antes de produzirmos.</span>
              </li>
              <li>
                <b>4. Produção e entrega</b>
                <span>O prazo conta da aprovação da prévia. Retirada na loja ou envio para todo o Brasil.</span>
              </li>
            </ol>
          </section>

          {abridores.length > 0 && (
            <section>
              <div className="sec">
                <h2>Brindes que ficam no chaveiro</h2>
                <p>Abridor de alumínio e chaveiros em MDF com a sua marca</p>
              </div>
              <Grade produtos={[...abridores].sort((a, b) => kitQtd(a) - kitQtd(b)).concat([...chaveirosMdf].sort((a, b) => kitQtd(a) - kitQtd(b))).slice(0, 8)} />
            </section>
          )}

          {balcao.length > 0 && (
            <section>
              <div className="sec">
                <h2>Para o balcão</h2>
                <p>QR Pix, relógios e peças que o cliente vê todo dia</p>
              </div>
              <Grade produtos={balcao.slice(0, 8)} />
            </section>
          )}

          {portaCopos.length > 0 && (
            <section>
              <div className="sec">
                <h2>Para bares e pousadas</h2>
                <p>Porta-copos de cortiça gravados com a sua logo</p>
              </div>
              <Grade produtos={portaCopos} />
              <p className="emp-nota">
                Porta-copos: de <b>R$ 6,00</b> a unidade até <b>R$ 3,50</b> em pedidos de 100 ou mais; kit com 6 por{" "}
                <b>R$ 25,00</b>.
              </p>
            </section>
          )}

          {papelaria.length > 0 && (
            <section>
              <div className="sec">
                <h2>Adesivos, tags e cardápios</h2>
                <p>Para embalagem, entrega e mesa do cliente</p>
              </div>
              <Grade produtos={papelaria.slice(0, 8)} />
            </section>
          )}

          {marca.length > 0 && (
            <section>
              <div className="sec">
                <h2>Ainda não tem logo?</h2>
                <p>Criação, vetorização e kits completos de marca</p>
              </div>
              <Grade produtos={marca.slice(0, 8)} />
            </section>
          )}

          <section className="emp-faq" aria-labelledby="emp-duvidas">
            <div className="sec">
              <h2 id="emp-duvidas">Dúvidas frequentes</h2>
            </div>
            <div className="emp-faq-g">
              <div>
                <h3>Qual é o pedido mínimo?</h3>
                <p>
                  Depende da peça: chaveiros começam em kits de 10, tags e adesivos em kits de 50. Para uma peça
                  única de balcão, como placa QR ou relógio, dá para pedir uma só.
                </p>
              </div>
              <div>
                <h3>Preciso ter a arte pronta?</h3>
                <p>
                  Não. Se você já tem logo, adaptamos para a peça. Se não tem, criamos ou vetorizamos — os valores
                  estão na seção de marca acima.
                </p>
              </div>
              <div>
                <h3>Qual é o prazo?</h3>
                <p>
                  Cada produto mostra o prazo de produção, que conta da aprovação da prévia. Kits maiores levam mais
                  dias; para data fechada de evento, confirme no WhatsApp antes de pagar.
                </p>
              </div>
              <div>
                <h3>Como pago e recebo?</h3>
                <p>
                  Pix ou cartão pelo site, ou conforme combinado no orçamento. Retirada na loja em horário combinado
                  ou envio para todo o Brasil, com frete calculado antes de fechar.
                </p>
              </div>
            </div>
          </section>

          <div className="ask">
            <div>
              <h2>Quer o preço da sua quantidade?</h2>
              <p>
                Mande produto, quantidade e prazo no WhatsApp. Respondemos com total, preço por unidade e data de
                entrega — sem compromisso.
              </p>
            </div>
            <div className="bt">
              <a href={orcamento} target="_blank" rel="noopener">
                Pedir orçamento no WhatsApp
              </a>
              <Link className="ig" href="/c/todos">
                Ver o catálogo completo
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
