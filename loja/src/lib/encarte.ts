/** Encartes e cartazes de oferta: tipos, temas, leitura da lista colada e do pedido que chega no WhatsApp. */

/** estilo: desenho do cabeçalho, do fundo e do selo de preço. Sem estilo = clássico. */
export type Estilo = "classico" | "explosao" | "feira" | "black" | "natal" | "azul" | "clean";
export type Tema = { id: string; nome: string; fundo: string; faixa: string; texto: string; preco: string; destaque: string; estilo?: Estilo };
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
  { id: "explosao", nome: "Explosão de ofertas", fundo: "#ffd400", faixa: "#d61f1f", texto: "#ffe14d", preco: "#c4161c", destaque: "#ffd400", estilo: "explosao" },
  { id: "feira", nome: "Hortifruti / feira", fundo: "#f4f9e9", faixa: "#1f7a34", texto: "#ffe14d", preco: "#1f5f2a", destaque: "#ffd400", estilo: "feira" },
  { id: "black", nome: "Black Friday", fundo: "#111111", faixa: "#000000", texto: "#ffd400", preco: "#111111", destaque: "#ffd400", estilo: "black" },
  { id: "natal", nome: "Natal", fundo: "#7a0f14", faixa: "#a3121b", texto: "#ffffff", preco: "#ffffff", destaque: "#f2c14e", estilo: "natal" },
  { id: "azul", nome: "Mês da economia", fundo: "#e8f1ff", faixa: "#0b4fb3", texto: "#ffffff", preco: "#ffffff", destaque: "#ffd400", estilo: "azul" },
  { id: "clean", nome: "Oferta do dia (limpo)", fundo: "#ffffff", faixa: "#f26b1d", texto: "#ffffff", preco: "#f26b1d", destaque: "#f26b1d", estilo: "clean" },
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
export const EXEMPLO_POR_TEMA: Record<string, { loja: string; produtos: Produto[]; titulo?: string }> = {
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
  explosao: { loja: "Supermercado Exemplo", titulo: "Explosão de ofertas", produtos: EXEMPLO },
  feira: {
    loja: "Hortifruti Exemplo",
    titulo: "Feira da semana",
    produtos: [
      { nome: "Banana prata", marca: "", peso: "", de: "6,99", por: "4,99", unidade: "kg" },
      { nome: "Tomate", marca: "", peso: "", de: "8,99", por: "6,49", unidade: "kg" },
      { nome: "Cebola", marca: "", peso: "", de: "5,99", por: "3,99", unidade: "kg" },
      { nome: "Batata inglesa", marca: "", peso: "", de: "6,49", por: "4,79", unidade: "kg" },
      { nome: "Ovos brancos", marca: "", peso: "bandeja 30", de: "22,90", por: "18,90", unidade: "un" },
      { nome: "Pão francês", marca: "", peso: "", de: "16,90", por: "13,90", unidade: "kg" },
    ],
  },
  black: {
    loja: "Mercado Exemplo",
    titulo: "Black Friday",
    produtos: [
      { nome: "Leite integral", marca: "", peso: "1 L", de: "5,99", por: "3,99", unidade: "un" },
      { nome: "Refrigerante", marca: "", peso: "2 L", de: "9,99", por: "6,99", unidade: "un" },
      { nome: "Picanha bovina", marca: "", peso: "", de: "69,90", por: "49,90", unidade: "kg" },
      { nome: "Café torrado", marca: "", peso: "500 g", de: "18,90", por: "12,90", unidade: "un" },
      { nome: "Arroz tipo 1", marca: "", peso: "5 kg", de: "24,90", por: "17,90", unidade: "un" },
      { nome: "Óleo de soja", marca: "", peso: "900 ml", de: "7,99", por: "4,99", unidade: "un" },
    ],
  },
  natal: {
    loja: "Mercado Exemplo",
    titulo: "Natal de ofertas",
    produtos: [
      { nome: "Vinho tinto suave", marca: "", peso: "750 ml", de: "29,90", por: "22,90", unidade: "un" },
      { nome: "Espumante", marca: "", peso: "660 ml", de: "39,90", por: "29,90", unidade: "un" },
      { nome: "Costela bovina", marca: "", peso: "", de: "34,90", por: "27,90", unidade: "kg" },
      { nome: "Queijo mussarela", marca: "", peso: "", de: "49,90", por: "39,90", unidade: "kg" },
      { nome: "Refrigerante", marca: "", peso: "2 L", de: "9,99", por: "7,49", unidade: "un" },
      { nome: "Suco de uva integral", marca: "", peso: "1 L", de: "14,90", por: "10,90", unidade: "un" },
    ],
  },
  azul: { loja: "Atacado Exemplo", titulo: "Mês da economia", produtos: EXEMPLO },
  clean: { loja: "Mercado Exemplo", titulo: "Oferta do dia", produtos: EXEMPLO.slice(0, 4) },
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

/** Banco de imagens: foto ilustrativa automática pelo nome do produto (prévia do cliente). */
const BANCO: [string, string[]][] = [
  ["peito-frango", ["peito de frango", "file de peito", "filé de peito"]],
  ["carne-moida", ["carne moida", "carne moída", "patinho moido"]],
  ["picanha", ["picanha", "alcatra", "contra file", "contra filé", "file mignon", "filé mignon", "bife", "carne bovina", "coxao", "coxão", "lagarto"]],
  ["costela", ["costela"]],
  ["linguica", ["linguica", "linguiça", "salsicha"]],
  ["frango", ["frango", "galinha", "coxa", "sobrecoxa", "asa de frango"]],
  ["peixe", ["peixe", "tilapia", "tilápia", "salmao", "salmão", "camarao", "camarão"]],
  
  ["queijo", ["queijo", "mussarela", "muçarela"]],
  ["manteiga", ["manteiga", "margarina"]],
  ["arroz", ["arroz"]], ["oleo", ["oleo", "óleo", "azeite"]],
  ["acucar", ["acucar", "açúcar"]], ["cafe", ["cafe", "café"]], ["leite", ["leite"]],
  ["macarrao", ["macarrao", "macarrão", "espaguete", "massa"]], ["farinha", ["farinha", "fuba", "fubá"]],
  ["ovos", ["ovo"]], ["banana", ["banana"]], ["tomate", ["tomate"]], ["cebola", ["cebola"]],
  ["batata", ["batata"]], ["pao-frances", ["pao frances", "pão francês", "pao de sal", "pão de sal"]], ["pao", ["pao", "pão"]],
  ["cerveja", ["cerveja", "long neck"]], ["refrigerante", ["refrigerante", "coca", "guarana", "guaraná", "suco"]],
  ["shampoo", ["shampoo", "condicionador"]],
  ["alcool", ["alcool", "álcool"]], ["vitamina", ["vitamina", "suplemento"]],
  ["hamburguer", ["hamburguer", "hambúrguer", "burger", "x-burger", "x-salada", "x-bacon", "x-tudo", "lanche"]],
  ["pizza", ["pizza"]], ["cachorro-quente", ["cachorro quente", "hot dog", "hot-dog"]],
  ["pastel", ["pastel", "acaraje", "acarajé", "abara", "abará"]],
  ["coxinha", ["coxinha", "risole", "bolinho"]], ["batata-frita", ["batata frita", "fritas"]],
  ["espetinho", ["espetinho", "espeto", "churrasco"]], ["tapioca", ["tapioca", "beiju", "crepe"]],
  ["feijoada", ["feijoada", "dobradinha", "sarapatel"]], ["feijao", ["feijao", "feijão"]],
  ["peixe", ["moqueca", "peixada"]], ["salada", ["salada"]], ["sopa", ["sopa", "caldo", "cuscuz"]],
  ["bolo", ["bolo", "torta doce", "pudim"]], ["acai", ["acai", "açaí"]], ["sorvete", ["sorvete", "picole", "picolé"]],
  ["caipirinha", ["caipirinha", "caipifruta", "caipifruta", "caipirosca"]],
  ["vinho", ["vinho", "espumante"]], ["whisky", ["whisky", "whiskey"]], ["vodka", ["vodka"]],
  ["gin", ["gin"]], ["energetico", ["energetico", "energético", "red bull"]],
  ["milkshake", ["milkshake", "milk shake"]], ["vitamina-fruta", ["vitamina de", "smoothie"]],
  ["suco", ["suco", "laranja", "limao", "limão", "maracuja", "maracujá"]], ["agua", ["agua mineral", "água mineral", "agua de coco", "água de coco"]],
  ["sabao-po", ["sabao em po", "sabão em pó", "lava roupas", "lava-roupas"]], ["papel-higienico", ["papel higienico", "papel higiênico"]], ["presunto", ["presunto", "apresuntado"]], ["fralda", ["fralda"]], ["protetor-solar", ["protetor solar", "bronzeador"]],
  ["remedio", ["dipirona", "paracetamol", "remedio", "remédio", "comprimido"]],
];

const URLS: Record<string, string> = {
  "arroz": "https://images.pexels.com/photos/31555432/pexels-photo-31555432/free-photo-of-white-bowl-of-uncooked-rice-close-up.jpeg?auto=compress&cs=tinysrgb&w=700",
  "oleo": "https://images.pexels.com/photos/7296399/pexels-photo-7296399.jpeg?auto=compress&cs=tinysrgb&w=700",
  "acucar": "https://images.pexels.com/photos/12284680/pexels-photo-12284680.jpeg?auto=compress&cs=tinysrgb&w=700",
  "cafe": "https://images.pexels.com/photos/37471907/pexels-photo-37471907.jpeg?auto=compress&cs=tinysrgb&w=700",
  "leite": "https://images.pexels.com/photos/5946717/pexels-photo-5946717.jpeg?auto=compress&cs=tinysrgb&w=700",
  "macarrao": "https://images.pexels.com/photos/4039705/pexels-photo-4039705.jpeg?auto=compress&cs=tinysrgb&w=700",
  "ovos": "https://images.pexels.com/photos/5952093/pexels-photo-5952093.jpeg?auto=compress&cs=tinysrgb&w=700",
  "frango": "https://images.pexels.com/photos/17893922/pexels-photo-17893922/free-photo-of-prepping-2.jpeg?auto=compress&cs=tinysrgb&w=700",
  "picanha": "https://images.pexels.com/photos/6896518/pexels-photo-6896518.jpeg?auto=compress&cs=tinysrgb&w=700",
  "costela": "https://images.pexels.com/photos/37297551/pexels-photo-37297551/free-photo-of-juicy-barbecue-ribs-close-up-in-buenos-aires.jpeg?auto=compress&cs=tinysrgb&w=700",
  "peito-frango": "https://images.pexels.com/photos/6107734/pexels-photo-6107734.jpeg?auto=compress&cs=tinysrgb&w=700",
  "carne-moida": "https://images.pexels.com/photos/128401/pexels-photo-128401.jpeg?auto=compress&cs=tinysrgb&w=700",
  "peixe": "https://images.pexels.com/photos/28493839/pexels-photo-28493839.jpeg?auto=compress&cs=tinysrgb&w=700",
  "banana": "https://images.pexels.com/photos/39032412/pexels-photo-39032412/free-photo-of-fresh-bunch-of-bananas-on-yellow-background.jpeg?auto=compress&cs=tinysrgb&w=700",
  "tomate": "https://images.pexels.com/photos/18476614/pexels-photo-18476614.jpeg?auto=compress&cs=tinysrgb&w=700",
  "cebola": "https://images.pexels.com/photos/25037071/pexels-photo-25037071.jpeg?auto=compress&cs=tinysrgb&w=700",
  "batata": "https://images.pexels.com/photos/13274212/pexels-photo-13274212.jpeg?auto=compress&cs=tinysrgb&w=700",
  "refrigerante": "https://images.pexels.com/photos/4397824/pexels-photo-4397824.jpeg?auto=compress&cs=tinysrgb&w=700",
  "remedio": "https://images.pexels.com/photos/3683073/pexels-photo-3683073.jpeg?auto=compress&cs=tinysrgb&w=700",
  "alcool": "https://images.pexels.com/photos/9155928/pexels-photo-9155928.jpeg?auto=compress&cs=tinysrgb&w=700",
  "vitamina": "https://images.pexels.com/photos/17820735/pexels-photo-17820735/free-photo-of-multi-colored-capsules-and-bottle.jpeg?auto=compress&cs=tinysrgb&w=700",
  "queijo": "https://images.pexels.com/photos/6660133/pexels-photo-6660133.jpeg?auto=compress&cs=tinysrgb&w=700",
  "manteiga": "https://images.pexels.com/photos/10165696/pexels-photo-10165696.jpeg?auto=compress&cs=tinysrgb&w=700",
  "pao": "https://images.pexels.com/photos/2987747/pexels-photo-2987747.jpeg?auto=compress&cs=tinysrgb&w=700",
  "hamburguer": "https://images.pexels.com/photos/33068076/pexels-photo-33068076/free-photo-of-delicious-cheeseburger-with-crispy-french-fries.jpeg?auto=compress&cs=tinysrgb&w=700",
  "pizza": "https://images.pexels.com/photos/2741457/pexels-photo-2741457.jpeg?auto=compress&cs=tinysrgb&w=700",
  "cachorro-quente": "https://images.pexels.com/photos/4676419/pexels-photo-4676419.jpeg?auto=compress&cs=tinysrgb&w=700",
  "pastel": "https://images.pexels.com/photos/37230382/pexels-photo-37230382.jpeg?auto=compress&cs=tinysrgb&w=700",
  "coxinha": "https://images.pexels.com/photos/33938859/pexels-photo-33938859.png?auto=compress&cs=tinysrgb&w=700",
  "batata-frita": "https://images.pexels.com/photos/13998875/pexels-photo-13998875.jpeg?auto=compress&cs=tinysrgb&w=700",
  "espetinho": "https://images.pexels.com/photos/37058627/pexels-photo-37058627.jpeg?auto=compress&cs=tinysrgb&w=700",
  "tapioca": "https://images.pexels.com/photos/30979449/pexels-photo-30979449/free-photo-of-delicios-embolcall-de-tapioca-amb-baies-fresques-i-mel.jpeg?auto=compress&cs=tinysrgb&w=700",
  "feijoada": "https://images.pexels.com/photos/5695872/pexels-photo-5695872.jpeg?auto=compress&cs=tinysrgb&w=700",
  "salada": "https://images.pexels.com/photos/20929210/pexels-photo-20929210/free-photo-of-insalata-verdure-pasto-ciotola.jpeg?auto=compress&cs=tinysrgb&w=700",
  "sopa": "https://images.pexels.com/photos/1703272/pexels-photo-1703272.jpeg?auto=compress&cs=tinysrgb&w=700",
  "bolo": "https://images.pexels.com/photos/12951749/pexels-photo-12951749.jpeg?auto=compress&cs=tinysrgb&w=700",
  "acai": "https://images.pexels.com/photos/17597483/pexels-photo-17597483/free-photo-of-close-up-of-a-smoothie-bowl-with-fruits-nuts-and-seeds-on-top.jpeg?auto=compress&cs=tinysrgb&w=700",
  "sorvete": "https://images.pexels.com/photos/7761650/pexels-photo-7761650.jpeg?auto=compress&cs=tinysrgb&w=700",
  "suco": "https://images.pexels.com/photos/11009217/pexels-photo-11009217.jpeg?auto=compress&cs=tinysrgb&w=700",
  "caipirinha": "https://images.pexels.com/photos/16248078/pexels-photo-16248078/free-photo-of-alkohol-cocktail-bord-tra.jpeg?auto=compress&cs=tinysrgb&w=700",
  "vinho": "https://images.pexels.com/photos/2702805/pexels-photo-2702805.jpeg?auto=compress&cs=tinysrgb&w=700",
  "whisky": "https://images.pexels.com/photos/20833030/pexels-photo-20833030.jpeg?auto=compress&cs=tinysrgb&w=700",
  "vodka": "https://images.pexels.com/photos/34837794/pexels-photo-34837794.jpeg?auto=compress&cs=tinysrgb&w=700",
  "gin": "https://images.pexels.com/photos/14151875/pexels-photo-14151875.jpeg?auto=compress&cs=tinysrgb&w=700",
  "energetico": "https://images.pexels.com/photos/3684971/pexels-photo-3684971.jpeg?auto=compress&cs=tinysrgb&w=700",
  "agua": "https://images.pexels.com/photos/9258335/pexels-photo-9258335.jpeg?auto=compress&cs=tinysrgb&w=700",
  "milkshake": "https://images.pexels.com/photos/35680954/pexels-photo-35680954/free-photo-of-kermainen-ruusumaito-lasipurkissa-maalaismaisella-poydalla.jpeg?auto=compress&cs=tinysrgb&w=700",
  "vitamina-fruta": "https://images.pexels.com/photos/775030/pexels-photo-775030.jpeg?auto=compress&cs=tinysrgb&w=700",
  "linguica": "https://storage.googleapis.com/grazecart-images-prod/images/d98ba4c4-5227-4231-ba5d-cd707e8e516e.jpg",
  "cerveja": "https://onlyhdwallpapers.com/brown-beer-bottle-cool-thumbnail.jpg?v=1786737367",
  "shampoo": "https://www.osaka-babel.com/wp/wp-content/uploads/2026/02/1eb359e46a7065cedcb5f3ea3eef3502.jpg",
  "farinha": "https://breadopedia.com/wp-content/uploads/2022/04/bowl-of-wheat-flour-2.jpg",
  "presunto": "https://static.vecteezy.com/ti/fotos-gratis/p2/11040692-fatias-de-presunto-cozido-gratis-foto.jpg",
  "fralda": "https://imgs.casasbahia.com.br/1572378516/1xg.jpg",
  "protetor-solar": "https://saudeemdia.com.br/wp-content/uploads/2024/06/Protetor-solar-1024x576.jpg",
  "feijao": "https://noticias.broto.com.br/wp-content/uploads/2026/02/brs-elo-fc424-feijao-carioca-graos.jpg",
  "sabao-po": "https://destro.fbitsstatic.net/img/p/sabao-em-po-netz-caixa-800g-86508/273505.jpg?w=500&h=500&v=202501231555&qs=ignore",
  "papel-higienico": "https://assets.sistemawbuy.com.br/arquivos/a4a75235b66c62de0ded2fae09d733ac/produtos/66b27c3c0d6e2/20240806164128-66b27c68611a7_mini.jpg",
  "pao-frances": "https://moinhoreisa.com.br/wp-content/uploads/2025/03/paofrancesculturaetradicao1-768x444.webp"
};

export function fotoDoProduto(nome: string): string | undefined {
  const n = nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const [slug, palavras] of BANCO) {
    if (palavras.some((p) => n.includes(p.normalize("NFD").replace(/[\u0300-\u036f]/g, "")))) return URLS[slug];
  }
  return undefined;
}
