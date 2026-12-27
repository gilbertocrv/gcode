/**
 * Tira o fundo da foto no próprio aparelho (nada é enviado a servidor).
 * Modelo: MediaPipe Selfie Segmentation (Google, Apache-2.0), em /public/lib/recorte.
 */
type Resultado = { segmentationMask: CanvasImageSource };
type Segmentador = {
  setOptions(o: { modelSelection?: number; selfieMode?: boolean }): void;
  onResults(f: (r: Resultado) => void): void;
  send(i: { image: HTMLCanvasElement }): Promise<void>;
  initialize(): Promise<void>;
};
declare global {
  interface Window {
    SelfieSegmentation?: new (c: { locateFile: (f: string) => string }) => Segmentador;
  }
}

const PASTA = "/lib/recorte/";
export const LADO_MAX = 1000;

let pronto: Promise<Segmentador> | null = null;
let aoResultado: ((r: Resultado) => void) | null = null;

function carregar(): Promise<Segmentador> {
  if (pronto) return pronto;
  pronto = new Promise<Segmentador>((ok, erro) => {
    const s = document.createElement("script");
    s.src = PASTA + "selfie_segmentation.js";
    s.onerror = () => erro(new Error("Não carregou a ferramenta de recorte"));
    s.onload = () => {
      try {
        const seg = new window.SelfieSegmentation!({ locateFile: (f) => PASTA + f });
        seg.setOptions({ modelSelection: 0, selfieMode: false });
        seg.onResults((r) => aoResultado?.(r));
        seg.initialize().then(() => ok(seg), erro);
      } catch (e) { erro(e); }
    };
    document.head.appendChild(s);
  }).catch((e) => { pronto = null; throw e; });
  return pronto;
}

export function novaTela(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

/** Reduz a foto para um tamanho que o celular aguenta, já na orientação certa. */
export function preparar(img: HTMLImageElement) {
  const k = Math.min(1, LADO_MAX / Math.max(img.naturalWidth, img.naturalHeight));
  const c = novaTela(Math.max(1, Math.round(img.naturalWidth * k)), Math.max(1, Math.round(img.naturalHeight * k)));
  c.getContext("2d", { willReadFrequently: true })!.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

type Caixa = { x: number; y: number; w: number; h: number };

/** Uma passada do modelo numa região quadrada; devolve a máscara do tamanho da foto. */
async function passada(seg: Segmentador, foto: HTMLCanvasElement, r: Caixa) {
  const N = 512, lado = Math.max(r.w, r.h), k = N / lado;
  const ox = (lado - r.w) / 2, oy = (lado - r.h) / 2;
  const q = novaTela(N, N), qx = q.getContext("2d")!;
  qx.fillStyle = "#808080"; qx.fillRect(0, 0, N, N);
  qx.drawImage(foto, r.x, r.y, r.w, r.h, ox * k, oy * k, r.w * k, r.h * k);
  const res = await new Promise<Resultado>((ok, erro) => {
    const t = setTimeout(() => erro(new Error("O recorte demorou demais")), 40000);
    aoResultado = (x) => { clearTimeout(t); ok(x); };
    seg.send({ image: q }).catch((e) => { clearTimeout(t); erro(e); });
  });
  const m = novaTela(foto.width, foto.height), mx = m.getContext("2d", { willReadFrequently: true })!;
  mx.imageSmoothingQuality = "high";
  mx.drawImage(res.segmentationMask, ox * k, oy * k, r.w * k, r.h * k, r.x, r.y, r.w, r.h);
  const d = mx.getImageData(0, 0, m.width, m.height).data;
  const a = new Float32Array(m.width * m.height);
  // a máscara vem no vermelho (e no alfa, conforme o navegador)
  for (let i = 0; i < a.length; i++) a[i] = Math.min(d[i * 4], d[i * 4 + 3]) / 255;
  return a;
}

/** Média numa janela (2r+1), em tempo linear. */
function media(v: Float32Array, w: number, h: number, r: number) {
  const t = new Float32Array(v.length), o = new Float32Array(v.length);
  for (let y = 0; y < h; y++) {
    let s = 0, n = 0;
    for (let x = 0; x < Math.min(r, w); x++) { s += v[y * w + x]; n++; }
    for (let x = 0; x < w; x++) {
      if (x + r < w) { s += v[y * w + x + r]; n++; }
      if (x - r - 1 >= 0) { s -= v[y * w + x - r - 1]; n--; }
      t[y * w + x] = s / n;
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let y = 0; y < Math.min(r, h); y++) { s += t[y * w + x]; n++; }
    for (let y = 0; y < h; y++) {
      if (y + r < h) { s += t[(y + r) * w + x]; n++; }
      if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; n--; }
      o[y * w + x] = s / n;
    }
  }
  return o;
}

/** Filtro guiado: encosta a borda da máscara na borda de verdade da foto. */
function acertarBorda(foto: HTMLCanvasElement, a: Float32Array) {
  const w = foto.width, h = foto.height, r = Math.max(4, Math.round(Math.max(w, h) / 110)), eps = 0.0006;
  const p = foto.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  const soma = new Float32Array(a.length);
  // guia por canal (vermelho e azul ajudam quando o cinza é igual)
  for (let c = 0; c < 3; c++) {
    const g = new Float32Array(a.length), gg = new Float32Array(a.length), ga = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) { const v = p[i * 4 + c] / 255; g[i] = v; gg[i] = v * v; ga[i] = v * a[i]; }
    const mg = media(g, w, h, r), ma = media(a, w, h, r), mgg = media(gg, w, h, r), mga = media(ga, w, h, r);
    const A = new Float32Array(a.length), B = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) { A[i] = (mga[i] - mg[i] * ma[i]) / (mgg[i] - mg[i] * mg[i] + eps); B[i] = ma[i] - A[i] * mg[i]; }
    const mA = media(A, w, h, r), mB = media(B, w, h, r);
    for (let i = 0; i < a.length; i++) soma[i] += (mA[i] * g[i] + mB[i]) / 3;
  }
  const o = new Uint8ClampedArray(a.length);
  for (let i = 0; i < a.length; i++) {
    const v = Math.max(0, Math.min(1, (soma[i] - 0.42) / 0.34));
    o[i] = 255 * v * v * (3 - 2 * v);
  }
  return o;
}

/** Apaga manchas soltas de fundo: fica só o que é grande perto da maior pessoa. */
function tirarManchas(a: Uint8ClampedArray, w: number, h: number) {
  const rot = new Int32Array(a.length), area = [0], pilha = new Int32Array(a.length);
  for (let i = 0; i < a.length; i++) {
    if (a[i] <= 110 || rot[i]) continue;
    const id = area.length; let n = 0, t = 0;
    pilha[t++] = i; rot[i] = id;
    while (t) {
      const j = pilha[--t], x = j % w; n++;
      for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j >= w ? j - w : -1, j + w < w * h ? j + w : -1])
        if (k >= 0 && !rot[k] && a[k] > 110) { rot[k] = id; pilha[t++] = k; }
    }
    area.push(n);
  }
  const maior = Math.max(...area), fica = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) fica[i] = rot[i] && area[rot[i]] > maior * 0.12 ? 1 : 0;
  const perto = media(fica, w, h, 4); // guarda a borda macia de quem ficou
  for (let i = 0; i < a.length; i++) if (perto[i] === 0) a[i] = 0;
  return a;
}

/** Devolve a transparência (0 = fundo, 255 = pessoa) para cada ponto da foto. */
export async function tirarFundo(foto: HTMLCanvasElement): Promise<Uint8ClampedArray> {
  const seg = await carregar(), w = foto.width, h = foto.height;
  let a = await passada(seg, foto, { x: 0, y: 0, w, h });
  // segunda passada só na região das pessoas: mais detalhe para o mesmo modelo
  let x0 = w, y0 = h, x1 = 0, y1 = 0, n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] > 0.5) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (n < w * h * 0.01) throw new Error("Não achei pessoa na foto");
  const fx = Math.round((x1 - x0) * 0.12) + 8, fy = Math.round((y1 - y0) * 0.08) + 8;
  x0 = Math.max(0, x0 - fx); y0 = Math.max(0, y0 - fy); x1 = Math.min(w, x1 + fx); y1 = Math.min(h, y1 + fy);
  if (Math.max(x1 - x0, y1 - y0) < Math.max(w, h) * 0.85) {
    const b = await passada(seg, foto, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    a = b;
  }
  return tirarManchas(acertarBorda(foto, a), w, h);
}

/** Máscara cheia, para recortar só no pincel (pet, objeto, foto difícil). */
export const mascaraCheia = (foto: HTMLCanvasElement) => new Uint8ClampedArray(foto.width * foto.height).fill(255);

/** Foto com o fundo transparente. */
export function aplicar(foto: HTMLCanvasElement, alfa: Uint8ClampedArray | null) {
  const c = novaTela(foto.width, foto.height), x = c.getContext("2d", { willReadFrequently: true })!;
  x.drawImage(foto, 0, 0);
  if (alfa) {
    const d = x.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < alfa.length; i++) d.data[i * 4 + 3] = alfa[i];
    x.putImageData(d, 0, 0);
  }
  return c;
}

/** Limites do que sobrou da foto depois do recorte. */
export function limites(foto: HTMLCanvasElement, alfa: Uint8ClampedArray | null, cortar = 0): Caixa {
  const w = foto.width, h = foto.height;
  if (!alfa) return { x: 0, y: 0, w, h: Math.max(1, Math.round(h * (1 - cortar))) };
  const lin = new Uint32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (alfa[y * w + x] > 128) lin[y]++;
  const ini = (v: Uint32Array) => v.findIndex((n) => n > 2);
  const fim = (v: Uint32Array) => { let i = v.length - 1; while (i > 0 && v[i] <= 2) i--; return i; };
  const y = ini(lin);
  if (y < 0) return { x: 0, y: 0, w, h };
  const alto = Math.max(1, Math.round((fim(lin) - y + 1) * (1 - cortar)));
  const col = new Uint32Array(w); // largura só do pedaço que ficou
  for (let yy = y; yy < y + alto; yy++) for (let x = 0; x < w; x++) if (alfa[yy * w + x] > 128) col[x]++;
  const x = ini(col);
  if (x < 0) return { x: 0, y, w, h: alto };
  return { x, y, w: Math.max(1, fim(col) - x + 1), h: alto };
}
