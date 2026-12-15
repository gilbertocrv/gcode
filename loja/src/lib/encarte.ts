/** Encartes e cartazes de oferta: tipos, temas, leitura da lista colada e do pedido que chega no WhatsApp. */

export type Tema = { id: string; nome: string; fundo: string; faixa: string; texto: string; preco: string; destaque: string };
export type Produto = { nome: string; marca: string; peso: string; de: string; por: string; unidade: string };
export type TipoEncarte = "encarte" | "cartaz";
export type Dados = {
  tipo: TipoEncarte;
  tema: Tema;
  loja: string;
  titulo: string;
  validade: string;
  rodape: string;
  produtos: Produto[];
  tamanho: string;
};

export const TEMAS: Tema[] = [
  { id: "mercado", nome: "Mercado", fundo: "#fff8e6", faixa: "#1d7a3a", texto: "#ffffff", preco: "#d92323", destaque: "#ffd400" },
  { id: "acougue", nome: "Açougue", fundo: "#fff3f0", faixa: "#a31621", texto: "#ffffff", preco: "#a31621", destaque: "#ffd400" },
  { id: "farmacia", nome: "Farmácia", fundo: "#eef6ff", faixa: "#1256a0", texto: "#ffffff", preco: "#e07b00", destaque: "#ffffff" },
  { id: "ofertas", nome: "Ofertão", fundo: "#fffbe0", faixa: "#d92323", texto: "#ffffff", preco: "#d92323", destaque: "#ffd400" },
];

export const VAZIO: Produto = { nome: "", marca: "", peso: "", de: "", por: "", unidade: "un" };

export const EXEMPLO: Produto[] = [
  { nome: "Arroz tipo 1", marca: "Tio João", peso: "5 kg", de: "24,90", por: "19,90", unidade: "un" },
  { nome: "Feijão carioca", marca: "Camil", peso: "1 kg", de: "8,49", por: "6,99", unidade: "un" },
  { nome: "Óleo de soja", marca: "Soya", peso: "900 ml", de: "7,99", por: "5,89", unidade: "un" },
  { nome: "Açúcar cristal", marca: "União", peso: "1 kg", de: "5,49", por: "4,29", unidade: "un" },
  { nome: "Café torrado", marca: "Pilão", peso: "500 g", de: "18,90", por: "14,90", unidade: "un" },
  { nome: "Leite integral", marca: "Piracanjuba", peso: "1 L", de: "5,99", por: "4,79", unidade: "un" },
];

/** Nome e produtos de exemplo de cada tema: trocar o tema troca o exemplo inteiro, não só a cor. */
export const EXEMPLO_POR_TEMA: Record<string, { loja: string; produtos: Produto[] }> = {
  mercado: { loja: "Mercado Exemplo", produtos: EXEMPLO },
  acougue: {
    loja: "Açougue Exemplo",
    produtos: [
      { nome: "Picanha bovina", marca: "", peso: "", de: "69,90", por: "54,90", unidade: "kg" },
      { nome: "Frango inteiro", marca: "", peso: "", de: "14,90", por: "11,90", unidade: "kg" },
      { nome: "Linguiça toscana", marca: "", peso: "", de: "24,90", por: "19,90", unidade: "kg" },
      { nome: "Costela bovina", marca: "", peso: "", de: "34,90", por: "27,90", unidade: "kg" },
      { nome: "Filé de peito", marca: "", peso: "", de: "21,90", por: "17,90", unidade: "kg" },
      { nome: "Carne moída", marca: "", peso: "", de: "32,90", por: "25,90", unidade: "kg" },
    ],
  },
  farmacia: {
    loja: "Farmácia Exemplo",
    produtos: [
      { nome: "Dipirona 500mg", marca: "", peso: "20 comp", de: "12,90", por: "8,90", unidade: "un" },
      { nome: "Vitamina C", marca: "", peso: "20 comp", de: "24,90", por: "17,90", unidade: "un" },
      { nome: "Protetor solar FPS 50", marca: "", peso: "", de: "59,90", por: "44,90", unidade: "un" },
      { nome: "Shampoo", marca: "", peso: "350 ml", de: "22,90", por: "16,90", unidade: "un" },
      { nome: "Fralda infantil", marca: "", peso: "pacote", de: "49,90", por: "39,90", unidade: "un" },
      { nome: "Álcool 70%", marca: "", peso: "500 ml", de: "9,90", por: "6,90", unidade: "un" },
    ],
  },
  ofertas: { loja: "Loja Exemplo", produtos: EXEMPLO },
};

/** Medidas da folha em mm, a partir do texto do tamanho escolhido. */
export function medidas(tamanho: string): { w: number; h: number; css: string } {
  if (tamanho.startsWith("A5")) return { w: 148, h: 210, css: "A5" };
  if (tamanho.startsWith("A3 montado")) return { w: 420, h: 297, css: "A3 landscape" };
  return { w: 210, h: 297, css: "A4" };
}

export const nomeCompleto = (p: Produto) => [p.nome, p.marca].filter(Boolean).join(" ");

const PRECO = /(\d{1,4}(?:[.,]\d{2}))/g;
const PESO = /(\d+(?:[.,]\d+)?\s?(?:kg|g|mg|ml|l|lt|un|und|unid|pct|cx|dz)\b)/i;

/** Lê uma lista colada (WhatsApp, planilha): "Produto; Marca; Peso; De; Por" ou texto livre com o preço no fim. */
export function lerLista(texto: string, max = 12): Produto[] {
  return texto
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*\d.)\s]+(?=\D)/, "").trim())
    .filter(Boolean)
    .slice(0, max)
    .map((l) => {
      const partes = l.split(/\s*[;\t|]\s*/).filter(Boolean);
      const limpa = (v: string) => v.replace(/r\$\s*/i, "").trim();
      if (partes.length >= 3) {
        const [nome, marca = "", peso = "", a = "", b = ""] = partes;
        return b ? { ...VAZIO, nome, marca, peso, de: limpa(a), por: limpa(b) } : { ...VAZIO, nome, marca, peso, por: limpa(a) };
      }
      const precos = [...l.matchAll(PRECO)].map((m) => m[1].replace(".", ","));
      let resto = l.replace(/(?:(?<!\p{L})(?:de|por|apenas|só)\s*)?(?:r\$\s*)?\d{1,4}[.,]\d{2}/giu, " ");
      let unidade = "un";
      if (/(?<![\p{L}\d])kg(?!\p{L})/iu.test(resto) && !PESO.test(resto)) {
        unidade = "kg";
        resto = resto.replace(/(?<![\p{L}\d])(o\s)?kg(?!\p{L})/iu, " ");
      }
      const peso = resto.match(PESO)?.[1] ?? "";
      if (peso) resto = resto.replace(peso, " ");
      const nome = resto.replace(/\s{2,}/g, " ").replace(/[\s·,-]+$/, "").trim();
      const [de, por] = precos.length >= 2 ? [precos[0], precos[precos.length - 1]] : ["", precos[0] ?? ""];
      return { ...VAZIO, nome, peso, de, por, unidade };
    });
}

export const linhaProduto = (p: Produto) =>
  `- ${[p.nome, p.marca, p.peso].filter(Boolean).join(" · ")}${p.de ? ` · de R$ ${p.de}` : ""} · por R$ ${p.por || "?"} /${p.unidade || "un"}`;

export const ROTULO_TIPO: Record<TipoEncarte, string> = {
  encarte: "Encarte de ofertas (vários produtos na folha)",
  cartaz: "Cartaz de oferta (1 produto por folha)",
};

/** Lê de volta o pedido que o cliente mandou pelo WhatsApp (texto montado por montarPedido). */
export function lerPedido(texto: string): Partial<Dados> & { impressao?: string } {
  const d: Partial<Dados> & { impressao?: string } = {};
  const produtos: Produto[] = [];
  for (const bruta of texto.split(/\r?\n/)) {
    const l = bruta.replace(/^\[[^\]]*\]\s*[^:]*:\s*(?=Olá|Loja|Tipo)/, "").trim();
    if (!l) continue;
    const campo = (rot: string) => (l.toLowerCase().startsWith(rot.toLowerCase() + ":") ? l.slice(rot.length + 1).trim() : null);
    let v: string | null;
    if ((v = campo("Tipo"))) d.tipo = v.toLowerCase().startsWith("cartaz") ? "cartaz" : "encarte";
    else if ((v = campo("Loja"))) d.loja = v;
    else if ((v = campo("Tema"))) {
      const [t, tit] = v.split(/\s*·\s*Título:\s*/i);
      d.tema = TEMAS.find((x) => x.nome.toLowerCase() === t.trim().toLowerCase()) ?? TEMAS[0];
      if (tit) d.titulo = tit.trim();
    } else if ((v = campo("Título"))) d.titulo = v;
    else if ((v = campo("Validade"))) d.validade = v;
    else if ((v = campo("Rodapé"))) d.rodape = v;
    else if ((v = campo("Impressão"))) {
      d.impressao = v;
      const tam = v.split("·").map((x) => x.trim()).find((x) => /^A[345]/.test(x));
      if (tam) d.tamanho = tam;
    } else if (/^[-•]\s*/.test(l)) {
      const partes = l.replace(/^[-•]\s*/, "").split(/\s*·\s*/);
      const p: Produto = { ...VAZIO };
      const desc: string[] = [];
      for (const x of partes) {
        const de = x.match(/^de\s*R\$\s*([\d.,]+)/i);
        const por = x.match(/^por\s*R\$\s*([\d.,?]+)\s*(?:\/\s*(\S+))?/i);
        if (de) p.de = de[1];
        else if (por) {
          p.por = por[1] === "?" ? "" : por[1];
          if (por[2]) p.unidade = por[2];
        } else desc.push(x);
      }
      if (desc.length === 2 && PESO.test(desc[1])) [p.nome, p.peso] = desc;
      else [p.nome = "", p.marca = "", p.peso = ""] = desc.length > 3 ? [desc.slice(0, -2).join(" · "), ...desc.slice(-2)] : desc;
      if (p.nome) produtos.push(p);
    }
  }
  if (produtos.length) d.produtos = produtos;
  return d;
}
