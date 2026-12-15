import Link from "next/link";
import { ehAcessorio, ehAtelie, getMenu, getProdutos, WHATSAPP } from "@/lib/catalogo";
import { fotoUrl } from "@/lib/format";
import type { Produto } from "@/lib/types";
import { Ajuda, Prateleira } from "@/components/loja/Blocos";
import AvisoNatal from "@/components/loja/AvisoNatal";

// A vitrine é regerada a cada 60 s: mudanças no painel aparecem em até um minuto.
export const revalidate = 60;

const capa = (p?: Produto) => (p ? fotoUrl([...p.produto_imagens].sort((a, b) => a.ordem - b.ordem)[0]) : null);
const primeiraFoto = (lista: Produto[]) => capa(lista.find((p) => p.foto_real) ?? lista[0]);

export default async function Home() {
  const [menu, todos] = await Promise.all([getMenu(), getProdutos()]);
  // O Ateliê (personalizados) é a vitrine principal; acessórios ficam numa faixa própria no fim.
  const atelie = todos.filter((p) => !ehAcessorio(p));
  const acessorios = todos.filter(ehAcessorio);
  const depsAtelie = menu.departamentos.filter(ehAtelie);
  const assistencia = menu.departamentos.find((d) => d.slug === "assist");

  const porTag = (t: string) => atelie.filter((p) => p.tags?.includes(t));
  const destaque = menu.colecoes.find((c) => c.destaque);
  const ocasioes = menu.colecoes.filter((c) => porTag(c.slug).length > 0);
  const mosaico = atelie.filter((p) => p.foto_real).sort((a, b) => Number(b.destaque) - Number(a.destaque)).slice(0, 5);
  const procurados = atelie.filter((p) => p.destaque);
  const novidades = [...atelie].sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? "")).slice(0, 8);
  const zap = (t: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;

  return (
    <>
      <section className="band hero-b">
        <div className="wrap hero">
          <div>
            <p className="sobre-t">Ateliê G-Code · corte a laser e impressão 3D em Barra de Caravelas – BA</p>
            <h1>Presentes únicos e peças com a sua marca, feitos sob medida</h1>
            <p>
              De retratos gravados na madeira a kits para empresas, pousadas e eventos. A gente monta sua arte sem custo
              extra e você aprova a prévia antes de produzirmos.
            </p>
            <div className="hero-cta">
              {destaque ? (
                <Link className="cta" href={`/colecao/${destaque.slug}`}>
                  Ver presentes de {destaque.nome.replace(/\s*\d{4}$/, "")}
                </Link>
              ) : (
                <Link className="cta" href="/c/todos">
                  Ver o catálogo
                </Link>
              )}
              <a className="cta2" href={zap("Olá, G-Code! Queria um orçamento de uma peça personalizada: ")} target="_blank" rel="noopener">
                Tirar ideia do papel no WhatsApp
              </a>
            </div>
            <div className="chips0">
              <span>Arte inclusa, até 2 ajustes</span>
              <span>Prévia aprovada antes do corte</span>
              <span>Foto real nas peças entregues</span>
              <span>Pix ou cartão</span>
            </div>
          </div>
          <div className="mosaic">
            {mosaico.map((p) => {
              const src = capa(p);
              return src ? (
                <Link key={p.id} href={`/p/${p.codigo}`} aria-label={p.titulo}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={p.titulo} />
                </Link>
              ) : null;
            })}
          </div>
        </div>
      </section>

      <main className="band" style={{ paddingTop: 10 }}>
        <div className="wrap">
          <AvisoNatal />
          {ocasioes.length > 0 && (
            <section>
              <div className="sec">
                <h2>Presente para quem?</h2>
                <p>Ideias separadas por ocasião</p>
              </div>
              <div className="ocasioes">
                {ocasioes.map((c) => {
                  const src = primeiraFoto(porTag(c.slug));
                  return (
                    <Link key={c.slug} href={`/colecao/${c.slug}`} className={`oc ${c.destaque ? "quente" : ""}`}>
                      <span className="oc-pic">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {src && <img src={src} alt="" loading="lazy" />}
                      </span>
                      <b>{c.nome}</b>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {destaque && (
            <Prateleira titulo={destaque.nome} sub={destaque.descricao ?? undefined} href={`/colecao/${destaque.slug}`} produtos={porTag(destaque.slug)} />
          )}

          <section>
            <div className="sec">
              <h2>Ateliê</h2>
              <p>Tudo feito sob encomenda, do seu jeito</p>
            </div>
            <div className="deps-grid">
              {depsAtelie.map((d) => {
                const doDep = atelie.filter(
                  (p) => d.categorias.some((c) => c.slug === p.categoria) || d.colecoes.some((c) => p.tags?.includes(c.slug)),
                );
                const src = primeiraFoto(doDep);
                return (
                  <Link key={d.slug} href={d.link ?? (d.slug === "grafica" ? "/empresas" : `/c/${d.slug}`)} className="dep-tile">
                    <div className="dep-pic">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {src ? <img src={src} alt="" loading="lazy" /> : <span>{d.nome}</span>}
                    </div>
                    <div className="dep-txt">
                      <b>{d.nome}</b>
                      {d.descricao && <small>{d.descricao}</small>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <Prateleira titulo="Mais procurados" sub="As peças que mais saem da bancada" href="/c/todos" produtos={procurados} />

          <section className="passos" aria-labelledby="como-pers">
            <div className="sec">
              <h2 id="como-pers">Como funciona a personalização</h2>
            </div>
            <ol>
              <li>
                <b>Escolha a peça</b>
                <span>Toque em “Quero este” ou chame no WhatsApp com a sua ideia.</span>
              </li>
              <li>
                <b>Mande os detalhes</b>
                <span>Nome, data, foto ou logo. Não tem arte? A gente cria.</span>
              </li>
              <li>
                <b>Aprove a prévia</b>
                <span>Você vê como vai ficar antes de produzirmos. Dois ajustes estão incluídos.</span>
              </li>
              <li>
                <b>Receba</b>
                <span>Produzimos no prazo do anúncio e enviamos, ou você retira na loja (seg a sáb, 7h às 9h, ou horário combinado).</span>
              </li>
            </ol>
          </section>

          <Prateleira titulo="Novidades" produtos={novidades} />

          <p style={{ marginTop: 28 }}>
            <Link className="ver" href="/c/todos">
              Ver o catálogo completo →
            </Link>
          </p>

          {(acessorios.length > 0 || assistencia) && (
            <section className="rapida" aria-labelledby="rapida-t">
              <div className="sec">
                <h2 id="rapida-t">Também na loja: pronta entrega e assistência</h2>
                <p>Para levar hoje, sem personalização</p>
              </div>
              <div className="rapida-in">
                {acessorios.length > 0 && (
                  <Link href="/c/tec" className="rapida-card">
                    <span className="rapida-pic">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {primeiraFoto(acessorios) && <img src={primeiraFoto(acessorios)!} alt="" loading="lazy" />}
                    </span>
                    <span>
                      <b>Acessórios</b>
                      <small>Cabos, fones, pilhas e utilidades. {acessorios.length} itens a pronta entrega.</small>
                    </span>
                  </Link>
                )}
                {assistencia && (
                  <Link href={assistencia.link ?? "/assistencia"} className="rapida-card">
                    <span className="rapida-pic ico" aria-hidden="true">
                      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="12" rx="2" />
                        <path d="M8 20h8M12 16v4" />
                      </svg>
                    </span>
                    <span>
                      <b>{assistencia.nome}</b>
                      <small>{assistencia.descricao}</small>
                    </span>
                  </Link>
                )}
              </div>
            </section>
          )}


          <section>
            <div className="sec">
              <h2>O que você procura hoje?</h2>
              <p>Caminhos rápidos</p>
            </div>
            <div className="chips0" style={{ gap: 10 }}>
              <Link className="cta2" href="/empresas">🏢 Para bares, pousadas e empresas</Link>
              <Link className="cta2" href="/grafica">🖨️ Gráfica · arte grátis</Link>
              <Link className="cta2" href="/encartes">📰 Encarte de ofertas grátis</Link>
              <Link className="cta2" href="/cardapio">🍔 Cardápio grátis</Link>
              <Link className="cta2" href="/c/todos">🎁 Presentes personalizados</Link>
            </div>
          </section>

          <section className="passos">
            <div className="sec">
              <h2>Tem um projeto diferente na cabeça? A gente cria do zero</h2>
              <p>Mande foto de referência, desenho no papel ou só a ideia</p>
            </div>
            <p>
              <a className="cta" href={zap("Olá, G-Code! Tenho uma ideia de peça personalizada e queria ver se vocês fazem: ")} target="_blank" rel="noopener">
                Enviar minha ideia no WhatsApp
              </a>
            </p>
          </section>

          <Ajuda passos={false} />
        </div>
      </main>
    </>
  );
}
