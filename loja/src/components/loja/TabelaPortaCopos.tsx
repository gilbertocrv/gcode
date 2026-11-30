import { formatBRL } from "@/lib/format";
import { WHATSAPP } from "@/lib/catalogo";

const FAIXAS = [
  { qtd: "1 a 5", cada: 6, obs: "presente avulso" },
  { qtd: "Kit 6", cada: 25 / 6, total: 25, obs: "casa, bar pequeno" },
  { qtd: "20 a 49", cada: 4.5, obs: "aniversário" },
  { qtd: "50 a 99", cada: 3.9, obs: "casamento, evento" },
  { qtd: "100 ou mais", cada: 3.5, obs: "empresa, bar grande" },
];

/** Tabela "quanto mais, mais barato" dos porta-copos de cortiça. */
export default function TabelaPortaCopos() {
  const msg = encodeURIComponent("Olá! Quero porta-copos de cortiça personalizados. Quantidade: ___ · Arte: ___");
  return (
    <section className="atac" aria-labelledby="pc-tit">
      <h2 id="pc-tit">Porta-copos por quantidade</h2>
      <p className="lead">Cortiça Ø 10 cm gravada a laser. Arte simples (nome, data ou logo pronta) incluída.</p>
      <div className="atac-g">
        <div className="atac-c">
          <table>
            <thead><tr><th>Qtd</th><th>Cada</th><th>Ideal para</th></tr></thead>
            <tbody>
              {FAIXAS.map((f) => (
                <tr key={f.qtd}>
                  <td>{f.qtd}</td>
                  <td><strong>{f.total ? `${formatBRL(f.total)} o kit` : formatBRL(f.cada)}</strong></td>
                  <td>{f.obs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <a className="btn wa" href={`https://wa.me/${WHATSAPP}?text=${msg}`} target="_blank" rel="noopener" style={{ marginTop: 14, display: "inline-flex" }}>
        Pedir orçamento no WhatsApp
      </a>
    </section>
  );
}
